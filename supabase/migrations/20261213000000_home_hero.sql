-- ---------- Home showcase: which products the home hero shows, in order, and how its backdrop looks ----------
-- Run AFTER 20261210000000_pack_photos.sql (reuses the staff PIN sessions, pack_ticket and the "pack-photos" bucket). Safe to run again.
--
-- cfg = { items: [ { id, color?, title?, bg? } ],   2–8 products, shown in this order
--         stickers: bool, burst: '100%', burstSub: 'เนื้อแท้', ring: 'SLOW BAKED ✦ อบช้า',
--         mascot: '<photo url>' | '', mascotSide: 'left' | 'right' }
-- Read: table shop_hero (public). Write: manager PIN session → hero_set(token, cfg), which rebuilds cfg from known fields only.
-- Pictures: backdrops under hero-bg/…, the mascot under hero-mascot/… (upload with pack_ticket(token, 'hero-bg' | 'hero-mascot', ext)).

create table if not exists public.shop_hero (
  id int primary key default 1 check (id = 1),
  cfg jsonb not null,
  updated_by text,
  updated_at timestamptz not null default now()
);
alter table public.shop_hero enable row level security;
revoke all on public.shop_hero from anon, authenticated;
grant select on public.shop_hero to anon, authenticated;
drop policy if exists shop_hero_read on public.shop_hero;
create policy shop_hero_read on public.shop_hero for select to anon, authenticated using (true);

-- a picture URL must be a file we uploaded to pack-photos under the given folder
create or replace function public._hero_img(u text, folder text) returns text
language plpgsql stable set search_path = public, pg_temp as $$
declare obj text;
begin
  if coalesce(u, '') = '' then return ''; end if;
  obj := substring(u from '/storage/v1/object/public/pack-photos/(' || folder || '/[0-9a-f]{32}\.(?:webp|png|jpg))$');
  if obj is null then raise exception 'ลิงก์รูปไม่ใช่รูปจากคลังรูป'; end if;
  if not exists (select 1 from storage.objects where bucket_id = 'pack-photos' and name = obj) then raise exception 'ยังไม่พบรูปในคลัง ลองอัปโหลดใหม่'; end if;
  return u;
end $$;

create or replace function public.hero_set(p_token uuid, p_cfg jsonb) returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare s spin_staff := _spin_staff(p_token); it jsonb; items jsonb := '[]'::jsonb; o jsonb; ids text[] := '{}'; v text; out jsonb;
begin
  perform _spin_manager(s);
  if jsonb_typeof(p_cfg) <> 'object' or jsonb_typeof(p_cfg->'items') <> 'array' then raise exception 'ข้อมูลหน้าแรกไม่ถูกต้อง'; end if;
  if jsonb_array_length(p_cfg->'items') not between 2 and 8 then raise exception 'เลือกสินค้าโชว์ 2–8 ชิ้น'; end if;
  for it in select * from jsonb_array_elements(p_cfg->'items') loop
    v := it->>'id';
    if coalesce(v, '') !~ '^[a-z0-9-]{1,60}$' then raise exception 'รหัสสินค้าไม่ถูกต้อง'; end if;
    if v = any (ids) then raise exception 'เลือกสินค้าซ้ำ: %', v; end if;
    ids := ids || v; o := jsonb_build_object('id', v);
    if coalesce(it->>'color', '') <> '' then
      if (it->>'color') !~ '^#[0-9a-fA-F]{6}$' then raise exception 'สีไม่ถูกต้อง'; end if;
      o := o || jsonb_build_object('color', it->>'color');
    end if;
    if length(btrim(coalesce(it->>'title', ''))) > 0 then
      if length(btrim(it->>'title')) > 40 then raise exception 'ข้อความฉากหลังยาวไม่เกิน 40 ตัวอักษร'; end if;
      o := o || jsonb_build_object('title', btrim(it->>'title'));
    end if;
    if coalesce(it->>'bg', '') <> '' then o := o || jsonb_build_object('bg', _hero_img(it->>'bg', 'hero-bg')); end if;
    items := items || jsonb_build_array(o);
  end loop;
  if length(coalesce(p_cfg->>'burst', '')) > 8 or length(coalesce(p_cfg->>'burstSub', '')) > 14 or length(coalesce(p_cfg->>'ring', '')) > 40 then
    raise exception 'ข้อความสติกเกอร์ยาวเกินไป';
  end if;
  out := jsonb_build_object('items', items,
    'stickers', coalesce((p_cfg->>'stickers')::boolean, true),
    'burst', btrim(coalesce(p_cfg->>'burst', '100%')), 'burstSub', btrim(coalesce(p_cfg->>'burstSub', '')),
    'ring', btrim(coalesce(p_cfg->>'ring', '')),
    'mascot', _hero_img(p_cfg->>'mascot', 'hero-mascot'),
    'mascotSide', case when p_cfg->>'mascotSide' = 'left' then 'left' else 'right' end);
  insert into shop_hero (id, cfg, updated_by, updated_at) values (1, out, s.label, now())
  on conflict (id) do update set cfg = excluded.cfg, updated_by = excluded.updated_by, updated_at = now();
  insert into spin_audit (who, action, detail) values (s.label, 'hero', array_to_string(ids, ','));
  return out;
end $$;

revoke all on function public._hero_img(text, text) from public, anon, authenticated;
revoke all on function public.hero_set(uuid, jsonb) from public;
grant execute on function public.hero_set(uuid, jsonb) to anon, authenticated;
