-- ---------- Events (กิจกรรม): the shop's past events, shown on #events as a walk-through gallery ----------
-- Run AFTER 20261213000000_home_hero.sql (reuses the staff PIN sessions, pack_ticket, _hero_img and the "pack-photos" bucket).
-- Safe to run again.
--
-- items = [ { id, title, place, date: 'YYYY-MM-DD', text, shape: 'portrait' | 'square' | 'round' | 'wide',
--             color: '#RRGGBB', photo: '<url>', more: ['<url>', …] } ]   up to 40 events, shown in this order
-- Read: table shop_events (public). Write: manager PIN session → events_set(token, items), which rebuilds each event
-- from known fields only. Pictures: upload with pack_ticket(token, 'events', ext); they live under events/… .

create table if not exists public.shop_events (
  id int primary key default 1 check (id = 1),
  items jsonb not null default '[]'::jsonb,
  updated_by text,
  updated_at timestamptz not null default now()
);
alter table public.shop_events enable row level security;
revoke all on public.shop_events from anon, authenticated;
grant select on public.shop_events to anon, authenticated;
drop policy if exists shop_events_read on public.shop_events;
create policy shop_events_read on public.shop_events for select to anon, authenticated using (true);

create or replace function public.events_set(p_token uuid, p_items jsonb) returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare s spin_staff := _spin_staff(p_token); it jsonb; m jsonb; o jsonb; more jsonb; ids text[] := '{}'; v text; out jsonb := '[]'::jsonb;
begin
  perform _spin_manager(s);
  if jsonb_typeof(p_items) <> 'array' then raise exception 'ข้อมูลกิจกรรมไม่ถูกต้อง'; end if;
  if jsonb_array_length(p_items) > 40 then raise exception 'กิจกรรมได้สูงสุด 40 รายการ'; end if;
  for it in select * from jsonb_array_elements(p_items) loop
    v := it->>'id';
    if coalesce(v, '') !~ '^[a-z0-9-]{1,40}$' then raise exception 'รหัสกิจกรรมไม่ถูกต้อง'; end if;
    if v = any (ids) then raise exception 'รหัสกิจกรรมซ้ำ: %', v; end if;
    ids := ids || v;
    if length(btrim(coalesce(it->>'title', ''))) not between 1 and 80 then raise exception 'ชื่อกิจกรรมต้องมี 1–80 ตัวอักษร'; end if;
    if length(coalesce(it->>'place', '')) > 80 then raise exception 'สถานที่ยาวไม่เกิน 80 ตัวอักษร'; end if;
    if length(coalesce(it->>'text', '')) > 1200 then raise exception 'รายละเอียดยาวไม่เกิน 1,200 ตัวอักษร'; end if;
    if coalesce(it->>'date', '') <> '' and (it->>'date') !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'วันที่ไม่ถูกต้อง'; end if;
    if coalesce(it->>'color', '') <> '' and (it->>'color') !~ '^#[0-9a-fA-F]{6}$' then raise exception 'สีไม่ถูกต้อง'; end if;
    more := '[]'::jsonb;
    if jsonb_typeof(it->'more') = 'array' then
      if jsonb_array_length(it->'more') > 8 then raise exception 'รูปเพิ่มเติมได้สูงสุด 8 รูปต่อกิจกรรม'; end if;
      for m in select * from jsonb_array_elements(it->'more') loop
        more := more || jsonb_build_array(_hero_img(m #>> '{}', 'events'));
      end loop;
    end if;
    o := jsonb_build_object('id', v, 'title', btrim(it->>'title'), 'place', btrim(coalesce(it->>'place', '')),
      'date', coalesce(it->>'date', ''), 'text', coalesce(it->>'text', ''),
      'shape', case when it->>'shape' in ('portrait', 'square', 'round', 'wide') then it->>'shape' else 'portrait' end,
      'color', coalesce(nullif(it->>'color', ''), ''), 'photo', _hero_img(it->>'photo', 'events'), 'more', more);
    out := out || jsonb_build_array(o);
  end loop;
  insert into shop_events (id, items, updated_by, updated_at) values (1, out, s.label, now())
  on conflict (id) do update set items = excluded.items, updated_by = excluded.updated_by, updated_at = now();
  insert into spin_audit (who, action, detail) values (s.label, 'events', jsonb_array_length(out)::text || ' รายการ');
  return out;
end $$;

revoke all on function public.events_set(uuid, jsonb) from public;
grant execute on function public.events_set(uuid, jsonb) to anon, authenticated;
