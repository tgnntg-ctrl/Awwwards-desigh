/* Demo store: accounts, orders and wishlist live in this browser's localStorage only.
   Nothing is sent anywhere. Swap these functions for real API calls when the shop goes live. */
const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v ?? d; } catch { return d; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked: lives for this visit */ } };
const mem = {};
const read = (k, d) => (k in mem ? mem[k] : (mem[k] = get(k, d)));
const write = (k, v) => { mem[k] = v; set(k, v); };

const K = { users: "aap-users-v1", session: "aap-session-v1", orders: "aap-orders-v1", wish: "aap-wish-v1" };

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
export const phoneOk = (p) => /^0\d{8,9}$/.test(p.replace(/[\s-]/g, ""));

/* ---------- accounts ---------- */
export function currentUser() {
  const email = read(K.session, ""); if (!email) return null;
  const u = read(K.users, {})[email]; return u ? { email, ...u } : null;
}
export async function signup({ name, email, phone, pw }) {
  email = email.trim().toLowerCase();
  const users = read(K.users, {});
  if (users[email]) return { error: "อีเมลนี้สมัครไว้แล้ว ลองเข้าสู่ระบบแทนนะ" };
  users[email] = { name: name.trim(), phone: phone.trim(), hash: await hash(pw), created: Date.now(), address: null };
  write(K.users, users); write(K.session, email);
  claimGuestOrders(email);
  return { user: currentUser() };
}
export async function login({ email, pw }) {
  email = email.trim().toLowerCase();
  const u = read(K.users, {})[email];
  if (!u || u.hash !== (await hash(pw))) return { error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };
  write(K.session, email);
  claimGuestOrders(email);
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
function claimGuestOrders(email) {
  const orders = read(K.orders, []); let n = 0;
  orders.forEach((o) => { if (o.owner === "guest") { o.owner = email; n++; } });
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
