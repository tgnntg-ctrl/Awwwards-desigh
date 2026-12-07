/* ---------- shop operations shared by the storefront and the back office: order status, stock, sample data.
   Front-end only: everything lives in this browser's localStorage, like the rest of the site. ---------- */
import { ALL, byId } from './data.js';

/* order status: new -> packing -> shipping (home) or ready (pickup) -> done; or cancelled.
   An order without an explicit status moves along by age, so a demo shop still "progresses". */
export const ST = {
  new: { th: 'รับออเดอร์แล้ว', short: 'ใหม่', ic: '●' },
  packing: { th: 'กำลังแพ็ก', short: 'แพ็ก', ic: '▣' },
  shipping: { th: 'กำลังจัดส่ง', short: 'จัดส่ง', ic: '➜' },
  ready: { th: 'พร้อมรับที่ร้าน', short: 'พร้อมรับ', ic: '✓' },
  done: { th: 'สำเร็จ', short: 'สำเร็จ', ic: '✓' },
  cancelled: { th: 'ยกเลิก', short: 'ยกเลิก', ic: '✕' }
};
export const flowOf = o => o.how === 'pick' ? ['new', 'packing', 'ready', 'done'] : ['new', 'packing', 'shipping', 'done'];
export function statusKey(o, now = Date.now()) {
  if (o.st) return o.st;
  const h = (now - o.at) / 36e5;
  if (o.how === 'pick') return h < 1 ? 'new' : h < 2 ? 'packing' : h < 72 ? 'ready' : 'done';
  return h < 1 ? 'new' : h < 24 ? 'packing' : h < 48 ? 'shipping' : 'done';
}
// customer-facing wording on the cart boxes
export const statusTh = o => { const k = statusKey(o); return k === 'new' ? 'รับออเดอร์แล้ว' : k === 'packing' ? 'แพ็กแล้ว รอส่ง' : ST[k].th === 'สำเร็จ' ? (o.how === 'pick' ? 'รับของแล้ว' : 'ส่งถึงแล้ว') : ST[k].th; };

/* all orders in this browser, across every account (keys aap-orders-<phone|guest>) */
export function allOrders() {
  const out = [];
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!k || !k.startsWith('aap-orders-')) continue;
    try { (JSON.parse(localStorage.getItem(k)) || []).forEach(o => out.push({ ...o, _k: k, _who: k.slice(11) })); } catch {} }
  return out.sort((a, b) => b.at - a.at);
}
export function patchOrder(o, patch) {
  if (o._demo) { const m = demoPatches(); m[o.no] = { ...(m[o.no] || {}), ...patch }; try { sessionStorage.setItem('aap-demo-patch', JSON.stringify(m)); } catch {} return; }
  try { const l = JSON.parse(localStorage.getItem(o._k)) || [], x = l.find(y => y.no === o.no); if (x) { Object.assign(x, patch); localStorage.setItem(o._k, JSON.stringify(l)); } } catch {}
}
const demoPatches = () => { try { return JSON.parse(sessionStorage.getItem('aap-demo-patch')) || {}; } catch { return {}; } };

/* stock per SKU (product + size index). Checkout takes stock, a cancel puts it back on the shelf. */
const SK = 'aap-stock';
export const LOW = 12;
export function stock() {
  let m; try { m = JSON.parse(localStorage.getItem(SK)); } catch {}
  if (!m) { m = {}; let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    ALL.filter(p => !p._new).forEach(p => p.sizes.forEach((_, s) => { m[p.id + ':' + s] = Math.round(8 + rnd() * 110); }));
    m['senior:1'] = 6; m['bonito:0'] = 4; m['puppy:2'] = 9; try { localStorage.setItem(SK, JSON.stringify(m)); } catch {} }
  return m;
}
export function setStock(key, n) { const m = stock(); m[key] = Math.max(0, Math.min(9999, Math.round(n) || 0)); try { localStorage.setItem(SK, JSON.stringify(m)); } catch {} return m[key]; }
export function moveStock(items, sign) { const m = stock(); items.forEach(i => { const k = i.id + ':' + i.s; if (k in m) m[k] = Math.max(0, m[k] + sign * i.q); }); try { localStorage.setItem(SK, JSON.stringify(m)); } catch {} }

/* sample data so the dashboard has a shape before real orders exist. Deterministic, never written to storage,
   and always labelled "ข้อมูลตัวอย่าง" wherever it shows. */
const FN = ['สมชาย', 'สมหญิง', 'วนพล', 'กมลชนก', 'ธนากร', 'พิมพ์ชนก', 'ณัฐวุฒิ', 'อรอุมา', 'ปิยะพงษ์', 'ศิริพร', 'อนันต์', 'จิราพร', 'ภาณุ', 'สุภาวดี', 'กิตติพัฒน์', 'มณีรัตน์', 'ชยพล', 'ปวีณา', 'ธีรเดช', 'นภัสสร', 'วรวุฒิ', 'เบญจมาศ', 'ศุภชัย', 'ลลิตา', 'อภิสิทธิ์', 'ธิดารัตน์'];
const LN = ['ใจดี', 'รักสัตว์', 'มีสุข', 'ทองดี', 'ศรีสวัสดิ์', 'บุญมา', 'แสงทอง', 'วงศ์ไทย', 'พึ่งบุญ', 'สายสุข', 'เจริญผล', 'อินทร์แก้ว'];
const AREAS = [['ซอยอารีย์ 3 พญาไท กรุงเทพฯ', '10400'], ['สุขุมวิท 55 วัฒนา กรุงเทพฯ', '10110'], ['บางนา-ตราด กม. 5 บางนา กรุงเทพฯ', '10260'], ['ลาดพร้าว 71 วังทองหลาง กรุงเทพฯ', '10310'], ['รัตนาธิเบศร์ เมืองนนทบุรี', '11000'], ['พระราม 9 ห้วยขวาง กรุงเทพฯ', '10310'], ['แจ้งวัฒนะ ปากเกร็ด นนทบุรี', '11120'], ['เพชรเกษม 48 ภาษีเจริญ กรุงเทพฯ', '10160']];
const CODES = ['AAP2X15', 'NEWPAW100', 'FRIFREE', 'KIBBO8KG', 'NEKO14', 'BONITO10', 'MUNCH32', 'SENIOR25'];
const WEIGHT = { chicken: 9, salmon: 8, lamb: 5, tuna: 8, duck: 6, jerky: 7, mousse: 6, crisps: 5, beef: 4, puppy: 4, bonito: 3, senior: 3, dental: 4 };
let demoCache = null;
export function demoOrders(stores) {
  if (demoCache) return demoCache.map(o => ({ ...o, ...(demoPatches()[o.no] || {}) }));
  let r = 20251207; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
  const bag = ALL.filter(p => !p._new).flatMap(p => Array(WEIGHT[p.id] || 3).fill(p.id));
  const people = Array.from({ length: 140 }, (_, i) => ({ name: pick(FN) + ' ' + pick(LN), phone: '08' + String(10000000 + Math.floor(rnd() * 89999999)), area: pick(AREAS) }));
  const now = Date.now(), DAY = 864e5, out = [];
  for (let d = 120; d >= 0; d--) {
    const day = new Date(now - d * DAY), dow = day.getDay(), trend = 1 + (120 - d) / 120 * .6, n = Math.round((dow === 0 || dow === 6 ? 7 : 4.5) * trend * (.7 + rnd() * .6));
    for (let k = 0; k < n; k++) {
      const hr = [8, 9, 10, 11, 12, 12, 13, 15, 17, 18, 19, 19, 20, 20, 21, 21, 22][Math.floor(rnd() * 17)];
      const at0 = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hr, Math.floor(rnd() * 60)).getTime(); let at = at0;
      /* today: orders that would land later in the day are moved into the hours already passed, so "วันนี้" is never empty */
      if (at > now) { const s0 = new Date(now).setHours(0, 0, 0, 0); at = now - rnd() * Math.min(now - s0, 6 * 36e5); }
      const lines = 1 + (rnd() < .45 ? 1 : 0) + (rnd() < .18 ? 1 : 0), items = [];
      for (let j = 0; j < lines; j++) { const id = pick(bag), p = byId(id), s = rnd() < .6 ? 0 : rnd() < .7 ? 1 : Math.min(2, p.sizes.length - 1); if (items.some(x => x.id === id)) continue; items.push({ id, s: Math.min(s, p.sizes.length - 1), q: rnd() < .78 ? 1 : 2 }); }
      const sub = items.reduce((a, i) => a + byId(i.id).sizes[i.s][1] * i.q, 0), c = rnd() < .22 ? pick(CODES) : '', disc = c ? Math.round(sub * (c === 'NEWPAW100' ? 0 : .12)) + (c === 'NEWPAW100' ? 100 : 0) : 0;
      const how = rnd() < .72 ? 'home' : 'pick', ship = how === 'home' && sub - disc < 990 && c !== 'FRIFREE' ? 50 : 0, who = pick(people);
      const o = { _demo: true, _k: 'demo', _who: who.phone, no: 'AAP-' + String(100000 + out.length * 37 % 900000).slice(-6), at, items, sub, disc: Math.min(disc, sub), ship, total: sub - Math.min(disc, sub) + ship, code: c, how, store: pick(stores).id, pay: rnd() < .7 ? 'pp' : 'cod', name: who.name, phone: who.phone, addr: how === 'home' ? who.area[0] : '', zip: how === 'home' ? who.area[1] : '' };
      if (rnd() < .045 && d > 0) { o.st = 'cancelled'; o.cancelledAt = at + 20 * 6e4; }
      out.push(o);
    }
  }
  out.forEach((o, i) => o.no = 'AAP-' + String(500000 + i * 7).slice(-6));
  demoCache = out.sort((a, b) => b.at - a.at);
  return demoOrders(stores);
}
