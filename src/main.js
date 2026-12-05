import "@fontsource/bodoni-moda/400.css";
import "@fontsource/bodoni-moda/400-italic.css";
import "@fontsource/bodoni-moda/500.css";
import "@fontsource/trirong/300.css";
import "@fontsource/trirong/300-italic.css";
import "@fontsource/trirong/400.css";
import "@fontsource/trirong/400-italic.css";
import "@fontsource/anuphan/300.css";
import "@fontsource/anuphan/400.css";
import "@fontsource/anuphan/500.css";
import "./style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { byId, baht, PRODUCTS } from "./data.js";
import { productArt, paw } from "./art.js";
import { home, shop, product, footer, card } from "./views.js";
import { silk } from "./silk.js";

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const app = $("#app"), header = $("#header");

/* =================== smooth scroll =================== */
const lenis = new Lenis({ lerp: reduce ? 1 : 0.085, wheelMultiplier: 0.95 });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

let lastY = 0;
lenis.on("scroll", ({ scroll }) => {
  header.classList.toggle("is-solid", scroll > 60);
  const down = scroll > lastY;
  if (Math.abs(scroll - lastY) > 4) header.classList.toggle("is-hidden", down && scroll > 260 && !menuOpen);
  lastY = scroll;
});

/* =================== cursor + magnetic =================== */
if (fine) {
  const cur = $("#cursor"), dot = $("#cursorDot"), lab = $("#cursorLabel");
  const cx = gsap.quickTo(cur, "x", { duration: 0.55, ease: "power3" }), cy = gsap.quickTo(cur, "y", { duration: 0.55, ease: "power3" });
  const dx = gsap.quickTo(dot, "x", { duration: 0.08 }), dy = gsap.quickTo(dot, "y", { duration: 0.08 });
  addEventListener("pointermove", (e) => { cx(e.clientX); cy(e.clientY); dx(e.clientX); dy(e.clientY); });
  document.addEventListener("pointerover", (e) => {
    const big = e.target.closest("[data-cursor]");
    const link = e.target.closest("a, button, summary, select, input, label");
    cur.classList.toggle("is-big", !!big);
    cur.classList.toggle("is-link", !big && !!link);
    lab.textContent = big ? big.dataset.cursor : "";
  });
}
function magnetic(root) {
  if (!fine) return;
  $$("[data-magnetic]", root).forEach((el) => {
    const qx = gsap.quickTo(el, "x", { duration: 0.7, ease: "elastic.out(1,.5)" }), qy = gsap.quickTo(el, "y", { duration: 0.7, ease: "elastic.out(1,.5)" });
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.25); qy((e.clientY - r.top - r.height / 2) * 0.35); });
    el.addEventListener("pointerleave", () => { qx(0); qy(0); });
  });
}
magnetic(header);

/* =================== toast =================== */
let toastT;
function toast(html) { const t = $("#toast"); t.innerHTML = html; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2800); }

/* =================== cart =================== */
const KEY = "allaboutpet-cart-v3";
let cart = [];
try { cart = (JSON.parse(localStorage.getItem(KEY) || "[]") || []).filter((i) => byId(i.id)); } catch { cart = []; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* storage unavailable: cart lives for this visit */ } };
const cartEl = $("#cart");
function renderCart() {
  const n = cart.reduce((a, i) => a + i.q, 0);
  $("#cartCount").textContent = n; $("#cartHeadCount").textContent = `(${n})`;
  const sub = cart.reduce((a, i) => a + byId(i.id).sizes[i.s].p * i.q, 0);
  $("#cartSub").textContent = baht(sub);
  $("#cartList").innerHTML = cart.length ? cart.map((i, k) => {
    const p = byId(i.id);
    return `<div class="citem" style="--a:${p.tone.a}"><a class="citem__img" href="#product-${p.id}">${productArt(p)}</a>
      <div><h4>${p.name}</h4><p>${p.sizes[i.s].s} · ${p.flavors[i.f]}</p><div class="citem__q"><button data-q="${k}" data-d="-1" aria-label="ลด">−</button><span>${i.q}</span><button data-q="${k}" data-d="1" aria-label="เพิ่ม">+</button></div></div>
      <div class="citem__r"><b>${baht(p.sizes[i.s].p * i.q)}</b><button data-rm="${k}">ลบ</button></div></div>`;
  }).join("") : `<div class="cart__empty">${paw()}<p>ตะกร้ายังว่างอยู่</p><a class="btn btn--line btn--sm" href="#shop" data-close><span>เลือกของให้น้อง</span></a></div>`;
}
function addToCart(id, s, f, q) {
  const hit = cart.find((i) => i.id === id && i.s === s && i.f === f);
  hit ? (hit.q += q) : cart.push({ id, s, f, q });
  save(); renderCart();
  header.classList.remove("is-hidden");
  const b = $("#cartBtn"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
  toast(`ใส่ <b>${byId(id).name}</b> ลงตะกร้าแล้ว`);
}
function fly(from) {
  if (reduce) return;
  const a = from.getBoundingClientRect(), b = $("#cartBtn").getBoundingClientRect();
  const d = document.createElement("div"); d.className = "fly"; document.body.append(d);
  gsap.set(d, { x: a.left + a.width / 2, y: a.top + a.height / 2 });
  gsap.to(d, { x: b.left + b.width / 2, duration: 0.9, ease: "power1.inOut" });
  gsap.to(d, { y: b.top + b.height / 2, scale: 0.5, duration: 0.9, ease: "back.in(1.6)", onComplete: () => d.remove() });
}
const openCart = (on) => {
  cartEl.classList.toggle("open", on); cartEl.setAttribute("aria-hidden", !on);
  on ? lenis.stop() : lenis.start(); document.body.classList.toggle("lock", on);
};
$("#cartBtn").addEventListener("click", () => openCart(true));
cartEl.addEventListener("click", (e) => {
  if (e.target.closest("[data-close]")) return openCart(false);
  const q = e.target.closest("[data-q]"), rm = e.target.closest("[data-rm]");
  if (q) { const i = cart[+q.dataset.q]; i.q += +q.dataset.d; if (i.q < 1) cart.splice(+q.dataset.q, 1); save(); renderCart(); }
  if (rm) { cart.splice(+rm.dataset.rm, 1); save(); renderCart(); }
  if (e.target.closest(".citem__img")) openCart(false);
});
$("#checkout").addEventListener("click", () => toast(cart.length ? "นี่คือร้านตัวอย่าง <b>ยังไม่เปิดชำระเงินจริง</b>" : "ตะกร้ายังว่างอยู่"));
addEventListener("keydown", (e) => { if (e.key === "Escape") { openCart(false); setMenu(false); } });
renderCart();

/* =================== mobile menu =================== */
let menuOpen = false;
const burger = $("#burger"), menu = $("#menu");
function setMenu(on) {
  menuOpen = on; menu.classList.toggle("open", on); burger.setAttribute("aria-expanded", on); menu.setAttribute("aria-hidden", !on);
  on ? lenis.stop() : lenis.start();
  if (on) gsap.fromTo("#menu nav a", { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.06, duration: 0.9, ease: "expo.out", delay: 0.2 });
}
burger.addEventListener("click", () => setMenu(!menuOpen));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

/* =================== the gold trail =================== */
const trailEl = $("#trail"), tPath = $("#trailPath"), tGhost = $("#trailGhost"), tTip = $("#trailTip"), tStamps = $("#trailStamps");
const T = { L: 0, ys: null, step: 1, stamps: [], last: -1 };
const PAW = `<ellipse cx="50" cy="64" rx="19" ry="15"/><ellipse cx="23" cy="43" rx="8" ry="10.5"/><ellipse cx="39" cy="27" rx="8" ry="11"/><ellipse cx="61" cy="27" rx="8" ry="11"/><ellipse cx="77" cy="43" rx="8" ry="10.5"/>`;
function buildTrail() {
  trailEl.style.height = "0px";
  const W = innerWidth, vh = innerHeight, H = document.documentElement.scrollHeight;
  trailEl.style.height = H + "px";
  const mob = W < 760;
  const foot = $(".foot", app);
  const endY = foot ? foot.getBoundingClientRect().top + scrollY + 40 : H - 40;
  const secs = [...app.children].filter((e) => e.matches("section") && e.offsetHeight > 120);
  const isHome = !!$(".hero", app), edge = mob ? 0.035 : 0.028;
  const side = isHome ? (mob ? [0.06, 0.94] : [0.07, 0.93]) : [edge, edge];
  const pts = [[W * (isHome ? 0.5 : edge), Math.min(vh * (isHome ? 0.97 : 0.3), secs[0] ? secs[0].offsetHeight - 10 : vh)]];
  let k = 0;
  secs.forEach((s, i) => {
    const top = s.getBoundingClientRect().top + scrollY, h = s.offsetHeight;
    if (top + h < pts[pts.length - 1][1] + 40) return;
    const n = h > vh * 1.6 ? 2 : 1;
    for (let j = 0; j < n; j++) {
      const y = top + h * (n === 1 ? 0.55 : j ? 0.78 : 0.3);
      if (y <= pts[pts.length - 1][1] + 60 || y >= endY - 60) continue;
      pts.push([W * side[k++ % 2] + (isHome ? Math.sin(i * 2.3 + j) * W * 0.025 : 0), y]);
    }
  });
  pts.push([W * (isHome ? 0.5 : edge), endY]);
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  tPath.setAttribute("d", d); tGhost.setAttribute("d", d);
  $("#tg").setAttribute("y2", H);
  T.L = tPath.getTotalLength();
  tPath.style.strokeDasharray = T.L;
  // length → y lookup (kept monotonic so a binary search works)
  const N = Math.min(2000, Math.ceil(T.L / 10));
  T.step = T.L / N; T.ys = new Float32Array(N + 1);
  let m = -Infinity;
  for (let i = 0; i <= N; i++) { m = Math.max(m, tPath.getPointAtLength(i * T.step).y); T.ys[i] = m; }
  // paw stamps along the way
  const gap = mob ? 420 : 560;
  T.stamps = []; let html = "";
  for (let l = 380, i = 0; l < T.L - 200; l += gap, i++) {
    const a = tPath.getPointAtLength(l), b = tPath.getPointAtLength(l + 2);
    const ang = Math.atan2(b.y - a.y, b.x - a.x), off = (i % 2 ? 1 : -1) * 20;
    const x = a.x + Math.cos(ang + Math.PI / 2) * off, y = a.y + Math.sin(ang + Math.PI / 2) * off;
    html += `<g class="stamp" fill="#c9a24b" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(ang * 180 / Math.PI + 90).toFixed(1)}) scale(.16) translate(-50 -50)">${PAW}</g>`;
    T.stamps.push(l);
  }
  tStamps.innerHTML = html;
  T.last = -1; drawTrail(true);
}
function drawTrail(force) {
  if (!T.L) return;
  const y = scrollY + innerHeight * 0.62;
  if (!force && Math.abs(y - T.last) < 0.5) return;
  T.last = y;
  const ys = T.ys; let lo = 0, hi = ys.length - 1;
  if (y <= ys[0]) hi = 0; else if (y >= ys[hi]) lo = hi;
  else { while (hi - lo > 1) { const mid = (lo + hi) >> 1; ys[mid] < y ? (lo = mid) : (hi = mid); } }
  const f = hi > lo ? (y - ys[lo]) / (ys[hi] - ys[lo] || 1) : 0;
  const len = Math.min(T.L, (lo + f) * T.step);
  tPath.style.strokeDashoffset = T.L - len;
  const p = tPath.getPointAtLength(len), q = tPath.getPointAtLength(Math.min(T.L, len + 3));
  const ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + 90;
  tTip.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${len > 1 ? ang : 0}deg)`;
  const st = tStamps.children;
  T.stamps.forEach((l, i) => st[i] && st[i].classList.toggle("on", l < len));
}
gsap.ticker.add(() => drawTrail(false));
ScrollTrigger.addEventListener("refresh", buildTrail);

/* =================== shared bits =================== */
const disposers = [];
function bgSections() {
  $$("section[data-bg]", app).forEach((s) => {
    ScrollTrigger.create({
      trigger: s, start: "top 55%", end: "bottom 55%",
      onToggle: (st) => { if (st.isActive) setBg(s.dataset.bg); },
    });
  });
}
function setBg(c) { document.body.style.backgroundColor = c; header.classList.toggle("on-dark", c === "#3a1f2b"); }
function reveals() {
  const els = $$(".h2, .label, .pcard, .best__head .btn, .news__box > *, .manifesto__sig, .shophero__sub, .crumb, .foot__cols > div", app)
    .filter((e) => !e.closest(".coll, .ings, .hero, .pd__info"));
  gsap.set(els, { opacity: 0, y: 40 });
  ScrollTrigger.batch(els, { start: "top 88%", once: true, onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, stagger: 0.08, duration: 1.2, ease: "expo.out", overwrite: true }) });
  gsap.from($$(".foot__word span", app), { yPercent: 40, opacity: 0, stagger: 0.04, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: $(".foot__word", app), start: "top 95%" } });
  $$("[data-go]", app).forEach((b) => b.addEventListener("click", () => lenis.scrollTo("#" + b.dataset.go, { duration: 1.6 })));
}
function heroIn(delay = 0) {
  const tl = gsap.timeline({ delay });
  tl.to($$("[data-hero]", app), { yPercent: 0, duration: 1.5, stagger: 0.09, ease: "expo.out" }, 0);
  if ($(".hero", app)) {
    tl.fromTo("#heroArch", { opacity: 0, scale: 0.86, yPercent: -42 }, { opacity: 1, scale: 1, yPercent: -50, duration: 1.8, ease: "expo.out" }, 0.1)
      .from(".hero__float", { scale: 0, rotation: -40, duration: 1.4, stagger: 0.1, ease: "back.out(1.6)" }, 0.6)
      .from(".hero__eyebrow, .hero__side, .hero__scroll", { opacity: 0, y: 24, duration: 1.2, stagger: 0.1, ease: "expo.out" }, 0.5);
  }
  return tl;
}

/* =================== gold dust (hero canvas) =================== */
function dust(c) {
  const ctx = c.getContext("2d"); if (!ctx) return () => {};
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  let w = 0, h = 0, run = true, vis = true, mx = -999, my = -999, raf;
  const size = () => { w = c.offsetWidth; h = c.offsetHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size();
  const N = innerWidth < 760 ? 34 : 80;
  const ps = Array.from({ length: N }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 0.6 + Math.random() * 2.2, vy: 0.12 + Math.random() * 0.45, ph: Math.random() * 6.28, rose: Math.random() < 0.3, ox: 0, oy: 0 }));
  const mv = (e) => { const r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
  addEventListener("pointermove", mv); addEventListener("resize", size);
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }); io.observe(c);
  const loop = (t) => {
    if (!run) return; raf = requestAnimationFrame(loop);
    if (!vis) return;
    ctx.clearRect(0, 0, w, h);
    for (const p of ps) {
      p.y -= p.vy; p.x += Math.sin(t * 0.0006 + p.ph) * 0.25;
      if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
      const dx = p.x + p.ox - mx, dy = p.y + p.oy - my, d2 = dx * dx + dy * dy;
      if (d2 < 16000) { const f = (1 - d2 / 16000) * 3; p.ox += dx / Math.sqrt(d2 + 1) * f; p.oy += dy / Math.sqrt(d2 + 1) * f; }
      p.ox *= 0.94; p.oy *= 0.94;
      const a = 0.35 + 0.35 * Math.sin(t * 0.002 + p.ph);
      const col = p.rose ? "229,143,169" : "201,162,75";
      ctx.fillStyle = `rgba(${col},${a * 0.18})`; ctx.beginPath(); ctx.arc(p.x + p.ox, p.y + p.oy, p.r * 3.2, 0, 6.283); ctx.fill();
      ctx.fillStyle = `rgba(${col},${a})`; ctx.beginPath(); ctx.arc(p.x + p.ox, p.y + p.oy, p.r, 0, 6.283); ctx.fill();
    }
  };
  if (!reduce) raf = requestAnimationFrame(loop);
  return () => { run = false; cancelAnimationFrame(raf); io.disconnect(); removeEventListener("pointermove", mv); removeEventListener("resize", size); };
}

/* word splitter that understands Thai (no spaces between words) */
function splitWords(el) {
  const seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("th", { granularity: "word" }) : null;
  [...el.childNodes].forEach((n) => {
    if (n.nodeType !== 3 || !n.textContent.trim()) return;
    const parts = seg ? [...seg.segment(n.textContent)].map((s) => s.segment) : n.textContent.split(/(\s+)/);
    const frag = document.createDocumentFragment();
    parts.forEach((p) => { if (/^\s+$/.test(p)) frag.append(" "); else if (p) { const s = document.createElement("span"); s.className = "w"; s.textContent = p; frag.append(s); } });
    n.replaceWith(frag);
  });
  return $$(".w, .pill", el);
}

/* =================== HOME =================== */
function initHome() {
  disposers.push(dust($("#dust")));
  gsap.set("#heroArch", { xPercent: -50, yPercent: -50, x: 0, y: 0 });
  gsap.set(".coll__blob, .coll__prods", { xPercent: -50, yPercent: -50, x: 0, y: 0 });

  // mouse parallax in the hero
  if (fine) {
    const items = $$("[data-depth]", app).map((el) => ({ d: +el.dataset.depth, x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3" }), y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3" }) }));
    const hero = $(".hero", app);
    hero.addEventListener("pointermove", (e) => { const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5; items.forEach((i) => { i.x(nx * 26 * i.d); i.y(ny * 20 * i.d); }); });
  }
  gsap.to(".hero__float", { rotation: (i) => [8, -10, 12, -8][i], duration: (i) => 3 + i * 0.6, yoyo: true, repeat: -1, ease: "sine.inOut" });

  // hero dissolves as you scroll: words part like curtains, arch drifts up
  gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } })
    .to(".hero__w--1", { xPercent: -28, ease: "none" }, 0)
    .to(".hero__w--2", { xPercent: 28, ease: "none" }, 0)
    .to(".hero__w--3", { xPercent: -18, ease: "none" }, 0)
    .to("#heroArch", { y: () => -innerHeight * 0.18, scale: 0.9, ease: "none" }, 0)
    .to(".hero__prod", { rotation: -8, ease: "none" }, 0);

  // marquee: endless, speeds up with scroll velocity
  const row = $(".marq__row", app); row.innerHTML += row.innerHTML;
  const mq = gsap.to(row, { xPercent: -50, duration: 26, ease: "none", repeat: -1 });
  const onV = ({ velocity }) => gsap.to(mq, { timeScale: 1 + Math.min(5, Math.abs(velocity) * 0.25), duration: 0.3, overwrite: true, onComplete: () => gsap.to(mq, { timeScale: 1, duration: 1 }) });
  lenis.on("scroll", onV); disposers.push(() => lenis.off("scroll", onV));

  // manifesto words light up one by one
  const words = splitWords($("[data-words]", app));
  gsap.set($$(".pill", app), { scale: 0.3, opacity: 0.14 });
  gsap.to(words, { opacity: 1, scale: 1, stagger: 0.12, ease: "none", scrollTrigger: { trigger: "[data-words]", start: "top 78%", end: "bottom 50%", scrub: true } });

  // signature collection: pinned, three products take turns
  const stage = $("#collStage"), blob = $("#collBlob"), num = $("#collNum");
  const get = (cls) => $$(cls, stage);
  const [names, prods, texts, infos] = [".coll__name", ".coll__prod", ".coll__text", ".coll__info"].map(get);
  const dots = $$(".coll__dots i", stage);
  const tones = ["#f2c4d0", "#f7e3a1", "#c9d6c1"];
  let cur = -1;
  const show = (i, instant) => {
    if (i === cur) return;
    const dir = i > cur ? 1 : -1, prev = cur; cur = i;
    const d = instant ? 0 : 1;
    if (prev > -1) {
      gsap.to(prods[prev], { opacity: 0, yPercent: -24 * dir, rotation: -12 * dir, scale: 0.9, duration: 0.8 * d, ease: "power3.in", overwrite: true });
      gsap.to([names[prev], texts[prev], infos[prev]], { opacity: 0, y: -30 * dir, duration: 0.5 * d, overwrite: true });
      infos[prev].classList.remove("on");
    }
    gsap.fromTo(prods[i], { opacity: 0, yPercent: 30 * dir, rotation: 14 * dir, scale: 0.9 }, { opacity: 1, yPercent: 0, rotation: 0, scale: 1, duration: 1.2 * d, delay: 0.25 * d, ease: "expo.out", overwrite: true });
    gsap.fromTo(names[i], { opacity: 0, xPercent: 12 * dir }, { opacity: 1, xPercent: 0, duration: 1.4 * d, ease: "expo.out", overwrite: true });
    gsap.fromTo([texts[i], infos[i]], { opacity: 0, y: 30 * dir }, { opacity: 1, y: 0, duration: 1 * d, delay: 0.2 * d, stagger: 0.08, ease: "expo.out", overwrite: true });
    infos[i].classList.add("on");
    gsap.to(blob, { backgroundColor: tones[i], scale: 1.04, duration: 0.6 * d, yoyo: true, repeat: instant ? 0 : 1, ease: "sine.inOut" });
    num.textContent = String(i + 1).padStart(2, "0");
  };
  show(0, true);
  ScrollTrigger.create({
    trigger: stage, pin: true, start: "top top", end: () => "+=" + innerHeight * 2.4, anticipatePin: 1,
    onUpdate: (s) => { const p = s.progress * 3; show(Math.min(2, Math.floor(p))); dots.forEach((dt, k) => dt.style.setProperty("--p", Math.max(0, Math.min(1, p - k)))); },
  });

  // ingredients: horizontal gallery
  const track = $("#ingsTrack");
  const dist = () => Math.max(0, track.scrollWidth - innerWidth);
  const hz = gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: "#ingsStage", pin: true, start: "top top", end: () => "+=" + dist(), scrub: 0.6, invalidateOnRefresh: true } });
  $$(".ing__art", track).forEach((a) => gsap.from(a, { rotation: -25, scale: 0.6, ease: "none", scrollTrigger: { trigger: a, containerAnimation: hz, start: "left right", end: "center 60%", scrub: true } }));

  // ritual: cards stack, the one underneath steps back
  const rc = $$(".rcard", app);
  rc.forEach((c, i) => { if (rc[i + 1]) gsap.to(c, { scale: 0.93, ease: "none", scrollTrigger: { trigger: rc[i + 1], start: "top bottom", end: "top 25%", scrub: true } }); });
  rc.forEach((c) => gsap.from($(".rcard__art svg", c), { yPercent: 18, rotation: 8, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "top 30%", scrub: true } }));

  // silk film: opens to full bleed
  disposers.push(silk($("#silk")));
  gsap.fromTo(".film", { "--inset": innerWidth < 760 ? "4vw" : "8vw" }, { "--inset": "0vw", ease: "none", scrollTrigger: { trigger: ".film", start: "top bottom", end: "top top", scrub: true } });
  gsap.from(".film__big > *", { yPercent: 70, opacity: 0, stagger: 0.15, ease: "none", scrollTrigger: { trigger: ".film", start: "top 70%", end: "center 55%", scrub: true } });
  gsap.to(".film__text", { yPercent: -30, ease: "none", scrollTrigger: { trigger: ".film", start: "center center", end: "bottom top", scrub: true } });

  // pets: columns drift at different speeds
  const box = $(".pets__cols", app);
  $$(".pets__col", app).forEach((col, i) => {
    if (!col.offsetParent) return;
    const [a, b] = [[0, 0.9], [0.75, 0.05], [0.15, 0.95]][i];
    const r = () => Math.max(0, col.offsetHeight - box.offsetHeight);
    gsap.fromTo(col, { y: () => -r() * a }, { y: () => -r() * b, ease: "none", scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true } });
  });

  $("#newsForm").addEventListener("submit", (e) => { e.preventDefault(); $("#newsMsg").textContent = "ขอบคุณค่ะ (ฟอร์มตัวอย่าง ยังไม่ได้ส่งอีเมลจริง)"; e.target.reset(); });
}

/* =================== SHOP =================== */
function initShop() {
  const grid = $("#grid"), st = { cat: "all", q: "", sort: "feat" };
  const draw = (anim = true) => {
    let list = PRODUCTS.filter((p) => (st.cat === "all" || p.cat === st.cat) && (!st.q || (p.name + p.th + p.short).toLowerCase().includes(st.q)));
    if (st.sort === "low") list = [...list].sort((a, b) => a.sizes[0].p - b.sizes[0].p);
    if (st.sort === "high") list = [...list].sort((a, b) => b.sizes[0].p - a.sizes[0].p);
    if (st.sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    grid.innerHTML = list.map(card).join("");
    $("#count").textContent = `แสดง ${list.length} จาก ${PRODUCTS.length} รายการ`;
    $("#empty").hidden = !!list.length;
    if (anim) gsap.from(grid.children, { y: 60, opacity: 0, rotation: (i) => (i % 2 ? 2 : -2), duration: 1.1, stagger: 0.07, ease: "expo.out" });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };
  $$(".chip", app).forEach((c) => c.addEventListener("click", () => {
    $$(".chip", app).forEach((x) => { x.classList.toggle("on", x === c); x.setAttribute("aria-selected", x === c); });
    st.cat = c.dataset.cat; draw();
  }));
  let qt; $("#q").addEventListener("input", (e) => { clearTimeout(qt); qt = setTimeout(() => { st.q = e.target.value.trim().toLowerCase(); draw(); }, 180); });
  $("#sort").addEventListener("change", (e) => { st.sort = e.target.value; draw(); });
  $("#reset").addEventListener("click", () => { st.cat = "all"; st.q = ""; $("#q").value = ""; $$(".chip", app).forEach((x, i) => x.classList.toggle("on", !i)); draw(); });
  draw(false);
  gsap.from(grid.children, { y: 80, opacity: 0, duration: 1.3, stagger: 0.08, ease: "expo.out", delay: 0.5 });
}

/* =================== PRODUCT =================== */
function initProduct(p) {
  const sel = { s: 0, f: 0, q: 1 };
  const main = $("#pdMain"), slides = $$(".pd__slide", main), thumbs = $$(".pd__thumb", app);
  const go = (v) => {
    slides.forEach((s, i) => s.classList.toggle("on", i === v));
    thumbs.forEach((t, i) => { t.classList.toggle("on", i === v); t.setAttribute("aria-selected", i === v); });
  };
  thumbs.forEach((t, i) => t.addEventListener("click", () => go(i)));
  if (fine) {
    main.addEventListener("pointerenter", () => main.classList.add("zoom"));
    main.addEventListener("pointerleave", () => main.classList.remove("zoom"));
    main.addEventListener("pointermove", (e) => {
      const z = $(".pd__slide.on .pd__zoom", main), r = main.getBoundingClientRect();
      z.style.transformOrigin = `${((e.clientX - r.left - z.offsetLeft) / z.offsetWidth) * 100}% ${((e.clientY - r.top - z.offsetTop) / z.offsetHeight) * 100}%`;
    });
  } else main.addEventListener("click", () => main.classList.toggle("zoom"));
  // swipe between views on touch
  let sx = null;
  main.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  main.addEventListener("touchend", (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) { const cur = slides.findIndex((s) => s.classList.contains("on")); go((cur + (dx < 0 ? 1 : -1) + 3) % 3); } sx = null; });

  const price = { v: p.sizes[0].p };
  const upd = () => {
    const unit = p.sizes[sel.s].p;
    gsap.to(price, { v: unit, duration: 0.6, ease: "power2.out", onUpdate: () => { $("#pdPrice").textContent = baht(Math.round(price.v)); } });
    $("#pdUnit").textContent = "/ " + p.sizes[sel.s].s;
    $("#pdTotal").textContent = baht(unit * sel.q);
    $("#mbarPrice").textContent = baht(unit * sel.q);
    $("#qVal").textContent = sel.q;
  };
  $$(".pills", app).forEach((g) => g.addEventListener("click", (e) => {
    const b = e.target.closest(".pill2"); if (!b) return;
    $$(".pill2", g).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    sel[g.dataset.opt === "size" ? "s" : "f"] = +b.dataset.i; upd();
  }));
  $("#qMinus").addEventListener("click", () => { sel.q = Math.max(1, sel.q - 1); upd(); });
  $("#qPlus").addEventListener("click", () => { sel.q = Math.min(20, sel.q + 1); upd(); });
  const add = (btn) => { fly(btn); setTimeout(() => addToCart(p.id, sel.s, sel.f, sel.q), reduce ? 0 : 750); };
  $("#addCart").addEventListener("click", (e) => add(e.currentTarget));
  $("#mbarAdd").addEventListener("click", (e) => add(e.currentTarget));

  $$(".acc details", app).forEach((d) => d.addEventListener("toggle", () => {
    const bs = $$(".bar i b", d);
    if (d.open && bs.length) gsap.fromTo(bs, { scaleX: 0 }, { scaleX: 1, duration: 1.2, stagger: 0.08, ease: "expo.out" });
    ScrollTrigger.refresh();
  }));
  // page intro for the details column
  gsap.from(".pd__info > *:not(.pd__name)", { y: 30, opacity: 0, duration: 1.2, stagger: 0.05, ease: "expo.out", delay: 0.35 });
  gsap.from(".pd__main, .pd__thumb", { y: 50, opacity: 0, duration: 1.4, stagger: 0.08, ease: "expo.out", delay: 0.2 });
  const mbar = $("#mbar");
  ScrollTrigger.create({ trigger: "#buy", start: "bottom top+=60", endTrigger: ".related", end: "top bottom", onToggle: (s) => mbar.classList.toggle("on", s.isActive) });
}

/* =================== router + transitions =================== */
const ROUTES = { home, shop };
function parse(hash = location.hash) {
  const h = hash.replace(/^#/, "");
  if (!h || h === "home") return { name: "home", key: "home" };
  if (h === "shop") return { name: "shop", key: "shop" };
  const m = h.match(/^product-([a-z-]+)$/);
  if (m) { const p = byId(m[1]); return p ? { name: "product", key: "product-" + p.id, p } : { name: "shop", key: "shop" }; }
  return null;
}
let current = null, ctx = null, busy = false;
function render(r) {
  ctx && ctx.revert();
  disposers.splice(0).forEach((f) => f && f());
  app.innerHTML = (r.name === "product" ? product(r.p) : ROUTES[r.name]()) + footer();
  current = r.key;
  $$(".nav a").forEach((a) => a.classList.toggle("on", a.dataset.nav === r.name));
  document.title = r.name === "product" ? `${r.p.name} | AllAboutPet` : r.name === "shop" ? "ร้านค้า | AllAboutPet" : "AllAboutPet | Maison de petits soins";
  lenis.scrollTo(0, { immediate: true, force: true });
  setBg(($("section[data-bg]", app) || {}).dataset?.bg || "#fbf6ee");
  ctx = gsap.context(() => {
    gsap.set($$("[data-hero]", app), { yPercent: 115 });
    if (r.name === "home") initHome();
    if (r.name === "shop") initShop();
    if (r.name === "product") initProduct(r.p);
    bgSections();
    reveals();
  }, app);
  magnetic(app);
  ScrollTrigger.refresh();
}
async function go(r) {
  if (busy) return; busy = true;
  setMenu(false); openCart(false);
  const c = $("#curtain"), ci = $(".curtain__in"), m = $(".curtain__mono");
  if (reduce) { render(r); heroIn(0); busy = false; return; }
  gsap.set(c, { visibility: "visible" });
  await gsap.timeline()
    .fromTo(ci, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75, ease: "expo.inOut" })
    .fromTo(m, { opacity: 0, scale: 0.8, rotation: -30 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.5, ease: "expo.out" }, 0.4);
  render(r);
  heroIn(0.35);
  await gsap.timeline()
    .to(m, { opacity: 0, scale: 1.1, duration: 0.3 })
    .to(ci, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.85, ease: "expo.inOut" }, 0.1);
  gsap.set(c, { visibility: "hidden" });
  busy = false;
  app.focus({ preventScroll: true });
}
addEventListener("hashchange", () => { const r = parse(); if (r && r.key !== current) go(r); });
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const r = parse(a.getAttribute("href"));
  if (r && r.key === current) { e.preventDefault(); setMenu(false); openCart(false); lenis.scrollTo(0, { duration: 1.4 }); }
});

/* =================== boot =================== */
const first = parse() || parse("#home");
render(first);
document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
addEventListener("load", () => ScrollTrigger.refresh());

(async function boot() {
  const num = $("#loaderNum"), o = { v: 0 };
  if (reduce) { $("#loader").remove(); heroIn(0); return; }
  lenis.stop();
  const tl = gsap.timeline();
  tl.to(".ld-c", { strokeDashoffset: 0, duration: 1.5, ease: "power2.inOut" }, 0)
    .to(".ld-p", { strokeDashoffset: 0, duration: 1, ease: "power2.inOut" }, 0.6)
    .to(".ld-a", { opacity: 1, duration: 0.9 }, 0.5)
    .to(".loader__word > *", { y: 0, duration: 1.1, stagger: 0.1, ease: "expo.out" }, 0.4)
    .to(o, { v: 100, duration: 1.9, ease: "power2.inOut", onUpdate: () => { num.textContent = Math.round(o.v); } }, 0);
  await Promise.all([tl, document.fonts ? document.fonts.ready : null]);
  ScrollTrigger.refresh();
  heroIn(0.45);
  await gsap.timeline()
    .to(".loader__word > *, .loader__mono, .loader__num", { yPercent: -60, opacity: 0, duration: 0.6, stagger: 0.04, ease: "power3.in" })
    .to("#loader", { clipPath: "inset(0% 0% 100% 0%)", duration: 1.1, ease: "expo.inOut" }, 0.3);
  $("#loader").remove();
  lenis.start();
})();
