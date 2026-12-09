/* ---------- 12.12 SPIN & WIN: data ----------
   One interface, two places to keep the data:
   - local: this browser only (localStorage), the same shape as the standalone V6 file and its JSON backups
   - cloud: Supabase (tables in supabase/spin.sql). Staff sign in with Supabase Auth; the database itself enforces
     one spin per receipt per branch and never lets stock go below zero (spin_award runs in one transaction).
   Cloud is used when js/config.js (or the back-office settings) has a project URL and anon key.
   A spin that is waiting for the customer to choose a gift is kept on this device, so a reload never re-rolls it. */
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export const KEY = 'aap_spin_1212_prototype_v1'; // same key as the standalone V6 page
const CFG = 'aap-spin-cfg', PEND = 'aap-spin-pending', UNSEEN = 'aap-spin-unseen';
export const TIER = { basic: 'ของทั่วไป', special: 'ของพิเศษ', grand: 'รางวัลใหญ่', duck: 'เป็ดยาง', scoop: 'ที่ตักอาหาร', extras: 'ของรางวัลเพิ่มเติม' };
export const receiptKey = v => String(v || '').replace(/\s+/g, '').toUpperCase();
const clone = x => JSON.parse(JSON.stringify(x));
const ls = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };

/* the clean start: AAP_12-12 เริ่มกิจกรรม ข้อมูลสะอาด (no test history) */
const I = (id, name, original, remaining, tier, emoji) => ({ id, name, original, remaining, tier, emoji });
const DUCKSCOOP = n => [I('duck', 'เป็ดยาง', n, n, 'duck', '🦆'), I('scoop', 'ที่ตักอาหาร', n, n, 'scoop', '🥄')];
export const SEED = { version: 1, threshold: 1212, eventDate: '2026-12-12', branches: {
  ekkamai: { name: 'เอกมัย', items: [I('garfield_tray', 'ถาด Garfield × Nekko', 3, 1, 'special', '🎁'), I('garfield_cup', 'แก้ว Garfield × Nekko', 3, 1, 'special', '🥤'), I('toro_bag', 'กระเป๋าผ้า TORO', 4, 2, 'special', '👜'),
    I('nekko_neck', 'หมอนรองคอ Nekko', 3, 1, 'special', '💗'), I('garfield_orange', 'ของพรีเมียมผ้าสีส้ม Garfield', 12, 3, 'basic', '🧡'), I('rc_bucket', 'ถัง Royal Canin', 2, 1, 'grand', '🏆'),
    I('felix_blue', 'ของพรีเมียมผ้า Felix สีน้ำเงิน', 7, 2, 'basic', '💙'), I('felix_pillow', 'หมอนแมว Felix', 3, 1, 'special', '🐱'), I('purina_pinkbag', 'กระเป๋าชมพู Purina ONE', 36, 10, 'basic', '🛍️'),
    I('proplan_bucket', 'ถัง Pro Plan', 15, 4, 'grand', '🏆'), I('friskies_cushion', 'เบาะ/หมอน Friskies', 5, 2, 'special', '🛏️'), I('purina_bed', 'เบาะนอน Purina ONE', 5, 2, 'grand', '🛏️')] },
  chula: { name: 'จุฬา', items: DUCKSCOOP(15) }, ramintra: { name: 'รามอินทรา กม.9', items: DUCKSCOOP(10) }, fashion: { name: 'แฟชั่นไอส์แลนด์', items: DUCKSCOOP(15) },
}, records: [], adjustments: [] };
export const validBackup = d => d && d.version === 1 && d.branches && Array.isArray(d.records) && Array.isArray(d.adjustments || [])
  && Object.values(d.branches).every(b => Array.isArray(b.items) && b.items.every(x => Number.isInteger(x.remaining) && x.remaining >= 0));

/* ---------- config ---------- */
export const cfg = () => { const o = ls.get(CFG, null); return o?.url && o?.key ? o : SUPABASE_URL && SUPABASE_ANON_KEY ? { url: SUPABASE_URL, key: SUPABASE_ANON_KEY, file: true } : null; };
export const setCfg = o => { sb = null; return ls.set(CFG, o && o.url && o.key ? { url: o.url.trim().replace(/\/+$/, ''), key: o.key.trim() } : null); };
/* accept what people actually paste: the project URL with or without a path, or just the project ref */
export function cleanCfg(u, k) {
  u = String(u || '').trim(); k = String(k || '').trim().replace(/^["']|["']$/g, '');
  if (/^[a-z0-9]{15,30}$/i.test(u)) u = `https://${u.toLowerCase()}.supabase.co`;
  else { if (!/^https?:\/\//i.test(u) && u) u = 'https://' + u; try { const x = new URL(u); u = x.protocol === 'https:' ? x.origin : ''; } catch { u = ''; } }
  if (!u) return { error: 'Project URL ไม่ถูกต้อง ตัวอย่าง https://abcdxyz.supabase.co (ดูได้ที่ Project Settings → API)', field: 'u' };
  if (/^sb_secret_/.test(k)) return { error: 'นี่คือ secret key ห้ามใส่ในเว็บ ใช้ "anon public" หรือ "publishable" key แทน', field: 'k' };
  if (/^eyJ/.test(k)) { try { const pl = JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); if (pl.role === 'service_role') return { error: 'นี่คือ service_role key ห้ามใส่ในเว็บ ใช้ "anon public" key แทน', field: 'k' }; } catch { return { error: 'anon key ไม่ครบ ลองคัดลอกใหม่ทั้งบรรทัด', field: 'k' }; } }
  else if (!/^sb_publishable_/.test(k)) return { error: 'anon key ไม่ถูกต้อง ต้องขึ้นต้นด้วย eyJ… หรือ sb_publishable_…', field: 'k' };
  return { url: u, key: k };
}
export const isCloud = () => !!cfg();

/* ---------- device-local bits (both modes) ---------- */
export const pending = () => ls.get(PEND, null);
export const setPending = p => ls.set(PEND, p);
export const unseen = () => ls.get(UNSEEN, null);
export const setUnseen = v => ls.set(UNSEEN, v);
export const canStore = () => { try { localStorage.setItem(KEY + '_check', '1'); const ok = localStorage.getItem(KEY + '_check') === '1'; localStorage.removeItem(KEY + '_check'); return ok; } catch { return false; } };

/* ---------- Supabase client (loaded only when configured) ---------- */
let sb = null;
async function client() {
  const c = cfg(); if (!c) throw new Error('no_cloud');
  if (sb && sb.__url === c.url) return sb;
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  sb = createClient(c.url, c.key, { auth: { persistSession: true, storageKey: 'aap-spin-auth' } }); sb.__url = c.url; return sb;
}
export async function session() { if (!isCloud()) return null; try { const { data } = await (await client()).auth.getSession(); return data.session; } catch { return null; } }
export async function signIn(email, password) { const { data, error } = await (await client()).auth.signInWithPassword({ email, password }); if (error) throw new Error(error.message.includes('Invalid') ? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' : error.message); return data.session; }
export async function signOut() { try { await (await client()).auth.signOut(); } catch {} }
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
const CODES = { receipt_used: 'ใบเสร็จนี้ใช้สิทธิ์ไปแล้วในสาขานี้', out_of_stock: 'ของชิ้นนี้หมดพอดี กรุณาเลือกชิ้นอื่น', below_threshold: 'ยอดซื้อไม่ถึงขั้นต่ำ', missing_fields: 'กรอกข้อมูลไม่ครบ', not_pending: 'รายการนี้ยืนยันแต้มไปแล้ว', stock_changed: 'สต็อกเพิ่งถูกเปลี่ยนจากอีกเครื่อง โหลดข้อมูลใหม่แล้ว ลองอีกครั้ง' };
export const errText = e => { const m = String(e?.message || e); const k = Object.keys(CODES).find(c => m.includes(c)); return k ? CODES[k] : m.includes('JWT') || m.includes('permission') ? 'ต้องเข้าสู่ระบบพนักงาน (Supabase) ก่อน' : m.includes('fetch') ? 'เชื่อมต่อ Supabase ไม่ได้ ตรวจอินเทอร์เน็ตหรือ URL' : m; };

/* cloud rows -> the V6 shape */
const recFrom = r => ({ id: r.id, time: r.time, branch: r.branch, receipt: r.receipt, amount: +r.amount, staff: r.staff, prize: r.prize, points: r.points, giftId: r.gift_id, tier: r.tier, pointsStatus: r.points_status, pointsConfirmedAt: r.points_confirmed_at, pointsConfirmedBy: r.points_confirmed_by });

/* ---------- read ---------- */
export async function load() {
  if (!isCloud()) { const d = ls.get(KEY, null); return validBackup(d) ? d : clone(SEED); }
  const c = await client();
  const [st, br, pr, rc, ad] = await Promise.all([c.from('spin_settings').select('*').eq('id', 1).maybeSingle(), c.from('spin_branches').select('*').order('sort'),
    c.from('spin_prizes').select('*').order('sort'), c.from('spin_records').select('*').order('time').limit(5000), c.from('spin_adjustments').select('*').order('time', { ascending: false }).limit(500)].map(q => q.then(must)));
  const branches = {}; br.forEach(b => branches[b.id] = { name: b.name, items: [] });
  pr.forEach(p => branches[p.branch]?.items.push({ id: p.id, name: p.name, emoji: p.emoji, tier: p.tier, original: p.original, remaining: p.remaining, active: p.active, archived: p.archived }));
  return { version: 1, threshold: st?.threshold ?? 1212, eventDate: st?.event_date ?? '2026-12-12', branches, records: rc.map(recFrom),
    adjustments: ad.reverse().map(a => ({ time: a.time, branch: a.branch, type: a.type, item: a.item, itemName: a.item_name, ...a.details })) };
}
/* live updates from other counters (cloud) or other tabs (local) */
export function watch(fn) {
  if (!isCloud()) { const h = e => { if (e.key === KEY) fn(); }; addEventListener('storage', h); return () => removeEventListener('storage', h); }
  let ch = null, off = false;
  client().then(c => { if (off) return; ch = c.channel('spin-live').on('postgres_changes', { event: '*', schema: 'public', table: 'spin_prizes' }, fn).on('postgres_changes', { event: '*', schema: 'public', table: 'spin_records' }, fn).subscribe(); }).catch(() => {});
  return () => { off = true; ch && sb?.removeChannel(ch); };
}

/* ---------- write (every function returns the fresh state) ---------- */
const saveLocal = db => { if (!ls.set(KEY, db)) throw new Error('บันทึกในเบราว์เซอร์ไม่ได้ (พื้นที่เต็มหรือถูกปิด)'); return db; };
const logRow = (db, branch, type, item, details = {}) => db.adjustments.push({ time: new Date().toISOString(), branch, type, item: item?.id, itemName: item?.name, ...details });
const cloudLog = (c, branch, type, item, details = {}) => c.from('spin_adjustments').insert({ branch, type, item: item?.id || null, item_name: item?.name || null, details }).then(must);
const newId = () => 'R' + Date.now() + '-' + Math.floor(Math.random() * 1e6);

/* award one spin: a = { branch, receipt, amount, staff, prize, points, giftId, tier } */
export async function award(a) {
  const id = newId(), key = receiptKey(a.receipt);
  if (isCloud()) {
    const r = must(await (await client()).rpc('spin_award', { p_id: id, p_branch: a.branch, p_receipt: key, p_amount: a.amount, p_staff: a.staff, p_prize: a.prize, p_points: a.points || 0, p_gift: a.giftId || null, p_tier: a.tier }));
    return recFrom(r);
  }
  const db = await load();
  if (db.records.some(r => r.branch === a.branch && receiptKey(r.receipt) === key)) throw new Error('receipt_used');
  if (a.amount < db.threshold) throw new Error('below_threshold');
  if (a.giftId) { const it = db.branches[a.branch].items.find(x => x.id === a.giftId && !x.archived && x.active !== false && x.remaining > 0); if (!it) throw new Error('out_of_stock'); it.remaining--; }
  const row = { id, time: new Date().toISOString(), branch: a.branch, receipt: key, amount: a.amount, staff: a.staff, prize: a.prize, points: a.points || 0, giftId: a.giftId || null, tier: a.tier, pointsStatus: a.points > 0 ? 'pending' : 'none' };
  db.records.push(row); saveLocal(db); return row;
}
export async function confirmPoints(id, staff) {
  if (isCloud()) { must(await (await client()).rpc('spin_confirm_points', { p_id: id, p_staff: staff })); return load(); }
  const db = await load(), r = db.records.find(x => x.id === id && x.points > 0);
  if (!r || r.pointsStatus === 'done') throw new Error('not_pending');
  r.pointsStatus = 'done'; r.pointsConfirmedAt = new Date().toISOString(); r.pointsConfirmedBy = staff;
  db.adjustments.push({ time: r.pointsConfirmedAt, branch: r.branch, type: 'confirm_points_manual', receipt: r.receipt, recordId: r.id, points: r.points, staff });
  return saveLocal(db);
}
/* prize edits: [{ id, name, emoji, tier, remaining, active }]; each change is logged with before/after.
   Cloud: the row only changes if its stock is still what this screen showed (another counter may have just used one) */
export async function savePrizes(branch, edits, shown) {
  const db = await load(), items = db.branches[branch].items; let n = 0;
  const c = isCloud() ? await client() : null;
  for (const e of edits) {
    const x = items.find(q => q.id === e.id && !q.archived); if (!x) continue;
    const was = shown?.find(s => s.id === e.id) || x, old = { name: x.name, emoji: x.emoji, tier: x.tier, remaining: x.remaining, active: x.active !== false };
    if (!Object.keys(old).some(k => e[k] !== old[k])) continue;
    if (c) { const rows = must(await c.from('spin_prizes').update({ name: e.name, emoji: e.emoji, tier: e.tier, remaining: e.remaining, active: e.active }).eq('branch', branch).eq('id', e.id).eq('remaining', was.remaining).select());
      if (!rows.length) throw new Error('stock_changed'); await cloudLog(c, branch, 'edit', x, { from: old, to: e }); }
    else { logRow(db, branch, 'edit', x, { from: old, to: { ...e } }); Object.assign(x, { name: e.name, emoji: e.emoji, tier: e.tier, remaining: e.remaining, active: e.active }); }
    n++;
  }
  return { db: c ? await load() : saveLocal(db), changed: n };
}
export async function addPrize(branch, it) {
  const id = 'custom_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 1e6).toString(36), item = { id, name: it.name, emoji: it.emoji || '🎁', tier: it.tier, original: it.remaining, remaining: it.remaining, active: true };
  if (isCloud()) { const c = await client(), db = await load(); must(await c.from('spin_prizes').insert({ branch, ...item, sort: db.branches[branch].items.length })); await cloudLog(c, branch, 'create', item, { to: item }); return load(); }
  const db = await load(); db.branches[branch].items.push(item); logRow(db, branch, 'create', item, { to: clone(item) }); return saveLocal(db);
}
export async function setArchived(branch, id, archived) {
  const db = await load(), x = db.branches[branch].items.find(q => q.id === id); if (!x) return db;
  if (isCloud()) { const c = await client(); must(await c.from('spin_prizes').update({ archived, active: !archived }).eq('branch', branch).eq('id', id)); await cloudLog(c, branch, archived ? 'archive' : 'restore', x, { remaining: x.remaining }); return load(); }
  logRow(db, branch, archived ? 'archive' : 'restore', x, { remaining: x.remaining }); x.archived = archived; x.active = !archived; return saveLocal(db);
}
/* threshold, event date and stock counts of one branch */
export async function saveSettings(branch, threshold, eventDate, stock, shown) {
  const db = await load(), items = db.branches[branch].items;
  if (isCloud()) {
    const c = await client(); must(await c.from('spin_settings').upsert({ id: 1, threshold, event_date: eventDate }));
    for (const s of stock) { const x = items.find(i => i.id === s.id), was = shown?.find(i => i.id === s.id) || x; if (!x || x.remaining === s.n) continue;
      const rows = must(await c.from('spin_prizes').update({ remaining: s.n }).eq('branch', branch).eq('id', s.id).eq('remaining', was.remaining).select()); if (!rows.length) throw new Error('stock_changed');
      await cloudLog(c, branch, 'stock', x, { from: x.remaining, to: s.n }); }
    return load();
  }
  db.threshold = threshold; db.eventDate = eventDate;
  stock.forEach(s => { const x = items.find(i => i.id === s.id); if (x && x.remaining !== s.n) { logRow(db, branch, 'stock', x, { from: x.remaining, to: s.n }); x.remaining = s.n; } });
  return saveLocal(db);
}
/* replace everything on this browser with a V6 JSON backup (local only; cloud data is changed through the app or SQL) */
export function importLocal(d) { if (!validBackup(d)) throw new Error('ไฟล์สำรองไม่ถูกต้องหรือไม่รองรับเวอร์ชันนี้'); d.adjustments ||= []; return saveLocal(d); }
/* copy this browser's data up to an empty cloud project: branches, prizes, settings and records */
export async function pushLocalToCloud() {
  const d = ls.get(KEY, null) || clone(SEED), c = await client();
  must(await c.from('spin_settings').upsert({ id: 1, threshold: d.threshold, event_date: d.eventDate }));
  must(await c.from('spin_branches').upsert(Object.entries(d.branches).map(([id, b], i) => ({ id, name: b.name, sort: i }))));
  must(await c.from('spin_prizes').upsert(Object.entries(d.branches).flatMap(([branch, b]) => b.items.map((x, i) => ({ branch, id: x.id, name: x.name, emoji: x.emoji || '🎁', tier: x.tier, original: x.original ?? x.remaining, remaining: x.remaining, active: x.active !== false, archived: !!x.archived, sort: i })))));
  if (d.records.length) must(await c.from('spin_records').upsert(d.records.filter(r => r.receipt && r.staff !== '-').map(r => ({ id: r.id, time: r.time, branch: r.branch, receipt: receiptKey(r.receipt), receipt_key: receiptKey(r.receipt), amount: r.amount, staff: r.staff, prize: r.prize, points: r.points || 0, gift_id: r.giftId, tier: r.tier, points_status: r.pointsStatus || 'none', points_confirmed_at: r.pointsConfirmedAt || null, points_confirmed_by: r.pointsConfirmedBy || null })), { onConflict: 'id', ignoreDuplicates: true }));
  await cloudLog(c, null, 'import_from_browser', null, { records: d.records.length });
  return load();
}
