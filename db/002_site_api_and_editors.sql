-- Runs after supabase/migrations/20261223191446_0001_cms_foundation.sql.
-- Adds file storage, the single read call the public site uses, editor invites,
-- edit history, spam limits and the "sign the guestbook" section.

-- ========== file storage ==========
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('media', 'media', true, 52428800, array['image/*','audio/*','video/*']),
  ('submissions', 'submissions', false, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- The library can hold photos meant for unpublished items, so only admins may list it.
-- Visitors get the media used by published content through get_site_content().
drop policy "Visitors read public rows" on public.media_assets;
drop policy "Signed-in read public rows, admins read all" on public.media_assets;
create policy "Admins read" on public.media_assets for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
revoke select on public.media_assets from anon;

-- ========== public read: everything published, in one call ==========
create or replace function public.get_site_content()
returns jsonb language sql stable security definer set search_path = '' as $$
  with
  sec as (
    select s.id, p.slug as page_slug, s.section_key, s.section_type, s.sort_order, s.content
    from public.page_sections s join public.pages p on p.id = s.page_id
    where s.is_published and s.is_visible
  ),
  mem as (select * from public.memories where status = 'published' and media_id is not null),
  gph as (select * from public.guestbook_photos where status = 'published' and media_id is not null),
  aud as (select * from public.audio_messages where status = 'published'),
  vid as (select * from public.videos where status = 'published'),
  cha as (select key, content from public.challenges where enabled),
  used as (
    select media_id as id from mem
    union select media_id from gph
    union select media_id from aud
    union select media_id from vid
    union select poster_media_id from vid
    union select share_media_id from public.pages
    union select (v #>> '{}')::uuid from sec, jsonb_path_query(sec.content, '$.**.media_id ? (@ like_regex "^[0-9a-f-]{36}$")') v
    union select (v #>> '{}')::uuid from cha, jsonb_path_query(cha.content, '$.**.media_id ? (@ like_regex "^[0-9a-f-]{36}$")') v
  ),
  med as (
    select * from public.media_assets where id in (select id from used)
    union
    select * from public.media_assets where id in (
      select poster_media_id from public.media_assets where id in (select id from used))
  )
  select jsonb_build_object(
    'settings', coalesce((select content from public.site_settings where id = 1), '{}'::jsonb),
    'pages', (select coalesce(jsonb_agg(jsonb_build_object(
        'slug', slug, 'nav_label', nav_label, 'tab_title', tab_title, 'meta_description', meta_description,
        'share_title', share_title, 'share_description', share_description, 'share_media_id', share_media_id)
        order by sort_order), '[]') from public.pages),
    'sections', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', id, 'page_slug', page_slug, 'key', section_key, 'type', section_type, 'content', content)
        order by sort_order), '[]') from sec),
    'media', (select coalesce(jsonb_object_agg(id, jsonb_build_object(
        'kind', kind, 'bucket', bucket, 'storage_path', storage_path, 'external_url', external_url,
        'embed_provider', embed_provider, 'alt_text', alt_text, 'width', width, 'height', height,
        'duration_seconds', duration_seconds, 'poster_media_id', poster_media_id)), '{}') from med),
    'memories', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', id, 'media_id', media_id, 'caption', caption, 'when_label', when_label, 'aspect', aspect)
        order by sort_order, created_at), '[]') from mem),
    'guestbook_entries', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', id, 'author_name', author_name, 'relation', relation, 'message', message)
        order by sort_order, created_at), '[]') from public.guestbook_entries where status = 'published'),
    'guestbook_photos', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', id, 'media_id', media_id, 'caption', caption, 'aspect', aspect)
        order by sort_order, created_at), '[]') from gph),
    'letters', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', id, 'author_name', author_name, 'title', title, 'body', body)
        order by sort_order, created_at), '[]') from public.letters where status = 'published'),
    'wishes', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', id, 'author_name', author_name, 'body', body)
        order by sort_order, created_at), '[]') from public.wishes where status = 'published'),
    'audio_messages', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', id, 'media_id', media_id, 'author_name', author_name, 'title', title,
        'description', description, 'length_label', length_label)
        order by sort_order, created_at), '[]') from aud),
    'videos', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', id, 'media_id', media_id, 'poster_media_id', poster_media_id, 'title', title,
        'description', description, 'empty_note', empty_note)
        order by sort_order, created_at), '[]') from vid),
    'challenges', (select coalesce(jsonb_object_agg(key, content), '{}') from cha)
  )
$$;
revoke execute on function public.get_site_content() from public;
grant execute on function public.get_site_content() to anon, authenticated, service_role;

-- ========== reorder a list in one step (row rules still apply) ==========
create or replace function public.reorder_items(_table text, _ids uuid[])
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if _table not in ('memories','guestbook_entries','guestbook_photos','letters','wishes','audio_messages','videos','page_sections') then
    raise exception 'This list cannot be reordered';
  end if;
  execute format('update public.%I t set sort_order = o.n - 1 from unnest($1) with ordinality as o(id, n) where t.id = o.id', _table)
    using _ids;
end $$;
revoke execute on function public.reorder_items(text, uuid[]) from public, anon;
grant execute on function public.reorder_items(text, uuid[]) to authenticated;

-- ========== edit history: keep the last 20 versions of each text block ==========
create or replace function public.keep_content_version()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.content is distinct from old.content then
    insert into public.content_versions (entity_type, entity_id, snapshot, created_by)
    values (tg_table_name, old.id::text, old.content, (select auth.uid()));
    delete from public.content_versions where id in (
      select id from public.content_versions
      where entity_type = tg_table_name and entity_id = old.id::text
      order by created_at desc offset 20);
  end if;
  return new;
end $$;
revoke execute on function public.keep_content_version() from public, anon, authenticated;
create trigger keep_version before update on public.page_sections for each row execute function public.keep_content_version();
create trigger keep_version before update on public.challenges for each row execute function public.keep_content_version();
create trigger keep_version before update on public.site_settings for each row execute function public.keep_content_version();

-- ========== spam limits on visitor notes ==========
create or replace function public.limit_submissions()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if public.has_role((select auth.uid()), 'admin') then return new; end if;
  if (select count(*) from public.submissions where created_at > now() - interval '10 minutes') >= 25
     or (select count(*) from public.submissions where status = 'pending') >= 500 then
    raise exception 'The guestbook is very busy right now. Please try again in a few minutes.' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke execute on function public.limit_submissions() from public, anon, authenticated;
create trigger limit_submissions before insert on public.submissions for each row execute function public.limit_submissions();

-- ========== editors: one-time links instead of open sign-up ==========
create table public.editor_invites (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  target_user_id uuid references auth.users(id) on delete cascade,
  created_by uuid,
  expires_at timestamptz not null default now() + interval '7 days',
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index editor_invites_target_idx on public.editor_invites (target_user_id);
alter table public.editor_invites enable row level security;
revoke all on public.editor_invites from anon, authenticated;
grant all on public.editor_invites to service_role;

alter table public.user_roles
  add constraint user_roles_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;

-- _target null: link for a new editor. _target set: link to choose a new password.
create or replace function public.create_editor_invite(_target uuid default null)
returns text language plpgsql security definer set search_path = '' as $$
declare code text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  if not public.has_role((select auth.uid()), 'admin') then raise exception 'Only editors can do this'; end if;
  if _target is not null and not public.has_role(_target, 'admin') then raise exception 'That person is not an editor'; end if;
  insert into public.editor_invites (code_hash, target_user_id, created_by)
  values (encode(extensions.digest(code, 'sha256'), 'hex'), _target, (select auth.uid()));
  return code;
end $$;
revoke execute on function public.create_editor_invite(uuid) from public, anon;
grant execute on function public.create_editor_invite(uuid) to authenticated;

create or replace function public.list_editors()
returns table (user_id uuid, email text, added_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.user_id, u.email::text, r.created_at
  from public.user_roles r join auth.users u on u.id = r.user_id
  where r.role = 'admin' and public.has_role((select auth.uid()), 'admin')
  order by r.created_at
$$;
revoke execute on function public.list_editors() from public, anon;
grant execute on function public.list_editors() to authenticated;

create or replace function public.remove_editor(_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_role((select auth.uid()), 'admin') then raise exception 'Only editors can do this'; end if;
  if _user = (select auth.uid()) then raise exception 'You cannot remove yourself'; end if;
  delete from public.user_roles where user_id = _user and role = 'admin';
end $$;
revoke execute on function public.remove_editor(uuid) from public, anon;
grant execute on function public.remove_editor(uuid) to authenticated;

-- Used only by the editor-invite edge function (service role).
create or replace function public.peek_editor_invite(_hash text)
returns table (target_user_id uuid, email text) language sql stable security definer set search_path = '' as $$
  select i.target_user_id, u.email::text from public.editor_invites i
  left join auth.users u on u.id = i.target_user_id
  where i.code_hash = _hash and i.used_at is null and i.expires_at > now()
$$;
create or replace function public.claim_editor_invite(_hash text)
returns table (id uuid, target_user_id uuid) language sql security definer set search_path = '' as $$
  update public.editor_invites i set used_at = now()
  where i.code_hash = _hash and i.used_at is null and i.expires_at > now()
  returning i.id, i.target_user_id
$$;
revoke execute on function public.peek_editor_invite(text), public.claim_editor_invite(text) from public, anon, authenticated;
grant execute on function public.peek_editor_invite(text), public.claim_editor_invite(text) to service_role;

-- ========== new starting content ==========
update public.page_sections set sort_order = 4,
  content = content || '{"footnote": "psst — there is a wax seal hiding on every page."}'::jsonb
where section_key = 'guestbook.envelope';

insert into public.page_sections (page_id, section_key, section_type, admin_label, is_builtin, is_published, sort_order, published_at, content)
values ('30000000-0000-4000-8000-000000000002', 'guestbook.sign', 'sign_form', 'Sign the guestbook form', true, true, 3, now(), $j${
  "label": "Your turn",
  "heading": "Leave him",
  "heading_accent": "something.",
  "body": "A note in the margins or one short wish. Add a photograph if you have the evidence.",
  "button_label": "Send it over",
  "thank_you": "got it. it goes up as soon as it has been read.",
  "closed_note": "The guestbook is closed for now. Thank you to everyone who signed."
}$j$::jsonb);

update public.challenges set content = content || '{"candles": 5}'::jsonb where key = 'cake';
