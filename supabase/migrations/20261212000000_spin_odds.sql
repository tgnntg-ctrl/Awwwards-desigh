-- =====================================================================================================
-- ALLABOUTPET · 12.12 SPIN & WIN · odds per branch + change a prize's tier
-- Run once after 20261209000000_spin1212.sql (Supabase → SQL Editor → New query → Run). Safe to run again.
--
-- spin_branches.odds (null = every slot equal, as before):
--   { "mode": "equal" | "tier",
--     "bands": [ { "min": 0,    "w": { "p1": 30, "p2": 25, "p3": 15, "basic": 15, "special": 10, "grand": 5 } },
--                { "min": 3000, "w": { … } } ] }
--   tier: each group gets its %, shared by that group's slots. A receipt uses the highest band it reaches; online spins
--   (no receipt) use the first band. A sold-out gift group keeps its % but lands as 1 point, like the wheel shows.
--   The pick is still made here on the server, from the same strong random source.
-- =====================================================================================================

alter table public.spin_branches add column if not exists odds jsonb;

-- the wheel before stock is looked at: 9 point slots + the branch's 3 gift groups
create or replace function public._spin_layout(b text) returns text[]
language sql immutable set search_path = public, pg_temp as $$
  select array['p1','p2','p1','p2','p1','p3','p1','p2','p3']
         || case when b = 'ekkamai' then array['basic','special','grand'] else array['duck','scoop','extras'] end
$$;

-- same slots as before, built from the layout
create or replace function public._spin_slots(b text) returns text[]
language plpgsql stable set search_path = public, pg_temp as $$
declare out text[] := '{}'; t text;
begin
  foreach t in array _spin_layout(b) loop
    if t = 'extras' and not _spin_instock(b, 'extras') then t := 'p3'; end if;
    out := out || case when t like 'p_' or _spin_instock(b, t) then t else 'p1' end;
  end loop;
  return out;
end $$;

-- index (0-based) of the slot the wheel stops on, for this branch and receipt amount (null = online)
create or replace function public._spin_draw(b text, amt numeric) returns int
language plpgsql volatile set search_path = public, pg_temp as $$
declare o jsonb; lay text[] := _spin_layout(b); n int := array_length(lay, 1); band jsonb; e jsonb;
        ws bigint[] := '{}'; w bigint; tot bigint := 0; r bigint; i int; c int;
begin
  select odds into o from spin_branches where id = b;
  if o is null or o->>'mode' is distinct from 'tier' or jsonb_typeof(o->'bands') <> 'array' or jsonb_array_length(o->'bands') = 0 then
    return _spin_pick(n);
  end if;
  for e in select x from jsonb_array_elements(o->'bands') x order by (x->>'min')::numeric loop
    if band is null or (amt is not null and amt >= (e->>'min')::numeric) then band := e; end if;
  end loop;
  for i in 1..n loop
    select count(*) into c from unnest(lay) t where t = lay[i];
    w := round(greatest(0, coalesce((band->'w'->>lay[i])::numeric, 0)) * 100000 / c);
    ws := ws || w; tot := tot + w;
  end loop;
  if tot <= 0 then return _spin_pick(n); end if;
  r := _spin_pick(tot::int);
  for i in 1..n loop
    if r < ws[i] then return i - 1; end if;
    r := r - ws[i];
  end loop;
  return n - 1;
end $$;

-- spins now use the odds (only the pick line changed)
create or replace function public.spin_web_spin(p_phone text, p_name text, p_branch text) returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare ph text := _spin_phone(p_phone); sl text[]; i int; t text; r spin_records;
begin
  if not (select web_open from spin_settings where id = 1) then raise exception 'ปิดรับการหมุนออนไลน์แล้ว'; end if;
  if ph is null or ph !~ '^0[0-9]{8,9}$' then raise exception 'เบอร์มือถือไม่ถูกต้อง'; end if;
  if not exists (select 1 from spin_branches where id = p_branch and active) then raise exception 'ไม่พบสาขานี้'; end if;
  perform pg_advisory_xact_lock(hashtext('spin-web:' || ph));
  if exists (select 1 from spin_records where src = 'web' and phone = ph) then raise exception 'บัญชีนี้ใช้สิทธิ์หมุนแล้ว'; end if;
  perform _spin_customer(ph, p_name);
  sl := _spin_slots(p_branch); i := _spin_draw(p_branch, null); t := sl[i + 1];
  insert into spin_records (src, branch_id, bill, staff, phone, name, slot, pts, st)
  values ('web', p_branch, _spin_code(), 'ออนไลน์ · ' || coalesce(nullif(trim(p_name), ''), ph), ph, nullif(trim(p_name), ''), t,
          case when t like 'p_' then substr(t, 2)::int end, case when t like 'p_' then 'pts' else 'choose' end)
  returning * into r;
  return jsonb_build_object('record', _spin_json(r), 'slots', to_jsonb(sl), 'index', i);
end $$;

create or replace function public.spin_desk_spin(p_token uuid, p_branch text, p_bill text, p_amount numeric, p_staff text, p_phone text, p_name text) returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare s spin_staff := _spin_staff(p_token); ph text := _spin_phone(p_phone); v_bill text := upper(regexp_replace(coalesce(p_bill, ''), '\s+', '', 'g'));
        th int; sl text[]; i int; t text; r spin_records;
begin
  perform _spin_can_branch(s, p_branch);
  if not exists (select 1 from spin_branches where id = p_branch and active) then raise exception 'ไม่พบสาขานี้'; end if;
  if v_bill = '' then raise exception 'กรอกเลขที่ใบเสร็จ'; end if;
  if ph is not null and ph !~ '^0[0-9]{8,9}$' then raise exception 'เบอร์ลูกค้าไม่ถูกต้อง'; end if;
  select threshold into th from spin_settings where id = 1;
  if p_amount is null or p_amount < th then raise exception 'ยอดซื้อยังไม่ถึงขั้นต่ำ ฿%', th; end if;
  perform pg_advisory_xact_lock(hashtext('spin-bill:' || v_bill));
  select * into r from spin_records where src = 'desk' and upper(regexp_replace(spin_records.bill, '\s+', '', 'g')) = v_bill;
  if found then raise exception 'ใบเสร็จ % ใช้สิทธิ์แล้วเมื่อ %', v_bill, to_char(r.at at time zone 'Asia/Bangkok', 'DD/MM HH24:MI'); end if;
  if exists (select 1 from spin_records where src = 'desk' and branch_id = p_branch and st = 'choose') then
    raise exception 'มีรางวัลรอลูกค้าเลือกอยู่ เลือกให้เสร็จก่อน';
  end if;
  perform _spin_customer(ph, p_name);
  sl := _spin_slots(p_branch); i := _spin_draw(p_branch, p_amount); t := sl[i + 1];
  insert into spin_records (src, branch_id, bill, amount, staff, phone, name, slot, pts, st)
  values ('desk', p_branch, v_bill, p_amount, coalesce(nullif(trim(p_staff), ''), s.label), ph, nullif(trim(p_name), ''), t,
          case when t like 'p_' then substr(t, 2)::int end, case when t like 'p_' then 'pts' else 'choose' end)
  returning * into r;
  insert into spin_audit (who, action, detail) values (s.label, 'spin', v_bill || ' → ' || t);
  return jsonb_build_object('record', _spin_json(r), 'slots', to_jsonb(sl), 'index', i);
end $$;

-- the staff board also carries each branch's odds (the public board does not)
create or replace function public._spin_board(with_hidden boolean) returns jsonb
language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'v', 1, 'threshold', s.threshold, 'date', to_char(s.event_date, 'YYYY-MM-DD'), 'webOpen', s.web_open,
    'branches', coalesce((select jsonb_object_agg(b.id, jsonb_strip_nulls(jsonb_build_object('name', b.name,
        'odds', case when with_hidden then b.odds end, 'items', coalesce((
        select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', p.id, 'name', p.name, 'emoji', p.emoji, 'img', p.img, 'tier', p.tier,
          'original', p.original, 'remaining', p.remaining, 'active', case when p.active then null else false end,
          'archived', case when p.archived then true else null end)) order by p.sort, p.id)
        from spin_prizes p where p.branch_id = b.id and (with_hidden or (p.active and not p.archived))), '[]'::jsonb))) order by b.sort)
      from spin_branches b where b.active), '{}'::jsonb))
  from spin_settings s where s.id = 1
$$;

-- stock changes may now also carry a new tier: [{ "id": "...", "remaining": 3, "tier": "special" }]
create or replace function public.spin_set_stock(p_token uuid, p_branch text, p_changes jsonb) returns int
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare s spin_staff := _spin_staff(p_token); c jsonb; n int := 0; k int; tr text;
begin
  perform _spin_manager(s); perform _spin_can_branch(s, p_branch);
  for c in select * from jsonb_array_elements(coalesce(p_changes, '[]'::jsonb)) loop
    tr := nullif(c->>'tier', '');
    if tr is not null and tr not in ('basic','special','grand','duck','scoop') then raise exception 'ระดับของรางวัลไม่ถูกต้อง'; end if;
    update spin_prizes set
        remaining = case when c ? 'remaining' then greatest(0, (c->>'remaining')::int) else remaining end,
        original = case when c ? 'remaining' then greatest(original, (c->>'remaining')::int) else original end,
        tier = coalesce(tr, tier)
     where branch_id = p_branch and id = c->>'id';
    get diagnostics k = row_count; n := n + k;
  end loop;
  insert into spin_audit (who, action, detail) values (s.label, 'stock', p_branch || ' ' || n);
  return n;
end $$;

create or replace function public.spin_set_odds(p_token uuid, p_branch text, p_odds jsonb) returns void
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare s spin_staff := _spin_staff(p_token); e jsonb; k text; tot numeric; v numeric; keys text[];
begin
  perform _spin_manager(s); perform _spin_can_branch(s, p_branch);
  if not exists (select 1 from spin_branches where id = p_branch) then raise exception 'ไม่พบสาขานี้'; end if;
  if p_odds is null or p_odds->>'mode' = 'equal' then
    update spin_branches set odds = null where id = p_branch;
    insert into spin_audit (who, action, detail) values (s.label, 'odds', p_branch || ' equal');
    return;
  end if;
  if p_odds->>'mode' <> 'tier' then raise exception 'รูปแบบโอกาสไม่ถูกต้อง'; end if;
  if jsonb_typeof(p_odds->'bands') <> 'array' or jsonb_array_length(p_odds->'bands') not between 1 and 4 then raise exception 'ตั้งขั้นยอดซื้อได้ 1–4 ขั้น'; end if;
  select array_agg(distinct t) into keys from unnest(_spin_layout(p_branch)) t;
  for e in select * from jsonb_array_elements(p_odds->'bands') loop
    if coalesce((e->>'min')::numeric, -1) < 0 then raise exception 'ยอดซื้อของขั้นไม่ถูกต้อง'; end if;
    tot := 0;
    foreach k in array keys loop
      v := coalesce((e->'w'->>k)::numeric, 0);
      if v < 0 or v > 100 then raise exception 'เปอร์เซ็นต์ต้องอยู่ระหว่าง 0–100'; end if;
      tot := tot + v;
    end loop;
    if abs(tot - 100) > 0.05 then raise exception 'เปอร์เซ็นต์ของขั้น ฿% รวมได้ % ต้องรวมเป็น 100', e->>'min', tot; end if;
  end loop;
  update spin_branches set odds = p_odds where id = p_branch;
  insert into spin_audit (who, action, detail) values (s.label, 'odds', p_branch || ' tier ' || jsonb_array_length(p_odds->'bands'));
end $$;

-- ---------- who may call what ----------
do $$
declare f text;
begin
  foreach f in array array['_spin_layout(text)', '_spin_draw(text,numeric)', '_spin_slots(text)', '_spin_board(boolean)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  foreach f in array array['spin_set_odds(uuid,text,jsonb)', 'spin_set_stock(uuid,text,jsonb)', 'spin_web_spin(text,text,text)',
      'spin_desk_spin(uuid,text,text,numeric,text,text,text)'] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
end $$;
