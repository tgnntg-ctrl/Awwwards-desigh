/* Demo store: accounts, orders and wishlist live in this browser's localStorage only.
   Nothing is sent anywhere. Swap these functions for real API calls when the shop goes live. */
const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v ?? d; } catch { return d; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked: lives for this visit */ } };
const mem = {};
const read = (k, d) => (k in mem ? mem[k] : (mem[k] = get(k, d)));
const write = (k, v) => { mem[k] = v; set(k, v); };

const K = { users: "aap-users-v2", session: "aap-session-v2", orders: "aap-orders-v1", wish: "aap-wish-v1" };

async function hash(pw) {
  // passwords are never stored as typed, even in the demo
  try {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("aap:" + pw));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    let h = 5381; for (const c of "aap:" + pw) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return "d" + (h >>> 0).toString(16);
  }
}

export const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
export const normPhone = (p = "") => p.replace(/\D/g, "").replace(/^66(?=\d{9}$)/, "0");
export const phoneOk = (p) => /^0\d{8,9}$/.test(normPhone(p));
/* password strength is only advice: any password is accepted */
export function pwStrength(pw = "") {
  if (!pw) return 0;
  let sc = 0;
  if (pw.length >= 8) sc++;
  if (pw.length >= 12) sc++;
  if (/\d/.test(pw) && /[a-zA-Zก-๙]/.test(pw)) sc++;
  if (/[^A-Za-z0-9ก-๙]/.test(pw) || (/[a-z]/.test(pw) && /[A-Z]/.test(pw))) sc++;
  if (/^(\d)\1*$|^(?:0?123456789?|12345|1234|password|qwerty)/i.test(pw)) sc = 0;
  return sc <= 1 ? 1 : sc === 2 ? 2 : 3; // 1 weak, 2 medium, 3 strong
}

/* ---------- accounts ---------- */
/* accounts are keyed by phone number; email is optional */
export function currentUser() {
  const id = read(K.session, ""); if (!id) return null;
  const u = read(K.users, {})[id]; return u ? { id, phone: id, ...u } : null;
}
export async function signup({ name, email = "", phone, pw }) {
  const id = normPhone(phone);
  const users = read(K.users, {});
  if (users[id]) return { error: "เบอร์นี้สมัครไว้แล้ว ลองเข้าสู่ระบบแทนนะ" };
  users[id] = { name: name.trim(), email: email.trim().toLowerCase(), hash: await hash(pw), created: Date.now(), address: null };
  write(K.users, users); write(K.session, id);
  claimGuestOrders(id);
  return { user: currentUser() };
}
export async function login({ phone, pw }) {
  const id = normPhone(phone);
  const u = read(K.users, {})[id];
  if (!u || u.hash !== (await hash(pw))) return { error: "เบอร์โทรหรือรหัสผ่านไม่ถูกต้อง" };
  write(K.session, id);
  claimGuestOrders(id);
  return { user: currentUser() };
}
export const logout = () => write(K.session, "");
export function updateUser(patch) {
  const email = read(K.session, ""); const users = read(K.users, {});
  if (!email || !users[email]) return;
  users[email] = { ...users[email], ...patch }; write(K.users, users);
}

/* ---------- orders ---------- */
const owner = () => read(K.session, "") || "guest";
export function placeOrder(o) {
  const orders = read(K.orders, []);
  const id = "AAP-" + Date.now().toString(36).slice(-5).toUpperCase() + Math.floor(Math.random() * 90 + 10);
  const order = { ...o, id, owner: owner(), at: Date.now(), status: o.pay === "qr" || o.pay === "bank" ? "pending" : "paid" };
  orders.unshift(order); write(K.orders, orders);
  return order;
}
export const myOrders = () => read(K.orders, []).filter((o) => o.owner === owner());
export const orderById = (id) => read(K.orders, []).find((o) => o.id === id);
export function setOrderStatus(id, status) {
  const orders = read(K.orders, []); const o = orders.find((x) => x.id === id);
  if (o) { o.status = status; write(K.orders, orders); }
}
function claimGuestOrders(id) {
  const orders = read(K.orders, []); let n = 0;
  orders.forEach((o) => { if (o.owner === "guest") { o.owner = id; n++; } });
  if (n) write(K.orders, orders);
}

/* ---------- wishlist (works without an account) ---------- */
export const wishlist = () => read(K.wish, []);
export const inWish = (id) => wishlist().includes(id);
export function toggleWish(id) {
  const w = wishlist(); const i = w.indexOf(id);
  i < 0 ? w.unshift(id) : w.splice(i, 1);
  write(K.wish, [...w]); return i < 0;
}

/* ---------- recently viewed ---------- */
const K2 = { recent: "aap-recent-v1", cmp: "aap-compare-v1", rev: "aap-reviews-v1", notify: "aap-notify-v1", consent: "aap-consent-v1", searches: "aap-searches-v1" };
export const recent = () => read(K2.recent, []);
export function pushRecent(id) { write(K2.recent, [id, ...recent().filter((x) => x !== id)].slice(0, 8)); }
export const clearRecent = () => write(K2.recent, []);

/* ---------- recent search words ---------- */
export const searches = () => read(K2.searches, []);
export function pushSearch(q) { q = q.trim(); if (q.length < 2) return; write(K2.searches, [q, ...searches().filter((x) => x !== q)].slice(0, 6)); }
export const clearSearches = () => write(K2.searches, []);

/* ---------- compare (up to 3) ---------- */
export const CMP_MAX = 3;
export const compareList = () => read(K2.cmp, []);
export const inCompare = (id) => compareList().includes(id);
export function toggleCompare(id) {
  const c = compareList(); const i = c.indexOf(id);
  if (i >= 0) { c.splice(i, 1); write(K2.cmp, [...c]); return { on: false }; }
  if (c.length >= CMP_MAX) return { full: true };
  write(K2.cmp, [...c, id]); return { on: true };
}
export const clearCompare = () => write(K2.cmp, []);

/* ---------- reviews written in this browser (only after buying) ---------- */
export const hasBought = (pid) => myOrders().some((o) => (o.items || []).some((i) => i.id === pid));
export const myReviews = (pid) => (read(K2.rev, {})[pid] || []);
export function addReview(pid, r) {
  const all = read(K2.rev, {}); all[pid] = [{ ...r, at: Date.now(), owner: owner() }, ...(all[pid] || [])];
  write(K2.rev, { ...all });
}

/* ---------- back-in-stock alerts (stored locally; a real shop would email) ---------- */
export const notifyFor = (pid) => (read(K2.notify, {})[pid] || "");
export function setNotify(pid, email) { const all = read(K2.notify, {}); all[pid] = email; write(K2.notify, { ...all }); }

/* ---------- cookie consent (PDPA) ---------- */
export const consent = () => read(K2.consent, null);
export const setConsent = (c) => write(K2.consent, { ...c, necessary: true, at: Date.now() });
