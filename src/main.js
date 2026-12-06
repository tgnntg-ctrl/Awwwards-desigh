import "@fontsource/bricolage-grotesque/700.css";
import "@fontsource/bricolage-grotesque/800.css";
import "@fontsource/mitr/400.css";
import "@fontsource/mitr/500.css";
import "@fontsource/mitr/600.css";
import "@fontsource/mitr/700.css";
import "@fontsource/anuphan/400.css";
import "@fontsource/anuphan/500.css";
import "@fontsource/anuphan/600.css";
import "@fontsource/sriracha/400.css";
import "./style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { PRODUCTS, COUPONS, SHIP, byId, baht, priceOf, totals } from "./data.js";
import { productArt, dog, cat } from "./toon.js";
import { home, shop, promo, product, footer, card } from "./views.js";
import { checkout, orderPage, auth, account, PAY, DELIVERY, STATUS } from "./pages.js";
import * as store from "./store.js";
import { searchBody, searchProducts, comparePage, about, privacy, terms } from "./extras.js";
import { initProfile } from "./profile.js";
import { floodify, floodAnim, floodIn, pageColor, wipeIn, wipeOut } from "./flood.js";
import { initArc } from "./arc3d.js";

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const app = $("#app");

/* =================== smooth scroll + header =================== */
const lenis = new Lenis({ lerp: reduce ? 1 : 0.1 });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
const leashLine = $("#leashLine"), headerEl = $("#header");
const showHead = () => {}; // header always visible
lenis.on("scroll", ({ scroll, limit }) => {
  const p = limit > 0 ? Math.min(1, scroll / limit) : 0;
  leashLine.style.transform = `scaleX(${p})`;
  headerEl.classList.toggle("scrolled", scroll > 40);
});

/* nav: a soft pill slides to whichever item is hovered, and rests on the current page */
const navEl = $("#nav"), navInd = $("#navInd");
function navTo(a) {
  if (!a || !navEl.offsetWidth) { navInd.style.opacity = 0; return; }
  const r = a.getBoundingClientRect(), n = navEl.getBoundingClientRect();
  navInd.style.width = r.width + "px"; navInd.style.transform = `translateX(${r.left - n.left}px)`; navInd.style.opacity = 1;
}
$$(".nav > a, .nav__dd > a").forEach((a) => { a.addEventListener("pointerenter", () => navTo(a)); a.addEventListener("focus", () => navTo(a)); });
navEl.addEventListener("pointerleave", () => navTo($(".nav a.on")));
addEventListener("resize", () => navTo($(".nav a.on")));
// search overlay with live suggestions (opens from the header button or the "/" key)
const srch = $("#srch"), srchIn = $("#srchIn"), srchOut = $("#srchOut");
let srchLast = null, srchT;
const drawSearch = () => { srchOut.innerHTML = searchBody(srchIn.value, store.recent(), store.searches()); };
function openSearch(on) {
  if (on === srch.classList.contains("open")) return;
  srch.classList.toggle("open", on); srch.setAttribute("aria-hidden", String(!on));
  document.body.classList.toggle("srch-open", on);
  if (on) { srchLast = document.activeElement; setMenu(false); openCart(false); drawSearch(); lenis.stop(); setTimeout(() => srchIn.focus(), 80); }
  else { lenis.start(); if (srchLast && srchLast.focus && document.contains(srchLast)) srchLast.focus({ preventScroll: true }); }
}
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-search]")) { e.preventDefault(); openSearch(true); return; }
  if (!srch.classList.contains("open")) return;
  if (e.target.closest("[data-sclose]")) { openSearch(false); return; }
  const sq = e.target.closest("[data-sq]"); if (sq) { srchIn.value = sq.dataset.sq; drawSearch(); srchIn.focus(); return; }
  if (e.target.closest("[data-sclear]")) { store.clearSearches(); drawSearch(); srchIn.focus(); return; }
  if (e.target.closest("#srchOut a")) { store.pushSearch(srchIn.value); openSearch(false); }
});
srchIn.addEventListener("input", () => { clearTimeout(srchT); srchT = setTimeout(drawSearch, 90); });
$("#srchForm").addEventListener("submit", (e) => {
  e.preventDefault(); const q = srchIn.value.trim(); if (!q) return;
  store.pushSearch(q); openSearch(false); location.hash = "#shop?q=" + encodeURIComponent(q);
});
srch.addEventListener("keydown", (e) => {
  if (e.key !== "Tab") return; // keep keyboard focus inside the dialog
  const f = $$("input, button, a[href]", srch).filter((x) => x.offsetParent); if (!f.length) return;
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
  else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && srch.classList.contains("open")) { openSearch(false); return; }
  if (e.key === "/" && !srch.classList.contains("open") && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "")) { e.preventDefault(); openSearch(true); }
});

// compare tray
function updCmp() {
  const ids = store.compareList(), tray = $("#cmpTray");
  tray.hidden = !ids.length || ["compare", "checkout", "order", "auth"].includes(document.body.dataset.page);
  $("#cmpN").textContent = ids.length;
  $("#cmpThumbs").innerHTML = ids.map(byId).filter(Boolean).map((p) => `<a href="#product-${p.id}" style="--c:${p.c}" aria-label="${p.name}">${productArt(p)}</a>`).join("");
}
const setCmpBtns = (id, on) => $$(`.cmpb[data-cmp="${id}"]`).forEach((b) => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); const t = $("span", b); if (t) t.textContent = on ? "อยู่ในรายการเทียบ" : "เปรียบเทียบ"; });

// cookie consent (PDPA)
const ck = $("#cookie");
function showCookie(on, settings = false) {
  ck.hidden = !on; document.body.classList.toggle("ck-open", on);
  if (!on) return;
  const c = store.consent() || {};
  $("#ckA").checked = !!c.analytics; $("#ckM").checked = !!c.marketing;
  $("#cookieSet").hidden = !settings; ck.dataset.settings = settings ? "1" : "";
  $('[data-ck="settings"] span', ck).textContent = settings ? "บันทึกที่เลือก" : "ตั้งค่า";
}
ck.addEventListener("click", (e) => {
  const b = e.target.closest("[data-ck]"); if (!b) return;
  const k = b.dataset.ck;
  if (k === "settings" && !ck.dataset.settings) { showCookie(true, true); return; }
  const c = k === "all" ? { analytics: true, marketing: true } : k === "necessary" ? { analytics: false, marketing: false } : { analytics: $("#ckA").checked, marketing: $("#ckM").checked };
  store.setConsent(c); showCookie(false); toast("บันทึกการตั้งค่าคุกกี้แล้ว ✓");
});

document.addEventListener("click", (e) => {
  const cb = e.target.closest("[data-cmp]");
  if (cb) {
    e.preventDefault();
    const id = cb.dataset.cmp, r = store.toggleCompare(id);
    if (r.full) { toast(`เทียบได้สูงสุด 3 ชิ้น <a href="#compare" style="text-decoration:underline">ไปหน้าเทียบ</a>`); return; }
    setCmpBtns(id, r.on); updCmp();
    if (current === "compare") refresh();
    else toast(r.on ? `เพิ่ม <b>${byId(id).name}</b> ในรายการเทียบ · <a href="#compare" style="text-decoration:underline">ดูเลย</a>` : "เอาออกจากรายการเทียบแล้ว");
    return;
  }
  if (e.target.closest("[data-cmp-clear]")) { store.compareList().forEach((id) => setCmpBtns(id, false)); store.clearCompare(); updCmp(); if (current === "compare") refresh(); return; }
  if (e.target.closest("[data-recent-clear]")) { store.clearRecent(); const sec = e.target.closest(".recent"); if (sec) sec.remove(); ScrollTrigger.refresh(); toast("ล้างประวัติการดูแล้ว"); return; }
  const lg = e.target.closest("[data-legal]"); if (lg) { toAnchor("lg" + lg.dataset.legal); return; }
  if (e.target.closest("[data-cookie-open]")) { e.preventDefault(); setMenu(false); showCookie(true, true); }
});

/* =================== cursor + magnetic =================== */
if (fine) {
  const cur = $("#cursor"), lab = $("#cursorLabel");
  const cx = gsap.quickTo(cur, "x", { duration: 0.35, ease: "power3" }), cy = gsap.quickTo(cur, "y", { duration: 0.35, ease: "power3" });
  addEventListener("pointermove", (e) => { cx(e.clientX); cy(e.clientY); });
  document.addEventListener("pointerover", (e) => {
    const big = e.target.closest("[data-cursor]"), link = e.target.closest("a, button, summary, select, input, label, .ball");
    cur.classList.toggle("is-big", !!big); cur.classList.toggle("is-link", !big && !!link);
    lab.textContent = big ? big.dataset.cursor : "";
  });
}
function magnetic(root) {
  if (!fine) return;
  $$("[data-magnetic]", root).forEach((el) => {
    const qx = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1,.5)" }), qy = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1,.5)" });
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.2); qy((e.clientY - r.top - r.height / 2) * 0.3); });
    el.addEventListener("pointerleave", () => { qx(0); qy(0); });
  });
}

/* =================== toast =================== */
let toastT;
function toast(html) { const t = $("#toast"); t.innerHTML = html; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2600); }

/* =================== countdown (flash sale ends at local midnight) =================== */
function tickCd() {
  const now = new Date(), end = new Date(now); end.setHours(24, 0, 0, 0);
  let s = Math.max(0, Math.floor((end - now) / 1000));
  const h = String(Math.floor(s / 3600)).padStart(2, "0"), m = String(Math.floor((s % 3600) / 60)).padStart(2, "0"); s = String(s % 60).padStart(2, "0");
  $$("[data-cd]").forEach((el) => { const H = $("[data-h]", el), M = $("[data-m]", el), S = $("[data-s]", el); if (H) H.textContent = h; if (M) M.textContent = m; if (S) S.textContent = s; });
}
setInterval(tickCd, 1000);

/* =================== cart + promotions =================== */
const KEY = "allaboutpet-cart-v4";
let state = { items: [], code: "" };
try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && Array.isArray(s.items)) state = { items: s.items.filter((i) => byId(i.id)), code: s.code || "" }; } catch { /* fresh cart */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: cart lives for this visit */ } };
const cartEl = $("#cart");
function renderCart() {
  const T = totals(state.items, state.code);
  const n = state.items.reduce((a, i) => a + i.q, 0);
  $("#cartCount").textContent = n; $("#cartHeadCount").textContent = `(${n})`;
  // free shipping meter
  const pct = state.items.length ? Math.min(100, (T.goods / SHIP.free) * 100) : 0;
  $("#shipMsg").innerHTML = !state.items.length ? `ช้อปครบ <b>${baht(SHIP.free)}</b> ส่งฟรี!` : T.ship === 0 ? `เย้! ออเดอร์นี้ <b>ส่งฟรี</b> 🎉` : `ช้อปอีก <b>${baht(T.toFree)}</b> ส่งฟรี!`;
  $("#shipBar").style.width = (T.ship === 0 && state.items.length ? 100 : pct) + "%";
  $("#shipTruck").style.left = (T.ship === 0 && state.items.length ? 100 : pct) + "%";
  // lines
  $("#cartList").innerHTML = state.items.length ? state.items.map((i, k) => {
    const p = byId(i.id), now = priceOf(p, i.s) * i.q, was = p.sizes[i.s].p * i.q;
    return `<div class="citem" style="--c:${p.c}"><a class="citem__img" href="#product-${p.id}">${productArt(p)}</a>
      <div><h4>${p.name}</h4><p>${p.sizes[i.s].s} · ${p.flavors[i.f]}</p>${p.deal === "b2g1" ? `<span class="citem__tag">ซื้อ 2 แถม 1</span>` : ""}<br /><div class="citem__q"><button data-q="${k}" data-d="-1" aria-label="ลด">−</button><span>${i.q}</span><button data-q="${k}" data-d="1" aria-label="เพิ่ม">+</button></div></div>
      <div class="citem__r"><b>${baht(now)}</b>${now < was ? `<s>${baht(was)}</s>` : ""}<button data-rm="${k}">ลบ</button></div></div>`;
  }).join("") : `<div class="cart__empty">${cat()}<p>ตะกร้ายังว่างอยู่เลย</p><a class="btn btn--pink btn--sm" href="#shop" data-close><span>ไปช้อปกัน</span></a></div>`;
  // coupons
  $("#couponChips").innerHTML = COUPONS.map((c) => `<button type="button" data-coupon="${c.code}" class="${c.code === state.code ? "used" : ""}" style="--c:${c.c}">${c.code}</button>`).join("");
  $$(".pchip").forEach((b) => b.classList.toggle("used", b.dataset.coupon === state.code));
  // summary
  const row = (k, v, cls = "") => `<dt class="${cls}">${k}</dt><dd class="${cls}">${v}</dd>`;
  $("#sum").innerHTML = [
    row("ราคาสินค้า", baht(T.full)),
    T.saleSave ? row("ส่วนลดราคาพิเศษ", "−" + baht(T.saleSave), "neg") : "",
    T.deal ? row("ซื้อ 2 แถม 1", "−" + baht(T.deal), "neg") : "",
    state.code ? row(`โค้ด ${state.code} <button type="button" data-uncoupon style="text-decoration:underline;font-size:12px">เอาออก</button>`, T.coupon ? "−" + baht(T.coupon) : (T.note ? "—" : "ใช้แล้ว"), "neg") : "",
    T.note ? `<p class="warn">${T.note}</p>` : "",
    row("ค่าจัดส่ง", T.ship ? baht(T.ship) : "ฟรี"),
    row("ยอดชำระ", baht(T.total), "tot"),
  ].join("");
  updShipHint();
}
let updShipHint = () => {};
function addToCart(id, s = 0, f = 0, q = 1, from) {
  if (byId(id).stock === 0) { toast(`<b>${byId(id).name}</b> หมดชั่วคราว · <a href="#product-${id}" style="text-decoration:underline">รับแจ้งเตือนเมื่อมีของ</a>`); return; }
  const hit = state.items.find((i) => i.id === id && i.s === s && i.f === f);
  hit ? (hit.q += q) : state.items.push({ id, s, f, q });
  save();
  const done = () => {
    renderCart();
    showHead();
    const b = $("#cartBtn"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
    const p = byId(id);
    const T = totals(state.items, state.code);
    toast(`ใส่ <b>${p.name}</b> แล้ว · ${T.ship ? `อีก ${baht(T.toFree)} ส่งฟรี` : "ส่งฟรีแล้ว!"}`);
  };
  from && !reduce ? fly(from, byId(id), done) : done();
}
function fly(from, p, done) {
  showHead();
  const a = from.getBoundingClientRect(), b = $("#cartBtn").getBoundingClientRect();
  const d = document.createElement("div"); d.className = "fly"; d.innerHTML = productArt(p); document.body.append(d);
  gsap.set(d, { x: a.left + a.width / 2, y: a.top + a.height / 2, scale: 1.2 });
  gsap.to(d, { x: b.left + b.width / 2, rotation: 360, duration: 0.75, ease: "power1.inOut" });
  gsap.to(d, { y: b.top + b.height / 2, scale: 0.35, duration: 0.75, ease: "back.in(1.4)", onComplete: () => { d.remove(); done(); } });
}
function applyCoupon(code, quiet) {
  code = (code || "").trim().toUpperCase();
  const c = COUPONS.find((x) => x.code === code);
  if (!c) { toast("ไม่พบโค้ดนี้ ลองใหม่อีกครั้งนะ"); return; }
  state.code = c.code; save(); renderCart();
  showHead();
  const cb = $("#cartBtn"); cb.classList.remove("bump"); void cb.offsetWidth; cb.classList.add("bump");
  try { navigator.clipboard && navigator.clipboard.writeText(c.code).catch(() => {}); } catch { /* clipboard not allowed */ }
  if (!quiet) toast(`เก็บโค้ด <b>${c.code}</b> แล้ว ใส่ในตะกร้าให้เลย`);
}
const openCart = (on) => { cartEl.classList.toggle("open", on); cartEl.setAttribute("aria-hidden", !on); on ? lenis.stop() : lenis.start(); document.body.classList.toggle("lock", on); };
$("#cartBtn").addEventListener("click", () => openCart(true));
cartEl.addEventListener("click", (e) => {
  if (e.target.closest("[data-close]")) return openCart(false);
  const q = e.target.closest("[data-q]"), rm = e.target.closest("[data-rm]");
  if (q) { const i = state.items[+q.dataset.q]; i.q += +q.dataset.d; if (i.q < 1) state.items.splice(+q.dataset.q, 1); save(); renderCart(); }
  if (rm) { state.items.splice(+rm.dataset.rm, 1); save(); renderCart(); }
  if (e.target.closest("[data-uncoupon]")) { state.code = ""; save(); renderCart(); }
  if (e.target.closest(".citem__img")) openCart(false);
});
$("#couponForm").addEventListener("submit", (e) => { e.preventDefault(); applyCoupon($("#couponCode").value); $("#couponCode").value = ""; });
$("#checkout").addEventListener("click", () => { if (!state.items.length) return toast("ตะกร้ายังว่างอยู่"); openCart(false); location.hash = "#checkout"; });
// delegated: quick-add buttons and coupon buttons anywhere
document.addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]");
  if (add) { e.preventDefault(); const card = add.closest(".card, .word, .item, .wfc"); addToCart(add.dataset.add, 0, 0, 1, (card && $(".card__art--a, .polaroid__img, .item__art, .wfc__pk", card)) || add); }
  const wb = e.target.closest("[data-wish]");
  if (wb) {
    e.preventDefault();
    const on = store.toggleWish(wb.dataset.wish);
    $$(`[data-wish="${wb.dataset.wish}"]`).forEach((b) => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); });
    toast(on ? `เก็บ <b>${byId(wb.dataset.wish).name}</b> ในรายการโปรดแล้ว ♥ <a href="#account-wish" style="text-decoration:underline">ดู</a>` : "เอาออกจากรายการโปรดแล้ว");
    if (!on && current === "account-wish") setTimeout(refresh, 300);
    return;
  }
  if (e.target.closest("[data-opencart]")) { e.preventDefault(); openCart(true); return; }
  const soc = e.target.closest("[data-social]");
  if (soc) { e.preventDefault(); toast(`ล็อกอินด้วย <b>${soc.dataset.social}</b> จะเปิดใช้ตอนเชื่อมระบบจริง`); return; }
  if (e.target.closest("[data-forgot]")) { e.preventDefault(); toast("ตอนเปิดจริง ระบบจะส่งรหัส OTP ทาง SMS ไปที่เบอร์ของคุณเพื่อตั้งรหัสใหม่"); return; }
  const cp = e.target.closest("[data-coupon]");
  if (cp && !cp.closest("#couponChips")) { e.preventDefault(); applyCoupon(cp.dataset.coupon); }
  else if (cp) { e.preventDefault(); applyCoupon(cp.dataset.coupon, true); }
});
addEventListener("keydown", (e) => { if (e.key === "Escape") { openCart(false); setMenu(false); } });

/* =================== mobile menu =================== */
let menuOpen = false;
const burger = $("#burger"), menu = $("#menu");
function setMenu(on) {
  menuOpen = on; menu.classList.toggle("open", on); burger.setAttribute("aria-expanded", on); menu.setAttribute("aria-hidden", !on);
  on ? lenis.stop() : lenis.start();
  if (on) gsap.fromTo("#menu nav a", { y: -30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.6, ease: "back.out(1.7)", delay: 0.15, clearProps: "transform,opacity" });
}
burger.addEventListener("click", () => setMenu(!menuOpen));
menu.addEventListener("click", (e) => { if (e.target.closest("a") && !(circ && !reduce)) setMenu(false); });

/* =================== shared =================== */
const disposers = [];
function reveals() {
  const els = $$(".head, .card, .deal, .cat, .set, .snap, .coupon, .acc details, .news__box, .polaroid, .word__info, .terms, .pair__item", app)
    .filter((e) => !e.closest(".build, .pd__info, .ps-hero, .finder__grid, .wf, .fh"));
  gsap.set(els, { opacity: 0, y: 50 });
  ScrollTrigger.batch(els, {
    start: "top 90%", once: true,
    onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, stagger: 0.07, duration: 0.8, ease: "back.out(1.5)", overwrite: true, clearProps: "transform,opacity" }),
  });
}
function heroIn(delay = 0) {
  const tl = gsap.timeline({ delay });
  const heads = $$("[data-hero]", app);
  if (arcCtl) arcCtl.enter(delay + 0.1);
  floodIn(app, gsap, delay);
  if (!$(".hero", app)) { if (heads.length) tl.to(heads, { yPercent: 0, rotation: 0, duration: 0.9, stagger: 0.09, ease: "back.out(1.6)" }, 0); return tl; }
  // home: one beat at a time — copy builds first, then the stage assembles piece by piece
  const cp = { clearProps: "transform,opacity" };
  tl.from(".hero__kicker", { scale: 0.4, opacity: 0, duration: 0.5, ease: "back.out(2.2)", ...cp }, 0)
    .to(heads, { yPercent: 0, rotation: 0, duration: 0.8, stagger: 0.16, ease: "back.out(1.7)" }, 0.15)
    .to(".hero__thai", { opacity: 1, duration: 0.15 }, 0.15 + 0.16 * (heads.length - 1))
    .from(".hero__lede", { y: 24, opacity: 0, duration: 0.6, ease: "power3.out", ...cp }, 0.8)
    .from(".hero__cta .btn", { y: 30, opacity: 0, scale: 0.8, stagger: 0.1, duration: 0.6, ease: "back.out(2)", ...cp }, 0.95)
    .from(".hero__note", { x: -20, rotation: -8, opacity: 0, duration: 0.6, ease: "back.out(2)", ...cp }, 1.15)
    .from(".hero__disc", { scale: 0, duration: 0.8, ease: "back.out(1.5)", ...cp }, 0.55)
    .from(".hero__ring", { opacity: 0, duration: 0.7, clearProps: "opacity" }, 0.9)
    .from(".hero__prods", { y: -180, opacity: 0, duration: 1, ease: "bounce.out", ...cp }, 0.85)
    .from(".hero__price", { x: 90, opacity: 0, duration: 0.6, ease: "back.out(1.8)", ...cp }, 1.3)
    .from(".hero__stk", { scale: 0, rotation: -180, duration: 0.7, ease: "back.out(1.8)", ...cp }, 1.4)
    .from(".hero__pet--dog", { xPercent: -70, yPercent: 30, opacity: 0, duration: 0.7, ease: "back.out(1.8)", ...cp }, 1.5)
    .from(".hero__pet--cat", { xPercent: 70, yPercent: 30, opacity: 0, duration: 0.7, ease: "back.out(1.8)", ...cp }, 1.65)
    .from(".hero__tabs", { yPercent: 80, opacity: 0, duration: 0.6, ease: "back.out(2)", clearProps: "opacity" }, 1.8)
    .from(".band", { xPercent: -105, duration: 0.9, ease: "power3.out", ...cp }, 1.75)
    .fromTo(".deco i", { "--k": 0 }, { "--k": 1, duration: 0.5, stagger: { each: 0.07, from: "random" }, ease: "back.out(2.5)" }, 1.9);
  return tl;
}

/* =================== footer physics (draggable balls, sweet-tape style) =================== */
function footBalls() {
  const foot = $("#foot", app), box = $("#footBalls", app); if (!box) return () => {};
  const bs = $$(".ball", box).map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0, r: 0, ready: false }));
  let W = 0, H = 0, F = 0, run = false, started = false, raf = 0, drag = null;
  /* the floor rides the bottom edge of the screen: scrolling up pushes the balls up, scrolling down lets them fall */
  const floorNow = () => {
    const vh = window.visualViewport?.height || innerHeight, top = box.getBoundingClientRect().top;
    const maxR = bs.reduce((m, b) => Math.max(m, b.r), 0);
    return Math.max(Math.min(maxR * 2.2, H), Math.min(H, vh - top));
  };
  const size = () => { W = box.clientWidth; H = box.clientHeight; bs.forEach((b) => { b.r = b.el.offsetWidth / 2; }); };
  const drop = () => {
    size(); F = floorNow();
    bs.forEach((b, i) => { b.x = b.r + Math.random() * (W - 2 * b.r); b.y = F - H - b.r - i * b.r * 0.9 - Math.random() * 60; b.vx = (Math.random() - 0.5) * 6; b.vy = 0; b.ready = true; b.el.style.visibility = "visible"; });
  };
  const step = () => {
    raf = requestAnimationFrame(step);
    if (!run) return;
    const nf = floorNow(), dF = nf - F; F = nf;
    for (const b of bs) {
      if (!b.ready || b === drag?.b) continue;
      b.vy += 0.55; b.vx *= 0.995; b.vy *= 0.995;
      b.x += b.vx; b.y += b.vy;
      if (b.y > F - b.r) { b.y = F - b.r; b.vy = dF < 0 ? Math.min(b.vy * -0.38, Math.max(dF, -16)) : b.vy * -0.38; b.vx *= 0.9; }
      if (b.x < b.r) { b.x = b.r; b.vx *= -0.5; }
      if (b.x > W - b.r) { b.x = W - b.r; b.vx *= -0.5; }
    }
    for (let it = 0; it < 3; it++) for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
      const A = bs[i], B = bs[j]; if (!A.ready || !B.ready) continue;
      const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 0.01, min = A.r + B.r;
      if (d >= min) continue;
      const nx = dx / d, ny = dy / d, o = (min - d) / 2;
      const ad = A === drag?.b, bd = B === drag?.b;
      if (!ad) { A.x -= nx * o * (bd ? 2 : 1); A.y -= ny * o * (bd ? 2 : 1); }
      if (!bd) { B.x += nx * o * (ad ? 2 : 1); B.y += ny * o * (ad ? 2 : 1); }
      const rv = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny;
      if (rv < 0) { const imp = -(1 + 0.45) * rv / 2; if (!ad) { A.vx -= imp * nx; A.vy -= imp * ny; } if (!bd) { B.vx += imp * nx; B.vy += imp * ny; } }
    }
    for (const b of bs) { if (!b.ready) continue; b.el.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px)`; }
  };
  const io = new IntersectionObserver(([e]) => {
    run = e.isIntersecting;
    if (run && !started) { started = true; drop(); foot.classList.add("live"); }
  }, { threshold: 0 });
  io.observe(box);
  // dragging
  const down = (e) => {
    const el = e.target.closest(".ball"); if (!el) return;
    const b = bs.find((x) => x.el === el); if (!b || !b.ready) return;
    const r = box.getBoundingClientRect();
    drag = { b, ox: e.clientX - r.left - b.x, oy: e.clientY - r.top - b.y, px: e.clientX, py: e.clientY, moved: 0, t: performance.now() };
    el.setPointerCapture(e.pointerId); el.classList.add("drag"); e.preventDefault();
  };
  const move = (e) => {
    if (!drag) return;
    const r = box.getBoundingClientRect(), b = drag.b;
    const nx = e.clientX - r.left - drag.ox, ny = e.clientY - r.top - drag.oy;
    b.vx = (nx - b.x) * 0.9; b.vy = (ny - b.y) * 0.9;
    b.x = Math.max(b.r, Math.min(W - b.r, nx)); b.y = Math.min(F - b.r, ny);
    drag.moved += Math.abs(e.clientX - drag.px) + Math.abs(e.clientY - drag.py); drag.px = e.clientX; drag.py = e.clientY;
  };
  const up = (e) => {
    if (!drag) return;
    const { b, moved } = drag; b.el.classList.remove("drag"); drag = null;
    b.el.dataset.dragged = moved > 8 ? "1" : "";
    if (moved <= 8 && b.el.tagName === "A") location.hash = b.el.getAttribute("href");
  };
  box.addEventListener("pointerdown", down); box.addEventListener("pointermove", move); box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
  box.addEventListener("click", (e) => { if (e.target.closest(".ball")) e.preventDefault(); });
  addEventListener("resize", size);
  raf = requestAnimationFrame(step);
  return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", size); };
}

/* =================== help bubble =================== */
const helpEl = $("#help"), helpBtn = $("#helpBtn"), helpPanel = $("#helpPanel");
function closeHelp() { helpEl.classList.remove("open"); helpBtn.setAttribute("aria-expanded", "false"); helpPanel.setAttribute("aria-hidden", "true"); }
helpBtn.addEventListener("click", () => {
  const on = !helpEl.classList.contains("open");
  helpEl.classList.toggle("open", on); helpBtn.setAttribute("aria-expanded", on); helpPanel.setAttribute("aria-hidden", !on);
  if (on) gsap.fromTo(".help__a", { y: 14, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.4, ease: "back.out(2)" });
});
helpPanel.addEventListener("click", (e) => {
  if (e.target.closest("[data-help=line]")) { toast("ใส่ลิงก์ LINE OA ของร้านจริงตรงนี้ (ตอนนี้เป็นตัวอย่าง)"); return; }
  if (e.target.closest("a")) closeHelp();
});
document.addEventListener("click", (e) => { if (!e.target.closest("#help")) closeHelp(); });
addEventListener("keydown", (e) => { if (e.key === "Escape") closeHelp(); });

/* =================== HOME =================== */
function initFinder() {
  const box = $("#finder", app); if (!box) return;
  const sel = { pet: "dog", kind: "all" }, cells = $$(".finder__cell", box), more = $("#finderMore", box);
  const PET = { dog: "น้องหมา", cat: "น้องแมว" };
  const apply = (anim) => {
    let n = 0; const shown = [];
    cells.forEach((c) => { const ok = c.dataset.pets.split(" ").includes(sel.pet) && (sel.kind === "all" || c.dataset.kind === sel.kind); c.hidden = !ok; if (ok) { n++; shown.push(c); } });
    $("#finderCount", box).innerHTML = n ? `เจอ <b>${n} ชิ้น</b> สำหรับ${PET[sel.pet]}` : "";
    $("#finderEmpty", box).hidden = !!n;
    more.href = "#shop-" + sel.pet; $("span", more).textContent = `ดูของ${PET[sel.pet]}ทั้งหมด →`;
    if (anim && shown.length) gsap.fromTo(shown, { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.45, ease: "back.out(1.6)", clearProps: "transform,opacity" });
    ScrollTrigger.refresh();
  };
  $$("[data-fq]", box).forEach((g) => g.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    $$("button", g).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    sel[g.dataset.fq] = b.dataset.v; apply(true);
  }));
  apply(false);
}
let arcCtl = null;
function initHome() {
  initFinder();
  // 3D arc hero → pinned inside → shop row (one travelling pack)
  arcCtl = initArc(app, { gsap, ScrollTrigger, lenis, addToCart, toFree: (ids) => totals([...state.items, ...ids.map((id) => ({ id, s: 0, f: 0, q: 1 }))], state.code).toFree });
  const ac = arcCtl; disposers.push(() => { ac.dispose(); if (arcCtl === ac) arcCtl = null; });

  // big words drift sideways, polaroids swing
  $$(".word", app).forEach((w, i) => {
    gsap.fromTo($(".word__big", w), { xPercent: i % 2 ? 10 : -10 }, { xPercent: i % 2 ? -6 : 6, ease: "none", scrollTrigger: { trigger: w, start: "top bottom", end: "bottom top", scrub: true } });
    gsap.fromTo($(".polaroid", w), { rotation: i % 2 ? -14 : 14, y: 60 }, { rotation: i % 2 ? 4 : -4, y: -20, ease: "none", scrollTrigger: { trigger: w, start: "top bottom", end: "bottom top", scrub: true } });
  });

  // bowl builder (pinned): ingredients drop in, kibble piles up, the pack pops out
  const bstage = $("#buildStage"), scene = $(".build__scene", app), drops = $$(".drop", app), kibs = $$(".kib", app), lis = $$(".build__list li", app);
  const offs = [-34, 28, -8, 44, -22];
  const tl = gsap.timeline({
    scrollTrigger: { trigger: bstage, pin: true, start: "top top", end: () => "+=" + innerHeight * 1.9, scrub: 0.6, invalidateOnRefresh: true,
      onUpdate: (s) => { const t = s.progress * tl.duration(); lis.forEach((li, i) => li.classList.toggle("on", t >= i + 0.25)); } },
  });
  // geometry helpers (scene-relative px, recomputed on refresh)
  const W = () => scene.clientWidth, H = () => scene.clientHeight;
  const rimY = () => H() - 0.04 * H() - 0.3575 * W();
  const kc = (el) => { const x = +el.dataset.x, y = +el.dataset.y, kw = 0.14 * 0.56 * W(); return [0.22 * W() + x * 0.56 * W(), H() - (0.04 * H() + 0.33 * W() + y * 0.15 * W()) - kw / 2]; };
  const bagC = () => [0.5 * W(), 0.02 * H() + 0.27 * W()];
  drops.forEach((d, i) => {
    const g = kibs.filter((k) => +k.dataset.g === i);
    const hit = () => [0.5 * W() + offs[i], rimY()];
    tl.fromTo(d, { x: offs[i] * 2, y: -80, opacity: 0, rotation: -40, scale: 1, scaleY: 1 }, { x: offs[i], y: () => rimY() - 0.12 * W(), opacity: 1, rotation: 30, duration: 0.75, ease: "power2.in" }, i)
      .to(d, { scaleY: 0.45, scaleX: 1.35, opacity: 0, duration: 0.15, ease: "power1.out" }, i + 0.72)
      // the ingredient bursts into kibble of its own colour + shape, which bounce onto the pile
      .fromTo(g, { x: (k, el) => hit()[0] - kc(el)[0], scale: 0.2, opacity: 0 }, { x: 0, scale: 1, opacity: 1, duration: 0.5, ease: "power2.out", stagger: 0.04 }, i + 0.75)
      .fromTo(g, { y: (k, el) => hit()[1] - kc(el)[1] - 40 }, { y: 0, duration: 0.5, ease: "bounce.out", stagger: 0.04, immediateRender: false }, i + 0.75);
  });
  // then the whole bowl of kibble swirls up into the bag, which fills from the bottom
  tl.fromTo(".build__pack", { opacity: 0, scale: 0.6, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(1.7)" }, 5.0)
    .to(".build__bowl", { keyframes: { rotation: [0, -3, 3, -2, 0] }, duration: 0.5, ease: "none" }, 5.0)
    .to(kibs, { x: (k, el) => bagC()[0] - kc(el)[0], y: (k, el) => bagC()[1] - kc(el)[1], scale: 0.25, rotation: "+=300", opacity: 0, duration: 0.55, ease: "power2.in", stagger: { each: 0.025, from: "random" } }, 5.3)
    .fromTo(".build__fill", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.15, ease: "none" }, 5.4)
    .to(".build__pack", { scale: 1.12, duration: 0.15, ease: "power2.out" }, 6.55)
    .to(".build__pack", { scale: 1, duration: 0.4, ease: "elastic.out(1, .4)" }, 6.7)
    .fromTo(".build__puff i", { x: 0, opacity: 1, scale: 1 }, { x: () => 0.2 * W(), opacity: 0, scale: 0.4, duration: 0.5, ease: "power2.out", immediateRender: false }, 6.55)
    .fromTo(".build__eq", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2)" }, 6.8)
    .to({}, { duration: 0.6 });

  // shelf: every product, swipe on touch, drag / wheel / arrows on desktop
  const belt = $("#shelfBelt"), prog = $("#shelfProg"), prev = $("#shelfPrev"), next = $("#shelfNext");
  if (belt) {
    const upd = () => {
      const max = belt.scrollWidth - belt.clientWidth, p = max > 0 ? belt.scrollLeft / max : 1;
      const vis = belt.clientWidth / belt.scrollWidth;
      prog.style.transform = `translateX(${p * (1 - vis) * 100}%) scaleX(${vis})`;
      prev.disabled = belt.scrollLeft < 4; next.disabled = belt.scrollLeft > max - 4;
    };
    const step = () => { const it = $(".item", belt); return it ? (it.offsetWidth + 40) * 2 : 400; };
    prev.onclick = () => belt.scrollBy({ left: -step(), behavior: "smooth" });
    next.onclick = () => belt.scrollBy({ left: step(), behavior: "smooth" });
    belt.addEventListener("scroll", upd, { passive: true });
    belt.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") next.onclick(); if (e.key === "ArrowLeft") prev.onclick(); });
    // vertical mouse wheel over the shelf keeps scrolling the page; horizontal (trackpad) moves the shelf natively
    let down = null, moved = false;
    belt.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("button")) return; down = { x: e.clientX, l: belt.scrollLeft }; moved = false; });
    const mv = (e) => { if (!down) return; const dx = e.clientX - down.x; if (!moved && Math.abs(dx) > 6) { moved = true; belt.classList.add("drag"); } if (moved) belt.scrollLeft = down.l - dx; };
    const up = () => { if (!down) return; down = null; requestAnimationFrame(() => belt.classList.remove("drag")); };
    addEventListener("pointermove", mv); addEventListener("pointerup", up);
    belt.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    addEventListener("resize", upd); upd();
    disposers.push(() => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("resize", upd); });
  }

  // journey: serpentine path draws, a dog walks it
  const map = $("#journeyMap"), jp = $("#jPath"), jg = $("#jGhost"), jdog = $("#jDog");
  let L = 0;
  const buildPath = () => {
    const W = map.clientWidth, H = map.clientHeight, mob = W < 600;
    const xs = mob ? [0.5, 0.88, 0.12, 0.88, 0.12, 0.5] : [0.5, 0.78, 0.22, 0.78, 0.22, 0.5];
    const ys = [0, 0.2, 0.45, 0.68, 0.9, 1];
    const pts = xs.map((x, i) => [x * W, ys[i] * H]);
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], my = (y1 + y2) / 2; d += ` C${x1},${my} ${x2},${my} ${x2},${y2}`; }
    jp.setAttribute("d", d); jg.setAttribute("d", d);
    L = jp.getTotalLength(); jp.style.strokeDasharray = L; jp.style.strokeDashoffset = L;
  };
  buildPath();
  const walk = (p) => { jp.style.strokeDashoffset = L * (1 - p); const a = jp.getPointAtLength(L * p), b = jp.getPointAtLength(Math.min(L, L * p + 2)); jdog.style.transform = `translate(${a.x}px, ${a.y}px) scaleX(${b.x < a.x ? -1 : 1})`; jdog.style.opacity = p < 0.015 ? 0 : 1; };
  walk(0);
  ScrollTrigger.create({ trigger: map, start: "top 65%", end: "bottom 65%", scrub: true, onUpdate: (s) => walk(s.progress), onRefresh: (s) => { buildPath(); walk(s.progress); } });
  gsap.from(".stop", { scale: 0.5, opacity: 0, rotation: -10, stagger: 0.1, duration: 0.7, ease: "back.out(1.8)", scrollTrigger: { trigger: map, start: "top 70%" } });

  const fm = $("[data-faq-more]");
  fm?.addEventListener("click", () => {
    const rest = $(".faq__rest"), open = rest.hidden;
    rest.hidden = !open; fm.setAttribute("aria-expanded", open);
    fm.innerHTML = open ? "ย่อคำถาม <i>↑</i>" : `ดูคำถามทั้งหมด (${$$(".acc--faq details").length}) <i>↓</i>`;
    ScrollTrigger.refresh();
  });
  $("#newsForm").addEventListener("submit", (e) => { e.preventDefault(); e.target.reset(); $("#newsMsg").innerHTML = `ขอบคุณ! โค้ดของคุณคือ <b>HELLOPET</b> (ฟอร์มตัวอย่าง ยังไม่ส่งอีเมลจริง)`; applyCoupon("HELLOPET"); });
}

/* =================== PRODUCT STORY =================== */
function initStory() {
  const ps = $(".ps", app); if (!ps) return;
  $("[data-to-story]", app)?.addEventListener("click", (e) => { e.preventDefault(); lenis ? lenis.scrollTo(ps, { offset: -90 }) : ps.scrollIntoView({ behavior: "smooth" }); });
  // benefit slider dots (mobile swipes, desktop shows all)
  const ben = $("#psBen", ps), dots = $$(".ps-ben__dots i", ps);
  if (ben && dots.length) ben.addEventListener("scroll", () => {
    const w = ben.firstElementChild.offsetWidth || 1, i = Math.round(ben.scrollLeft / w);
    dots.forEach((d, k) => d.classList.toggle("on", k === i));
  }, { passive: true });
  if (reduce) return;
  $$("[data-rv]", ps).forEach((el) => gsap.from(el, { y: 50, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } }));
  gsap.from(".ps-plate__food i", { scale: 0, rotation: -90, stagger: { each: 0.025, from: "center" }, duration: 0.5, ease: "back.out(2)", scrollTrigger: { trigger: ".ps-plate", start: "top 75%" } });
  gsap.from(".ps-plate__stk", { scale: 0, rotation: -40, stagger: 0.15, duration: 0.7, ease: "back.out(2)", scrollTrigger: { trigger: ".ps-plate", start: "top 70%" } });
  $$("[data-count]", ps).forEach((b) => { const o = { v: 0 }, t = +b.dataset.count; gsap.to(o, { v: t, duration: 1.2, ease: "power2.out", scrollTrigger: { trigger: b, start: "top 85%" }, onUpdate: () => { b.textContent = Math.round(o.v) + "%"; } }); });
  gsap.fromTo(".ps-ground span", { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.6, ease: "back.out(2)", scrollTrigger: { trigger: ".ps-ground", start: "top 92%" } });
  gsap.to(".ps-hero__shelf", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".ps-hero", start: "top bottom", end: "bottom top", scrub: true } });
}

/* =================== SHOP =================== */
function initShop(cat0, q0 = "") {
  const grid = $("#grid"), st = { cat: cat0 || "all", q: q0.toLowerCase(), sort: "feat" };
  if (q0) $("#q").value = q0;
  const draw = (anim = true) => {
    const hits = new Set(st.q ? searchProducts(st.q).map((p) => p.id) : []);
    let list = PRODUCTS.filter((p) => (st.cat === "all" || (st.cat === "sale" ? p.off || p.deal || p.flash : p.cat === st.cat)) && (!st.q || hits.has(p.id)));
    if (st.sort === "off") list = [...list].sort((a, b) => (b.off || 0) - (a.off || 0));
    if (st.sort === "low") list = [...list].sort((a, b) => priceOf(a) - priceOf(b));
    if (st.sort === "high") list = [...list].sort((a, b) => priceOf(b) - priceOf(a));
    grid.innerHTML = list.map(card).join("");
    $("#count").textContent = `แสดง ${list.length} จาก ${PRODUCTS.length} รายการ`;
    $("#empty").hidden = !!list.length;
    if (anim) gsap.from(grid.children, { y: 40, opacity: 0, scale: 0.92, duration: 0.6, stagger: 0.05, ease: "back.out(1.6)", clearProps: "transform,opacity" });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };
  const setChip = (c) => $$(".chip", app).forEach((x) => { x.classList.toggle("on", x.dataset.cat === c); x.setAttribute("aria-selected", x.dataset.cat === c); });
  $$(".chip", app).forEach((c) => c.addEventListener("click", () => { st.cat = c.dataset.cat; setChip(st.cat); draw(); }));
  let qt; $("#q").addEventListener("input", (e) => { clearTimeout(qt); qt = setTimeout(() => { st.q = e.target.value.trim().toLowerCase(); draw(); }, 160); });
  $("#sort").addEventListener("change", (e) => { st.sort = e.target.value; draw(); });
  $("#reset").addEventListener("click", () => { st.cat = "all"; st.q = ""; $("#q").value = ""; setChip("all"); draw(); });
  draw(false);
  gsap.from(grid.children, { y: 60, opacity: 0, duration: 0.8, stagger: 0.06, ease: "back.out(1.4)", delay: 0.4, clearProps: "transform,opacity" });
}

/* =================== PRODUCT =================== */
function initProduct(p) {
  const sel = { s: 0, f: 0, q: 1 };
  store.pushRecent(p.id);
  initStory();
  const nf = $("#notifyForm", app);
  if (nf) {
    nf.addEventListener("submit", (e) => {
      e.preventDefault();
      const em = $("#notifyEmail", nf), err = $('[data-err="notify"]', nf), v = em ? em.value.trim() : "";
      if (!store.emailOk(v)) { err.textContent = "กรอกอีเมลให้ถูกต้องนะ"; em.setAttribute("aria-invalid", "true"); em.focus(); return; }
      store.setNotify(p.id, v); toast("เรียบร้อย มีของเมื่อไหร่จะแจ้งทันที 🔔"); refresh();
    });
    nf.addEventListener("click", (e) => { if (e.target.closest("[data-notify-edit]")) { store.setNotify(p.id, ""); refresh(); } });
  }
  const rf = $("#reviewForm", app), ro = $("[data-review-open]", app);
  if (rf && ro) {
    let sv = 5;
    ro.addEventListener("click", () => { rf.hidden = false; ScrollTrigger.refresh(); $("#reviewText", rf).focus(); });
    $("[data-review-cancel]", rf).addEventListener("click", () => { rf.hidden = true; ro.focus(); });
    $$("[data-star]", rf).forEach((b) => b.addEventListener("click", () => {
      sv = +b.dataset.star;
      $$("[data-star]", rf).forEach((x) => { x.classList.toggle("on", +x.dataset.star <= sv); x.setAttribute("aria-checked", String(+x.dataset.star === sv)); });
    }));
    rf.addEventListener("submit", (e) => {
      e.preventDefault();
      const ta = $("#reviewText", rf), t = ta.value.trim(), err = $('[data-err="review"]', rf);
      if (t.length < 5) { err.textContent = "เล่าอีกนิดนะ อย่างน้อย 5 ตัวอักษร"; ta.focus(); return; }
      const u = store.currentUser();
      store.addReview(p.id, { stars: sv, text: t, name: u ? u.name : "ลูกค้า" });
      toast("ขอบคุณสำหรับรีวิว ♥"); refresh();
    });
  }
  const main = $("#psArt", app), slides = $$(".ps-view", main), tabs = $$(".ps-views button", main);
  let v = 0;
  const go = (n) => { const N = slides.length; v = (n + N) % N; slides.forEach((s, i) => { s.classList.toggle("on", i === v); s.setAttribute("aria-hidden", i !== v); }); tabs.forEach((t, i) => { t.classList.toggle("on", i === v); t.setAttribute("aria-selected", i === v); }); };
  tabs.forEach((t, i) => t.addEventListener("click", () => go(i)));
  let sx = null;
  main.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  main.addEventListener("touchend", (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(v + (dx < 0 ? 1 : -1)); sx = null; });

  const shown = { v: priceOf(p) };
  const upd = () => {
    const now = priceOf(p, sel.s), was = p.sizes[sel.s].p;
    gsap.to(shown, { v: now, duration: 0.5, ease: "power2.out", onUpdate: () => { $("#pdPrice").textContent = baht(shown.v); } });
    $("#pdWas").textContent = baht(was); $("#pdWas").hidden = now >= was;
    $("#pdSave").textContent = `ประหยัด ${baht(was - now)}`; $("#pdSave").hidden = now >= was;
    if ($("#pdTotal")) $("#pdTotal").textContent = baht(now * sel.q);
    if ($("#psPrice")) { $("#psPrice").textContent = baht(now); if ($("#psWas")) { $("#psWas").textContent = baht(was); $("#psWas").hidden = now >= was; } }
    if ($("#psTotal")) $("#psTotal").textContent = baht(now * sel.q); $("#mbarPrice").textContent = baht(now * sel.q); $("#qVal").textContent = sel.q;
    updShipHint();
  };
  updShipHint = () => {
    const el = $("#pdShip", app); if (!el) return;
    const T = totals([...state.items, { id: p.id, s: sel.s, f: sel.f, q: sel.q }], state.code);
    el.innerHTML = T.ship === 0 ? `🚚 ใส่ชิ้นนี้แล้ว <b>ส่งฟรี!</b>` : `🚚 ใส่ชิ้นนี้แล้วช้อปอีก <b>${baht(T.toFree)}</b> ส่งฟรี`;
  };
  // the buy box and the order box at the end of the story share one selection
  $$(".pills", app).forEach((g) => g.addEventListener("click", (e) => {
    const b = e.target.closest(".pill2"); if (!b) return;
    const i = +b.dataset.i;
    $$(`.pills[data-opt="${g.dataset.opt}"] .pill2`, app).forEach((x) => { const on = +x.dataset.i === i; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
    sel[g.dataset.opt === "size" ? "s" : "f"] = i; upd();
  }));
  $("#qMinus").addEventListener("click", () => { sel.q = Math.max(1, sel.q - 1); upd(); });
  $("#qPlus").addEventListener("click", () => { sel.q = Math.min(30, sel.q + 1); upd(); });
  const art = () => $(".ps-view.on", main);
  $("#addCart").addEventListener("click", () => addToCart(p.id, sel.s, sel.f, sel.q, art()));
  $("#mbarAdd").addEventListener("click", () => addToCart(p.id, sel.s, sel.f, sel.q, art()));
  $("#buyNow").addEventListener("click", () => { addToCart(p.id, sel.s, sel.f, sel.q); openCart(true); });
  $("#psAdd")?.addEventListener("click", () => addToCart(p.id, sel.s, sel.f, sel.q, $(".ps-buy__art", app)));
  $("#psNow")?.addEventListener("click", () => { addToCart(p.id, sel.s, sel.f, sel.q); openCart(true); });
  upd();

  // bought together
  const pair = $("#pair", app);
  if (pair) {
    const sum = () => { const ids = $$("input:checked", pair).map((i) => i.dataset.pid); $("#pairTotal").textContent = baht(ids.reduce((a, id) => a + priceOf(byId(id)), 0)); $("#pairAdd").disabled = !ids.length; };
    pair.addEventListener("change", sum); sum();
    $("#pairAdd").addEventListener("click", () => { const ids = $$("input:checked", pair).map((i) => i.dataset.pid); ids.forEach((id, k) => setTimeout(() => addToCart(id, 0, 0, 1, $(`input[data-pid="${id}"]`, pair).closest("label").querySelector(".pair__art")), k * 180)); });
  }
  $$(".acc details", app).forEach((d) => d.addEventListener("toggle", () => {
    const bs = $$(".bar i b", d); if (d.open && bs.length) gsap.fromTo(bs, { scaleX: 0 }, { scaleX: 1, duration: 0.9, stagger: 0.08, ease: "back.out(1.4)" });
    ScrollTrigger.refresh();
  }));
  if (!reduce) {
    gsap.from(".ps-hero__txt > *:not(.ps-hero__en)", { y: 26, opacity: 0, duration: 0.6, stagger: 0.04, ease: "power3.out", delay: 0.3, clearProps: "transform,opacity" });
    gsap.from(".ps-hero__art", { scale: 0.85, rotation: -4, opacity: 0, duration: 0.9, ease: "back.out(1.5)", delay: 0.15, clearProps: "transform,opacity" });
  }
  const mbar = $("#mbar");
  ScrollTrigger.create({ trigger: "#buy", start: "bottom top+=90", endTrigger: $("#psBuy") ? "#psBuy" : ".related", end: "top bottom", onToggle: (s) => mbar.classList.toggle("on", s.isActive) });
}

/* =================== CHECKOUT (demo) =================== */
function formErrors(form, checks) {
  $$(".fld", form).forEach((f) => f.classList.remove("bad"));
  $$("[data-err]", form).forEach((e) => (e.textContent = ""));
  let first = null;
  for (const [id, ok, msg] of checks) {
    if (ok) continue;
    const el = $("#" + id, form), err = $(`[data-err="${id}"]`, form);
    if (err) err.textContent = msg;
    if (el && el.closest(".fld")) el.closest(".fld").classList.add("bad");
    first = first || el;
  }
  if (first) { first.focus({ preventScroll: true }); lenis.scrollTo(first, { offset: -160, duration: 0.8 }); gsap.fromTo(form, { x: -8 }, { x: 0, duration: 0.5, ease: "elastic.out(1,.3)" }); }
  return !first;
}
// clear a field's error as soon as the person fixes it
document.addEventListener("input", (e) => { const f = e.target.closest(".fld.bad"); if (f) { f.classList.remove("bad"); const er = $("[data-err]", f); if (er) er.textContent = ""; } });
document.addEventListener("change", (e) => { if (e.target.id === "agree") { const er = $('[data-err="agree"]', app); if (er) er.textContent = ""; } });
function initCheckout() {
  const form = $("#coForm"); if (!form) return;
  const val = (id) => (($("#" + id, form) || {}).value || "").trim();
  const NOTE = {
    qr: "กดยืนยันแล้วจะแสดง QR พร้อมเพย์ให้สแกนจ่าย (ในโหมดทดลองเป็นภาพตัวอย่าง)",
    card: "ตอนเปิดร้านจริงจะเชื่อมระบบรับบัตร เช่น Omise หรือ Stripe หน้านี้จึง <b>ไม่ขอเลขบัตร</b>",
    bank: "กดยืนยันแล้วจะแสดงเลขบัญชี โอนแล้วแนบสลิปได้ในบัญชีของฉัน",
    cod: "จ่ายเงินสดกับพนักงานส่งของ มีค่าบริการ ฿20",
  };
  const calc = () => {
    const T = totals(state.items, state.code);
    const d = DELIVERY.find((x) => x.id === (form.deliv.value || "std")), p = PAY.find((x) => x.id === (form.pay.value || "qr"));
    const extra = (d.pickup ? -T.ship : d.add || 0) + (p.add || 0);
    const label = [d.pickup && T.ship ? "รับที่สาขา (ไม่คิดค่าส่ง)" : d.add ? d.name : "", p.add ? "เก็บเงินปลายทาง" : ""].filter(Boolean).join(" + ");
    return { T, extra, label, d, p };
  };
  const upd = () => {
    const { T, extra, label, p } = calc();
    $("#payNote").innerHTML = NOTE[p.id] || "";
    const sum = $("#coSum").innerHTML.replace(/<dt class="tot">[\s\S]*$/, "");
    const row = (k, v, c = "") => `<dt class="${c}">${k}</dt><dd class="${c}">${v}</dd>`;
    $("#coSum").innerHTML = sum.replace(/<dt class="xtra[^"]*">[\s\S]*?<\/dd>/, "") + (extra ? row(label, extra < 0 ? "−" + baht(-extra) : "+" + baht(extra), extra < 0 ? "xtra neg" : "xtra") : "") + row("ยอดชำระ", baht(T.total + extra), "tot");
    const pk = form.deliv.value === "pickup";
    $("#pickBr").hidden = !pk;
    ["addr", "zip"].forEach((id) => { const f = $("#" + id, form).closest(".fld"); f.style.opacity = pk ? ".45" : ""; });
    $("#prov", form).closest(".fld").style.opacity = pk ? ".45" : "";
    $("#coTotal").textContent = baht(T.total + extra);
  };
  form.addEventListener("change", upd); upd();
  const zip = $("#zip", form); zip.addEventListener("input", () => (zip.value = zip.value.replace(/\D/g, "").slice(0, 5)));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = store.currentUser();
    const ok = formErrors(form, [
      ["name", val("name").length >= 2, "กรอกชื่อผู้รับด้วยนะ"],
      ["phone", store.phoneOk(val("phone")), "เบอร์โทร 9–10 หลัก ขึ้นต้นด้วย 0"],
      ["email", user || !val("email") || store.emailOk(val("email")), "อีเมลไม่ถูกต้อง"],
      ["addr", form.deliv.value === "pickup" || val("addr").length >= 8, "กรอกที่อยู่ให้ครบ เพื่อให้ไปส่งถูกบ้าน"],
      ["zip", form.deliv.value === "pickup" || /^\d{5}$/.test(val("zip")), "รหัสไปรษณีย์ 5 หลัก"],
      ["agree", $("#agree", form).checked, "ติ๊กยอมรับเงื่อนไขก่อนนะ"],
    ]);
    if (!ok) return;
    const { T, extra, label, d, p } = calc();
    const addr = { name: val("name"), phone: val("phone"), addr: val("addr"), prov: $("#prov", form).value, zip: val("zip") };
    if (user && !d.pickup && $("#saveAddr", form) && $("#saveAddr", form).checked) store.updateUser({ address: addr });
    const order = store.placeOrder({ items: state.items.map((i) => ({ ...i })), T: { ...T, code: state.code }, code: state.code, total: T.total + extra, extra, extraLabel: label, addr, deliv: d.id, pay: p.id, note: val("note"), branch: d.pickup ? $("#branch", form).value : "", email: user ? user.email : val("email") });
    state = { items: [], code: "" }; save(); renderCart();
    location.hash = "#order-" + order.id;
  });
}
function initOrder(id) {
  const burst = $$(".ok__burst i", app);
  if (burst.length && !reduce) burst.forEach((el, i) => {
    const a = (i / burst.length) * Math.PI * 2, r = 160 + Math.random() * 260;
    gsap.fromTo(el, { x: 0, y: 0, opacity: 1, scale: 0.4, rotation: 0 }, { x: Math.cos(a) * r * 1.6, y: Math.sin(a) * r * 0.7, scale: 1, rotation: Math.random() * 360 - 180, opacity: 0, duration: 1.6, delay: 0.5, ease: "power3.out" });
  });
  const paid = $("#mockPaid"), next = $("#mockNext");
  if (paid) paid.addEventListener("click", () => { store.setOrderStatus(id, "paid"); toast("ได้รับชำระเงินแล้ว (จำลอง) 🎉"); refresh(); });
  if (next) next.addEventListener("click", () => {
    const o = store.orderById(id), i = STATUS.findIndex((s) => s.id === o.status);
    store.setOrderStatus(id, STATUS[Math.min(STATUS.length - 1, i + 1)].id); refresh();
  });
}

/* =================== LOGIN / SIGNUP (demo) =================== */
function initAuth() {
  const form = $("#authForm"); if (!form) return;
  const up = form.dataset.mode === "signup", next = form.dataset.next;
  const val = (id) => (($("#" + id, form) || {}).value || "").trim();
  $("[data-eye]", form).addEventListener("click", (e) => { const i = $("#pw", form); i.type = i.type === "password" ? "text" : "password"; e.currentTarget.textContent = i.type === "password" ? "👁" : "🙈"; });
  if (up) $("#pw", form).addEventListener("input", (e) => {
    const lv = store.pwStrength(e.target.value);
    const L = [["", "ตั้งได้ตามสะดวก ยาวขึ้นและผสมตัวอักษรจะปลอดภัยขึ้น", "#ddd", 0], ["weak", "ไม่ค่อยปลอดภัย · ใช้ได้ แต่เดาง่าย", "#e07a7a", 33], ["mid", "ปลอดภัยปานกลาง", "#f2b35c", 66], ["ok", "ปลอดภัยดี 👍", "#3fbf8a", 100]][lv];
    $("#pwBar").style.width = L[3] + "%"; $("#pwBar").style.background = L[2];
    const t = $("#pwTip"); t.textContent = L[1]; t.dataset.lv = L[0];
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const checks = up ? [
      ["name", val("name").length >= 1, "กรอกชื่อด้วยนะ"],
      ["phone", store.phoneOk(val("phone")), "เบอร์โทร 9–10 หลัก ขึ้นต้นด้วย 0"],
      ["email", !val("email") || store.emailOk(val("email")), "อีเมลไม่ถูกต้อง (หรือเว้นว่างไว้ก็ได้)"],
      ["pw", $("#pw", form).value.length > 0, "ตั้งรหัสผ่านด้วยนะ"],
      ["agree", $("#agree", form).checked, "ติ๊กยอมรับเงื่อนไขก่อนนะ"],
    ] : [
      ["phone", store.phoneOk(val("phone")), "เบอร์โทร 9–10 หลัก ขึ้นต้นด้วย 0"],
      ["pw", $("#pw", form).value.length > 0, "กรอกรหัสผ่านด้วยนะ"],
    ];
    if (!formErrors(form, checks)) return;
    const btn = $("button[type=submit]", form); btn.disabled = true;
    const res = up ? await store.signup({ name: val("name"), email: val("email"), phone: val("phone"), pw: $("#pw", form).value }) : await store.login({ phone: val("phone"), pw: $("#pw", form).value });
    btn.disabled = false;
    if (res.error) { formErrors(form, [["phone", false, res.error]]); return; }
    if (up) { applyCoupon("HELLOPET", true); toast(`ยินดีต้อนรับ <b>${res.user.name}</b>! ใส่โค้ด HELLOPET ในตะกร้าให้แล้ว 🎁`); }
    else toast(`สวัสดีอีกครั้ง <b>${res.user.name}</b> 👋`);
    location.hash = "#" + (next || "account");
  });
}

/* =================== ACCOUNT (demo) =================== */
function initAccount() {
  disposers.push(initProfile({ $, $$, toast, refresh, lenis }));
  const lo = $("#logout");
  if (lo) lo.addEventListener("click", () => { store.logout(); toast("ออกจากระบบแล้ว แล้วเจอกันนะ 👋"); refresh(); });
  const af = $("#addrForm");
  if (af) af.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = (id) => $("#" + id, af).value.trim();
    store.updateUser({ address: { name: v("name"), phone: v("phone"), addr: v("addr"), prov: v("prov"), zip: v("zip") } });
    toast("บันทึกที่อยู่แล้ว ✓");
  });
  gsap.from(".orow, .acct__stats div, .phl", { y: 30, opacity: 0, stagger: 0.06, duration: 0.6, ease: "back.out(1.6)", delay: 0.3, clearProps: "transform,opacity" });
}

/* =================== router + transitions =================== */
function parse(hash = location.hash) {
  const h = hash.replace(/^#/, "");
  if (!h || h === "home" || h === "top") return { name: "home", key: "home" };
  if (h === "branches" || h === "faq" || h === "finder") return { name: "home", key: "home", anchor: h };
  if (h === "shop") return { name: "shop", key: "shop", cat: "all" };
  if (h.startsWith("shop?q=")) { let q = h.slice(7); try { q = decodeURIComponent(q); } catch { /* keep raw */ } return { name: "shop", key: "shop?q=" + q, cat: "all", q }; }
  if (h === "compare" || h === "about" || h === "privacy" || h === "terms") return { name: h, key: h };
  if (h === "promo") return { name: "promo", key: "promo" };
  const sc = h.match(/^shop-([a-z]+)$/);
  if (sc) return { name: "shop", key: "shop-" + sc[1], cat: sc[1] };
  const [base, q = ""] = h.split("?");
  if (base === "checkout") return { name: "checkout", key: "checkout" };
  if (base === "login" || base === "signup") return { name: "auth", key: base + "?" + q, mode: base, next: q };
  if (base === "account" || base === "account-wish" || base === "account-addr") return { name: "account", key: base, tab: base === "account" ? "orders" : base.slice(8) };
  const om = base.match(/^order-([A-Z0-9-]+)$/);
  if (om) return { name: "order", key: "order-" + om[1], id: om[1] };
  const m = h.match(/^product-([a-z-]+)$/);
  if (m) { const p = byId(m[1]); return p ? { name: "product", key: "product-" + p.id, p } : { name: "shop", key: "shop", cat: "all" }; }
  return null;
}
let current = null, ctx = null, busy = false, pend = null;
// a link tapped while a page change is still running goes next instead of being dropped
const flush = () => { const q = pend || parse(); pend = null; if (q && q.key !== current) go(q); };
function render(r) {
  ctx && ctx.revert();
  disposers.splice(0).forEach((f) => f && f());
  updShipHint = () => {};
  const user = store.currentUser();
  const html = r.name === "product" ? product(r.p) : r.name === "shop" ? shop(r.cat) : r.name === "promo" ? promo()
    : r.name === "checkout" ? checkout(state.items, totals(state.items, state.code), state.code, user)
    : r.name === "order" ? orderPage(store.orderById(r.id))
    : r.name === "auth" ? auth(r.mode, r.next)
    : r.name === "account" ? account(user, store.myOrders(), store.wishlist(), r.tab)
    : r.name === "compare" ? comparePage(store.compareList())
    : r.name === "about" ? about() : r.name === "privacy" ? privacy() : r.name === "terms" ? terms()
    : home();
  $("#acctBtn").classList.toggle("in", !!user);
  $("#acctBtn").setAttribute("aria-label", user ? `บัญชีของ ${user.name}` : "เข้าสู่ระบบ / บัญชีของฉัน");
  app.innerHTML = html + footer();
  floodify(app, r);
  current = r.key;
  $$(".nav a").forEach((a) => a.classList.toggle("on", a.dataset.nav === (r.anchor === "branches" ? "branches" : r.name)));
  document.body.dataset.page = r.name;
  requestAnimationFrame(() => navTo($(".nav a.on")));
  const TT = { shop: "ร้านค้า", promo: "โปรโมชัน", checkout: "ชำระเงิน", order: "ออเดอร์ของฉัน", auth: r.mode === "signup" ? "สมัครสมาชิก" : "เข้าสู่ระบบ", account: "บัญชีของฉัน", compare: "เปรียบเทียบสินค้า", about: "เกี่ยวกับเรา", privacy: "นโยบายความเป็นส่วนตัว", terms: "ข้อกำหนดการใช้บริการ" };
  document.title = r.name === "product" ? `${r.p.name} | AllAboutPet` : TT[r.name] ? `${TT[r.name]} | AllAboutPet` : "AllAboutPet | ทุกอย่างเพื่อน้อง";
  lenis.scrollTo(0, { immediate: true, force: true });
  document.body.classList.remove("hide-head");
  ctx = gsap.context(() => {
    const hh = $$("[data-hero]", app), ht = $$(".hero__thai", app);
    if (hh.length) gsap.set(hh, { yPercent: 110, rotation: 6 });
    if (ht.length) gsap.set(ht, { opacity: 0 });
    if (r.name === "home") initHome();
    if (r.name === "shop") initShop(r.cat, r.q || "");
    if (r.name === "product") initProduct(r.p);
    if (r.name === "checkout") initCheckout();
    if (r.name === "order") initOrder(r.id);
    if (r.name === "auth") initAuth();
    if (r.name === "account") initAccount();
    floodAnim(app, { gsap, ScrollTrigger, reduce });
    reveals();
  }, app);
  disposers.push(footBalls());
  magnetic(app);
  tickCd(); renderCart(); updCmp();
  ScrollTrigger.refresh();
  if (r.anchor) { toAnchor(r.anchor, true); requestAnimationFrame(() => toAnchor(r.anchor, true)); }
}
function toAnchor(id, now) {
  const el = $("#" + id, app); if (!el) return;
  const off = -(($("#header").offsetHeight || 70) + 40);
  now ? lenis.scrollTo(el, { offset: off, immediate: true, force: true }) : lenis.scrollTo(el, { offset: off, duration: 1.2 });
}
// taps in the phone menu remember where they happened, so the page change can grow a circle from there
let circ = null;
document.addEventListener("click", (e) => {
  const a = e.target.closest("#menu a[href^='#']"); if (!a) return;
  const r = parse(a.getAttribute("href"));
  circ = r && r.key !== current ? { x: e.clientX, y: e.clientY, c: getComputedStyle(a).getPropertyValue("--c").trim() || "#ffb3cb" } : null;
}, true);
async function circleGo(r, { x, y, c }) {
  const el = $("#circ"), paw = $("svg", el);
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
  const cx = innerWidth / 2, cy = innerHeight / 2, R2 = Math.hypot(cx, cy) + 20;
  gsap.set(el, { visibility: "visible", backgroundColor: c, clipPath: `circle(0px at ${x}px ${y}px)` });
  gsap.set(paw, { scale: 0, rotation: -30 });
  await gsap.to(el, { clipPath: `circle(${R}px at ${x}px ${y}px)`, duration: 0.6, ease: "power3.inOut" });
  gsap.set(el, { clipPath: `circle(${R2}px at ${cx}px ${cy}px)` });
  gsap.to(paw, { scale: 1, rotation: 0, duration: 0.4, ease: "back.out(2)" });
  setMenu(false); openCart(false);
  render(r);
  await gsap.to(paw, { scale: 0, duration: 0.25, ease: "power2.in", delay: 0.2 });
  heroIn(0.15);
  await gsap.to(el, { clipPath: `circle(0px at ${cx}px ${cy}px)`, duration: 0.65, ease: "power3.inOut" });
  gsap.set(el, { visibility: "hidden" });
}
async function go(r) {
  if (busy) { pend = r; return; } busy = true;
  if (circ && !reduce) {
    const c = circ; circ = null;
    await circleGo(r, c);
    if (r.anchor) toAnchor(r.anchor, true);
    busy = false; app.focus({ preventScroll: true }); flush();
    return;
  }
  circ = null;
  setMenu(false); openCart(false);
  const w = $("#wipe");
  if (reduce) { render(r); heroIn(0); busy = false; flush(); return; }
  await wipeIn(w, pageColor(r), gsap);
  render(r);
  heroIn(0.2);
  await wipeOut(w, gsap);
  if (r.anchor) toAnchor(r.anchor, true);
  busy = false;
  app.focus({ preventScroll: true });
  flush();
}
addEventListener("hashchange", () => { const r = parse(); if (r && r.key !== current) go(r); });
function refresh() { const y = lenis.scroll; render(parse() || parse("#home")); heroIn(0); lenis.scrollTo(y, { immediate: true, force: true }); }
document.addEventListener("click", (e) => {
  if (e.defaultPrevented) return;
  const a = e.target.closest('a[href^="#"]'); if (!a || a.closest(".foot__balls")) return;
  const r = parse(a.getAttribute("href"));
  if (r && r.key === current) { e.preventDefault(); setMenu(false); openCart(false); closeHelp(); r.anchor ? (history.replaceState(null, "", "#" + r.anchor), toAnchor(r.anchor)) : lenis.scrollTo(0, { duration: 1.2 }); }
});

/* =================== boot =================== */
render(parse() || parse("#home"));
document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
addEventListener("load", () => ScrollTrigger.refresh());
/* intro (first visit of a session): letters pop and flash the rainbow, sparkles spring in, colour floods the screen */
const RAIN = ["#fd855c", "#5b93ba", "#e0607a", "#f4b6cf", "#82c4ec", "#f6d867"];
function introPlay(L) {
  return new Promise((res) => {
    const W = $("#introWord"), sp = $("#introSpark"), fl = $("#introFlood");
    W.innerHTML = ["ALL", "ABOUT", "PET!"].map((l) => `<span class="ln">${[...l].map((c) => `<span class="lt">${c}</span>`).join("")}</span>`).join("");
    const lts = $$(".lt", W);
    const PAW = `<svg viewBox="0 0 100 100"><g fill="#2a1a2e"><ellipse cx="50" cy="64" rx="19" ry="15"/><ellipse cx="23" cy="43" rx="8" ry="10.5"/><ellipse cx="39" cy="27" rx="8" ry="11"/><ellipse cx="61" cy="27" rx="8" ry="11"/><ellipse cx="77" cy="43" rx="8" ry="10.5"/></g></svg>`;
    const BUB = `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="none" stroke="#2a1a2e" stroke-width="2.4"/></svg>`;
    sp.innerHTML = Array.from({ length: 12 }, (_, i) => `<i>${i % 3 ? BUB : PAW}</i>`).join("");
    const wf = $("#wf", app), col = wf ? getComputedStyle(wf).getPropertyValue("--flav").trim() || "#ffb3cb" : "#ffe28a";
    const D = Math.hypot(innerWidth, innerHeight);
    const PTS = [[.5, 1.05, 1.1], [.15, 1, .55], [.85, 1.02, .6], [.32, .78, .45], [.7, .8, .5], [.05, .6, .4], [.95, .55, .42], [.5, .5, .9], [.25, .3, .5], [.78, .25, .55], [.5, .05, .7]];
    fl.innerHTML = PTS.map(([x, y, k]) => `<i style="left:${x * 100}%;top:${y * 100}%;width:${D * k}px;height:${D * k}px;background:${col}"></i>`).join("");
    const circles = $$("i", fl);
    let finished = false;
    const done = () => { if (finished) return; finished = true; tl.kill(); W.style.visibility = "hidden"; res(); };
    const flash = (l) => RAIN.concat("#2a1a2e").forEach((c, k) => setTimeout(() => (l.style.color = c), 70 * k));
    const tl = gsap.timeline({ onComplete: done });
    lts.forEach((l, i) => { tl.to(l, { scale: 1, duration: 0.6, ease: "elastic.out(2, 0.5)" }, 0.25 + 0.06 * i); tl.call(() => flash(l), null, 0.25 + 0.06 * i); });
    tl.to(".intro__tags span", { autoAlpha: 1, y: 0, duration: 1, ease: "elastic.out(0.8, 0.35)", stagger: 0.1 }, 1.0);
    $$("i", sp).forEach((el, k) => tl.fromTo(el, { left: `${10 + Math.random() * 80}%`, top: `${10 + Math.random() * 80}%`, y: 200, rotation: (Math.random() - 0.5) * 720, scale: 0.5, opacity: 0 },
      { y: 0, rotation: 0, scale: 1 - Math.random() * 0.4, opacity: 1, duration: 1.5, ease: "elastic.out(0.8, 0.35)" }, 1.2 + 0.06 * k));
    tl.to(circles, { scale: 1, duration: 0.55, ease: "power3.out", stagger: 0.035 }, 2.1);
    tl.to({}, { duration: 0.01 }, 2.75);
    const skip = () => { if (finished) return; tl.pause(); gsap.to(circles, { scale: 1, duration: 0.3, ease: "power3.out", stagger: 0.015, onComplete: done }); };
    $("#introSkip").addEventListener("click", skip);
    L.addEventListener("pointerdown", (e) => { if (!e.target.closest("#introSkip")) skip(); });
    addEventListener("keydown", skip, { once: true });
  });
}
(async function boot() {
  const L = $("#loader");
  if (reduce) { L.remove(); heroIn(0); if (!store.consent()) showCookie(true); return; }
  lenis.stop();
  let seen = false;
  try { seen = sessionStorage.getItem("aap-intro") === "1"; sessionStorage.setItem("aap-intro", "1"); } catch { /* storage off */ }
  if (document.fonts) await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
  ScrollTrigger.refresh();
  if (!seen) await introPlay(L);
  else L.classList.add("quick");
  heroIn(seen ? 0.1 : 0.05);
  await gsap.to(L, { opacity: 0, duration: seen ? 0.3 : 0.35, ease: "power1.out" });
  L.remove(); lenis.start();
  if (!store.consent()) setTimeout(() => showCookie(true), 1200);
})();
