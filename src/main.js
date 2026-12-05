import "./style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { dog, cat, bunny, ballToy, ING, bowlBack, bowlFront, kibbleMound, hills, PRODUCTS, bag } from "./art.js";
import { Sky, burst } from "./sky.js";
import { liquid } from "./liquid.js";

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const heart = `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/></svg>`;

/* =================== render =================== */
$("#heroLand").innerHTML = hills;
$("#heroDog").innerHTML = dog();
$("#heroCat").innerHTML = cat();
$("#heroBunny").innerHTML = bunny();
$("#menuPets").innerHTML = dog() + cat() + bunny();
$("#sleeper").innerHTML = cat();

// split hero title into chars
$$("[data-chars]").forEach((el) => {
  el.innerHTML = [...el.textContent].map((c) => (c === " " ? " " : `<span class="ch">${c}</span>`)).join("");
});

// bowl builder
const STEPS = [
  { k: "chicken", t: "ไก่แท้", d: "โปรตีนสูง ช่วยสร้างกล้ามเนื้อให้แข็งแรง", bg: "#ff7a2f" },
  { k: "salmon", t: "แซลมอน", d: "โอเมก้า 3 ช่วยให้ขนนุ่มและเงางาม", bg: "#ff5fa2" },
  { k: "carrot", t: "แครอท", d: "วิตามิน A ดีต่อดวงตา", bg: "#5b3fd8" },
  { k: "peas", t: "ถั่วลันเตา", d: "ไฟเบอร์ ช่วยให้ระบบขับถ่ายดี", bg: "#1fae74" },
  { k: "pumpkin", t: "ฟักทอง", d: "ย่อยง่าย อ่อนโยนต่อท้องน้อง", bg: "#3fa9ff" },
];
$("#bowlLabels").innerHTML = STEPS.map((s, i) => `<div class="blabel"><i>ส่วนผสม 0${i + 1}</i><h3>${s.t}</h3><p>${s.d}</p></div>`).join("");
$("#bowlPot").innerHTML = bowlBack + `<div class="bowl__ings" id="bowlIngs">${STEPS.map((s) => `<div class="ing ing--${s.k}">${ING[s.k]}</div>`).join("")}</div>` + kibbleMound + bowlFront;

// products
$("#shopTrack").innerHTML = PRODUCTS.map((p) => `
  <article class="card" style="--bg:${p.bg}" data-cursor="ดู">
    <span class="card__tag">${p.tag}</span>
    <div class="card__img">${p.svg}</div>
    <div class="card__body"><h3>${p.name}</h3><p>${p.th}</p><span class="card__price">${p.price}</span>
      <button class="card__add" aria-label="ใส่ตะกร้า ${p.name}">+</button></div>
  </article>`).join("");

// categories
const CATS = [
  { t: "น้องหมา", d: "อาหาร ขนม ของเล่นกัด", bg: "#ffd23f", art: dog() },
  { t: "น้องแมว", d: "อาหารเปียก ทราย คอนโด", bg: "#ff5fa2", art: cat() },
  { t: "ตัวจิ๋ว", d: "กระต่าย หนู แฮมสเตอร์ นก", bg: "#b9a6ff", art: bunny() },
  { t: "ของเล่น", d: "บอล ไม้ตกแมว ตุ๊กตา", bg: "#6ec6ff", art: ballToy() },
];
$("#catsGrid").innerHTML = CATS.map((c) => `
  <a class="cat" href="#products" style="--bg:${c.bg}" data-cursor="ไปเลย">
    <div><h3>${c.t}</h3><p>${c.d}</p></div>
    <div class="cat__art">${c.art}</div>
    <span class="cat__go">ดูสินค้า →</span>
  </a>`).join("");

// reels: little looping scenes drawn in code
const kib = Array.from({ length: 12 }, (_, i) => `<span class="k" style="--dx:${(Math.random() * 60 - 30).toFixed(0)}px;animation-delay:${(i * 0.09).toFixed(2)}s"></span>`).join("");
const hearts = (n) => Array.from({ length: n }, (_, i) => `<span class="heartfx" style="left:${20 + i * 22}%;bottom:40%;animation-delay:${i * 0.7}s">${heart}</span>`).join("");
const REELS = [
  { t: "มื้อเช้าของโมจิ", d: "0:15 · เทอาหาร", bg: "#ff7a2f", user: "mochi.dog", scene: `<div class="reel__scene sc-pour"><div class="bagp">${bag({ body: "#5b3fd8", label: "#ffd23f", name: "WOOF CRUNCH", sub: "DOG FOOD" })}</div>${kib}<div class="bowlm">${bowlFront}</div></div>` },
  { t: "มะลิ vs ไหมพรม", d: "0:22 · น้องแมว", bg: "#b9a6ff", user: "mali.cat", scene: `<div class="reel__scene sc-yarn"><div class="charw">${cat()}</div><div class="yarn">${ballToy()}</div></div>` },
  { t: "บอลลูกใหม่!", d: "0:18 · ของเล่น", bg: "#6ec6ff", user: "tuadaeng", scene: `<div class="reel__scene sc-ball"><div class="balls">${ballToy()}</div><div class="charw">${dog()}</div>${hearts(3)}</div>` },
  { t: "หม่ำแครอทยามบ่าย", d: "0:30 · ตัวจิ๋ว", bg: "#3ddc97", user: "puifai.bun", scene: `<div class="reel__scene sc-munch"><div class="charw">${bunny()}</div><div class="carrot">${ING.carrot}</div></div>` },
];
$("#clipsRow").innerHTML = REELS.map((r) => `
  <article class="reel" data-cursor="ดู">
    <div class="reel__screen" style="--bg:${r.bg}">
      <div class="reel__bars"><i></i><i></i><i></i></div>
      <div class="reel__user"><b>${r.user[0].toUpperCase()}</b>${r.user}</div>
      ${r.scene}
    </div>
    <h3>${r.t}</h3><p>${r.d}</p>
  </article>`).join("");
const reelIO = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("play", e.isIntersecting)), { threshold: 0.4 });
$$(".reel").forEach((r) => reelIO.observe(r));

/* =================== smooth scroll =================== */
const lenis = new Lenis({ lerp: 0.085, smoothWheel: !reduce });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop();
$$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
  const id = a.getAttribute("href"); const el = id.length > 1 && $(id);
  if (!el) return; e.preventDefault(); closeMenu(); lenis.scrollTo(el, { duration: 1.6 });
}));

/* =================== cursor & eyes =================== */
if (fine) {
  const cur = $("#cursor"), lab = $("#cursorLabel");
  const qx = gsap.quickTo(cur, "x", { duration: 0.3, ease: "power3" }), qy = gsap.quickTo(cur, "y", { duration: 0.3, ease: "power3" });
  addEventListener("pointermove", (e) => { cur.classList.add("on"); qx(e.clientX); qy(e.clientY); });
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest("[data-cursor]");
    cur.classList.toggle("big", !!t); lab.textContent = t ? t.dataset.cursor : "";
  });
}
// pupils follow pointer / finger
addEventListener("pointermove", (e) => {
  $$(".hero .pupil, .menu .pupil").forEach((p) => {
    const r = p.parentNode.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1;
    const m = Math.min(4, d / 40);
    p.setAttribute("transform", `translate(${((dx / d) * m).toFixed(2)} ${((dy / d) * m).toFixed(2)})`);
  });
});

/* =================== menu =================== */
const menu = $("#menu"), burger = $("#burger");
let open = false;
const mtl = gsap.timeline({ paused: true })
  .set(menu, { visibility: "visible" })
  .to(menu, { clipPath: "circle(150% at calc(100% - 42px) 40px)", duration: 0.9, ease: "power3.inOut" })
  .from(".menu__links a", { y: 80, opacity: 0, rotate: 4, stagger: 0.06, duration: 0.7, ease: "back.out(1.6)" }, 0.35)
  .from(".menu__pets svg", { y: 160, stagger: 0.08, duration: 0.8, ease: "back.out(1.4)" }, 0.5);
mtl.eventCallback("onReverseComplete", () => gsap.set(menu, { visibility: "hidden" }));
function toggleMenu() {
  open = !open; burger.setAttribute("aria-expanded", open); menu.setAttribute("aria-hidden", !open);
  if (open) { mtl.timeScale(1).play(); lenis.stop(); } else { mtl.timeScale(1.5).reverse(); lenis.start(); }
}
function closeMenu() { if (open) toggleMenu(); }
burger.addEventListener("click", toggleMenu);
addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());

/* =================== canvases =================== */
const sky = new Sky($("#sky"));
new Sky($("#nightSky"), { mode: "night" });
liquid($("#liquid"));

/* =================== loader → intro =================== */
function intro() {
  gsap.set(".hero__row .ch", { yPercent: 120, rotate: () => gsap.utils.random(-25, 25) });
  gsap.set([".hero__kicker", ".hero__hand"], { y: 30, opacity: 0 });
  gsap.set("#heroLand", { yPercent: 60 });
  gsap.set(["#heroDog", "#heroCat", "#heroBunny"], { y: 300 });
  gsap.set(".header", { yPercent: -150 });
  const o = { v: 0 };
  gsap.timeline()
    .to(o, { v: 100, duration: reduce ? 0.2 : 1.6, ease: "power2.inOut", onUpdate() { $("#loaderNum").textContent = Math.round(o.v) + "%"; $("#loaderFill").style.height = o.v * 0.38 + "%"; } })
    .to(".loader__bowl, .loader__txt", { scale: 0.6, opacity: 0, duration: 0.4, ease: "back.in(2)" })
    .to("#loader", { clipPath: "circle(0% at 50% 50%)", duration: 0.9, ease: "power3.inOut" }, "<0.2")
    .set("#loader", { display: "none" })
    .call(() => lenis.start())
    .to("#heroLand", { yPercent: 0, duration: 1.2, ease: "power3.out" }, "<-0.5")
    .to(".hero__row .ch", { yPercent: 0, rotate: 0, duration: 1, ease: "back.out(2)", stagger: 0.04 }, "<0.1")
    .to(["#heroDog", "#heroCat", "#heroBunny"], { y: 0, duration: 1.1, ease: "elastic.out(1, .55)", stagger: 0.12 }, "<0.25")
    .to([".hero__kicker", ".hero__hand"], { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", stagger: 0.1 }, "<0.2")
    .to(".header", { yPercent: 0, duration: 0.8, ease: "power3.out" }, "<")
    .call(scenes);
}

/* =================== scroll scenes =================== */
function scenes() {
  // hero letters keep bobbing
  gsap.to(".hero__row--big .ch", { y: -12, duration: 0.9, ease: "sine.inOut", stagger: { each: 0.12, repeat: -1, yoyo: true } });

  /* ---- SCENE 1: sky to sunset, everything flies apart ---- */
  gsap.timeline({
    scrollTrigger: { trigger: "#heroStage", start: "top top", end: "+=130%", pin: true, scrub: 0.6,
      onUpdate: (s) => { sky.p = s.progress; sky.scroll = s.progress * 260; } },
  })
    .to("#heroTitle", { scale: 1.35, yPercent: -18, ease: "none" }, 0)
    .to("#heroTitle", { opacity: 0, ease: "none", duration: 0.35 }, 0.55)
    .to("#heroLand", { yPercent: 55, ease: "none" }, 0)
    .to("#heroDog", { xPercent: -140, y: -120, rotate: -24, ease: "power1.in" }, 0.1)
    .to("#heroCat", { xPercent: 150, y: -160, rotate: 26, ease: "power1.in" }, 0.1)
    .to("#heroBunny", { y: -window.innerHeight * 0.7, rotate: 360, ease: "power1.in" }, 0.15)
    .to(".hero__scroll", { opacity: 0, duration: 0.2 }, 0);

  /* ---- SCENE 2: build the bowl ---- */
  const ings = $$(".ing"), labels = $$(".blabel"), num = $("#bowlNum");
  const W = () => innerWidth, H = () => innerHeight;
  const from = [
    { x: () => -W() * 0.6, y: () => -H() * 0.8, r: -140 }, { x: () => W() * 0.6, y: () => -H() * 0.9, r: 160 },
    { x: () => -W() * 0.55, y: () => -H() * 0.2, r: -220 }, { x: () => W() * 0.55, y: () => -H() * 0.3, r: 200 },
    { x: () => 0, y: () => -H() * 1.1, r: 120 },
  ];
  gsap.set(labels[0], { autoAlpha: 1 });
  gsap.set(ings, { x: (i) => from[i].x(), y: (i) => from[i].y(), rotate: (i) => from[i].r, scale: 1.3 });
  let burstDone = false;
  const btl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: "#bowlStage", start: "top top", end: () => "+=" + H() * 4.2, pin: true, scrub: 0.7, invalidateOnRefresh: true },
    onUpdate() { num.textContent = "0" + Math.min(5, Math.floor(this.time() / 2) + 1); },
  });
  ings.forEach((el, i) => {
    const t = i * 2;
    btl.to("#bowlBg", { backgroundColor: STEPS[i].bg, duration: 0.6 }, t)
      .fromTo(el, { x: from[i].x, y: from[i].y, rotate: from[i].r, scale: 1.3 }, { x: 0, y: 0, rotate: gsap.utils.random(-12, 12), scale: 1, duration: 1, ease: "power2.out", immediateRender: false }, t)
      .to(el, { yPercent: 95, scale: 0.72, duration: 0.6, ease: "power2.in" }, t + 1.3)
      .to(".bowl__mound", { scaleY: (i + 1) / 5, duration: 0.5, ease: "back.out(2)" }, t + 1.6)
      .to("#bowlPot", { scaleY: 0.94, scaleX: 1.04, duration: 0.15, yoyo: true, repeat: 1, transformOrigin: "50% 100%" }, t + 1.75);
    if (i) btl.to(labels[i - 1], { autoAlpha: 0, y: -20, duration: 0.3 }, t + 0.2).fromTo(labels[i], { autoAlpha: 0, y: 30, rotate: 3 }, { autoAlpha: 1, y: 0, rotate: 0, duration: 0.4, ease: "back.out(2)" }, t + 0.5);
  });
  btl.to("#bowlBg", { backgroundColor: "#ff7a2f", duration: 0.6 }, 10)
    .to([".bowl__head", ".bowl__labels"], { autoAlpha: 0, y: -40, duration: 0.5 }, 10)
    .fromTo("#bowlFinal span", { scale: 0.3, rotate: -10, autoAlpha: 0 }, { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.7, ease: "back.out(2.2)", stagger: 0.15 }, 10.2)
    .to("#bowlPot", { scale: 1.08, duration: 0.4, ease: "back.out(3)", transformOrigin: "50% 100%" }, 10.2)
    .call(() => { if (!burstDone && btl.scrollTrigger.direction > 0) { burstDone = true; const c = $("#burst"); burst(c, c.clientWidth / 2, c.clientHeight * 0.72); } }, null, 10.3)
    .to({}, { duration: 1.2 });
  gsap.set("#bowlFinal span", { autoAlpha: 0 });

  /* ---- tickers react to scroll velocity ---- */
  $$("[data-ticker]").forEach((row) => {
    const inner = row.firstElementChild; for (let i = 0; i < 4; i++) row.appendChild(inner.cloneNode(true));
    let x = 0; const dir = +row.dataset.ticker;
    row._v = 0;
    gsap.ticker.add(() => {
      const w = inner.offsetWidth; x += dir * (1.1 + row._v); row._v *= 0.93;
      if (x <= -w) x += w; if (x > 0) x -= w;
      row.style.transform = `translate3d(${x}px,0,0)`;
    });
  });
  lenis.on("scroll", ({ velocity }) => $$("[data-ticker]").forEach((r) => (r._v = Math.min(Math.abs(velocity) * 0.6, 16))));

  /* ---- SCENE 3: shop ---- */
  const track = $("#shopTrack"), vp = $("#shopVp"), bar = $("#shopBar");
  const mm = gsap.matchMedia();
  mm.add("(min-width: 901px)", () => {
    const dist = () => Math.max(0, track.scrollWidth - vp.clientWidth);
    gsap.to(track, { x: () => -dist(), ease: "none",
      scrollTrigger: { trigger: "#shopPin", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, onUpdate: (s) => gsap.set(bar, { scaleX: s.progress }) } });
  });
  mm.add("(max-width: 900px)", () => {
    const upd = () => gsap.set(bar, { scaleX: vp.scrollLeft / Math.max(1, vp.scrollWidth - vp.clientWidth) });
    vp.addEventListener("scroll", upd, { passive: true });
    const step = () => ($(".card").offsetWidth + 20);
    $("#shopPrev").onclick = () => vp.scrollBy({ left: -step(), behavior: "smooth" });
    $("#shopNext").onclick = () => vp.scrollBy({ left: step(), behavior: "smooth" });
    return () => vp.removeEventListener("scroll", upd);
  });
  gsap.from(".card", { y: 120, rotate: (i) => (i % 2 ? 6 : -6), opacity: 0, duration: 1, ease: "back.out(1.4)", stagger: 0.08, scrollTrigger: { trigger: "#products", start: "top 75%", once: true } });

  /* ---- SCENE 4: family, lines drift opposite ways ---- */
  $$(".family__line").forEach((l) => {
    gsap.fromTo(l, { xPercent: -12 * +l.dataset.drift }, { xPercent: 12 * +l.dataset.drift, ease: "none", scrollTrigger: { trigger: "#family", start: "top bottom", end: "bottom top", scrub: true } });
  });
  gsap.from(".family__note", { y: 60, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".family__note", start: "top 90%", once: true } });

  /* ---- categories: pop + 3D tilt ---- */
  gsap.from(".cat", { y: 140, rotate: (i) => [-8, 6, -5, 7][i], opacity: 0, duration: 1.1, ease: "back.out(1.5)", stagger: 0.1, scrollTrigger: { trigger: "#catsGrid", start: "top 85%", once: true } });
  if (fine) $$(".cat, .card").forEach((c) => {
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(c, { rotateY: px * 14, rotateX: -py * 14, transformPerspective: 900, duration: 0.5, ease: "power3.out" });
    });
    c.addEventListener("pointerleave", () => gsap.to(c, { rotateX: 0, rotateY: 0, duration: 0.8, ease: "elastic.out(1, .5)" }));
  });

  /* ---- headings & clips ---- */
  $$(".h2").forEach((h) => gsap.from(h, { y: 80, opacity: 0, rotate: 2, duration: 1, ease: "power4.out", scrollTrigger: { trigger: h, start: "top 88%", once: true } }));
  gsap.from(".reel", { x: 160, opacity: 0, rotate: 4, duration: 1, ease: "power3.out", stagger: 0.1, scrollTrigger: { trigger: "#clipsRow", start: "top 85%", once: true } });

  /* ---- night ---- */
  gsap.from(".night__big span", { yPercent: 100, opacity: 0, duration: 1.1, ease: "back.out(1.6)", stagger: 0.15, scrollTrigger: { trigger: ".night__big", start: "top 85%", once: true } });
  gsap.fromTo(".night__moon", { y: 120 }, { y: -60, ease: "none", scrollTrigger: { trigger: "#visit", start: "top bottom", end: "bottom bottom", scrub: true } });

  /* ---- header tucks away on scroll down ---- */
  ScrollTrigger.create({ start: 80, end: "max", onUpdate: (s) => gsap.to(".header", { yPercent: s.direction > 0 && s.scroll() > 200 && !open ? -150 : 0, duration: 0.4, overwrite: "auto" }) });

  ScrollTrigger.refresh();
}

document.fonts.ready.then(intro);
