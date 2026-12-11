/* "จำเครื่องนี้": logins kept in localStorage survive closing the tab/browser; otherwise sessionStorage (gone with the tab).
   Only session data is kept here (back-office name/role, Supabase session token) — never the PIN. */
const PREF = 'aap-remember';
export const remembered = () => { try { return localStorage.getItem(PREF) !== '0'; } catch { return false; } };
export const setRemember = on => { try { localStorage.setItem(PREF, on ? '1' : '0'); } catch {} };
export const kget = k => { try { return localStorage.getItem(k) ?? sessionStorage.getItem(k); } catch { return null; } };
export const kset = (k, v) => {
  try { const keep = remembered(); (keep ? localStorage : sessionStorage).setItem(k, v); (keep ? sessionStorage : localStorage).removeItem(k); } catch {}
};
export const kdel = k => { try { localStorage.removeItem(k); } catch {} try { sessionStorage.removeItem(k); } catch {} };
