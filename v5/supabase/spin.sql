-- ALLABOUTPET · 12.12 SPIN & WIN · Supabase schema
-- Run once in Supabase: Dashboard → SQL Editor → paste this file → Run.
-- Staff sign in with Supabase Auth (Dashboard → Authentication → Users → Add user).
-- Only signed-in staff can read or write; the public anon key alone can do nothing.

create table if not exists spin_settings (
  id int primary key default 1 check (id = 1),
  threshold int not null default 1212 check (threshold >= 0),
  event_date date not null default '2026-12-12'
);

create table if not exists spin_branches (
  id text primary key,
  name text not null,
  sort int not null default 0
);

create table if not exists spin_prizes (
  branch text not null references spin_branches(id),
  id text not null,
  name text not null check (char_length(name) between 1 and 80),
  emoji text not null default '🎁',
  tier text not null check (tier in ('basic','special','grand','duck','scoop')),
  original int not null default 0 check (original >= 0),
  remaining int not null check (remaining between 0 and 99999),
  active boolean not null default true,
  archived boolean not null default false,
  sort int not null default 0,
  primary key (branch, id)
);

create table if not exists spin_records (
  id text primary key,
  time timestamptz not null default now(),
  branch text not null references spin_branches(id),
  receipt text not null,
  receipt_key text not null,
  amount numeric(12,2) not null default 0,
  staff text not null,
  prize text not null,
  points int not null default 0,
  gift_id text,
  tier text,
  points_status text not null default 'none' check (points_status in ('none','pending','done')),
  points_confirmed_at timestamptz,
  points_confirmed_by text,
  created_by uuid default auth.uid(),
  unique (branch, receipt_key)          -- one spin per receipt per branch, enforced by the database
);

create table if not exists spin_adjustments (
  id bigint generated always as identity primary key,
  time timestamptz not null default now(),
  branch text,
  type text not null,
  item text,
  item_name text,
  details jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid()
);

-- award a spin in one transaction: checks the minimum, takes one gift off the shelf (never below 0)
-- and writes the record; a used receipt or an empty shelf rolls everything back
create or replace function spin_award(
  p_id text, p_branch text, p_receipt text, p_amount numeric, p_staff text,
  p_prize text, p_points int, p_gift text, p_tier text
) returns spin_records
language plpgsql security invoker set search_path = public as $$
declare
  r spin_records;
  k text := upper(regexp_replace(coalesce(p_receipt, ''), '\s', '', 'g'));
  t int;
begin
  if k = '' or coalesce(trim(p_staff), '') = '' then raise exception 'missing_fields'; end if;
  select threshold into t from spin_settings where id = 1;
  if p_amount is null or p_amount < coalesce(t, 0) then raise exception 'below_threshold'; end if;
  if p_points not between 0 and 3 then raise exception 'bad_points'; end if;
  if p_gift is not null then
    update spin_prizes set remaining = remaining - 1
      where branch = p_branch and id = p_gift and remaining > 0 and active and not archived;
    if not found then raise exception 'out_of_stock'; end if;
  end if;
  begin
    insert into spin_records (id, branch, receipt, receipt_key, amount, staff, prize, points, gift_id, tier, points_status)
    values (p_id, p_branch, k, k, p_amount, trim(p_staff), p_prize, p_points, p_gift, p_tier,
            case when p_points > 0 then 'pending' else 'none' end)
    returning * into r;
  exception when unique_violation then
    raise exception 'receipt_used';
  end;
  return r;
end $$;

-- staff confirm they added the points in the member system (by hand); logged
create or replace function spin_confirm_points(p_id text, p_staff text) returns spin_records
language plpgsql security invoker set search_path = public as $$
declare r spin_records;
begin
  update spin_records set points_status = 'done', points_confirmed_at = now(), points_confirmed_by = p_staff
    where id = p_id and points > 0 and points_status = 'pending' returning * into r;
  if not found then raise exception 'not_pending'; end if;
  insert into spin_adjustments (branch, type, details)
    values (r.branch, 'confirm_points_manual', jsonb_build_object('receipt', r.receipt, 'recordId', r.id, 'points', r.points, 'staff', p_staff));
  return r;
end $$;

-- access: signed-in staff only
alter table spin_settings enable row level security;
alter table spin_branches enable row level security;
alter table spin_prizes enable row level security;
alter table spin_records enable row level security;
alter table spin_adjustments enable row level security;

drop policy if exists staff_all on spin_settings;     create policy staff_all on spin_settings     for all to authenticated using (true) with check (true);
drop policy if exists staff_all on spin_branches;     create policy staff_all on spin_branches     for all to authenticated using (true) with check (true);
drop policy if exists staff_all on spin_prizes;       create policy staff_all on spin_prizes       for all to authenticated using (true) with check (true);
drop policy if exists staff_read on spin_records;     create policy staff_read on spin_records     for select to authenticated using (true);
drop policy if exists staff_insert on spin_records;   create policy staff_insert on spin_records   for insert to authenticated with check (true);
drop policy if exists staff_update on spin_records;   create policy staff_update on spin_records   for update to authenticated using (true) with check (true);
drop policy if exists staff_read on spin_adjustments; create policy staff_read on spin_adjustments for select to authenticated using (true);
drop policy if exists staff_log on spin_adjustments;  create policy staff_log on spin_adjustments  for insert to authenticated with check (true);
-- records and the log are never deleted from the app
revoke all on spin_settings, spin_branches, spin_prizes, spin_records, spin_adjustments from anon;
grant select, insert, update on spin_settings, spin_branches, spin_prizes to authenticated;
grant select, insert, update on spin_records to authenticated;
grant select, insert on spin_adjustments to authenticated;
revoke execute on function spin_award(text,text,text,numeric,text,text,int,text,text) from public, anon;
revoke execute on function spin_confirm_points(text,text) from public, anon;
grant execute on function spin_award(text,text,text,numeric,text,text,int,text,text) to authenticated;
grant execute on function spin_confirm_points(text,text) to authenticated;

-- other counters see stock and records change live
do $$ begin
  begin alter publication supabase_realtime add table spin_prizes; exception when others then null; end;
  begin alter publication supabase_realtime add table spin_records; exception when others then null; end;
end $$;

-- seed: the clean start file (AAP_12-12 เริ่มกิจกรรม ข้อมูลสะอาด). Safe to re-run: existing rows are left alone.
insert into spin_settings (id, threshold, event_date) values (1, 1212, '2026-12-12') on conflict (id) do nothing;
insert into spin_branches (id, name, sort) values
  ('ekkamai','เอกมัย',0),
  ('chula','จุฬา',1),
  ('ramintra','รามอินทรา กม.9',2),
  ('fashion','แฟชั่นไอส์แลนด์',3)
on conflict (id) do nothing;
insert into spin_prizes (branch, id, name, emoji, tier, original, remaining, sort) values
  ('ekkamai','garfield_tray','ถาด Garfield × Nekko','🎁','special',3,1,0),
  ('ekkamai','garfield_cup','แก้ว Garfield × Nekko','🥤','special',3,1,1),
  ('ekkamai','toro_bag','กระเป๋าผ้า TORO','👜','special',4,2,2),
  ('ekkamai','nekko_neck','หมอนรองคอ Nekko','💗','special',3,1,3),
  ('ekkamai','garfield_orange','ของพรีเมียมผ้าสีส้ม Garfield','🧡','basic',12,3,4),
  ('ekkamai','rc_bucket','ถัง Royal Canin','🏆','grand',2,1,5),
  ('ekkamai','felix_blue','ของพรีเมียมผ้า Felix สีน้ำเงิน','💙','basic',7,2,6),
  ('ekkamai','felix_pillow','หมอนแมว Felix','🐱','special',3,1,7),
  ('ekkamai','purina_pinkbag','กระเป๋าชมพู Purina ONE','🛍️','basic',36,10,8),
  ('ekkamai','proplan_bucket','ถัง Pro Plan','🏆','grand',15,4,9),
  ('ekkamai','friskies_cushion','เบาะ/หมอน Friskies','🛏️','special',5,2,10),
  ('ekkamai','purina_bed','เบาะนอน Purina ONE','🛏️','grand',5,2,11),
  ('chula','duck','เป็ดยาง','🦆','duck',15,15,0),
  ('chula','scoop','ที่ตักอาหาร','🥄','scoop',15,15,1),
  ('ramintra','duck','เป็ดยาง','🦆','duck',10,10,0),
  ('ramintra','scoop','ที่ตักอาหาร','🥄','scoop',10,10,1),
  ('fashion','duck','เป็ดยาง','🦆','duck',15,15,0),
  ('fashion','scoop','ที่ตักอาหาร','🥄','scoop',15,15,1)
on conflict (branch, id) do nothing;
