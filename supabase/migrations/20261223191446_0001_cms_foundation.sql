/*
# CMS foundation: media, pages, sections, collections, challenges, submissions

1. Purpose
   Backing store for the private admin dashboard of the birthday website. All
   website content (text, photos, videos, audio, quizzes, settings) moves into
   these tables so it can be edited without code.

2. New Tables
   - `user_roles`            — marks a signed-in user as site admin
   - `media_folders`         — folders organising the media library
   - `media_assets`          — one row per photo/video/audio/embed, reusable
   - `pages`                 — the four site pages with titles/meta/share text
   - `page_sections`         — editable sections per page (draft + published)
   - `page_section_drafts`   — draft copy of a section before publishing
   - `memories`              — memory-wall photographs and captions
   - `guestbook_entries`     — written guestbook notes
   - `guestbook_photos`      — photographs in the guestbook
   - `letters`               — long-form letters
   - `wishes`                — short wishes
   - `audio_messages`        — voice notes
   - `videos`                — birthday film sections
   - `challenges`            — interactive surprises (cake, envelope, quiz...)
   - `challenge_secrets`     — server-only parts of challenges (quiz answers)
   - `site_settings`         — single row of site-wide text/settings
   - `submissions`           — pending visitor contributions for moderation
   - `content_versions`      — snapshot history for restore

3. Modified Tables
   - none (first schema migration)

4. Security
   - RLS enabled on every table.
   - Visitors (anon) may read only published content; signed-in users likewise
     unless they hold the `admin` role, which unlocks everything.
   - Visitors may insert only `pending` submissions; only admins read/review.
   - Quiz answers live in `challenge_secrets` (admin-only) and are checked via
     a locked-down SECURITY DEFINER function `check_quiz_answer(text)`.
   - Storage policies: admins manage site media; visitors may only upload to
     the `incoming/` folder of the submissions bucket.

5. Notes
   - Today's live sample content is seeded so the site renders identically
     on day one.
   - Media rows reference files that will be uploaded to storage in a later
     step; until then the site keeps serving its bundled placeholder photos.
*/

-- ========== helpers ==========
create type public.app_role as enum ('admin');

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ========== roles ==========
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users can read their own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

-- ========== media ==========
create table public.media_folders (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('image','video','audio','embed')),
  bucket text check (bucket in ('media','videos')),
  storage_path text,
  external_url text,
  embed_provider text check (embed_provider in ('youtube','vimeo')),
  display_name text not null,
  original_filename text,
  alt_text text not null default '',
  caption text not null default '',
  description text not null default '',
  folder_id uuid references public.media_folders(id) on delete set null,
  mime_type text,
  size_bytes bigint,
  width integer,
  height integer,
  duration_seconds numeric,
  poster_media_id uuid references public.media_assets(id) on delete set null,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((kind = 'embed' and external_url is not null) or (kind <> 'embed' and bucket is not null and storage_path is not null))
);
create index media_assets_folder_id_idx on public.media_assets (folder_id);
create index media_assets_poster_media_id_idx on public.media_assets (poster_media_id);
create index media_assets_kind_created_idx on public.media_assets (kind, created_at desc);

-- ========== pages and sections ==========
create table public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  nav_label text not null,
  tab_title text not null,
  meta_description text not null default '',
  share_title text not null default '',
  share_description text not null default '',
  share_media_id uuid references public.media_assets(id) on delete set null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index pages_share_media_id_idx on public.pages (share_media_id);

create table public.page_sections (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.pages(id) on delete cascade,
  section_key text not null unique,
  section_type text not null,
  admin_label text not null,
  is_builtin boolean not null default false,
  is_published boolean not null default false,
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  background_media_id uuid references public.media_assets(id) on delete set null,
  content jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index page_sections_page_id_idx on public.page_sections (page_id, sort_order);
create index page_sections_background_media_id_idx on public.page_sections (background_media_id);

create table public.page_section_drafts (
  section_id uuid primary key references public.page_sections(id) on delete cascade,
  content jsonb not null default '{}'::jsonb,
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  background_media_id uuid references public.media_assets(id) on delete set null,
  updated_at timestamptz not null default now()
);
create index page_section_drafts_background_media_id_idx on public.page_section_drafts (background_media_id);

-- ========== content collections ==========
create table public.memories (
  id uuid primary key default gen_random_uuid(),
  media_id uuid references public.media_assets(id) on delete set null,
  caption text not null default '',
  when_label text not null default '',
  aspect text not null default 'aspect-square',
  status text not null default 'draft' check (status in ('draft','published','hidden')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index memories_media_id_idx on public.memories (media_id);
create index memories_status_sort_idx on public.memories (status, sort_order);

create table public.guestbook_entries (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  relation text not null default '',
  message text not null,
  source text not null default 'admin' check (source in ('admin','visitor')),
  status text not null default 'draft' check (status in ('draft','published','hidden')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index guestbook_entries_status_sort_idx on public.guestbook_entries (status, sort_order);

create table public.guestbook_photos (
  id uuid primary key default gen_random_uuid(),
  media_id uuid references public.media_assets(id) on delete set null,
  caption text not null default '',
  aspect text not null default 'aspect-square',
  source text not null default 'admin' check (source in ('admin','visitor')),
  status text not null default 'draft' check (status in ('draft','published','hidden')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index guestbook_photos_media_id_idx on public.guestbook_photos (media_id);
create index guestbook_photos_status_sort_idx on public.guestbook_photos (status, sort_order);

create table public.letters (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  title text not null default '',
  body text not null default '',
  status text not null default 'draft' check (status in ('draft','published','hidden')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index letters_status_sort_idx on public.letters (status, sort_order);

create table public.wishes (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  body text not null,
  source text not null default 'admin' check (source in ('admin','visitor')),
  status text not null default 'draft' check (status in ('draft','published','hidden')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index wishes_status_sort_idx on public.wishes (status, sort_order);

create table public.audio_messages (
  id uuid primary key default gen_random_uuid(),
  media_id uuid references public.media_assets(id) on delete set null,
  author_name text not null default '',
  title text not null default '',
  description text not null default '',
  length_label text not null default '',
  source text not null default 'admin' check (source in ('admin','visitor')),
  status text not null default 'draft' check (status in ('draft','published','hidden')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index audio_messages_media_id_idx on public.audio_messages (media_id);
create index audio_messages_status_sort_idx on public.audio_messages (status, sort_order);

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  media_id uuid references public.media_assets(id) on delete set null,
  poster_media_id uuid references public.media_assets(id) on delete set null,
  title text not null default '',
  description text not null default '',
  empty_note text not null default '',
  status text not null default 'draft' check (status in ('draft','published','hidden')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index videos_media_id_idx on public.videos (media_id);
create index videos_poster_media_id_idx on public.videos (poster_media_id);
create index videos_status_sort_idx on public.videos (status, sort_order);

-- ========== challenges ==========
create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  page_slug text not null,
  admin_label text not null,
  enabled boolean not null default true,
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.challenge_secrets (
  challenge_id uuid primary key references public.challenges(id) on delete cascade,
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ========== settings ==========
create table public.site_settings (
  id integer primary key default 1 check (id = 1),
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ========== visitor submissions ==========
create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('guestbook','wish')),
  author_name text not null check (char_length(author_name) between 1 and 80),
  relation text not null default '' check (char_length(relation) <= 80),
  message text not null check (char_length(message) between 1 and 1000),
  photo_path text check (photo_path is null or (char_length(photo_path) <= 300 and photo_path like 'incoming/%')),
  audio_path text check (audio_path is null or (char_length(audio_path) <= 300 and audio_path like 'incoming/%')),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewed_at timestamptz,
  reviewed_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index submissions_status_created_idx on public.submissions (status, created_at desc);

-- ========== version history ==========
create table public.content_versions (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id text not null,
  label text not null default '',
  snapshot jsonb not null,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index content_versions_entity_idx on public.content_versions (entity_type, entity_id, created_at desc);

-- ========== updated_at triggers ==========
do $$
declare t text;
begin
  foreach t in array array['media_folders','media_assets','pages','page_sections','page_section_drafts','memories','guestbook_entries','guestbook_photos','letters','wishes','audio_messages','videos','challenges','challenge_secrets','site_settings','submissions']
  loop
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- ========== grants ==========
grant select on public.media_assets, public.pages, public.page_sections, public.memories, public.guestbook_entries, public.guestbook_photos, public.letters, public.wishes, public.audio_messages, public.videos, public.challenges, public.site_settings to anon;
grant insert on public.submissions to anon;
grant select, insert, update, delete on public.media_folders, public.media_assets, public.pages, public.page_sections, public.page_section_drafts, public.memories, public.guestbook_entries, public.guestbook_photos, public.letters, public.wishes, public.audio_messages, public.videos, public.challenges, public.challenge_secrets, public.site_settings, public.submissions, public.content_versions to authenticated;
grant all on public.media_folders, public.media_assets, public.pages, public.page_sections, public.page_section_drafts, public.memories, public.guestbook_entries, public.guestbook_photos, public.letters, public.wishes, public.audio_messages, public.videos, public.challenges, public.challenge_secrets, public.site_settings, public.submissions, public.content_versions to service_role;

-- ========== row level security ==========
do $$
declare
  t text;
  cond text;
  admin constant text := '(select public.has_role((select auth.uid()), ''admin''))';
  pub jsonb := '{
    "media_assets": "is_public",
    "pages": "true",
    "page_sections": "(is_published and is_visible)",
    "memories": "status = ''published''",
    "guestbook_entries": "status = ''published''",
    "guestbook_photos": "status = ''published''",
    "letters": "status = ''published''",
    "wishes": "status = ''published''",
    "audio_messages": "status = ''published''",
    "videos": "status = ''published''",
    "challenges": "enabled",
    "site_settings": "true"
  }'::jsonb;
begin
  for t, cond in select key, value from jsonb_each_text(pub)
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Visitors read public rows" on public.%I for select to anon using (%s)', t, cond);
    execute format('create policy "Signed-in read public rows, admins read all" on public.%I for select to authenticated using ((%s) or %s)', t, cond, admin);
    execute format('create policy "Admins insert" on public.%I for insert to authenticated with check (%s)', t, admin);
    execute format('create policy "Admins update" on public.%I for update to authenticated using (%s) with check (%s)', t, admin, admin);
    execute format('create policy "Admins delete" on public.%I for delete to authenticated using (%s)', t, admin);
  end loop;

  foreach t in array array['media_folders','page_section_drafts','challenge_secrets','content_versions']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Admins read" on public.%I for select to authenticated using (%s)', t, admin);
    execute format('create policy "Admins insert" on public.%I for insert to authenticated with check (%s)', t, admin);
    execute format('create policy "Admins update" on public.%I for update to authenticated using (%s) with check (%s)', t, admin, admin);
    execute format('create policy "Admins delete" on public.%I for delete to authenticated using (%s)', t, admin);
  end loop;
end $$;

alter table public.submissions enable row level security;
create policy "Visitors send pending submissions" on public.submissions
  for insert to anon
  with check (
    status = 'pending' and reviewed_at is null and reviewed_by is null
    and coalesce((select (s.content->>'contributions_open')::boolean from public.site_settings s where s.id = 1), true)
  );
create policy "Signed-in send pending submissions, admins insert any" on public.submissions
  for insert to authenticated
  with check (
    (status = 'pending' and reviewed_at is null and reviewed_by is null
      and coalesce((select (s.content->>'contributions_open')::boolean from public.site_settings s where s.id = 1), true))
    or (select public.has_role((select auth.uid()), 'admin'))
  );
create policy "Admins read submissions" on public.submissions
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update submissions" on public.submissions
  for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete submissions" on public.submissions
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- quiz answers stay on the server
create or replace function public.check_quiz_answer(_answer text)
returns jsonb language sql stable security definer set search_path = public as $$
  select case
    when lower(btrim(_answer)) = lower(btrim(s.content->>'answer'))
      then jsonb_build_object('correct', true, 'reply', s.content->>'correct_reply')
    else jsonb_build_object('correct', false, 'reply', c.content->>'wrong_reply')
  end
  from public.challenges c
  join public.challenge_secrets s on s.challenge_id = c.id
  where c.key = 'quiz' and c.enabled
$$;
revoke execute on function public.check_quiz_answer(text) from public;
grant execute on function public.check_quiz_answer(text) to anon, authenticated, service_role;

-- ========== stored files ==========
create policy "Visitors upload contributions" on storage.objects
  for insert to anon
  with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = 'incoming');
create policy "Signed-in upload contributions, admins upload anywhere" on storage.objects
  for insert to authenticated
  with check (
    (bucket_id = 'submissions' and (storage.foldername(name))[1] = 'incoming')
    or (bucket_id in ('media','videos','submissions') and (select public.has_role((select auth.uid()), 'admin')))
  );
create policy "Admins read site files" on storage.objects
  for select to authenticated
  using (bucket_id in ('media','videos','submissions') and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update site files" on storage.objects
  for update to authenticated
  using (bucket_id in ('media','videos','submissions') and (select public.has_role((select auth.uid()), 'admin')))
  with check (bucket_id in ('media','videos','submissions') and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete site files" on storage.objects
  for delete to authenticated
  using (bucket_id in ('media','videos','submissions') and (select public.has_role((select auth.uid()), 'admin')));

-- ========== starting content (today's sample content) ==========
insert into public.media_folders (id, name, sort_order) values
  ('20000000-0000-4000-8000-000000000001', 'Sample photographs', 0);

insert into public.media_assets (id, kind, bucket, storage_path, display_name, original_filename, alt_text, folder_id, mime_type, size_bytes, width, height) values
  ('10000000-0000-4000-8000-000000000001','image','media','photos/m-cake.jpg','Birthday cake','m-cake.jpg','A chocolate birthday cake with lit candles','20000000-0000-4000-8000-000000000001','image/jpeg',110172,1152,1440),
  ('10000000-0000-4000-8000-000000000002','image','media','photos/m-table.jpg','Dinner table','m-table.jpg','Friends laughing around a crowded dinner table','20000000-0000-4000-8000-000000000001','image/jpeg',60451,1200,800),
  ('10000000-0000-4000-8000-000000000003','image','media','photos/m-road.jpg','The long drive','m-road.jpg','A hand out of a car window on a highway at golden hour','20000000-0000-4000-8000-000000000001','image/jpeg',62488,1200,800),
  ('10000000-0000-4000-8000-000000000004','image','media','photos/m-chai.jpg','Chai','m-chai.jpg','Two glasses of chai on a tea stall ledge','20000000-0000-4000-8000-000000000001','image/jpeg',91159,1024,1024),
  ('10000000-0000-4000-8000-000000000005','image','media','photos/m-rooftop.jpg','Rooftop','m-rooftop.jpg','Friends sitting on a rooftop at dusk under string lights','20000000-0000-4000-8000-000000000001','image/jpeg',136175,1152,1440),
  ('10000000-0000-4000-8000-000000000006','image','media','photos/m-beach.jpg','Beach','m-beach.jpg','A man walking along a beach at sunset, seen from behind','20000000-0000-4000-8000-000000000001','image/jpeg',128110,1152,1440),
  ('10000000-0000-4000-8000-000000000007','image','media','photos/m-desk.jpg','Desk','m-desk.jpg','A film camera, cassettes and prints on a wooden desk','20000000-0000-4000-8000-000000000001','image/jpeg',155532,1024,1024),
  ('10000000-0000-4000-8000-000000000008','image','media','photos/m-street.jpg','Night street','m-street.jpg','A night street with a parked scooter and warm lights','20000000-0000-4000-8000-000000000001','image/jpeg',91405,1200,800),
  ('10000000-0000-4000-8000-000000000009','image','media','photos/m-balloons.jpg','Balloons','m-balloons.jpg','Bronze and cream balloons against a dark wall','20000000-0000-4000-8000-000000000001','image/jpeg',179419,1152,1440),
  ('10000000-0000-4000-8000-000000000010','image','media','photos/m-sparkler.jpg','Sparkler','m-sparkler.jpg','Hands holding a lit sparkler at night','20000000-0000-4000-8000-000000000001','image/jpeg',84452,1024,1024),
  ('10000000-0000-4000-8000-000000000011','image','media','photos/m-film.jpg','Projector','m-film.jpg','A projector beam lighting a dark living room','20000000-0000-4000-8000-000000000001','image/jpeg',35805,1200,676),
  ('10000000-0000-4000-8000-000000000012','image','media','photos/m-cafe.jpg','Cafe window','m-cafe.jpg','Two coffee cups by a rainy cafe window','20000000-0000-4000-8000-000000000001','image/jpeg',120739,1200,800);

insert into public.pages (id, slug, nav_label, tab_title, meta_description, share_title, share_description, sort_order) values
  ('30000000-0000-4000-8000-000000000001','home','Home','A Little World for Harsh — Happy Birthday','Happy birthday, Harsh. A scrapbook of photographs, a cake to blow out and a film, made by the people who love you.','A Little World for Harsh — Happy Birthday','A birthday scrapbook of photographs, wishes and a film, made for Harsh.',0),
  ('30000000-0000-4000-8000-000000000002','guestbook','The Guestbook','The Guestbook — A Little World for Harsh','Handwritten notes and photographs left for Harsh by friends and family on his birthday.','The Guestbook — A Little World for Harsh','Notes in the margins and photographs people brought along for Harsh''s birthday.',1),
  ('30000000-0000-4000-8000-000000000003','messages','Messages & Wishes','Messages & Wishes — A Little World for Harsh','Letters, voice notes, birthday wishes and a film recorded for Harsh by the people closest to him.','Messages & Wishes — A Little World for Harsh','Letters, voice notes and wishes for Harsh''s birthday.',2),
  ('30000000-0000-4000-8000-000000000004','memories','The Memories','The Memories — A Little World for Harsh','A wall of Polaroid photographs and captions from Harsh''s best days, collected for his birthday.','The Memories — A Little World for Harsh','A wall of Polaroids, with captions that are only slightly unreliable.',3);

insert into public.videos (id, poster_media_id, title, description, empty_note, status, sort_order) values
  ('40000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000011','Harsh, according to everyone','','the reel is still being cut — it will play right here','published',0),
  ('40000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000011','Messages, moving','','the reel is still being cut — it will play right here','published',1);

insert into public.page_sections (page_id, section_key, section_type, admin_label, is_builtin, is_published, sort_order, published_at, content) values
  ('30000000-0000-4000-8000-000000000001','home.hero','hero','Greeting and photo collage',true,true,0,now(), $j${
    "kicker": "Vol. I · Printed for one reader",
    "headline_line1": "Happy",
    "headline_accent": "Birthday,",
    "headline_line3": "Harsh.",
    "handwritten": "you ridiculous, wonderful human ↓",
    "body": "We built you a little world. It has the photographs you pretend to hate, the things we never say properly, and one cake that cannot be dropped. Wander slowly.",
    "primary_button_label": "Open the memories",
    "secondary_link_label": "or go straight to the cake",
    "collage_note": "look at us!!",
    "ticket_small": "Admit one",
    "ticket_title": "Harsh's Day",
    "collage": [
      {"media_id": "10000000-0000-4000-8000-000000000005", "caption": "the terrace", "alt": "Friends on a rooftop at dusk"},
      {"media_id": "10000000-0000-4000-8000-000000000003", "caption": "the long drive", "alt": "A hand out of a car window at golden hour"},
      {"media_id": "10000000-0000-4000-8000-000000000004", "caption": "6 a.m. chai", "alt": "Two glasses of chai"},
      {"media_id": "10000000-0000-4000-8000-000000000002", "caption": "dinner no. 400", "alt": "Friends laughing at a dinner table"},
      {"media_id": "10000000-0000-4000-8000-000000000006", "caption": "five more minutes", "alt": "A man walking on a beach at sunset"}
    ]
  }$j$::jsonb),
  ('30000000-0000-4000-8000-000000000001','home.cake','cake','The cake',true,true,1,now(), $j${
    "label": "The cake",
    "heading": "Chocolate, obviously.",
    "heading_accent": "Five candles, loosely.",
    "body": "We stopped counting properly a while ago. There are five candles because that is how many fit, and because you would have complained about any other number.",
    "handwritten": "close your eyes. think of the thing. don't tell us.",
    "cake_name": "Harsh"
  }$j$::jsonb),
  ('30000000-0000-4000-8000-000000000001','home.film','film','The birthday film',true,true,2,now(), $j${
    "label": "The birthday film",
    "heading": "A short film about",
    "heading_accent": "a tall order.",
    "body": "Everyone was asked for ten seconds. Nobody managed ten seconds.",
    "eyebrow": "The feature presentation",
    "reel_label": "Reel 01",
    "video_id": "40000000-0000-4000-8000-000000000001"
  }$j$::jsonb),
  ('30000000-0000-4000-8000-000000000001','home.chapters','chapters','Links to the other pages',true,true,3,now(), $j${
    "label": "Keep wandering",
    "link_label": "Turn the page →",
    "cards": [
      {"page_slug": "guestbook", "numeral": "II", "title": "The Guestbook", "line": "Notes in the margins and photographs people brought along."},
      {"page_slug": "messages", "numeral": "III", "title": "Messages & Wishes", "line": "Letters, voice notes and things nobody says out loud."},
      {"page_slug": "memories", "numeral": "IV", "title": "The Memories", "line": "A wall of Polaroids, captions slightly unreliable."}
    ]
  }$j$::jsonb),

  ('30000000-0000-4000-8000-000000000002','guestbook.intro','page_intro','Page introduction',true,true,0,now(), $j${
    "kicker": "Chapter II",
    "heading": "The",
    "heading_accent": "Guestbook",
    "handwritten": "everyone signed. some people signed twice.",
    "body": "Notes left in the margins by the people who know you best, and a few photographs they brought along as evidence."
  }$j$::jsonb),
  ('30000000-0000-4000-8000-000000000002','guestbook.notes','guestbook_notes','Written notes',true,true,1,now(), $j${"label": "Written in ink"}$j$::jsonb),
  ('30000000-0000-4000-8000-000000000002','guestbook.photos','guestbook_photos','Photographs they brought',true,true,2,now(), $j${"label": "Photographs they brought"}$j$::jsonb),
  ('30000000-0000-4000-8000-000000000002','guestbook.envelope','envelope','Sealed envelope and closing note',true,true,3,now(), $j${
    "label": "One more thing",
    "footnote": "The pen is still being sharpened. Signing the guestbook from this page arrives in the next chapter."
  }$j$::jsonb),

  ('30000000-0000-4000-8000-000000000003','messages.intro','page_intro','Page introduction',true,true,0,now(), $j${
    "kicker": "Chapter III",
    "heading": "Messages",
    "heading_accent": "& Wishes",
    "handwritten": "read slowly. some of these took courage.",
    "body": "Letters written properly, voices recorded badly, and one film that says the rest."
  }$j$::jsonb),
  ('30000000-0000-4000-8000-000000000003','messages.letters','letters','Letters',true,true,1,now(), $j${"label": "Letters", "byline": "A letter from"}$j$::jsonb),
  ('30000000-0000-4000-8000-000000000003','messages.wishes','wishes','Short wishes',true,true,2,now(), $j${"label": "Short wishes"}$j$::jsonb),
  ('30000000-0000-4000-8000-000000000003','messages.voice_notes','voice_notes','Voice notes',true,true,3,now(), $j${
    "label": "Voice notes",
    "side_prefix": "Side",
    "from_prefix": "from",
    "empty_label": "Recording to be added"
  }$j$::jsonb),
  ('30000000-0000-4000-8000-000000000003','messages.quiz','quiz','Who said it? quiz',true,true,4,now(), $j${}$j$::jsonb),
  ('30000000-0000-4000-8000-000000000003','messages.film','film','The birthday film',true,true,5,now(), $j${
    "label": "The birthday film",
    "heading": "And then everyone",
    "heading_accent": "said it on camera.",
    "body": "",
    "eyebrow": "The feature presentation",
    "reel_label": "Reel 01",
    "video_id": "40000000-0000-4000-8000-000000000002"
  }$j$::jsonb),

  ('30000000-0000-4000-8000-000000000004','memories.intro','page_intro','Page introduction and hidden photograph',true,true,0,now(), $j${
    "kicker": "Chapter IV",
    "heading": "The",
    "heading_accent": "Memories",
    "handwritten": "tap any photograph to hold it closer.",
    "body": "A wall of Polaroids from the good days. The captions are only slightly unreliable."
  }$j$::jsonb),
  ('30000000-0000-4000-8000-000000000004','memories.wall','memory_wall','The wall of photographs',true,true,1,now(), $j${
    "label": "The wall",
    "footnote": "more frames are still in the darkroom",
    "previous_label": "Previous photograph",
    "next_label": "Next photograph"
  }$j$::jsonb);

insert into public.memories (media_id, caption, when_label, aspect, status, sort_order) values
  ('10000000-0000-4000-8000-000000000005','the terrace that heard everything','Some monsoon','aspect-[4/5]','published',0),
  ('10000000-0000-4000-8000-000000000004','cutting chai, 6 a.m., no sleep','Too early','aspect-square','published',1),
  ('10000000-0000-4000-8000-000000000003','“are we lost?” — “no.” (we were)','The long drive','aspect-[3/2]','published',2),
  ('10000000-0000-4000-8000-000000000001','the year the cake leaned left','A birthday ago','aspect-[4/5]','published',3),
  ('10000000-0000-4000-8000-000000000008','midnight, one scooter, three people','Late','aspect-[3/2]','published',4),
  ('10000000-0000-4000-8000-000000000010','make a wish, quickly','Diwali-ish','aspect-square','published',5),
  ('10000000-0000-4000-8000-000000000006','he said five minutes. it was an hour.','By the sea','aspect-[4/5]','published',6),
  ('10000000-0000-4000-8000-000000000002','nobody remembers the joke','Dinner no. 400','aspect-[3/2]','published',7),
  ('10000000-0000-4000-8000-000000000007','his desk, exactly as chaotic as him','Always','aspect-square','published',8),
  ('10000000-0000-4000-8000-000000000009','the morning after','Last year','aspect-[4/5]','published',9),
  ('10000000-0000-4000-8000-000000000012','rain outside, plans inside','A slow Sunday','aspect-[3/2]','published',10),
  ('10000000-0000-4000-8000-000000000011','movie night, volume up','Every winter','aspect-[16/9]','published',11);

insert into public.guestbook_entries (author_name, relation, message, status, sort_order) values
  ('Aanya','partner in crime','You make ordinary Tuesdays feel like the last day of school. Never stop being the person who says “one more round”.','published',0),
  ('Kabir','flatmate, survivor','Three years of your alarm clock and I still showed up. That''s love. Happy birthday, brother.','published',1),
  ('Meher','college','You once walked forty minutes in the rain to return my umbrella. Think about that. I do.','published',2),
  ('Ma','the original fan','My boy. Eat properly, sleep on time, and call me before I have to call you. Stay blessed always.','published',3),
  ('Rohan','football, Sundays','Worst left foot in the city, best heart on the pitch. Many more years of both.','published',4),
  ('Ishita','work wife','Thank you for every coffee you pretended was “on the way”. This year''s cake is on me.','published',5);

insert into public.guestbook_photos (media_id, caption, aspect, status, sort_order) values
  ('10000000-0000-4000-8000-000000000002','from Kabir — proof it happened','aspect-[3/2]','published',0),
  ('10000000-0000-4000-8000-000000000010','from Meher — you nearly burnt my sleeve','aspect-square','published',1),
  ('10000000-0000-4000-8000-000000000003','from Aanya — your hand, my playlist','aspect-[3/2]','published',2),
  ('10000000-0000-4000-8000-000000000009','from Ishita — office surprise, take two','aspect-[4/5]','published',3);

insert into public.letters (author_name, title, body, status, sort_order) values
  ('Aanya','On being impossible to stay mad at','Believe me, I have tried. Genuinely. I''ve rehearsed speeches in the lift. And then you show up with that grin and a samosa, and the whole case collapses. Here''s to another year of you winning arguments you were wrong about.','published',0),
  ('Dev','A formal note of appreciation','For the 2 a.m. airport pickup. For the spare key. For never once mentioning the karaoke incident. You are the most dependable chaos I know.','published',1),
  ('Tanvi','Little things I noticed','You remember everyone''s coffee order. You hold doors a second too long. You hum when you''re happy and you don''t know you do it. Please never find out.','published',2);

insert into public.wishes (author_name, body, status, sort_order) values
  ('Rohan','More goals. Any goals, really.','published',0),
  ('Meher','A year so good you forget to post about it.','published',1),
  ('Kabir','May your alarm finally learn silence.','published',2),
  ('Ma','Health, peace, and a proper breakfast.','published',3),
  ('Ishita','The window seat. Every single time.','published',4);

insert into public.audio_messages (author_name, title, length_label, status, sort_order) values
  ('Ma','The one where she sings','1:12','published',0),
  ('Kabir','Recorded in an auto, apologies','0:48','published',1),
  ('Aanya','Don''t play this in public','2:05','published',2);

insert into public.challenges (id, key, page_slug, admin_label, content) values
  ('50000000-0000-4000-8000-000000000001','cake','home','Blow out the candles', $j${
    "hint": "psst — tap a candle to blow it out",
    "remaining_suffix": "still burning · wish first",
    "done_message": "wish received. it's already on its way.",
    "relight_label": "Light them again"
  }$j$::jsonb),
  ('50000000-0000-4000-8000-000000000002','envelope','guestbook','Sealed envelope', $j${
    "cover_small": "Private · for the birthday boy",
    "cover_title": "Do not open before cake",
    "hint": "break the seal, if you dare",
    "letter": "you opened it early. of course you did. the secret is: everyone on this page said yes in under a minute when we asked them to write to you.",
    "seal_letter": "H"
  }$j$::jsonb),
  ('50000000-0000-4000-8000-000000000003','quiz','messages','Who said it? quiz', $j${
    "label": "A small quiz · no prizes",
    "quote": "“He has borrowed my charger for three years. I consider it a long-term loan to a friend.”",
    "prompt": "who wrote this?",
    "options": ["Ma", "Kabir", "Aanya"],
    "wrong_reply": "no — try again, you know exactly who."
  }$j$::jsonb),
  ('50000000-0000-4000-8000-000000000004','hidden_photo','memories','Photograph that develops', $j${
    "media_id": "10000000-0000-4000-8000-000000000001",
    "caption_before": "undeveloped — tap & wait",
    "caption_after": "there you are. hello, cake.",
    "alt_before": "An undeveloped photograph",
    "alt_after": "A chocolate birthday cake with lit candles"
  }$j$::jsonb),
  ('50000000-0000-4000-8000-000000000005','seals','all','Hidden wax seals', $j${
    "label": "A small game",
    "progress": "wax seals found: {found} of {total}. one hides on every page.",
    "complete": "all four seals found — you really know your way around his world.",
    "seal_letter": "H"
  }$j$::jsonb);

insert into public.challenge_secrets (challenge_id, content) values
  ('50000000-0000-4000-8000-000000000003', $j${"answer": "Kabir", "correct_reply": "correct. he would also like the charger back."}$j$::jsonb);

insert into public.site_settings (id, content) values (1, $j${
  "site_name": "A Little World",
  "site_name_accent": "for Harsh",
  "tagline": "The Birthday Issue",
  "footer_title": "Made with too much love",
  "footer_text": "A small corner of the internet, built by the people who adore him.",
  "footer_bottom": "Printed once · For one person only",
  "not_found_title": "Page not found",
  "not_found_text": "The page you're looking for doesn't exist or has been moved.",
  "contributions_open": true
}$j$::jsonb);