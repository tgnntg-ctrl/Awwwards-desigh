-- ---------- Banners: promo strips and campaign banners on the shop, shared by every device ----------
-- Run AFTER 20261210000000_pack_photos.sql (it reuses the staff PIN sessions and the "pack-photos" bucket). Safe to run again.
--
-- Slots: bar  = one-line strip above the header on every customer page
--        home = campaign banner on the home page
--        shop = banner at the top of the shop
-- Read: table shop_banner (public, only what the page needs). Write: manager PIN session → banner_set / banner_del.
-- Banner pictures go to the same "pack-photos" bucket under banner-<id>/… using pack_ticket(token, 'banner-<id>', ext).

create table if not exists public.shop_banner (
  id text primary key check (id ~ '^[a-z0-9-]{1,40}$'),
  slot text not null check (slot in ('bar', 'home', 'shop')),
  title text not null check (length(title) between 1 and 80),
  sub text check (sub is null or length(sub) <= 160),
  cta text check (cta is null or length(cta) <= 30),
  href text check (href is null or href ~ '^#[a-z0-9-]{0,40}$'),
  img text,
  img_m text,
  tag text check (tag is null or length(tag) <= 12),
  layout text not null default 'card' check (layout in ('card', 'image')),
  packs text[] not null default '{}',
  color text check (color is null or color ~ '^#[0-9a-fA-F]{6}$'),
  active boolean not null default true,
  starts date,
  ends date,
  sort int not null default 0,
  updated_by text,
  updated_at timestamptz not null default now()
);
alter table public.shop_banner add column if not exists img_m text;
alter table public.shop_banner add column if not exists tag text check (tag is null or length(tag) <= 12);
alter table public.shop_banner add column if not exists layout text not null default 'card' check (layout in ('card', 'image'));
alter table public.shop_banner enable row level security;
revoke all on public.shop_banner from anon, authenticated;
grant select on public.shop_banner to anon, authenticated;
drop policy if exists shop_banner_read on public.shop_banner;
create policy shop_banner_read on public.shop_banner for select to anon, authenticated using (true);

-- save one banner (insert or update), manager PIN
create or replace function public.banner_set(p_token uuid, p_row jsonb) returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare s spin_staff := _spin_staff(p_token); r shop_banner; im text; imm text; obj text; pk text[]; u text;
begin
  perform _spin_manager(s);
  if jsonb_typeof(p_row) <> 'object' then raise exception 'ข้อมูลแบนเนอร์ไม่ถูกต้อง'; end if;
  if coalesce(p_row->>'id', '') !~ '^[a-z0-9-]{1,40}$' then raise exception 'รหัสแบนเนอร์ไม่ถูกต้อง'; end if;
  if coalesce(p_row->>'slot', '') not in ('bar', 'home', 'shop') then raise exception 'ตำแหน่งแบนเนอร์ไม่ถูกต้อง'; end if;
  if length(btrim(coalesce(p_row->>'title', ''))) not between 1 and 80 then raise exception 'ใส่หัวข้อ 1–80 ตัวอักษร'; end if;
  if (p_row->>'href') is not null and (p_row->>'href') !~ '^#[a-z0-9-]{0,40}$' then raise exception 'ลิงก์ต้องเป็นหน้าในเว็บ เช่น #promos'; end if;
  if (p_row->>'color') is not null and (p_row->>'color') !~ '^#[0-9a-fA-F]{6}$' then raise exception 'สีไม่ถูกต้อง'; end if;
  if coalesce(p_row->>'layout', 'card') not in ('card', 'image') then raise exception 'รูปแบบแบนเนอร์ไม่ถูกต้อง'; end if;
  im := nullif(p_row->>'img', ''); imm := nullif(p_row->>'img_m', '');
  if coalesce(p_row->>'layout', 'card') = 'image' and im is null then raise exception 'แบนเนอร์แบบรูปเต็มต้องมีรูป'; end if;
  foreach u in array array_remove(array[im, imm], null) loop
    obj := substring(u from '/storage/v1/object/public/pack-photos/(banner-[a-z0-9-]+/[0-9a-f]{32}\.(?:webp|png|jpg))$');
    if obj is null or split_part(obj, '/', 1) <> 'banner-' || (p_row->>'id') then raise exception 'ลิงก์รูปไม่ใช่รูปจากคลังรูป'; end if;
    if not exists (select 1 from storage.objects where bucket_id = 'pack-photos' and name = obj) then raise exception 'ยังไม่พบรูปในคลัง ลองอัปโหลดใหม่'; end if;
  end loop;
  select coalesce(array_agg(x), '{}') into pk from (
    select x from jsonb_array_elements_text(case when jsonb_typeof(p_row->'packs') = 'array' then p_row->'packs' else '[]'::jsonb end) x
    where x ~ '^[a-z0-9-]{1,60}$' limit 3) q;
  insert into shop_banner (id, slot, title, sub, cta, href, img, img_m, tag, layout, packs, color, active, starts, ends, sort, updated_by, updated_at)
  values (p_row->>'id', p_row->>'slot', btrim(p_row->>'title'), left(nullif(btrim(p_row->>'sub'), ''), 160), left(nullif(btrim(p_row->>'cta'), ''), 30),
    nullif(p_row->>'href', ''), im, imm, left(nullif(btrim(p_row->>'tag'), ''), 12), coalesce(p_row->>'layout', 'card'), pk, p_row->>'color', coalesce((p_row->>'active')::boolean, true),
    case when (p_row->>'starts') ~ '^\d{4}-\d{2}-\d{2}$' then (p_row->>'starts')::date end,
    case when (p_row->>'ends') ~ '^\d{4}-\d{2}-\d{2}$' then (p_row->>'ends')::date end,
    case when (p_row->>'sort') ~ '^-?\d{1,4}$' then (p_row->>'sort')::int else 0 end, s.label, now())
  on conflict (id) do update set slot = excluded.slot, title = excluded.title, sub = excluded.sub, cta = excluded.cta, href = excluded.href,
    img = excluded.img, img_m = excluded.img_m, tag = excluded.tag, layout = excluded.layout, packs = excluded.packs, color = excluded.color, active = excluded.active, starts = excluded.starts, ends = excluded.ends,
    sort = excluded.sort, updated_by = excluded.updated_by, updated_at = now()
  returning * into r;
  insert into spin_audit (who, action, detail) values (s.label, 'banner-set', r.id || ' ' || r.slot || ' ' || r.title);
  return to_jsonb(r);
end $$;

create or replace function public.banner_del(p_token uuid, p_id text) returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare s spin_staff := _spin_staff(p_token);
begin
  perform _spin_manager(s);
  delete from shop_banner where id = p_id;
  insert into spin_audit (who, action, detail) values (s.label, 'banner-del', p_id);
  return jsonb_build_object('removed', p_id);
end $$;

revoke all on function public.banner_set(uuid, jsonb) from public;
revoke all on function public.banner_del(uuid, text) from public;
grant execute on function public.banner_set(uuid, jsonb) to anon, authenticated;
grant execute on function public.banner_del(uuid, text) to anon, authenticated;
