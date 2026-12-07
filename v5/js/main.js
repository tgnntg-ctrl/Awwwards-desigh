import { initGL, render, thumb } from './gl.js';
import { PRODUCTS, byId, baht, SHIP_FREE, SHIP, bitURL, HERO } from './data.js';
import { foam } from './fx.js';
import { mountHome } from './home.js';
import { mountShop } from './shop.js';
import { mountProduct } from './product.js';
import { mountStores } from './stores.js';
import { mountPromos } from './promos.js';
import { mountProfile } from './profile.js';
import { mountAuth, me, firstName, initial } from './auth.js';

export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const TOUCH = matchMedia('(pointer: coarse)').matches;
const $ = s => document.querySelector(s);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export function bezier(x1, y1, x2, y2) { // cubic-bezier solver
  const A = (a, b) => 1 - 3 * b + 3 * a, B = (a, b) => 3 * b - 6 * a, C = a => 3 * a;
  const calc = (t, a, b) => ((A(a, b) * t + B(a, b)) * t + C(a)) * t;
  const slope = (t, a, b) => 3 * A(a, b) * t * t + 2 * B(a, b) * t + C(a);
  return x => { if (x <= 0) return 0; if (x >= 1) return 1; let t = x; for (let i = 0; i < 8; i++) { const s = slope(t, x1, x2); if (!s) break; t -= (calc(t, x1, x2) - x) / s; } return calc(t, y1, y2); };
}
export function setFlav(c) { document.documentElement.style.setProperty('--flav', c); }

/* ---------- smooth scroll ---------- */
export let lenis = null;
if (!RM && !TOUCH && window.Lenis) { lenis = new Lenis({ duration: 1.2, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true }); lenis.stop(); }
export const scrollY_ = () => lenis ? lenis.scroll : scrollY;
export function scrollTo(y, opt = {}) { if (lenis) lenis.scrollTo(y, { duration: 1.4, ...opt }); else scrollTo_(y, opt.immediate); }
function scrollTo_(y, imm) { window.scrollTo({ top: y, behavior: imm || RM ? 'instant' : 'smooth' }); }

/* ---------- cart ---------- */
let cart = [];
try { cart = JSON.parse(localStorage.getItem('aap-cart') || '[]').filter(i => byId(i.id)); } catch { cart = []; }
const save = () => { try { localStorage.setItem('aap-cart', JSON.stringify(cart)); } catch {} };
const lineP = i => byId(i.id).sizes[i.s][1] * i.q;
export const subtotal = () => cart.reduce((a, i) => a + lineP(i), 0);
export const cartCount = () => cart.reduce((a, i) => a + i.q, 0);
const listeners = new Set(); export const onCart = f => (listeners.add(f), () => listeners.delete(f));
export function addToCart(id, s = 0, q = 1, fromEl) {
  const f = cart.find(i => i.id === id && i.s === s); if (f) f.q = Math.min(99, f.q + q); else cart.push({ id, s, q });
  save(); const p = byId(id);
  const done = () => { drawCart(); const b = $('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); };
  if (fromEl && !RM) flyTo(fromEl, thumb(id), done); else done();
  toast(`ใส่ตะกร้าแล้ว: ${p.th} ${p.sizes[s][0]} × ${q}`);
}
function flyTo(el, src, cb) {
  const a = el.getBoundingClientRect(), b = $('#cartBtn').getBoundingClientRect();
  const img = new Image(); img.src = src; img.className = 'fly'; img.alt = ''; document.body.appendChild(img);
  const w = 80, x0 = a.left + a.width / 2 - w / 2, y0 = a.top + a.height / 2 - w * .6;
  const dx = b.left + b.width / 2 - w / 2 - x0, dy = b.top + b.height / 2 - w * .6 - y0;
  img.style.left = x0 + 'px'; img.style.top = y0 + 'px';
  img.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .4}px,${dy * .4 - Math.min(160, Math.abs(dy) * .35 + 60)}px) scale(.8) rotate(-10deg)`, opacity: 1, offset: .45 },
    { transform: `translate(${dx}px,${dy}px) scale(.3) rotate(-18deg)`, opacity: .2 }], { duration: 850, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => { img.remove(); cb(); };
}
export function drawCart() {
  $('#cartN').textContent = cartCount();
  const sub = subtotal(), left = Math.max(0, SHIP_FREE - sub);
  $('#ship').innerHTML = cart.length ? (left ? `อีก <b>${baht(left)}</b> ส่งฟรี` : '<b>ได้ส่งฟรีแล้ว</b>') + `<div class="meter"><i style="width:${clamp(sub / SHIP_FREE) * 100}%"></i></div>` : `ส่งฟรีเมื่อช้อปครบ ${baht(SHIP_FREE)}`;
  $('#cartList').innerHTML = cart.length ? cart.map((i, k) => { const p = byId(i.id); return `<li>
      <img src="${thumb(p.id)}" alt="" style="--c:${p.color}">
      <div><b>${p.en}</b><span class="s">${p.th} · ${p.sizes[i.s][0]}</span>
        <div class="step" style="margin-top:6px"><button type="button" data-q="${k}" data-d="-1" aria-label="ลดจำนวน">−</button><output>${i.q}</output><button type="button" data-q="${k}" data-d="1" aria-label="เพิ่มจำนวน">+</button></div></div>
      <div style="text-align:right"><b>${baht(lineP(i))}</b><button class="rm" type="button" data-rm="${k}">ลบ</button></div></li>`; }).join('')
    : `<li class="cart__empty" style="display:grid;grid-template-columns:1fr"><b>ยังว่างอยู่</b><p>เลือกสูตรที่น้องชอบ แล้วกด + ได้เลย</p><a class="btn" href="#shop" data-close>ไปร้านค้า</a></li>`;
  const ship = !cart.length || sub >= SHIP_FREE ? 0 : SHIP;
  $('#cartFt').innerHTML = cart.length ? `<div class="ln"><span>ยอดสินค้า</span><span>${baht(sub)}</span></div>
    <div class="ln"><span>ค่าส่ง</span><span>${ship ? baht(ship) : 'ฟรี'}</span></div>
    <div class="ln"><span>รวม</span><span class="tot">${baht(sub + ship)}</span></div>
    <button class="btn btn--ink" type="button" id="checkout">ชำระเงิน</button><p class="note" id="coMsg">ร้านตัวอย่าง: ยังไม่มีการตัดเงินจริง</p>` : '';
  listeners.forEach(f => f());
}
$('#cart').addEventListener('click', e => {
  const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
  if (q) { const i = cart[+q.dataset.q]; i.q += +q.dataset.d; if (i.q < 1) cart.splice(+q.dataset.q, 1); save(); drawCart(); }
  if (rm) { cart.splice(+rm.dataset.rm, 1); save(); drawCart(); }
  if (e.target.id === 'checkout') $('#coMsg').textContent = 'หน้าชำระเงินยังไม่เปิดในร้านตัวอย่างนี้ ตะกร้าของคุณถูกเก็บไว้ในเบราว์เซอร์นี้';
});
const openCart = o => { $('#cart').classList.toggle('open', o); $('#scrim').classList.toggle('open', o); $('#cart').setAttribute('aria-hidden', !o); if (o) $('#cart .x').focus(); lenis && (o ? lenis.stop() : lenis.start()); };
$('#cartBtn').onclick = () => openCart(true);
document.addEventListener('click', e => { if (e.target.closest('[data-close]')) openCart(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') openCart(false); });

let tt; export function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); }

/* ---------- footer: arched paper, rolling links, arc wordmark, throwable stickers ---------- */
function footer() {
  const roll = w => [...w].map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  $('#foot').innerHTML = `<div class="ft">
    <div class="ft__top">
      <ul class="ft__links">
        <li><a href="#shop" aria-label="ร้านค้า">${roll('SHOP')}</a></li>
        <li><a href="#shop-dog" aria-label="อาหารหมา">${roll('DOGS')}</a></li>
        <li><a href="#shop-cat" aria-label="อาหารแมว">${roll('CATS')}</a></li>
        <li><a href="#home" aria-label="หน้าแรก">${roll('HOME')}</a></li>
      </ul>
      <div class="ft__side">
        <h3>อาหารที่อ่านฉลากแล้วเข้าใจ</h3>
        <p>ALLABOUTPET อบอาหารหมาแมวแบบช้า เนื้อแท้มาก่อนเสมอ ส่งทั่วไทย ส่งฟรีเมื่อช้อปครบ ${baht(SHIP_FREE)}</p>
        <p>แชตกับเราได้ทุกวัน 9:00–21:00<br>LINE @allaboutpet</p>
        <div class="ft__soc"><a href="https://www.instagram.com/" rel="noopener">Instagram</a><a href="https://www.tiktok.com/" rel="noopener">TikTok</a><a href="https://www.facebook.com/" rel="noopener">Facebook</a></div>
      </div>
    </div>
    <div class="ft__play" id="play">
      <svg class="ft__arc" viewBox="0 0 1400 520" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path id="arcP" d="M40 560 Q700 150 1360 560" fill="none"/><text text-anchor="middle"><textPath href="#arcP" startOffset="50%">ALLABOUTPET</textPath></text></svg>
      <span class="ft__hint">ลากแล้วโยนสติกเกอร์ได้</span>
    </div>
    <div class="ft__bot"><span>© 2026 ALLABOUTPET · ร้านตัวอย่าง สินค้าและราคาเป็นข้อมูลสมมุติ</span><span>ทำในกรุงเทพฯ ด้วยใจรักหมาแมว</span></div>
  </div>`;
  balls($('#play'));
}
function balls(box) {
  const kinds = ['drum', 'fish', 'bone', 'pumpkin', 'pea', 'berry', 'kibble', 'leaf'], cols = PRODUCTS.map(p => p.color);
  let W = box.clientWidth, H = box.clientHeight;
  const B = kinds.map((k, i) => { const r = (W < 600 ? 34 : 56) + (i % 3) * 8, el = document.createElement('div'); el.className = 'ball';
    el.style.cssText = `width:${2 * r}px;height:${2 * r}px;background:${cols[i % cols.length]}`; el.innerHTML = `<img src="${bitURL(k)}" alt="">`; box.appendChild(el);
    return { el, r, x: W * (.1 + .8 * Math.random()), y: -Math.random() * 300 - r, vx: (Math.random() - .5) * 4, vy: 0, a: 0, va: 0 }; });
  let drag = null, last = 0, active = false;
  new IntersectionObserver(([e]) => { active = e.isIntersecting; }).observe(box);
  addEventListener('resize', () => { W = box.clientWidth; H = box.clientHeight; });
  B.forEach(b => b.el.addEventListener('pointerdown', e => { drag = { b, ox: e.clientX, oy: e.clientY, px: b.x, py: b.y, t: performance.now() }; b.el.setPointerCapture(e.pointerId); }));
  box.addEventListener('pointermove', e => { if (!drag) return; const b = drag.b, nx = drag.px + e.clientX - drag.ox, ny = drag.py + e.clientY - drag.oy; b.vx = nx - b.x; b.vy = ny - b.y; b.x = nx; b.y = ny; });
  const up = () => { drag = null; }; box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  (function step(t) {
    requestAnimationFrame(step); if (!active) return;
    for (const b of B) {
      if (drag?.b !== b) { b.vy += .5; b.x += b.vx; b.y += b.vy; b.vx *= .995; }
      if (b.y > H - b.r) { b.y = H - b.r; b.vy *= -.45; b.vx *= .92; }
      if (b.x < b.r) { b.x = b.r; b.vx *= -.6; } if (b.x > W - b.r) { b.x = W - b.r; b.vx *= -.6; }
      b.a += b.vx / b.r;
    }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const a = B[i], c = B[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 1, m = a.r + c.r;
      if (d < m) { const o = (m - d) / 2, nx = dx / d, ny = dy / d; a.x -= nx * o; a.y -= ny * o; c.x += nx * o; c.y += ny * o;
        const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny; if (rv < 0) { const k = rv * .8; a.vx += nx * k; a.vy += ny * k; c.vx -= nx * k; c.vy -= ny * k; } }
    }
    for (const b of B) b.el.style.transform = `translate(${b.x - b.r}px,${b.y - b.r}px) rotate(${b.a}rad)`;
  })();
}

/* ---------- nav: sliding indicator + full-screen menu ---------- */
const nav = $('#nav'), ind = $('#navInd');
function moveInd(el) { if (!el) { nav.classList.add('no-ind'); return; } nav.classList.remove('no-ind'); ind.style.width = el.offsetWidth + 'px'; ind.style.transform = `translateX(${el.offsetLeft}px)`; }
const activeNav = () => nav.querySelector('a.on');
function markNav(key) { document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('on', a.dataset.r === key || (a.dataset.r === 'shop' && key.startsWith('shop-')))); document.querySelectorAll('.mnu__list a').forEach(a => a.classList.toggle('on', a.dataset.r === key)); moveInd(activeNav()); }
nav.querySelectorAll('a').forEach(a => { a.addEventListener('pointerenter', () => moveInd(a)); a.addEventListener('focus', () => moveInd(a)); });
nav.addEventListener('pointerleave', () => moveInd(activeNav())); nav.addEventListener('focusout', () => moveInd(activeNav()));
addEventListener('resize', () => moveInd(activeNav()));
const MENU = [['shop', 'SHOP', 'ร้านค้าทั้งหมด', p => true, 'salmon'], ['shop-dog', 'DOGS', 'อาหารหมา', p => p.pet === 'dog', 'chicken'], ['shop-cat', 'CATS', 'อาหารแมว', p => p.pet === 'cat', 'tuna'], ['shop-treat', 'TREATS', 'ขนมรางวัล', p => p.kind === 'treat', 'jerky'], ['promos', 'PROMOS', 'โปรโมชั่นทุกแบรนด์', 11, 'beef'], ['stores', 'STORES', 'สาขาและแผนที่', 4, 'duck'], ['home', 'HOME', 'หน้าแรก', null, 'lamb']];
function buildMenu() {
  $('#mnuList').innerHTML = MENU.map(([r, w, th, f, pk]) => `<li><a href="#${r}" data-r="${r}" data-pk="${pk}">${typeof f === 'number' ? `<span class="mnu__n" aria-label="${f} ${r === 'promos' ? 'โปร' : 'สาขา'}">${f}</span>` : f ? `<span class="mnu__n" aria-label="${PRODUCTS.filter(f).length} รายการ">${PRODUCTS.filter(f).length}</span>` : '<span class="mnu__n" aria-hidden="true">↖</span>'}<span class="mnu__w" aria-label="${w}">${[...w].map((c, k) => `<i style="--k:${k};transition-delay:${RM ? 0 : 250 + k * 30}ms">${c}</i>`).join('')}</span><span class="mnu__th">${th}</span></a></li>`).join('');
  $('#mnuTop').innerHTML = ['chicken', 'tuna', 'jerky'].map(id => { const p = byId(id); return `<a class="mtop" href="#p-${id}" style="--c:${p.color}"><img src="${thumb(id)}" alt=""><div><b>${p.en}</b><span>${p.th} · เริ่ม ${baht(p.sizes[0][1])}</span></div></a>`; }).join('');
  const peek = $('#mnuPeek'); let px = 0, py = 0, lx = 0;
  $('#mnu').addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; const v = Math.max(-25, Math.min(25, (px - lx) * .6)); lx = px; peek.style.left = px + 'px'; peek.style.top = py + 'px'; peek.style.rotate = v + 'deg'; });
  $('#mnuList').querySelectorAll('a').forEach(a => { a.addEventListener('pointerenter', () => { peek.src = thumb(a.dataset.pk); peek.classList.add('on'); peek.style.scale = 1; }); a.addEventListener('pointerleave', () => { peek.classList.remove('on'); peek.style.scale = .6; }); });
  $('#mnu').addEventListener('click', e => { if (e.target.closest('a')) openMenu(false); });
}
let menuOpen = false;
function openMenu(o) {
  if (o === menuOpen) return; menuOpen = o;
  const b = $('#menuBtn'), r = b.getBoundingClientRect(), m = $('#mnu');
  m.style.setProperty('--mx', r.left + r.width / 2 + 'px'); m.style.setProperty('--my', r.top + r.height / 2 + 'px');
  document.body.classList.toggle('menu-open', o); b.setAttribute('aria-expanded', o); m.setAttribute('aria-hidden', !o);
  b.setAttribute('aria-label', o ? 'ปิดเมนู' : 'เปิดเมนู');
  if (o) { lenis?.stop(); document.body.style.overflow = 'hidden'; setTimeout(() => m.querySelector('a')?.focus({ preventScroll: true }), 300); }
  else { lenis?.start(); document.body.style.overflow = ''; $('#mnuPeek').classList.remove('on'); }
}
$('#menuBtn').onclick = () => openMenu(!menuOpen);
addEventListener('keydown', e => {
  if (!menuOpen) return;
  if (e.key === 'Escape') { openMenu(false); $('#menuBtn').focus(); }
  if (e.key === 'Tab') { const f = [$('#menuBtn'), ...$('#mnu').querySelectorAll('a')], i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
});

/* ---------- router + page wipe ---------- */
let cur = null, first = true;
function routeOf(h) { h = (h || '').replace('#', ''); if (h === 'login' || h === 'signup') return { v: 'auth', m: h }; if (h === 'stores') return { v: 'stores' }; if (h === 'promos') return { v: 'promos' }; if (h === 'profile') return { v: 'profile' }; if (h.startsWith('brand-')) return { v: 'shop', f: 'all', b: h.slice(6) }; if (h.startsWith('p-') && byId(h.slice(2))) return { v: 'product', id: h.slice(2) }; if (h.startsWith('shop')) return { v: 'shop', f: h.split('-')[1] || 'all' }; return { v: 'home' }; }
function colorOf(r) { return r.v === 'profile' ? '#FFC23D' : r.v === 'promos' ? '#FFC23D' : r.v === 'stores' ? '#FFC23D' : r.v === 'auth' ? '#FFC23D' : r.v === 'product' ? byId(r.id).color : r.v === 'shop' ? (r.f === 'cat' ? '#5DB7F2' : r.f === 'dog' ? '#FFC23D' : r.f === 'treat' ? '#FF9EC7' : '#8FD16F') : byId(HERO[1]).color; }
async function wipe(color, mid) {
  if (RM || first) return mid();
  const w = $('#wipe'); w.innerHTML = ''; const R = Math.hypot(innerWidth, innerHeight);
  const pts = [[.5, 1.05, 1.1], [.12, .9, .6], [.88, .95, .6], [.3, .6, .55], [.72, .58, .6], [.5, .3, .9], [.15, .15, .6], [.85, .12, .65]];
  const els = pts.map(([x, y, s], i) => { const e = document.createElement('i'); e.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${R * s}px;height:${R * s}px;background:${i % 3 === 2 ? '#000' : color}`; w.appendChild(e); return e; });
  await Promise.all(els.map((e, i) => e.animate([{ transform: 'translate(-50%,-50%) scale(0)' }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: 520, delay: i * 40, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' }).finished));
  await mid();
  await w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'forwards' }).finished; w.innerHTML = ''; w.getAnimations().forEach(a => a.cancel());
}
async function go() {
  const r = routeOf(location.hash);
  if (cur && cur.key === JSON.stringify(r)) return;
  if (cur?.v === 'auth' && r.v === 'auth') { cur.setMode(r.m); cur.key = JSON.stringify(r); return; }
  if (cur?.v === 'shop' && r.v === 'shop') { // filter change: update in place, no page wipe
    const k = r.f === 'all' ? 'shop' : 'shop-' + r.f; markNav(k);
    setFlav(colorOf(r)); cur.setFilter(r.f, r.b); cur.key = JSON.stringify(r); return;
  }
  const key = r.v === 'shop' ? (r.f === 'all' ? 'shop' : 'shop-' + r.f) : r.v;
  markNav(key);
  await wipe(colorOf(r), async () => {
    cur?.destroy?.(); window.scrollTo(0, 0); lenis?.scrollTo(0, { immediate: true });
    const app = $('#app'); app.innerHTML = '';
    setFlav(colorOf(r));
    cur = r.v === 'profile' ? mountProfile(app) : r.v === 'promos' ? mountPromos(app) : r.v === 'stores' ? mountStores(app) : r.v === 'auth' ? mountAuth(app, r.m) : r.v === 'product' ? mountProduct(app, r.id) : r.v === 'shop' ? mountShop(app, r.f, r.b) : mountHome(app, first && !RM);
    if (!first) cur.enter?.();
    cur.key = JSON.stringify(r);
    document.title = r.v === 'profile' ? 'โปรไฟล์ของฉัน | ALLABOUTPET' : r.v === 'promos' ? 'โปรโมชั่น | ALLABOUTPET' : r.v === 'stores' ? 'สาขาของเรา | ALLABOUTPET' : r.v === 'auth' ? (me() ? 'บัญชีของฉัน' : r.m === 'login' ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก') + ' | ALLABOUTPET' : r.v === 'product' ? `${byId(r.id).th} | ALLABOUTPET` : r.v === 'shop' ? 'ร้านค้า | ALLABOUTPET' : 'ALLABOUTPET อาหารสัตว์อบช้า';
    if (!first) $('#app').focus({ preventScroll: true });
  });
  first = false;
}

/* ---------- account button (header + menu) ---------- */
function drawAcct() {
  const u = me(), b = $('#acctBtn'), i = $('#acctI'), m = $('#mnuAcct'); b.href = m.href = u ? '#profile' : '#login';
  b.classList.toggle('in', !!u); i.textContent = u ? initial(u.name) : '';
  b.setAttribute('aria-label', u ? `บัญชีของ คุณ${firstName(u.name)}` : 'เข้าสู่ระบบ หรือ สมัครสมาชิก');
  m.innerHTML = u ? `<b>บัญชีของฉัน</b><span>คุณ${esc(firstName(u.name))}</span>` : '<b>เข้าสู่ระบบ</b><span>หรือสมัครสมาชิก กรอกแค่ 4 ช่อง</span>';
}
addEventListener('aap-auth', drawAcct);

/* ---------- header hide on scroll down ---------- */
let lastY = 0;
function header() { const y = scrollY_(); $('#hd').classList.toggle('up', y > lastY + 2 && y > 200); if (y < lastY - 2) $('#hd').classList.remove('up'); lastY = y; }

/* ---------- boot ---------- */
let prev = performance.now();
function loop(t) {
  requestAnimationFrame(loop); const dt = Math.min(50, t - prev); prev = t;
  lenis?.raf(t); header(); cur?.frame?.(t, dt); render();
}
export function unlock() { document.body.classList.remove('locked'); lenis?.start(); $('#hd').classList.add('in'); }

/* ---------- loader: rainbow letters + ring %, then foam dissolve ---------- */
const intro = $('#intro'), t0 = performance.now();
let letterEnd = 0;
function letters() {
  const word = intro.querySelector('.intro__word');
  word.querySelectorAll('span').forEach(s => s.innerHTML = [...s.textContent].map(c => `<i>${c}</i>`).join(''));
  const cols = HERO.map(id => byId(id).color).concat('#000'), ls = [...word.querySelectorAll('i')];
  if (RM) { ls.forEach(l => { l.style.color = '#000'; l.style.transform = 'none'; }); return; }
  ls.forEach((l, i) => {
    l.animate([{ transform: 'translateY(110%) scaleY(.4)' }, { transform: 'translateY(-8%) scaleY(1.15)', offset: .6 }, { transform: 'none' }], { duration: 700, delay: 300 + i * 70, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards' });
    cols.forEach((c, k) => setTimeout(() => l.style.color = c, 300 + i * 70 + k * 70));
  });
  letterEnd = 300 + ls.length * 70 + 900;
}
let leaving = false;
async function leave(color, enter) {
  if (leaving || !intro.isConnected) return; leaving = true;
  const fin = () => { intro.remove(); unlock(); enter?.(); };
  if (RM) return fin();
  const ld = $('#ld'); await ld.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.96)' }], { duration: 320, fill: 'forwards' }).finished;
  intro.style.background = 'transparent'; intro.querySelector('.intro__skip').remove();
  setTimeout(() => enter && (enter(), enter = null), 250);
  foam($('#foam'), color, 1600, () => { intro.remove(); unlock(); enter?.(); });
}
(async () => {
  intro.style.background = colorOf(routeOf(location.hash));
  letters();
  intro.querySelector('.intro__skip').onclick = () => { leaving = false; intro.remove(); unlock(); cur?.enter?.(); };
  try { await initGL(); } catch (e) { console.error(e); }
  window.__p = 80;
  footer(); drawCart(); buildMenu(); drawAcct();
  addEventListener('hashchange', go);
  await go();
  requestAnimationFrame(loop);
  window.__p = 100;
  const wait = Math.max(500, letterEnd - (performance.now() - t0));
  setTimeout(() => leave(colorOf(routeOf(location.hash)), cur?.enter), RM ? 0 : wait);
})();
