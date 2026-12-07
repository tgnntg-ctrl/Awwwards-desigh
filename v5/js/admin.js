/* ---------- back office (staff only). Hidden entry: tap the paw in the header logo 5 times -> warp -> staff login.
   Front-end demo: staff PIN check, orders and stock all live in this browser. Charts are hand-made SVG/HTML in the
   site's brutalist style (black outlines, hard shadows), every chart has a hover tooltip and a table view. ---------- */
import { PRODUCTS, BRANDS, byId, brandById, brandOf, baht } from './data.js';
import { thumb } from './gl.js';
import { RM, esc, toast } from './main.js';
import { STORES } from './stores.js';
import { PROMOS } from './promos.js';
import { ST, flowOf, statusKey, allOrders, patchOrder, stock, setStock, moveStock, LOW, demoOrders } from './ops.js';
import { xlsx, download } from './xlsx.js';
import { MAIN, resolve, openCal, iso, addD } from './cal.js';

/* ---------- staff session ---------- */
const AK = 'aap-admin', STAFF = { admin: { name: 'ผู้จัดการร้าน', role: 'ผู้จัดการ', h: '8a958610d5aff60c2874e14d9a07226c6561aa4acb237aa333fca9723e7b0135' } };
const session = () => { try { const s = JSON.parse(sessionStorage.getItem(AK)); return s && s.exp > Date.now() ? s : null; } catch { return null; } };
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');

/* chart palette: brand hues stepped down so they pass the contrast/CVD checks on white (validated), always outlined */
const BC = { aap: '#D9971A', kibbo: '#E0583C', neko: '#3A9BDB', muncho: '#E86FA8', pawlab: '#8F70E0' };
const CH = { home: '#E0583C', pick: '#3A9BDB', pp: '#3A9BDB', cod: '#D9971A' };
const DAY = 864e5, num = n => n.toLocaleString('th-TH'), pct = n => (n * 100).toFixed(1) + '%';
const thD = t => new Date(t).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
const thDT = t => new Date(t).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const nice = v => { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; };
const short = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(Math.round(n));
const pill = o => { const k = statusKey(o); return `<span class="ast ast--${k}"><i aria-hidden="true">${ST[k].ic}</i>${ST[k].short}</span>`; };
const TABS = [['dash', 'ภาพรวม', 'M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z'], ['orders', 'ออเดอร์', 'M4 7h16M4 12h16M4 17h10'], ['stock', 'สต็อก', 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8'], ['customers', 'ลูกค้า', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 11a3 3 0 1 0 0-6M22 21a6 6 0 0 0-4-5.6'], ['promos', 'โปรโมชั่น', 'M20 12l-8 8-9-9V3h8zM7.5 7.5h.01'], ['report', 'รายงาน', 'M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h8']];
const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ---------- easter egg: 5 taps on the logo paw, then a warp into the back office ---------- */
export function staffEgg() {
  const paw = document.querySelector('.logo svg'); if (!paw) return; let n = 0, t = 0;
  paw.style.cursor = 'pointer';
  paw.addEventListener('click', e => {
    const now = performance.now(); n = now - t < 900 ? n + 1 : 1; t = now;
    if (!RM) paw.animate([{ transform: 'rotate(0) scale(1)' }, { transform: `rotate(${n % 2 ? -18 : 18}deg) scale(${1 + n * .06})` }, { transform: 'rotate(0) scale(1)' }], { duration: 260, easing: 'cubic-bezier(.3,1.6,.6,1)' });
    if (n < 5) return; n = 0; e.preventDefault(); e.stopPropagation(); warp();
  }, true);
}
function warp() {
  if (document.querySelector('.warp')) return;
  const w = document.createElement('div'); w.className = 'warp'; w.setAttribute('aria-hidden', 'true');
  w.innerHTML = `<div class="warp__rings"></div><div class="warp__sign"><b class="disp">STAFF ONLY</b><span>กำลังวาร์ปไปหลังร้าน…</span></div>`;
  document.body.appendChild(w); requestAnimationFrame(() => w.classList.add('on'));
  setTimeout(() => { location.hash = 'admin'; }, RM ? 50 : 820);
  setTimeout(() => { w.classList.add('out'); setTimeout(() => w.remove(), 500); }, RM ? 200 : 1350);
}

/* ---------- mount ---------- */
export function mountAdmin(app, tab = 'dash') {
  document.body.classList.add('is-admin');
  let st = { tab, rng: (() => { try { return JSON.parse(sessionStorage.getItem('aap-admin-rng')) || { k: '30' }; } catch { return { k: '30' }; } })(), demo: localStorage.getItem('aap-admin-demo') !== '0', q: '', f: 'all', more: 40, sq: '', sf: 'all', cq: '' }, drawer = null, ro = null, onKey = null;
  const data = () => [...allOrders(), ...(st.demo ? demoOrders(STORES) : [])].sort((a, b) => b.at - a.at);
  const oldest = l => l.length ? Math.min(...l.map(o => o.at)) : Date.now();
  const win = (l = data()) => resolve(st.rng, oldest(l));
  const inW = (l, w) => l.filter(o => o.at >= w.a && o.at < w.b);
  const setRng = r => { st.rng = r; st.more = 40; sessionStorage.setItem('aap-admin-rng', JSON.stringify(r)); view(); };

  function gate() {
    app.innerHTML = `<section class="adg"><div class="adg__stripes" aria-hidden="true"></div>
      <form class="adg__card" id="adgF" novalidate autocomplete="off">
        <p class="adg__k disp">STAFF ONLY · หลังร้าน</p><h1 class="adg__h disp">BACK<br>OFFICE</h1>
        <label for="adgU">ชื่อผู้ใช้พนักงาน</label><input id="adgU" name="u" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="เช่น admin">
        <label for="adgP0">รหัส PIN 6 หลัก</label>
        <div class="adg__pin" id="adgPin" role="group" aria-label="รหัส PIN 6 หลัก">${Array.from({ length: 6 }, (_, i) => `<input id="adgP${i}" inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="${i ? 'off' : 'one-time-code'}" aria-label="หลักที่ ${i + 1}">`).join('')}</div>
        <p class="adg__err" id="adgE" role="alert"></p>
        <button class="adg__go" id="adgGo" type="submit">เข้าหลังร้าน <span aria-hidden="true">→</span></button>
        <a class="adg__back" href="#home">← กลับหน้าร้าน</a>
      </form></section>`;
    const pins = [...app.querySelectorAll('.adg__pin input')], err = app.querySelector('#adgE'), u = app.querySelector('#adgU');
    pins.forEach((p, i) => {
      p.addEventListener('input', () => { p.value = p.value.replace(/\D/g, '').slice(-1); if (p.value && i < 5) pins[i + 1].focus(); if (pins.every(x => x.value)) app.querySelector('#adgF').requestSubmit(); });
      p.addEventListener('keydown', e => { if (e.key === 'Backspace' && !p.value && i) pins[i - 1].focus(); });
      p.addEventListener('paste', e => { const v = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); if (!v) return; e.preventDefault(); v.split('').forEach((c, k) => pins[k] && (pins[k].value = c)); pins[Math.min(5, v.length)].focus(); if (v.length === 6) app.querySelector('#adgF').requestSubmit(); });
    });
    setTimeout(() => u.focus({ preventScroll: true }), 350);
    app.querySelector('#adgF').onsubmit = async e => {
      e.preventDefault(); const lock = +(sessionStorage.getItem('aap-admin-lock') || 0);
      if (lock > Date.now()) { err.textContent = `ใส่ผิดหลายครั้ง รออีก ${Math.ceil((lock - Date.now()) / 1000)} วินาทีแล้วลองใหม่`; return; }
      const name = u.value.trim().toLowerCase(), pin = pins.map(p => p.value).join('');
      if (!name) { err.textContent = 'กรอกชื่อผู้ใช้พนักงานก่อน'; u.focus(); return; }
      if (pin.length < 6) { err.textContent = 'กรอกรหัส PIN ให้ครบ 6 หลัก'; pins.find(p => !p.value).focus(); return; }
      const s = STAFF[name];
      if (!s || await sha(`aap-staff:${name}:${pin}`) !== s.h) {
        const n = +(sessionStorage.getItem('aap-admin-fail') || 0) + 1; sessionStorage.setItem('aap-admin-fail', n);
        if (n >= 5) { sessionStorage.setItem('aap-admin-lock', Date.now() + 30e3); sessionStorage.setItem('aap-admin-fail', 0); }
        err.textContent = n >= 5 ? 'ใส่ผิด 5 ครั้ง ล็อกไว้ 30 วินาที' : `ชื่อผู้ใช้หรือ PIN ไม่ถูกต้อง (เหลืออีก ${5 - n} ครั้ง)`;
        pins.forEach(p => p.value = ''); pins[0].focus();
        if (!RM) app.querySelector('.adg__card').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'translateX(0)' }], { duration: 260 });
        return;
      }
      sessionStorage.setItem('aap-admin-fail', 0);
      sessionStorage.setItem(AK, JSON.stringify({ u: name, name: s.name, role: s.role, exp: Date.now() + 8 * 36e5 }));
      shell();
    };
  }

  function shell() {
    const s = session();
    app.innerHTML = `<section class="adm" id="adm">
      <header class="adm__top"><a class="adm__logo" href="#admin"><svg viewBox="0 0 40 40" aria-hidden="true"><g fill="currentColor"><ellipse cx="20" cy="26" rx="7" ry="6"/><circle cx="10" cy="17" r="3.6"/><circle cx="16" cy="10" r="3.6"/><circle cx="24" cy="10" r="3.6"/><circle cx="30" cy="17" r="3.6"/></g></svg><span class="disp">ALLABOUTPET</span><b class="disp">STAFF</b></a>
        <span class="adm__who"><i aria-hidden="true">${esc(s.name.slice(0, 1))}</i><span>${esc(s.name)}<small>${esc(s.role)}</small></span></span>
        <a class="adm__shop" href="#home">หน้าร้าน ↗</a><button type="button" class="adm__out" id="admOut">ออกจากระบบ</button></header>
      <nav class="adm__nav" aria-label="เมนูหลังร้าน">${TABS.map(([k, l, d]) => `<a href="#admin${k === 'dash' ? '' : '-' + k}" data-t="${k}">${ic(d)}<span>${l}</span></a>`).join('')}</nav>
      <div class="adm__main" id="admMain" tabindex="-1"></div>
      <div class="adm__tip" id="admTip" role="tooltip" hidden></div>
    </section>`;
    app.querySelector('#admOut').onclick = () => { sessionStorage.removeItem(AK); toast('ออกจากหลังร้านแล้ว'); gate(); };
    ro = new ResizeObserver(() => { clearTimeout(ro._t); ro._t = setTimeout(() => app.querySelectorAll('[data-chart]').forEach(drawChart), 120); });
    ro.observe(app.querySelector('#admMain'));
    view();
  }
  const M = () => app.querySelector('#admMain');
  function view() {
    if (!session()) return gate();
    closeDrawer(true);
    app.querySelectorAll('.adm__nav a').forEach(a => a.classList.toggle('on', a.dataset.t === st.tab));
    app.querySelectorAll('.adm__nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.t === st.tab));
    ({ dash, orders, stock: stockV, customers, promos, report })[st.tab]?.();
    M().scrollTop = 0; window.scrollTo(0, 0);
  }

  /* ---------- shared bits ---------- */
  /* date filter: the four everyday presets as one clear row + "กำหนดเอง" opening the calendar; a line under it says exactly which days are counted */
  const rangeBar = (w = win()) => { const main = MAIN.some(([k]) => k === st.rng.k);
    return `<div class="rng"><div class="rng__seg" role="group" aria-label="ช่วงเวลา">${MAIN.map(([k, l]) => `<button type="button" data-rng="${k}" aria-pressed="${st.rng.k === k}">${l}</button>`).join('')}<button type="button" class="rng__cal" data-cal aria-pressed="${!main}" aria-haspopup="dialog">${ic('M4 6h16v14H4zM4 10h16M8 3v5M16 3v5')}<span>${main ? 'กำหนดเอง' : w.k === 'custom' ? 'กำหนดเอง' : w.name}</span></button></div>
      <p class="rng__now">${ic('M4 6h16v14H4zM4 10h16M8 3v5M16 3v5')}<b>${w.text}</b><span>${w.days} วัน</span>${w.prev ? `<small>เทียบกับ ${w.ptext}</small>` : ''}</p></div>`; };
  const demoNote = () => st.demo ? `<p class="adm__demo"><b>ข้อมูลตัวอย่าง</b> รวมออเดอร์ตัวอย่าง ~120 วันไว้ให้เห็นภาพ ออเดอร์จริงจากหน้าร้านมีป้าย "จริง" <label class="sw"><input type="checkbox" data-demo checked><span></span>แสดงข้อมูลตัวอย่าง</label></p>`
    : `<p class="adm__demo off">แสดงเฉพาะออเดอร์จริงในเบราว์เซอร์นี้ <label class="sw"><input type="checkbox" data-demo><span></span>แสดงข้อมูลตัวอย่าง</label></p>`;
  const bar = (title, extra = '') => `<div class="adm__bar"><h1 class="adm__h disp">${title}</h1>${extra}</div>`;
  const card = (id, title, sub, opts = '') => `<article class="acard ${opts}" id="c-${id}"><header class="acard__hd"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button type="button" class="acard__tb" data-table="${id}" aria-pressed="false">ตาราง</button></header><div class="acard__bd" data-chart="${id}"></div></article>`;
  const charts = {};
  function wire() {
    M().querySelectorAll('[data-rng]').forEach(b => b.onclick = () => setRng({ k: b.dataset.rng }));
    M().querySelectorAll('[data-cal]').forEach(b => b.onclick = () => openCal({ range: st.rng, oldest: oldest(data()), onApply: setRng }));
    M().querySelectorAll('[data-demo]').forEach(b => b.onchange = () => { st.demo = b.checked; localStorage.setItem('aap-admin-demo', st.demo ? '1' : '0'); view(); });
    M().querySelectorAll('[data-table]').forEach(b => b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.textContent = on ? 'กราฟ' : 'ตาราง'; drawChart(M().querySelector(`[data-chart="${b.dataset.table}"]`)); });
    M().querySelectorAll('[data-chart]').forEach(drawChart);
  }
  function drawChart(el) {
    const c = charts[el.dataset.chart]; if (!c) return;
    const tbl = M().querySelector(`[data-table="${el.dataset.chart}"]`)?.getAttribute('aria-pressed') === 'true';
    if (tbl) { el.innerHTML = `<div class="atbl-wrap"><table class="atbl"><thead><tr>${c.table.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${c.table.rows.map(r => `<tr>${r.map((v, i) => `<td${i ? ' class="n"' : ''}>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; return; }
    c.draw(el);
  }
  const tip = () => app.querySelector('#admTip');
  function showTip(html, x, y) { const t = tip(); t.innerHTML = html; t.hidden = false; const r = t.getBoundingClientRect(), W = innerWidth; t.style.left = Math.max(8, Math.min(W - r.width - 8, x - r.width / 2)) + 'px'; t.style.top = Math.max(8, y - r.height - 14) + 'px'; }
  const hideTip = () => { const t = tip(); if (t) t.hidden = true; };

  /* line chart: one series over time, crosshair + tooltip */
  function lineChart(pts, fmt, label, lab = thD, tlab = thD) {
    return el => {
      const W = Math.max(280, el.clientWidth), H = W < 520 ? 200 : 250, L = 46, R = 12, T = 14, B = 28, iw = W - L - R, ih = H - T - B;
      const max = nice(Math.max(1, ...pts.map(p => p.y)) * 1.1), x = i => L + (pts.length < 2 ? iw / 2 : i / (pts.length - 1) * iw), y = v => T + ih - v / max * ih;
      const ticks = [0, .25, .5, .75, 1].map(f => f * max), step = Math.ceil(pts.length / (W < 520 ? 4 : 7));
      const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.y).toFixed(1)}`).join('');
      el.innerHTML = `<svg class="ach" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}">
        ${ticks.map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="g"/><text x="${L - 8}" y="${y(v) + 4}" class="yt">${short(v)}</text>`).join('')}
        ${pts.map((p, i) => i % step === 0 || i === pts.length - 1 ? `<text x="${x(i)}" y="${H - 8}" class="xt">${lab(p.t)}</text>` : '').join('')}
        <path d="${line}L${x(pts.length - 1)},${T + ih}L${x(0)},${T + ih}Z" class="ar"/><path d="${line}" class="ln"/>
        <line class="cx" y1="${T}" y2="${T + ih}" x1="0" x2="0" style="opacity:0"/><circle class="dot" r="6" cx="-20" cy="-20" style="opacity:0"/>
        <rect x="${L}" y="${T}" width="${iw}" height="${ih}" fill="transparent" class="hit"/></svg>`;
      const svg = el.querySelector('svg'), cx = svg.querySelector('.cx'), dot = svg.querySelector('.dot');
      const move = e => { const r = svg.getBoundingClientRect(), mx = (e.clientX - r.left) * W / r.width, i = Math.max(0, Math.min(pts.length - 1, Math.round((mx - L) / iw * (pts.length - 1)))), p = pts[i];
        cx.setAttribute('x1', x(i)); cx.setAttribute('x2', x(i)); cx.style.opacity = 1; dot.style.opacity = 1; dot.setAttribute("cx", x(i)); dot.setAttribute('cy', y(p.y));
        showTip(`<b>${tlab(p.t)}</b>${fmt(p.y)}${p.n != null ? `<small>${p.n} ออเดอร์</small>` : ''}`, r.left + x(i) * r.width / W, r.top + y(p.y) * r.height / H); };
      svg.querySelector('.hit').addEventListener('pointermove', move); svg.querySelector('.hit').addEventListener('pointerdown', move);
      svg.querySelector('.hit').addEventListener('pointerleave', () => { cx.style.opacity = 0; dot.style.opacity = 0; hideTip(); });
    };
  }
  /* horizontal bars (HTML): label, outlined bar, value; hover tooltip */
  function hbars(rows, fmt) {
    return el => { const max = Math.max(1, ...rows.map(r => r.v));
      el.innerHTML = `<ul class="hb">${rows.map((r, i) => `<li data-i="${i}" tabindex="0">${r.img ? `<img src="${r.img}" alt="">` : ''}<span class="hb__l">${esc(r.l)}${r.s ? `<small>${esc(r.s)}</small>` : ''}</span><span class="hb__t"><i style="width:${Math.max(1.5, r.v / max * 100)}%;--c:${r.c || '#000'}"></i></span><b class="hb__v">${fmt(r.v)}</b></li>`).join('')}</ul>`;
      el.querySelectorAll('li').forEach(li => { const r = rows[+li.dataset.i]; const on = () => { const b = li.getBoundingClientRect(); showTip(`<b>${esc(r.l)}</b>${fmt(r.v)}${r.tip ? `<small>${r.tip}</small>` : ''}`, b.left + b.width / 2, b.top); };
        li.addEventListener('pointerenter', on); li.addEventListener('focus', on); li.addEventListener('pointerleave', hideTip); li.addEventListener('blur', hideTip); }); };
  }
  /* 100% stacked bar(s) with legend + direct labels */
  function stack(groups) {
    return el => { el.innerHTML = groups.map(g => { const tot = g.parts.reduce((a, p) => a + p.v, 0) || 1;
      return `<div class="astk"><p class="astk__t">${g.t}</p><div class="astk__bar">${g.parts.map(p => `<i style="flex:${Math.max(p.v, .0001)};--c:${p.c}" data-tip="${esc(p.l)}|${num(p.v)} ออเดอร์ · ${pct(p.v / tot)}"><span>${p.v / tot > .12 ? pct(p.v / tot) : ''}</span></i>`).join('')}</div>
        <ul class="lg">${g.parts.map(p => `<li><i style="--c:${p.c}"></i>${p.l} <b>${num(p.v)}</b></li>`).join('')}</ul></div>`; }).join('');
      el.querySelectorAll('[data-tip]').forEach(i => { i.addEventListener('pointerenter', () => { const [a, b] = i.dataset.tip.split('|'), r = i.getBoundingClientRect(); showTip(`<b>${a}</b>${b}`, r.left + r.width / 2, r.top); }); i.addEventListener('pointerleave', hideTip); }); };
  }
  /* columns: 24 hours */
  function cols(vals, labelOf, fmt) {
    return el => { const W = Math.max(280, el.clientWidth), H = 190, L = 34, B = 26, T = 10, iw = W - L - 6, ih = H - T - B, max = nice(Math.max(1, ...vals) * 1.1), bw = iw / vals.length;
      el.innerHTML = `<svg class="ach" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="ออเดอร์ตามชั่วโมง">
        ${[0, .5, 1].map(f => `<line x1="${L}" x2="${W - 6}" y1="${T + ih - f * ih}" y2="${T + ih - f * ih}" class="g"/><text x="${L - 6}" y="${T + ih - f * ih + 4}" class="yt">${short(f * max)}</text>`).join('')}
        ${vals.map((v, i) => { const h = v / max * ih; return `<rect class="col" data-i="${i}" x="${L + i * bw + 1.5}" y="${T + ih - h}" width="${Math.max(2, bw - 3)}" height="${Math.max(0, h)}" rx="2"/>${i % (W < 520 ? 6 : 3) === 0 ? `<text x="${L + i * bw + bw / 2}" y="${H - 8}" class="xt">${labelOf(i)}</text>` : ''}<rect class="hitc" data-i="${i}" x="${L + i * bw}" y="${T}" width="${bw}" height="${ih}" fill="transparent"/>`; }).join('')}</svg>`;
      el.querySelectorAll('.hitc').forEach(h => { const i = +h.dataset.i; const on = () => { const r = h.getBoundingClientRect(); el.querySelectorAll('.col').forEach(c => c.classList.toggle('dim', +c.dataset.i !== i)); showTip(`<b>${labelOf(i)}–${labelOf(i + 1)}</b>${fmt(vals[i])}`, r.left + r.width / 2, r.top + r.height - vals[i] / max * ih); };
        h.addEventListener('pointerenter', on); h.addEventListener('pointerdown', on); h.addEventListener('pointerleave', () => { el.querySelectorAll('.col').forEach(c => c.classList.remove('dim')); hideTip(); }); }); };
  }

  /* ---------- metrics ---------- */
  const live = l => l.filter(o => statusKey(o) !== 'cancelled');
  function metrics(l) { const ok = live(l), rev = ok.reduce((a, o) => a + o.total, 0), cust = new Set(ok.map(o => o.phone || o._who)).size;
    return { rev, n: ok.length, aov: ok.length ? rev / ok.length : 0, cust, cancel: l.length ? (l.length - ok.length) / l.length : 0, units: ok.reduce((a, o) => a + o.items.reduce((b, i) => b + i.q, 0), 0) }; }
  const delta = (a, b, inv = false) => { if (!b) return '<span class="dl">—</span>'; const d = (a - b) / b, up = d >= 0, good = inv ? !up : up; return `<span class="dl ${good ? 'dl--up' : 'dl--dn'}">${up ? '▲' : '▼'} ${Math.abs(d * 100).toFixed(1)}%<small> เทียบช่วงก่อน</small></span>`; };

  /* ---------- dashboard ---------- */
  function dash() {
    const all = data(), w = win(all), cur = inW(all, w), prev = w.prev ? inW(all, w.prev) : [], m = metrics(cur), p = metrics(prev), ok = live(cur), cmp = !!w.prev;
    // daily revenue
    /* one or two days -> hourly points, otherwise daily */
    const hourly = w.days <= 2, stepT = t => hourly ? t + 36e5 : addD(t, 1), pts = [];
    for (let t = w.a; t < w.b && t <= w.end; t = stepT(t)) { const e = stepT(t), l = ok.filter(o => o.at >= t && o.at < e); pts.push({ t, y: l.reduce((a, o) => a + o.total, 0), n: l.length }); }
    const brand = BRANDS.map(b => { const v = ok.reduce((a, o) => a + o.items.filter(i => byId(i.id).brand === b.id).reduce((s, i) => s + byId(i.id).sizes[i.s][1] * i.q, 0), 0); return { l: b.name, v, c: BC[b.id], tip: b.th }; }).sort((a, b) => b.v - a.v);
    const prodMap = {}; ok.forEach(o => o.items.forEach(i => { const k = i.id; prodMap[k] = prodMap[k] || { q: 0, v: 0 }; prodMap[k].q += i.q; prodMap[k].v += byId(i.id).sizes[i.s][1] * i.q; }));
    const top = Object.entries(prodMap).sort((a, b) => b[1].v - a[1].v).slice(0, 5).map(([id, x]) => ({ l: byId(id).th, s: `${num(x.q)} ชิ้น`, v: x.v, c: BC[byId(id).brand], img: thumb(id), tip: `${num(x.q)} ชิ้น` }));
    const hrs = Array(24).fill(0); ok.forEach(o => hrs[new Date(o.at).getHours()]++);
    const storeRows = STORES.map(s => { const l = ok.filter(o => o.store === s.id); return { l: s.th, s: `${num(l.length)} ออเดอร์`, v: l.reduce((a, o) => a + o.total, 0), c: '#000', tip: `${num(l.filter(o => o.how === 'pick').length)} รับที่ร้าน · ${num(l.filter(o => o.how === 'home').length)} ส่งจากสาขา` }; }).sort((a, b) => b.v - a.v);
    const sk = stock(), low = PRODUCTS.flatMap(pr => pr.sizes.map((z, s) => ({ pr, s, z, q: sk[pr.id + ':' + s] ?? 0 }))).filter(x => x.q <= LOW).sort((a, b) => a.q - b.q);
    const homeN = ok.filter(o => o.how === 'home').length, pickN = ok.length - homeN, ppN = ok.filter(o => o.pay === 'pp').length;
    const lab = hourly ? (t => new Date(t).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })) : thD;
    charts.rev = { draw: lineChart(pts, v => baht(v), hourly ? 'ยอดขายรายชั่วโมง' : 'ยอดขายรายวัน', lab, hourly ? (t => thD(t) + ' ' + lab(t)) : thD), table: { head: [hourly ? 'เวลา' : 'วันที่', 'ยอดขาย', 'ออเดอร์'], rows: pts.slice().reverse().map(p => [hourly ? thD(p.t) + ' ' + lab(p.t) : thD(p.t), baht(p.y), num(p.n)]) } };
    charts.brand = { draw: hbars(brand, baht), table: { head: ['แบรนด์', 'ยอดขาย'], rows: brand.map(r => [r.l, baht(r.v)]) } };
    charts.mix = { draw: stack([{ t: 'ช่องทางรับของ', parts: [{ l: 'ส่งถึงบ้าน', v: homeN, c: CH.home }, { l: 'รับที่ร้าน', v: pickN, c: CH.pick }] }, { t: 'การชำระเงิน', parts: [{ l: 'พร้อมเพย์', v: ppN, c: CH.pp }, { l: 'ปลายทาง / ที่ร้าน', v: ok.length - ppN, c: CH.cod }] }]), table: { head: ['ประเภท', 'ออเดอร์', 'สัดส่วน'], rows: [['ส่งถึงบ้าน', num(homeN), pct(homeN / (ok.length || 1))], ['รับที่ร้าน', num(pickN), pct(pickN / (ok.length || 1))], ['พร้อมเพย์', num(ppN), pct(ppN / (ok.length || 1))], ['ปลายทาง / ที่ร้าน', num(ok.length - ppN), pct((ok.length - ppN) / (ok.length || 1))]] } };
    charts.top = { draw: hbars(top, baht), table: { head: ['สินค้า', 'ชิ้น', 'ยอดขาย'], rows: top.map(r => [r.l, r.s, baht(r.v)]) } };
    charts.hrs = { draw: cols(hrs, i => String(i % 24).padStart(2, '0') + ':00', v => `${num(v)} ออเดอร์`), table: { head: ['ชั่วโมง', 'ออเดอร์'], rows: hrs.map((v, i) => [String(i).padStart(2, '0') + ':00', num(v)]) } };
    charts.store = { draw: hbars(storeRows, baht), table: { head: ['สาขา', 'ออเดอร์', 'ยอดขาย'], rows: storeRows.map(r => [r.l, r.s, baht(r.v)]) } };
    M().innerHTML = bar('ภาพรวม', `<div class="adm__tools"><button type="button" class="abtn y" data-go="report">${ic('M12 3v12M7 10l5 5 5-5M4 21h16')}Excel</button></div>`) + rangeBar(w) + demoNote() + `
      <div class="kpis">
        <div class="kpi big"><span>ยอดขายสุทธิ</span><b class="disp">${baht(Math.round(m.rev))}</b>${cmp ? delta(m.rev, p.rev) : ''}</div>
        <div class="kpi"><span>ออเดอร์</span><b class="disp">${num(m.n)}</b>${cmp ? delta(m.n, p.n) : ''}</div>
        <div class="kpi"><span>เฉลี่ยต่อบิล</span><b class="disp">${baht(Math.round(m.aov))}</b>${cmp ? delta(m.aov, p.aov) : ''}</div>
        <div class="kpi"><span>ลูกค้า</span><b class="disp">${num(m.cust)}</b>${cmp ? delta(m.cust, p.cust) : ''}</div>
        <div class="kpi"><span>อัตรายกเลิก</span><b class="disp">${pct(m.cancel)}</b>${cmp ? delta(m.cancel, p.cancel, true) : ''}</div>
      </div>
      <div class="agrid">
        ${card('rev', hourly ? 'ยอดขายรายชั่วโมง' : 'ยอดขายรายวัน', `${w.text} · แตะหรือชี้ที่กราฟเพื่อดูตัวเลข`, 'w2')}
        ${card('brand', 'ยอดขายตามแบรนด์', 'ยอดสินค้าก่อนหักส่วนลด')}
        ${card('mix', 'ช่องทาง & การจ่ายเงิน', 'สัดส่วนจากจำนวนออเดอร์')}
        ${card('top', 'สินค้าขายดี 5 อันดับ', 'เรียงตามยอดขาย')}
        ${card('hrs', 'ลูกค้าสั่งช่วงไหน', 'จำนวนออเดอร์ตามชั่วโมง')}
        ${card('store', 'ยอดขายตามสาขา', 'รับที่ร้าน + ส่งจากสาขา')}
        <article class="acard"><header class="acard__hd"><div><h2>สต็อกใกล้หมด</h2><p>เหลือไม่เกิน ${LOW} ชิ้น</p></div><button type="button" class="acard__tb" data-go="stock">จัดการ</button></header>
          <ul class="alist">${low.length ? low.slice(0, 6).map(x => `<li><img src="${thumb(x.pr.id)}" alt=""><span>${esc(x.pr.th)}<small>${esc(x.z[0])}</small></span><b class="${x.q ? 'lowq' : 'zero'}">${x.q ? `เหลือ ${x.q}` : 'หมด'}</b></li>`).join('') : '<li class="empty">สต็อกพอทุกตัว</li>'}</ul></article>
        <article class="acard w2"><header class="acard__hd"><div><h2>ออเดอร์ล่าสุด</h2><p>แตะเพื่อดูรายละเอียดและเปลี่ยนสถานะ</p></div><button type="button" class="acard__tb" data-go="orders">ดูทั้งหมด</button></header>
          <div class="orows">${all.slice(0, 6).map(orow).join('') || '<p class="empty">ยังไม่มีออเดอร์</p>'}</div></article>
      </div>`;
    wire(); wireRows();
  }
  function wireGo() { M().querySelectorAll('[data-go]').forEach(b => b.onclick = () => { location.hash = 'admin-' + b.dataset.go; }); }

  /* ---------- orders ---------- */
  const orow = o => `<button type="button" class="orow" data-no="${o.no}"><span class="orow__no">#${o.no}${o._demo ? '' : ' <em class="real">จริง</em>'}</span><span class="orow__d">${thDT(o.at)}</span><span class="orow__c">${esc(o.name || '-')}<small>${o.how === 'pick' ? 'รับที่' + (STORES.find(s => s.id === o.store)?.th.replace('สาขา', '') || 'ร้าน') : 'ส่งถึงบ้าน'} · ${o.items.reduce((a, i) => a + i.q, 0)} ชิ้น</small></span><b class="orow__t">${baht(o.total)}</b>${pill(o)}<span class="orow__go" aria-hidden="true">›</span></button>`;
  function wireRows() { wireGo(); M().querySelectorAll('.orow').forEach(b => b.onclick = () => openDrawer(b.dataset.no)); }
  function orders() {
    const all = inW(data(), win()), q = st.q.trim().toLowerCase();
    const groups = [['all', 'ทั้งหมด'], ['new', 'ใหม่'], ['packing', 'กำลังแพ็ก'], ['shipping', 'จัดส่ง'], ['ready', 'พร้อมรับ'], ['done', 'สำเร็จ'], ['cancelled', 'ยกเลิก']];
    const cnt = k => k === 'all' ? all.length : all.filter(o => statusKey(o) === k).length;
    let l = st.f === 'all' ? all : all.filter(o => statusKey(o) === st.f);
    if (q) l = l.filter(o => o.no.toLowerCase().includes(q) || (o.name || '').toLowerCase().includes(q) || (o.phone || o._who || '').includes(q.replace(/\D/g, '') || '¤'));
    M().innerHTML = bar('ออเดอร์') + rangeBar() + demoNote() + `
      <div class="ofil"><label class="sr" for="oq">ค้นหาออเดอร์</label><input id="oq" type="search" placeholder="ค้นหาเลขออเดอร์ ชื่อ หรือเบอร์" value="${esc(st.q)}" autocomplete="off">
        <div class="chipsx" role="group" aria-label="กรองตามสถานะ">${groups.map(([k, lb]) => `<button type="button" data-f="${k}" aria-pressed="${st.f === k}">${lb}<b>${num(cnt(k))}</b></button>`).join('')}</div></div>
      <p class="adm__cnt" aria-live="polite">${num(l.length)} ออเดอร์ · ยอดรวม ${baht(live(l).reduce((a, o) => a + o.total, 0))}</p>
      <div class="orows orows--full"><div class="orows__hd" aria-hidden="true"><span>เลขที่</span><span>วันเวลา</span><span>ลูกค้า</span><span>ยอด</span><span>สถานะ</span></div>${l.slice(0, st.more).map(orow).join('') || '<p class="empty">ไม่พบออเดอร์ที่ตรงกับตัวกรอง</p>'}</div>
      ${l.length > st.more ? `<button type="button" class="abtn more" id="oMore">แสดงเพิ่ม (${num(l.length - st.more)})</button>` : ''}`;
    wire(); wireRows();
    const qi = M().querySelector('#oq'); qi.oninput = () => { st.q = qi.value; st.more = 40; clearTimeout(qi._t); qi._t = setTimeout(() => { orders(); const n = M().querySelector('#oq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 220); };
    M().querySelectorAll('[data-f]').forEach(b => b.onclick = () => { st.f = b.dataset.f; st.more = 40; orders(); });
    M().querySelector('#oMore')?.addEventListener('click', () => { st.more += 60; orders(); });
  }
  function openDrawer(no) {
    const o = data().find(x => x.no === no); if (!o) return; closeDrawer(true);
    const k = statusKey(o), flow = flowOf(o), i = flow.indexOf(k), next = k !== 'cancelled' && i < flow.length - 1 ? flow[i + 1] : null, s = STORES.find(x => x.id === o.store);
    drawer = document.createElement('div'); drawer.className = 'adr'; drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'true'); drawer.setAttribute('aria-labelledby', 'adrH');
    drawer.innerHTML = `<div class="adr__p"><header class="adr__hd"><div><p class="disp">ออเดอร์${o._demo ? ' · ตัวอย่าง' : ' · จริง'}</p><h2 id="adrH">#${o.no}</h2></div><button type="button" class="adr__x" aria-label="ปิด">✕</button></header>
      <div class="adr__bd">
        <div class="adr__st">${pill(o)}<span>${thDT(o.at)}</span></div>
        <ol class="tl">${flow.map((f, j) => `<li class="${k === 'cancelled' ? '' : j < i ? 'did' : j === i ? 'now' : ''}"><i></i>${ST[f].th}</li>`).join('')}${k === 'cancelled' ? `<li class="cx"><i></i>ยกเลิก${o.cancelBy === 'customer' ? 'โดยลูกค้า' : o.cancelBy === 'staff' ? 'โดยร้าน' : ''}${o.cancelledAt ? ' · ' + thDT(o.cancelledAt) : ''}</li>` : ''}</ol>
        <h3>สินค้า</h3><ul class="adr__it">${o.items.map(it => { const p = byId(it.id); return `<li><img src="${thumb(it.id)}" alt=""><span>${esc(p.th)}<small>${esc(p.sizes[it.s][0])} · ${baht(p.sizes[it.s][1])} × ${it.q}</small></span><b>${baht(p.sizes[it.s][1] * it.q)}</b></li>`; }).join('')}</ul>
        <dl class="adr__tot"><dt>ยอดสินค้า</dt><dd>${baht(o.sub)}</dd>${o.disc ? `<dt>ส่วนลด${o.code ? ' (' + esc(o.code) + ')' : ''}</dt><dd>−${baht(o.disc)}</dd>` : ''}<dt>ค่าส่ง</dt><dd>${o.ship ? baht(o.ship) : 'ฟรี'}</dd><dt class="big">รวม</dt><dd class="big">${baht(o.total)}</dd></dl>
        <h3>ลูกค้า</h3><p class="adr__c"><b>${esc(o.name || '-')}</b> · ${esc(o.phone || o._who || '-')}<br>${o.how === 'pick' ? 'รับที่ ' + esc(s ? s.th : 'ร้าน') : esc((o.addr || '') + ' ' + (o.zip || ''))}<br>${o.pay === 'cod' ? (o.how === 'pick' ? 'จ่ายที่ร้าน' : 'เก็บเงินปลายทาง') : 'พร้อมเพย์'}</p>
      </div>
      <footer class="adr__ft" id="adrFt">${next ? `<button type="button" class="abtn y" data-next="${next}">ย้ายไป: ${ST[next].th} →</button>` : ''}${k !== 'cancelled' && k !== 'done' ? `<button type="button" class="abtn red" data-cx>ยกเลิกออเดอร์</button>` : ''}${!next && (k === 'done' || k === 'cancelled') ? `<p class="adr__fin">${k === 'done' ? 'ออเดอร์นี้เสร็จสมบูรณ์แล้ว' : 'ออเดอร์นี้ถูกยกเลิกแล้ว'}</p>` : ''}</footer></div>`;
    app.querySelector('#adm').appendChild(drawer); requestAnimationFrame(() => drawer.classList.add('on'));
    const prev = document.activeElement; drawer._prev = prev; drawer.querySelector('.adr__x').focus({ preventScroll: true });
    drawer.addEventListener('click', e => {
      if (e.target === drawer || e.target.closest('.adr__x')) return closeDrawer();
      const n = e.target.closest('[data-next]'); if (n) { patchOrder(o, { st: n.dataset.next }); toast(`#${o.no} → ${ST[n.dataset.next].th}`); closeDrawer(true); view(); openDrawer(o.no); return; }
      if (e.target.closest('[data-cx]')) { drawer.querySelector('#adrFt').innerHTML = `<p class="adr__q"><b>ยกเลิก #${o.no}?</b> ${o._demo ? '' : 'สินค้าจะคืนเข้าสต็อก '}แจ้งลูกค้าก่อนยกเลิกทุกครั้ง</p><button type="button" class="abtn red" data-cxy>ยืนยันยกเลิก</button><button type="button" class="abtn" data-cxn>ไม่ยกเลิก</button>`; drawer.querySelector('[data-cxn]').focus(); return; }
      if (e.target.closest('[data-cxn]')) { closeDrawer(true); openDrawer(o.no); return; }
      if (e.target.closest('[data-cxy]')) { patchOrder(o, { st: 'cancelled', cancelledAt: Date.now(), cancelBy: 'staff' }); if (!o._demo) moveStock(o.items, 1); toast(`ยกเลิก #${o.no} แล้ว`); closeDrawer(true); view(); openDrawer(o.no); }
    });
    onKey = e => { if (e.key === 'Escape') closeDrawer(); }; addEventListener('keydown', onKey);
  }
  function closeDrawer(now) { if (!drawer) return; const d = drawer; drawer = null; removeEventListener('keydown', onKey); d.classList.remove('on'); setTimeout(() => d.remove(), now || RM ? 0 : 260); if (!now) d._prev?.focus?.({ preventScroll: true }); }

  /* ---------- stock ---------- */
  function stockV() {
    const sk = stock(), q = st.sq.trim().toLowerCase();
    let rows = PRODUCTS.flatMap(p => p.sizes.map((z, s) => ({ p, s, z, k: p.id + ':' + s, q: sk[p.id + ':' + s] ?? 0 })));
    const nLow = rows.filter(r => r.q > 0 && r.q <= LOW).length, nZero = rows.filter(r => !r.q).length, val = rows.reduce((a, r) => a + r.q * r.z[1], 0);
    if (st.sf === 'low') rows = rows.filter(r => r.q > 0 && r.q <= LOW); if (st.sf === 'zero') rows = rows.filter(r => !r.q);
    if (q) rows = rows.filter(r => (r.p.th + r.p.en + brandOf(r.p).name).toLowerCase().includes(q));
    M().innerHTML = bar('สต็อกสินค้า') + `
      <div class="kpis k3"><div class="kpi"><span>SKU ทั้งหมด</span><b class="disp">${num(rows.length && st.sf === 'all' && !q ? rows.length : PRODUCTS.reduce((a, p) => a + p.sizes.length, 0))}</b></div><div class="kpi warn"><span>ใกล้หมด (≤ ${LOW})</span><b class="disp">${nLow}</b></div><div class="kpi bad"><span>หมดสต็อก</span><b class="disp">${nZero}</b></div><div class="kpi"><span>มูลค่าสต็อก (ราคาขาย)</span><b class="disp">${baht(val)}</b></div></div>
      <div class="ofil"><label class="sr" for="sq">ค้นหาสินค้า</label><input id="sq" type="search" placeholder="ค้นหาสินค้าหรือแบรนด์" value="${esc(st.sq)}" autocomplete="off">
        <div class="chipsx" role="group" aria-label="กรองสต็อก">${[['all', 'ทั้งหมด'], ['low', 'ใกล้หมด'], ['zero', 'หมด']].map(([k, l]) => `<button type="button" data-sf="${k}" aria-pressed="${st.sf === k}">${l}</button>`).join('')}</div></div>
      <ul class="skl">${rows.map(r => `<li data-k="${r.k}" class="${r.q ? r.q <= LOW ? 'low' : '' : 'zero'}"><img src="${thumb(r.p.id)}" alt=""><span class="skl__n">${esc(r.p.th)}<small>${esc(brandOf(r.p).name)} · ${esc(r.z[0])} · ${baht(r.z[1])}</small></span>
        <span class="skl__lv" aria-hidden="true"><i style="width:${Math.min(100, r.q / 120 * 100)}%"></i></span>
        <span class="skl__b">${r.q ? r.q <= LOW ? '<em class="lowq">ใกล้หมด</em>' : '' : '<em class="zero">หมด</em>'}</span>
        <span class="astep"><button type="button" data-d="-1" aria-label="ลด ${esc(r.p.th)} ${esc(r.z[0])}">−</button><input type="number" inputmode="numeric" min="0" value="${r.q}" aria-label="จำนวนสต็อก ${esc(r.p.th)} ${esc(r.z[0])}"><button type="button" data-d="1" aria-label="เพิ่ม">+</button></span>
        <button type="button" class="abtn sm" data-d="24">+24</button></li>`).join('') || '<li class="empty">ไม่พบสินค้า</li>'}</ul>`;
    const sq = M().querySelector('#sq'); sq.oninput = () => { st.sq = sq.value; clearTimeout(sq._t); sq._t = setTimeout(() => { stockV(); const n = M().querySelector('#sq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 220); };
    M().querySelectorAll('[data-sf]').forEach(b => b.onclick = () => { st.sf = b.dataset.sf; stockV(); });
    M().querySelectorAll('.skl li[data-k]').forEach(li => { const inp = li.querySelector('input'), k = li.dataset.k;
      const set = v => { const q = setStock(k, v); inp.value = q; li.className = q ? q <= LOW ? 'low' : '' : 'zero'; li.querySelector('.skl__lv i').style.width = Math.min(100, q / 120 * 100) + '%'; li.querySelector('.skl__b').innerHTML = q ? q <= LOW ? '<em class="lowq">ใกล้หมด</em>' : '' : '<em class="zero">หมด</em>'; };
      li.querySelectorAll('[data-d]').forEach(b => b.onclick = () => set(+inp.value + +b.dataset.d));
      inp.onchange = () => { set(+inp.value); toast('บันทึกสต็อกแล้ว'); }; });
  }

  /* ---------- customers ---------- */
  function custList() {
    const map = {}, users = (() => { try { return JSON.parse(localStorage.getItem('aap-users')) || {}; } catch { return {}; } })();
    Object.entries(users).forEach(([ph, u]) => map[ph] = { ph, name: u.name, email: u.email, member: true, since: u.at, n: 0, v: 0, last: 0, real: true });
    data().forEach(o => { const ph = o.phone || o._who; if (!ph || ph === 'guest') return; const c = map[ph] = map[ph] || { ph, name: o.name, n: 0, v: 0, last: 0, real: !o._demo };
      if (statusKey(o) !== 'cancelled') { c.n++; c.v += o.total; } c.last = Math.max(c.last, o.at); if (!c.name) c.name = o.name; });
    return Object.values(map).sort((a, b) => b.v - a.v);
  }
  function customers() {
    let l = custList(); const q = st.cq.trim().toLowerCase(), tot = l.length, rep = l.filter(c => c.n > 1).length;
    if (q) l = l.filter(c => (c.name || '').toLowerCase().includes(q) || c.ph.includes(q.replace(/\D/g, '') || '¤'));
    M().innerHTML = bar('ลูกค้า') + demoNote() + `
      <div class="kpis k3"><div class="kpi"><span>ลูกค้าทั้งหมด</span><b class="disp">${num(tot)}</b></div><div class="kpi"><span>กลับมาซื้อซ้ำ</span><b class="disp">${tot ? pct(rep / tot) : '0%'}</b></div><div class="kpi"><span>สมาชิกที่สมัครในเว็บ</span><b class="disp">${num(l.filter(c => c.member).length)}</b></div></div>
      <div class="ofil"><label class="sr" for="cq">ค้นหาลูกค้า</label><input id="cq" type="search" placeholder="ค้นหาชื่อหรือเบอร์" value="${esc(st.cq)}" autocomplete="off"></div>
      <ul class="cul">${l.slice(0, 80).map((c, i) => `<li><span class="cul__r">${i + 1}</span><span class="cul__av" aria-hidden="true">${esc((c.name || '?').slice(0, 1))}</span><span class="cul__n">${esc(c.name || '-')} ${c.member ? '<em class="mem">สมาชิก</em>' : ''}<small>${esc(c.ph)}${c.email ? ' · ' + esc(c.email) : ''}</small></span><span class="cul__s"><b>${baht(c.v)}</b><small>${num(c.n)} ออเดอร์${c.last ? ' · ล่าสุด ' + thD(c.last) : ''}</small></span><button type="button" class="abtn sm" data-ph="${esc(c.ph)}">ออเดอร์</button></li>`).join('') || '<li class="empty">ไม่พบลูกค้า</li>'}</ul>`;
    wire();
    const cq = M().querySelector('#cq'); cq.oninput = () => { st.cq = cq.value; clearTimeout(cq._t); cq._t = setTimeout(() => { customers(); const n = M().querySelector('#cq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 220); };
    M().querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { st.q = b.dataset.ph; st.f = 'all'; st.rng = { k: 'all' }; location.hash = 'admin-orders'; });
  }

  /* ---------- promos ---------- */
  function promoRows(l) { const ok = live(l); return PROMOS.map(p => { const used = ok.filter(o => o.code === p.code); return { p, n: used.length, disc: used.reduce((a, o) => a + (o.disc || 0), 0), v: used.reduce((a, o) => a + o.total, 0) }; }).sort((a, b) => b.n - a.n); }
  function promos() {
    const rows = promoRows(inW(data(), win()));
    charts.pro = { draw: hbars(rows.map(r => ({ l: r.p.code, s: r.p.th, v: r.n, c: BC[r.p.b], tip: `ส่วนลดรวม ${baht(r.disc)} · ยอดขาย ${baht(r.v)}` })), v => `${num(v)} ครั้ง`), table: { head: ['โค้ด', 'ใช้', 'ส่วนลดรวม', 'ยอดขาย'], rows: rows.map(r => [r.p.code, num(r.n), baht(r.disc), baht(r.v)]) } };
    M().innerHTML = bar('โปรโมชั่น') + rangeBar() + demoNote() + `
      <div class="agrid">${card('pro', 'โค้ดที่ถูกใช้มากที่สุด', 'จำนวนออเดอร์ที่ใช้โค้ด', 'w2')}</div>
      <ul class="prl">${rows.map(r => `<li style="--c:${BC[r.p.b]}"><span class="prl__c disp">${esc(r.p.code)}</span><span class="prl__n">${esc(r.p.th)}<small>${esc(brandById(r.p.b).name)} · ${esc(r.p.tag)}</small></span><span><b>${num(r.n)}</b><small>ครั้ง</small></span><span><b>${baht(r.disc)}</b><small>ส่วนลดรวม</small></span><span><b>${baht(r.v)}</b><small>ยอดขาย</small></span></li>`).join('')}</ul>`;
    wire();
  }

  /* ---------- report: Excel export ---------- */
  function report() {
    const w = win(), from = iso(w.a), to = iso(addD(w.b, -1));
    const SH = [['sum', 'สรุปยอดขาย', 'KPI + ยอดรายวัน'], ['ord', 'ออเดอร์', 'ทุกออเดอร์ในช่วงที่เลือก'], ['line', 'รายการสินค้าในออเดอร์', 'แยกทีละสินค้า'], ['prod', 'ยอดขายตามสินค้า', 'ชิ้น + ยอดขาย'], ['stk', 'สต็อกคงเหลือ', 'ณ ตอนดาวน์โหลด'], ['cus', 'ลูกค้า', 'ยอดซื้อสะสม'], ['pro', 'โปรโมชั่น', 'การใช้โค้ด']];
    const sel = st.sheets || new Set(SH.map(s => s[0]));
    const pick = () => inW(data(), w);
    M().innerHTML = bar('รายงาน Excel') + demoNote() + `
      <div class="rep">
        <section class="acard"><header class="acard__hd"><div><h2>1. เลือกช่วงวันที่</h2><p>ช่วงนี้ใช้ร่วมกับหน้าภาพรวม ออเดอร์ และโปรโมชั่น</p></div></header>
          ${rangeBar(w)}
          <p class="rep__pv" id="rPv" aria-live="polite"></p></section>
        <section class="acard"><header class="acard__hd"><div><h2>2. เลือกชีตในไฟล์</h2></div></header>
          <ul class="rep__s">${SH.map(([k, l, d]) => `<li><label><input type="checkbox" data-s="${k}" ${sel.has(k) ? 'checked' : ''}><span class="ck" aria-hidden="true"></span><b>${l}</b><small>${d}</small></label></li>`).join('')}</ul></section>
        <section class="acard rep__go"><header class="acard__hd"><div><h2>3. ดาวน์โหลด</h2><p>ไฟล์ .xlsx เปิดได้ใน Excel, Google Sheets, Numbers</p></div></header>
          <button type="button" class="abtn y big" id="rGo">${ic('M12 3v12M7 10l5 5 5-5M4 21h16')}ดาวน์โหลดรายงาน Excel</button>
          ${st.demo ? '<p class="rep__note">ไฟล์จะรวมข้อมูลตัวอย่างด้วย ปิดสวิตช์ด้านบนถ้าต้องการเฉพาะออเดอร์จริง</p>' : ''}</section>
      </div>`;
    wire();
    const pv = () => { const l = pick(), m = metrics(l); M().querySelector('#rPv').innerHTML = `<b>${num(l.length)}</b> ออเดอร์ · ยอดขายสุทธิ <b>${baht(m.rev)}</b> · ยกเลิก ${num(l.length - m.n)}`; };
    pv();
    M().querySelectorAll('[data-s]').forEach(c => c.onchange = () => { const s = new Set([...M().querySelectorAll('[data-s]:checked')].map(x => x.dataset.s)); st.sheets = s; M().querySelector('#rGo').disabled = !s.size; });
    M().querySelector('#rGo').onclick = () => {
      const l = pick(), f = from, t = to, s = st.sheets || sel; if (!s.size) return;
      const blob = xlsx(buildSheets(l, s, f, t)); download(blob, `ALLABOUTPET-report-${f}_${t}.xlsx`);
      toast(`ดาวน์โหลดรายงานแล้ว (${num(l.length)} ออเดอร์)`);
    };
  }
  function buildSheets(l, sel, f, t) {
    const ok = live(l), m = metrics(l), sub = `ช่วง ${f} ถึง ${t} · ดาวน์โหลด ${new Date().toLocaleString('th-TH')}${st.demo ? ' · รวมข้อมูลตัวอย่าง' : ''}`, out = [];
    const payTh = o => o.pay === 'cod' ? (o.how === 'pick' ? 'จ่ายที่ร้าน' : 'เก็บเงินปลายทาง') : 'พร้อมเพย์', storeTh = id => STORES.find(s => s.id === id)?.th || '';
    if (sel.has('sum')) { const byDay = {}; ok.forEach(o => { const d = new Date(o.at); d.setHours(0, 0, 0, 0); const k = d.getTime(); byDay[k] = byDay[k] || { n: 0, v: 0, u: 0 }; byDay[k].n++; byDay[k].v += o.total; byDay[k].u += o.items.reduce((a, i) => a + i.q, 0); });
      const days = Object.entries(byDay).sort((a, b) => a[0] - b[0]);
      out.push({ name: 'สรุปยอดขาย', title: 'ALLABOUTPET · สรุปยอดขาย', sub, cols: [26, 18, 14, 14, 16], head: ['รายการ / วันที่', 'ยอดขาย', 'ออเดอร์', 'ชิ้น', 'เฉลี่ยต่อบิล'],
        rows: [['ยอดขายสุทธิ', { v: m.rev, f: 'money' }], ['จำนวนออเดอร์', { v: m.n, f: 'int' }], ['เฉลี่ยต่อบิล', { v: Math.round(m.aov), f: 'money' }], ['ลูกค้า', { v: m.cust, f: 'int' }], ['ชิ้นที่ขาย', { v: m.units, f: 'int' }], ['อัตรายกเลิก', { v: m.cancel, f: 'pct' }], [''], ['ยอดรายวัน'],
          ...days.map(([d, x]) => [{ v: +d, f: 'date' }, { v: x.v, f: 'money' }, { v: x.n, f: 'int' }, { v: x.u, f: 'int' }, { v: Math.round(x.v / x.n), f: 'money' }])],
        foot: [{ v: 'รวม', f: 'bold' }, { v: m.rev, f: 'moneyB' }, { v: m.n, f: 'bold' }, { v: m.units, f: 'bold' }, { v: Math.round(m.aov), f: 'moneyB' }] }); }
    if (sel.has('ord')) out.push({ name: 'ออเดอร์', title: 'ออเดอร์', sub, cols: [13, 17, 22, 14, 14, 16, 14, 11, 11, 11, 12, 14, 14, 36], head: ['เลขที่', 'วันเวลา', 'ลูกค้า', 'เบอร์', 'สถานะ', 'ช่องทาง', 'สาขา', 'จ่ายด้วย', 'ชิ้น', 'ยอดสินค้า', 'ส่วนลด', 'ค่าส่ง', 'รวม', 'ที่อยู่ / โค้ด'],
      rows: l.map(o => [o.no, { v: o.at, f: 'date' }, o.name || '', o.phone || o._who || '', ST[statusKey(o)].th, o.how === 'pick' ? 'รับที่ร้าน' : 'ส่งถึงบ้าน', storeTh(o.store), payTh(o), { v: o.items.reduce((a, i) => a + i.q, 0), f: 'int' }, { v: o.sub, f: 'money' }, { v: o.disc || 0, f: 'money' }, { v: o.ship || 0, f: 'money' }, { v: o.total, f: 'money' }, [o.how === 'home' ? `${o.addr || ''} ${o.zip || ''}`.trim() : '', o.code ? 'โค้ด ' + o.code : ''].filter(Boolean).join(' · ')]),
      foot: [{ v: 'รวม (ไม่นับที่ยกเลิก)', f: 'bold' }, '', '', '', '', '', '', '', { v: m.units, f: 'bold' }, { v: ok.reduce((a, o) => a + o.sub, 0), f: 'moneyB' }, { v: ok.reduce((a, o) => a + (o.disc || 0), 0), f: 'moneyB' }, { v: ok.reduce((a, o) => a + (o.ship || 0), 0), f: 'moneyB' }, { v: m.rev, f: 'moneyB' }, ''] });
    if (sel.has('line')) out.push({ name: 'รายการสินค้า', title: 'รายการสินค้าในออเดอร์', sub, cols: [13, 17, 14, 26, 14, 12, 8, 13], head: ['เลขที่', 'วันเวลา', 'แบรนด์', 'สินค้า', 'ขนาด', 'ราคา', 'จำนวน', 'รวม'],
      rows: ok.flatMap(o => o.items.map(i => { const p = byId(i.id); return [o.no, { v: o.at, f: 'date' }, brandOf(p).name, p.th, p.sizes[i.s][0], { v: p.sizes[i.s][1], f: 'money' }, { v: i.q, f: 'int' }, { v: p.sizes[i.s][1] * i.q, f: 'money' }]; })) });
    if (sel.has('prod')) { const pm = {}; ok.forEach(o => o.items.forEach(i => { const k = i.id + ':' + i.s; pm[k] = pm[k] || { i, q: 0, v: 0 }; pm[k].q += i.q; pm[k].v += byId(i.id).sizes[i.s][1] * i.q; }));
      const rows = Object.values(pm).sort((a, b) => b.v - a.v); out.push({ name: 'ยอดตามสินค้า', title: 'ยอดขายตามสินค้า', sub, cols: [14, 28, 14, 10, 14, 12], head: ['แบรนด์', 'สินค้า', 'ขนาด', 'ชิ้น', 'ยอดขาย', 'สัดส่วน'],
        rows: rows.map(r => { const p = byId(r.i.id); return [brandOf(p).name, p.th, p.sizes[r.i.s][0], { v: r.q, f: 'int' }, { v: r.v, f: 'money' }, { v: r.v / (rows.reduce((a, x) => a + x.v, 0) || 1), f: 'pct' }]; }) }); }
    if (sel.has('stk')) { const sk = stock(); out.push({ name: 'สต็อก', title: 'สต็อกคงเหลือ', sub: `ณ ${new Date().toLocaleString('th-TH')}`, cols: [14, 28, 14, 12, 10, 14, 14], head: ['แบรนด์', 'สินค้า', 'ขนาด', 'ราคา', 'คงเหลือ', 'มูลค่า', 'สถานะ'],
      rows: PRODUCTS.flatMap(p => p.sizes.map((z, s) => { const q = sk[p.id + ':' + s] ?? 0; return [brandOf(p).name, p.th, z[0], { v: z[1], f: 'money' }, { v: q, f: 'int' }, { v: q * z[1], f: 'money' }, q ? q <= LOW ? 'ใกล้หมด' : 'ปกติ' : 'หมด']; })) }); }
    if (sel.has('cus')) out.push({ name: 'ลูกค้า', title: 'ลูกค้า', sub: 'ยอดซื้อสะสมทั้งหมด (ไม่นับที่ยกเลิก)', cols: [24, 14, 26, 10, 14, 16, 10], head: ['ชื่อ', 'เบอร์', 'อีเมล', 'ออเดอร์', 'ยอดซื้อ', 'ล่าสุด', 'สมาชิก'],
      rows: custList().map(c => [c.name || '', c.ph, c.email || '', { v: c.n, f: 'int' }, { v: c.v, f: 'money' }, c.last ? { v: c.last, f: 'date' } : '', c.member ? 'ใช่' : '']) });
    if (sel.has('pro')) out.push({ name: 'โปรโมชั่น', title: 'การใช้โค้ดโปรโมชั่น', sub, cols: [14, 34, 14, 10, 14, 14], head: ['โค้ด', 'โปรโมชั่น', 'แบรนด์', 'ใช้', 'ส่วนลดรวม', 'ยอดขาย'],
      rows: promoRows(l).map(r => [r.p.code, r.p.th, brandById(r.p.b).name, { v: r.n, f: 'int' }, { v: r.disc, f: 'money' }, { v: r.v, f: 'money' }]) });
    return out;
  }

  if (session()) shell(); else gate();
  return { v: 'admin', setTab(t) { st.tab = t; if (!session()) return gate(); if (!app.querySelector('#adm')) shell(); else view(); },
    destroy() { document.body.classList.remove('is-admin'); ro?.disconnect(); closeDrawer(true); hideTip(); } };
}
