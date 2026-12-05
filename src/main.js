import "./style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { PRODUCTS, HERO_ITEMS } from "./products.js";

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ---------- render products ---------- */
$("#productsTrack").innerHTML = PRODUCTS.map(
  (p) => `
  <article class="pcard" style="--c1:${p.c1};--c2:${p.c2}" data-hover>
    <span class="pcard__badge">${p.badge}</span>
    <div class="pcard__img">${p.svg}</div>
    <h3>${p.name}<br /><small style="font-weight:600;opacity:.7;font-size:15px">${p.th}</small></h3>
    <div class="pcard__meta"><span class="pcard__price">${p.price}</span>
      <button class="pcard__add" aria-label="ใส่ตะกร้า ${p.name}" data-hover>+</button></div>
  </article>`
).join("");

const heroWrap = $("#heroProducts");
heroWrap.innerHTML = HERO_ITEMS.map((s, i) => `<div class="hp hp--${i + 1}">${s}</div>`).join("");

/* ---------- smooth scroll ---------- */
const lenis = new Lenis({ lerp: 0.09, smoothWheel: !reduce });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop();

$$('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    const el = $(id);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    lenis.scrollTo(el, { offset: id === "#products" ? 0 : -10, duration: 1.4 });
  })
);

/* ---------- split text helpers ---------- */
const splits = [];
function splitLines(el) {
  const s = SplitText.create(el, { type: "lines", mask: "lines", autoSplit: true, linesClass: "ln" });
  splits.push(s);
  return s;
}

/* ---------- cursor ---------- */
if (fine) {
  const cur = $("#cursor"), lab = $("#cursorLabel");
  const qx = gsap.quickTo(cur, "x", { duration: 0.35, ease: "power3" });
  const qy = gsap.quickTo(cur, "y", { duration: 0.35, ease: "power3" });
  addEventListener("pointermove", (e) => { cur.classList.add("is-on"); qx(e.clientX); qy(e.clientY); });
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest("[data-cursor],[data-hover]");
    if (!t) return cur.classList.remove("is-big");
    const txt = t.dataset.cursor;
    if (txt) { lab.textContent = txt; cur.classList.add("is-big"); }
    else cur.classList.remove("is-big");
  });
}

/* ---------- menu ---------- */
const menu = $("#menu"), menuBtn = $("#menuBtn");
let menuOpen = false;
const menuTl = gsap.timeline({ paused: true, defaults: { ease: "power3.inOut" } })
  .set(menu, { visibility: "visible" })
  .fromTo(menu, { clipPath: "circle(0% at calc(100% - 60px) 38px)" }, { clipPath: "circle(150% at calc(100% - 60px) 38px)", duration: 0.9 })
  .from(".menu__links a", { yPercent: 110, opacity: 0, stagger: 0.07, duration: 0.7, ease: "power4.out" }, 0.35)
  .from(".menu__foot", { opacity: 0, y: 20, duration: 0.5 }, 0.7);
menuTl.eventCallback("onReverseComplete", () => gsap.set(menu, { visibility: "hidden" }));
function closeMenu() { if (!menuOpen) return; toggleMenu(); }
function toggleMenu() {
  menuOpen = !menuOpen;
  menuBtn.setAttribute("aria-expanded", menuOpen);
  menu.setAttribute("aria-hidden", !menuOpen);
  menuBtn.firstElementChild.textContent = menuOpen ? "ปิด" : "เมนู";
  menuOpen ? (menuTl.timeScale(1).play(), lenis.stop()) : (menuTl.timeScale(1.4).reverse(), lenis.start());
}
menuBtn.addEventListener("click", toggleMenu);
addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());

/* ---------- preloader → intro ---------- */
function intro() {
  const heroSplits = $$("[data-split-lines]", $("#hero")).map(splitLines);
  gsap.set("[data-hero-line]", { yPercent: 115 });
  gsap.set(heroSplits.flatMap((s) => s.lines), { yPercent: 110 });
  gsap.set(".hp", { y: 260, rotate: (i) => [-24, 22, -18, 20][i], opacity: 0 });
  gsap.set(".stk", { scale: 0, opacity: 0 });
  gsap.set(".hero__cta", { y: 30, opacity: 0 });
  gsap.set(".header", { yPercent: -120 });

  const count = { v: 0 };
  const num = $("#loaderNum");
  const tl = gsap.timeline();
  tl.to(count, { v: 100, duration: reduce ? 0.2 : 1.7, ease: "power2.inOut", onUpdate: () => (num.textContent = Math.round(count.v)) })
    .to(".loader__inner", { yPercent: -30, opacity: 0, duration: 0.5, ease: "power2.in" })
    .to(".loader__curtain", { yPercent: -100, duration: 0.95, ease: "power4.inOut" }, "<0.1")
    .set("#loader", { display: "none" })
    .call(() => lenis.start(), null, "<-0.5")
    .to("[data-hero-line]", { yPercent: 0, duration: 1.2, ease: "power4.out", stagger: 0.12 }, "<-0.55")
    .to(heroSplits.flatMap((s) => s.lines), { yPercent: 0, duration: 0.9, ease: "power3.out", stagger: 0.06 }, "<0.3")
    .to(".hp", { y: 0, rotate: (i) => [-8, 9, 7, -6][i], opacity: 1, duration: 1.3, ease: "elastic.out(1,.62)", stagger: 0.1 }, "<0.1")
    .to(".stk", { scale: 1, opacity: 0.9, duration: 0.8, ease: "back.out(2)", stagger: 0.07 }, "<0.3")
    .to(".hero__cta", { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, "<0.2")
    .to(".header", { yPercent: 0, duration: 0.9, ease: "power3.out" }, "<0.1")
    .call(initScroll);
}

/* ---------- scroll-driven sections ---------- */
function initScroll() {
  /* idle float on hero items + stickers */
  $$(".hp").forEach((el, i) => {
    gsap.to(el.firstElementChild, { y: i % 2 ? 16 : -16, rotate: i % 2 ? 2 : -2, duration: 2.6 + i * 0.4, ease: "sine.inOut", repeat: -1, yoyo: true });
  });
  $$(".stk").forEach((el, i) => gsap.to(el, { rotate: `+=${i % 2 ? 24 : -24}`, y: i % 2 ? 12 : -12, duration: 3 + i * 0.5, ease: "sine.inOut", repeat: -1, yoyo: true }));

  /* mouse parallax */
  if (fine && !reduce) {
    const items = $$(".hp");
    addEventListener("pointermove", (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      items.forEach((el, i) => gsap.to(el, { x: nx * (i % 2 ? -50 : 50), y: ny * 30, duration: 1.2, ease: "power3.out", overwrite: "auto" }));
    });
  }

  /* hero scroll parallax */
  gsap.to(".hero__title", { yPercent: 18, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero__products", { yPercent: -14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  /* marquee: speed reacts to scroll velocity */
  const track = $("#marquee");
  const row = track.firstElementChild;
  for (let i = 0; i < 3; i++) track.appendChild(row.cloneNode(true));
  let x = 0, dir = -1, boost = 0;
  lenis.on("scroll", ({ velocity }) => { boost = Math.min(Math.abs(velocity) * 0.5, 14); dir = velocity >= 0 ? -1 : 1; });
  gsap.ticker.add(() => {
    const w = row.offsetWidth;
    x += dir * (1.2 + boost);
    boost *= 0.92;
    if (x <= -w) x += w;
    if (x > 0) x -= w;
    track.style.transform = `translate3d(${x}px,0,0)`;
  });

  /* about: words light up */
  const aboutEl = $("[data-reveal-words]");
  const aboutSplit = SplitText.create(aboutEl, { type: "words", wordsClass: "w" });
  gsap.fromTo(aboutSplit.words, { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: aboutEl, start: "top 80%", end: "bottom 45%", scrub: true } });
  $$("[data-count]").forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, { v: +el.dataset.count, duration: 2, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true }, onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString()) });
  });

  /* section headings: line mask reveal */
  $$("[data-split-lines]").filter((el) => !el.closest("#hero")).forEach((el) => {
    const s = splitLines(el);
    gsap.from(s.lines, { yPercent: 110, duration: 1, ease: "power4.out", stagger: 0.08, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });

  /* products: pinned horizontal scroll */
  const pin = $("#productsPin"), track2 = $("#productsTrack");
  const bar = $(".products__bar i") || (() => {
    const b = document.createElement("div"); b.className = "products__bar"; b.innerHTML = "<i></i>"; pin.appendChild(b); return b.firstElementChild;
  })();
  const vp = $("#productsViewport");
  const dist = () => Math.max(0, track2.scrollWidth - vp.clientWidth);
  gsap.to(track2, {
    x: () => -dist(), ease: "none",
    scrollTrigger: { trigger: pin, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: (self) => gsap.set(bar, { scaleX: self.progress }) },
  });
  gsap.from(".pcard", { y: 80, rotate: 4, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: pin, start: "top 70%", once: true } });

  /* categories */
  $$(".cat").forEach((el, i) => gsap.from(el, { y: 90, scale: 0.92, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true }, delay: (i % 2) * 0.1 }));

  /* clips */
  $$(".clip").forEach((el, i) => gsap.from(el, { x: 120, opacity: 0, rotate: 3, duration: 1, ease: "power3.out", delay: i * 0.08, scrollTrigger: { trigger: "#clipsRow", start: "top 85%", once: true } }));
  $$(".clip").forEach((c) => c.addEventListener("click", () => {
    const src = c.dataset.src, media = $(".clip__media", c);
    if (!src) { gsap.fromTo(c, { rotate: -2 }, { rotate: 0, duration: 0.8, ease: "elastic.out(1,.4)" }); return; }
    if ($("video", media)) { const v = $("video", media); v.paused ? v.play() : v.pause(); return; }
    const v = Object.assign(document.createElement("video"), { src, autoplay: true, loop: true, playsInline: true, controls: false });
    v.muted = false; media.innerHTML = ""; media.style.cssText += ";background:#000"; media.appendChild(v);
    media.style.setProperty("--a", "transparent"); $(".clip__play", c).style.display = "none";
  }));

  /* reviews */
  gsap.from(".rev", { y: 60, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.12, scrollTrigger: { trigger: "#reviewStack", start: "top 82%", once: true } });

  /* visit big words */
  $$("[data-visit-big] span").forEach((s, i) => {
    s.innerHTML = `<b>${s.textContent}</b>`;
    gsap.from(s.firstElementChild, { yPercent: 115, duration: 1.2, ease: "power4.out", delay: i * 0.12, scrollTrigger: { trigger: "#visit", start: "top 70%", once: true } });
  });

  /* header: tuck away on scroll down */
  const header = $("#header");
  ScrollTrigger.create({ start: 120, onUpdate: (s) => gsap.to(header, { yPercent: s.direction === 1 && s.scroll() > 200 ? -130 : 0, duration: 0.45, ease: "power3.out", overwrite: "auto" }) });

  ScrollTrigger.refresh();
}

document.fonts.ready.then(intro);
