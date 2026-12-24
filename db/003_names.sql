-- Runs after db/002_site_api_and_editors.sql.
-- Change a name once and it changes everywhere it is written.
-- To cover a new text column, add one line to name_places().

create or replace function public.name_places()
returns table (tbl text, col text, is_json boolean, place text)
language sql immutable set search_path = '' as $$
  values
    ('site_settings', 'content', true, 'Site name and footer'),
    ('page_sections', 'content', true, 'Page text'),
    ('pages', 'nav_label', false, 'Menu and link previews'),
    ('pages', 'tab_title', false, 'Menu and link previews'),
    ('pages', 'meta_description', false, 'Menu and link previews'),
    ('pages', 'share_title', false, 'Menu and link previews'),
    ('pages', 'share_description', false, 'Menu and link previews'),
    ('challenges', 'content', true, 'Surprises'),
    ('challenge_secrets', 'content', true, 'Surprises'),
    ('memories', 'caption', false, 'Memories'),
    ('memories', 'when_label', false, 'Memories'),
    ('guestbook_entries', 'author_name', false, 'Guestbook notes'),
    ('guestbook_entries', 'relation', false, 'Guestbook notes'),
    ('guestbook_entries', 'message', false, 'Guestbook notes'),
    ('guestbook_photos', 'caption', false, 'Guestbook photos'),
    ('letters', 'author_name', false, 'Letters'),
    ('letters', 'title', false, 'Letters'),
    ('letters', 'body', false, 'Letters'),
    ('wishes', 'author_name', false, 'Wishes'),
    ('wishes', 'body', false, 'Wishes'),
    ('audio_messages', 'author_name', false, 'Voice notes'),
    ('audio_messages', 'title', false, 'Voice notes'),
    ('audio_messages', 'description', false, 'Voice notes'),
    ('videos', 'title', false, 'Films'),
    ('videos', 'description', false, 'Films'),
    ('videos', 'empty_note', false, 'Films'),
    ('media_assets', 'alt_text', false, 'Photo descriptions')
$$;

-- Matches the name as a whole word, exactly as written, so "Harsh" leaves "harsh" and
-- "Harshita" alone. {placeholders} are never touched.
create or replace function public.name_pattern(_name text)
returns text language sql immutable set search_path = '' as $$
  select '(?<![[:alnum:]_{])' || regexp_replace(_name, '([][\\^$.|?*+(){}-])', '\\\1', 'g') || '(?![[:alnum:]_])'
$$;

-- Applies the change to every piece of text inside a block, leaving links between records alone.
create or replace function public.swap_name_in_json(_value jsonb, _pattern text, _to text)
returns jsonb language plpgsql immutable set search_path = '' as $$
begin
  case jsonb_typeof(_value)
    when 'string' then
      return to_jsonb(regexp_replace(_value #>> '{}', _pattern, _to, 'g'));
    when 'array' then
      return (select coalesce(jsonb_agg(public.swap_name_in_json(v, _pattern, _to) order by n), '[]'::jsonb)
              from jsonb_array_elements(_value) with ordinality as e(v, n));
    when 'object' then
      return (select coalesce(jsonb_object_agg(k, case when k ~ '_(id|slug)$' then v
                else public.swap_name_in_json(v, _pattern, _to) end), '{}'::jsonb)
              from jsonb_each(_value) as e(k, v));
    else
      return _value;
  end case;
end $$;

-- Where a name is written, and how many times.
create or replace function public.find_name(_name text)
returns table (place text, uses integer)
language plpgsql stable security invoker set search_path = '' as $$
declare p record; n integer; pattern text := public.name_pattern(btrim(_name)); totals jsonb := '{}';
begin
  if not public.has_role((select auth.uid()), 'admin') then raise exception 'Only editors can do this'; end if;
  if btrim(coalesce(_name, '')) = '' then return; end if;
  for p in select * from public.name_places() loop
    if p.is_json then
      execute format(
        'select coalesce(sum(regexp_count(v #>> ''{}'', $1)), 0)::int from public.%I t,
           jsonb_path_query(t.%I, ''strict $.** ? (@.type() == "string")'') v
         where (v #>> ''{}'') !~ ''^[0-9a-f]{8}-[0-9a-f-]{27}$''', p.tbl, p.col)
        into n using pattern;
    else
      execute format('select coalesce(sum(regexp_count(%I, $1)), 0)::int from public.%I', p.col, p.tbl)
        into n using pattern;
    end if;
    if n > 0 then
      totals := totals || jsonb_build_object(p.place, coalesce((totals ->> p.place)::int, 0) + n);
    end if;
  end loop;
  return query select e.key, e.value::int from jsonb_each_text(totals) e order by e.value::int desc, e.key;
end $$;

-- Everyone who signs something on the site, plus the person it is for.
create or replace function public.list_names()
returns table (name text, relation text, is_star boolean, uses integer)
language plpgsql stable security invoker set search_path = '' as $$
declare star text := (select content ->> 'person_name' from public.site_settings where id = 1);
begin
  if not public.has_role((select auth.uid()), 'admin') then raise exception 'Only editors can do this'; end if;
  return query
  with people as (
    select btrim(author_name) as n from public.guestbook_entries
    union select btrim(author_name) from public.letters
    union select btrim(author_name) from public.wishes
    union select btrim(author_name) from public.audio_messages
    union select btrim(o) from public.challenges c, jsonb_array_elements_text(c.content -> 'options') o where c.key = 'quiz'
    union select star
  )
  select people.n,
    coalesce((select g.relation from public.guestbook_entries g
              where btrim(g.author_name) = people.n and g.relation <> '' order by g.sort_order limit 1), ''),
    people.n is not distinct from star,
    coalesce((select sum(f.uses) from public.find_name(people.n) f), 0)::int
  from people where people.n <> ''
  order by (people.n is not distinct from star) desc, people.n;
end $$;

-- Changes a name everywhere at once. Either all of it is saved or none of it.
create or replace function public.rename_name(_from text, _to text)
returns integer language plpgsql security invoker set search_path = '' as $$
declare
  p record;
  old_name text := btrim(coalesce(_from, ''));
  new_name text := btrim(coalesce(_to, ''));
  pattern text := public.name_pattern(old_name);
  safe text := replace(new_name, '\', '\\');
  star text := (select content ->> 'person_name' from public.site_settings where id = 1);
  total integer;
begin
  if not public.has_role((select auth.uid()), 'admin') then raise exception 'Only editors can do this'; end if;
  if old_name = '' or new_name = '' then raise exception 'Write the new name first.'; end if;
  if length(new_name) > 60 then raise exception 'That name is too long. Use up to 60 characters.'; end if;
  if old_name = new_name then return 0; end if;
  select coalesce(sum(uses), 0)::int into total from public.find_name(old_name);

  for p in select * from public.name_places() loop
    if p.is_json then
      execute format('update public.%I set %I = public.swap_name_in_json(%I, $1, $2)
                      where %I is distinct from public.swap_name_in_json(%I, $1, $2)',
        p.tbl, p.col, p.col, p.col, p.col) using pattern, safe;
    else
      execute format('update public.%I set %I = regexp_replace(%I, $1, $2, ''g'') where %I ~ $1',
        p.tbl, p.col, p.col, p.col) using pattern, safe;
    end if;
  end loop;

  -- The wax seals carry the birthday person's initial.
  if old_name = star then
    update public.challenges set content = jsonb_set(content, '{seal_letter}', to_jsonb(upper(left(new_name, 1))))
    where content ->> 'seal_letter' = upper(left(old_name, 1));
  end if;
  return total;
exception when check_violation then
  raise exception 'One of the texts would become too long with that name. Try a shorter one.';
end $$;

revoke execute on function public.name_places(), public.name_pattern(text), public.swap_name_in_json(jsonb, text, text),
  public.find_name(text), public.list_names(), public.rename_name(text, text) from public, anon;
grant execute on function public.name_places(), public.name_pattern(text), public.swap_name_in_json(jsonb, text, text),
  public.find_name(text), public.list_names(), public.rename_name(text, text) to authenticated;

-- ========== starting values ==========
update public.site_settings
set content = jsonb_build_object('person_name', coalesce(
  (select nullif(btrim(content ->> 'cake_name'), '') from public.page_sections where section_type = 'cake' limit 1), 'Harsh')) || content
where id = 1;

-- Words on the guestbook form, now editable like everything else.
update public.page_sections set content = '{
  "note_tab": "A note",
  "wish_tab": "A short wish",
  "name_label": "Your name",
  "relation_label": "How you know him",
  "relation_hint": "college, football…",
  "note_label": "Your note",
  "wish_label": "Your wish",
  "photo_label": "Add a photograph",
  "again_label": "Write another"
}'::jsonb || content
where section_type = 'sign_form';
