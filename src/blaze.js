/*
  Home, part 1: one 3D product on a hot-pink stage.
  The pack turns like a turntable and glides between three poses as you scroll (hero → right → left),
  then scrolls away with the page. Thumbnails change the product, the price / size / quantity / cart are live.
*/
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { byId, baht, priceOf } from "./data.js";
import { productArt, INGS } from "./toon.js";
import { buildAsset } from "./arc3d.js";

const IDS = ["rose-dog", "butter-cat", "honey-bites", "silk-coat"];
const PRODS = IDS.map(byId).filter(Boolean);
const ing = (k) => (INGS.find((x) => x.k === k) || INGS[0]).svg;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const eio3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const D2R = Math.PI / 180;

/* x, y = centre as a fraction of the viewport, h = height as a fraction of its height, roll / pitch in degrees */
const POSE_D = [[0.5, 0.4, 0.42, 7, 12], [0.72, 0.58, 0.66, 12, 8], [0.28, 0.52, 0.56, -6, -4]];
const POSE_M = [[0.6, 0.37, 0.26, 7, 12], [0.56, 0.72, 0.32, 12, 8], [0.45, 0.72, 0.3, -6, -4]];
const PROPS = [["chicken", 22.5, 17, 150, -8], ["salmon", 70, 22, 160, 14], ["pumpkin", 74, 46, 130, -6], ["blueberry", 22, 60, 140, -20]];
const PHRASE = "อร่อยจนต้องขอเพิ่ม · ของดีเพื่อน้อง · ";

const priceHtml = (p, s) => `${baht(priceOf(p, s))}${priceOf(p, s) < p.sizes[s].p ? ` <s>${baht(p.sizes[s].p)}</s>` : ""}`;
const chips = (p) => p.sizes.map((z, i) => `<button class="bz-chip${i ? "" : " on"}" data-s="${i}" aria-pressed="${!i}">${z.s}</button>`).join("");

export const blazeHome = () => {
  const p = PRODS[0];
  return `<div class="bz" id="bz">
<section class="bz-s bz-hero" id="bzHero" aria-label="สินค้าแนะนำ">
  <h1 class="bz-vh"><span>ไม่ใช่แค่</span><span>อาหารสัตว์.</span></h1>
  ${PROPS.map(([k, x, y, s, r], i) => `<i class="bz-prop" style="--x:${x}%;--y:${y}%;--s:${s};--r:${r}deg;--i:${i}" aria-hidden="true">${ing(k)}</i>`).join("")}
  <svg class="bz-ring" viewBox="0 0 900 130" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="450" cy="65" rx="447" ry="62" vector-effect="non-scaling-stroke"/></svg>
  <div class="bz-pack" id="bzPack" aria-hidden="true"></div>
  <button class="bz-handle" id="bzHandle" aria-label="ลากซ้ายขวาเพื่อหมุนสินค้า"><svg viewBox="0 0 20 20"><path d="M7.5 5.5 3 10l4.5 4.5zM12.5 5.5 17 10l-4.5 4.5z"/></svg></button>
  <div class="bz-thumbs" role="group" aria-label="เลือกสินค้า">${PRODS.map((q, i) => `<button class="bz-th${i ? "" : " on"}" data-i="${i}" style="--c:${q.c}" aria-pressed="${!i}" aria-label="${q.name}">${productArt(q)}</button>`).join("")}</div>
  <p class="bz-review">“น้องกินหมดชาม ขอเพิ่มทุกมื้อ เม็ดหอมมาก” <small>(รีวิวตัวอย่าง)</small></p>
  <div class="bz-mid">
    <a class="bz-name" id="bzName" href="#product-${p.id}">${p.name} <i>↗</i></a>
    <p class="bz-price" id="bzPrice">${priceHtml(p, 0)}</p>
    <div class="bz-step"><button id="bzMinus" aria-label="ลดจำนวน">−</button><output id="bzQ" aria-live="polite">1</output><button id="bzPlus" aria-label="เพิ่มจำนวน">+</button></div>
  </div>
  <div class="bz-arrows"><button class="bz-ar" id="bzPrev" aria-label="หมุนไปทางซ้าย"><svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button><button class="bz-ar bz-ar--w" id="bzNext" aria-label="หมุนไปทางขวา"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>
  <div class="bz-chips" id="bzChips" role="group" aria-label="ขนาด">${chips(p)}</div>
  <button class="bz-cta" id="bzAdd"><span>ใส่ตะกร้า</span></button>
</section>
<section class="bz-s bz-s2" aria-label="อร่อยทุกคำ">
  <svg class="bz-ribbon" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true"><path id="bzRib" d="M-260 70 C 120 30, 380 210, 760 190 S 1300 40, 1700 70"/><text dy="26"><textPath href="#bzRib" id="bzRibT">${PHRASE.repeat(6)}</textPath></text></svg>
  <div class="bz-copy bz-copy--l">
    <h2><span>อร่อย</span><span>ทุกคำ</span><span>ที่น้องกิน.</span></h2>
    <p>โปรตีนจากเนื้อสัตว์จริง เม็ดกรอบหอม ขนมอบใหม่ทุกล็อต เราคัดของที่น้องกินแล้วขอเพิ่ม ไม่ใช่แค่กินให้อิ่ม</p>
    <a class="bz-btn" href="#shop">เลือกซื้อสินค้า</a>
  </div>
</section>
<section class="bz-s bz-s3" aria-label="ส่วนผสมที่อ่านออก">
  <div class="bz-copy bz-copy--r">
    <h2><span>ส่วนผสม</span><span>ที่อ่านออก.</span></h2>
    <p>ทุกถุงบอกชัดว่ามีอะไร ไก่ แซลมอน ฟักทอง บลูเบอร์รี่ ไม่แต่งสี ไม่ใส่ของที่อ่านไม่ออก พลิกดูด้านหลังได้ทุกชิ้น</p>
    <a class="bz-btn" href="#flavors">ดูสินค้าขายดี</a>
  </div>
  <svg class="bz-wave" viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true"><path d="M-80 150 C 140 60, 330 40, 560 110 S 980 250, 1180 170 S 1420 40, 1540 80"/></svg>
</section>
</div>`;
};

export function initBlaze(app, { gsap, lenis, addToCart, reduce }) {
  const root = app.querySelector("#bz"), none = { enter() {}, dispose() {} };
  if (!root) return none;
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const secs = $$(".bz-s"), hero = secs[0];
  const cleanup = [];
  const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); cleanup.push(() => el.removeEventListener(ev, fn, o)); };
  const sel = { i: 0, s: 0, q: 1 };
  // the stage fills the screen under the fixed header
  const hoff = Math.max(0, hero.getBoundingClientRect().top + scrollY);
  root.style.setProperty("--hoff", hoff + "px");
  const P = () => PRODS[sel.i];

  /* ---------- the buy controls (work with or without 3D) ---------- */
  const updBuy = () => {
    const p = P();
    $("#bzPrice").innerHTML = priceHtml(p, sel.s);
    $("#bzQ").textContent = sel.q;
    $("#bzAdd span").textContent = `ใส่ตะกร้า · ${baht(priceOf(p, sel.s) * sel.q)}`;
  };
  on($("#bzMinus"), "click", () => { sel.q = Math.max(1, sel.q - 1); updBuy(); });
  on($("#bzPlus"), "click", () => { sel.q = Math.min(9, sel.q + 1); updBuy(); });
  on($("#bzChips"), "click", (e) => {
    const b = e.target.closest(".bz-chip"); if (!b) return;
    sel.s = +b.dataset.s;
    $$(".bz-chip").forEach((c) => { const o = c === b; c.classList.toggle("on", o); c.setAttribute("aria-pressed", o); });
    updBuy();
  });
  on($("#bzAdd"), "click", () => { addToCart(P().id, sel.s, 0, sel.q, $("#bzPack")); spinKick(1.4); });
  updBuy();

  /* ---------- 3D ---------- */
  let renderer = null;
  const canvas = document.createElement("canvas"); canvas.className = "bz-gl";
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { renderer = null; }
  const S = { spin: 0, vel: reduce ? 0 : (Math.PI * 2) / 5, nudge: 0, drag: null, pose: null, ready: false, entered: false, rise: 0, dead: false, last: performance.now(), asset: null };
  let spinKick = () => {};
  let place = null, spinG = null, front = null, back = null, camera = null, scene = null;
  if (renderer) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 820 ? 1.75 : 2));
    scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
    const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(2, 3, 4); scene.add(key);
    const rim = new THREE.DirectionalLight(0xffc2dc, 0.9); rim.position.set(-3, 1.5, -2); scene.add(rim);
    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100); camera.position.set(0, 0, 10);
    const opt = { transparent: true, alphaTest: 0.5, roughness: 0.42, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.3, envMapIntensity: 0.5, side: THREE.FrontSide };
    front = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshPhysicalMaterial(opt));
    back = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshPhysicalMaterial(opt));
    spinG = new THREE.Group(); spinG.add(front, back);
    place = new THREE.Group(); place.add(spinG); place.visible = false; scene.add(place);
    root.prepend(canvas);
    root.classList.add("gl");
    spinKick = (k) => { if (!reduce) S.vel += k * 4; };
  }
  const fit = () => { if (!renderer) return; renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  fit(); on(window, "resize", fit);

  const setProduct = async (i, kick = true) => {
    sel.i = i; sel.s = 0;
    const p = P();
    $$(".bz-th").forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-pressed", k === i); });
    $("#bzChips").innerHTML = chips(p);
    const nm = $("#bzName"); nm.href = `#product-${p.id}`; nm.firstChild.textContent = p.name + " ";
    root.style.setProperty("--pc", p.c);
    updBuy();
    if (!renderer) return;
    const a = await buildAsset(p);
    if (S.dead || sel.i !== i) return;
    front.geometry = a.geoF; back.geometry = a.geoB;
    const fresh = !front.material.map;
    front.material.map = a.front; back.material.map = a.back;
    if (fresh) front.material.needsUpdate = back.material.needsUpdate = true;
    S.asset = a; S.ready = true;
    if (kick) spinKick(1.6);
  };
  on($(".bz-thumbs"), "click", (e) => { const b = e.target.closest(".bz-th"); if (b && +b.dataset.i !== sel.i) setProduct(+b.dataset.i); });
  on($("#bzPrev"), "click", () => { S.nudge -= Math.PI / 2; });
  on($("#bzNext"), "click", () => { S.nudge += Math.PI / 2; });
  // drag the handle (or the pack itself) to spin it; it coasts, then settles back to the auto spin
  const grab = [$("#bzHandle"), $("#bzPack")];
  const down = (e) => { if (e.button) return; S.drag = { x: e.clientX }; e.currentTarget.setPointerCapture?.(e.pointerId); document.body.classList.add("dragging"); };
  const move = (e) => { if (!S.drag) return; const dx = e.clientX - S.drag.x; S.drag.x = e.clientX; S.spin += dx * 0.012; S.vel = dx * 0.012 * 60; };
  const up = () => { S.drag = null; document.body.classList.remove("dragging"); };
  grab.forEach((g) => { on(g, "pointerdown", down); on(g, "pointermove", move); on(g, "pointerup", up); on(g, "pointercancel", up); });
  on($("#bzHandle"), "keydown", (e) => { if (e.key === "ArrowLeft") S.nudge -= Math.PI / 2; if (e.key === "ArrowRight") S.nudge += Math.PI / 2; });

  /* ---------- ribbon marquee ---------- */
  const ribT = $("#bzRibT"); let ribOff = 0, ribLen = 0;
  const measureRib = () => { try { ribLen = ribT.getComputedTextLength() / 6; } catch { ribLen = 0; } };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(measureRib);

  /* ---------- text reveals ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.45 });
  $$(".bz-copy").forEach((c) => io.observe(c));
  cleanup.push(() => io.disconnect());
  const hio = new IntersectionObserver(([e]) => document.body.classList.toggle("bz-at", e.intersectionRatio > 0.35), { threshold: [0, 0.35, 1] });
  hio.observe($("#bzHero"));
  cleanup.push(() => { hio.disconnect(); document.body.classList.remove("bz-at"); });

  /* ---------- frame ---------- */
  const tops = () => secs.map((s) => s.getBoundingClientRect().top + scrollY);
  function target() {
    const y = lenis ? lenis.scroll : scrollY, T = tops();
    let A = innerWidth < 820 || innerWidth / innerHeight < 0.8 ? POSE_M : POSE_D;
    const hf = clamp(hoff / innerHeight, 0, 0.3);
    A = A.map((a, n) => (n ? a : [a[0], hf + (1 - hf) * a[1], a[2] * (1 - hf * 0.6), a[3], a[4]]));
    let i = 0; while (i < A.length - 2 && y >= T[i + 1]) i++;
    const u = clamp((y - T[i]) / Math.max(1, T[i + 1] - T[i])), k = eio3(clamp((u - 0.04) / 0.68));
    const out = A[i].map((v, n) => v + (A[i + 1][n] - v) * k);
    if (y > T[2]) out[1] -= (y - T[2]) / innerHeight;
    return out;
  }
  function frame() {
    if (S.dead) return;
    const now = performance.now(), dt = Math.min(0.05, (now - S.last) / 1000); S.last = now;
    if (ribLen) { ribOff = (ribOff - (reduce ? 0 : 70 * dt)) % ribLen; ribT.setAttribute("startOffset", ribOff); }
    if (!renderer || !S.ready) return;
    const t = target();
    if (!S.pose) S.pose = t.slice();
    const f = 1 - Math.exp(-dt * 7.5);
    S.pose = S.pose.map((v, n) => v + (t[n] - v) * f);
    const [x, y0, h, roll, pitch] = S.pose;
    const y = y0 + (1 - S.rise) * 0.95;
    const show = S.entered && y - h / 2 < 1.05 && y + h / 2 > -0.05;
    canvas.style.visibility = show ? "visible" : "hidden";
    if (!show) return;
    // turntable: the speed eases back to one turn every 5 s, arrows add quarter turns
    if (!S.drag) S.vel += ((reduce ? 0 : (Math.PI * 2) / 5) - S.vel) * (1 - Math.exp(-dt * 2.2));
    const nd = S.nudge * (1 - Math.exp(-dt * 6)); S.nudge -= nd;
    S.spin += S.vel * dt + nd;
    const visH = 2 * Math.tan(14 * D2R) * 10, visW = visH * camera.aspect, a = S.asset;
    place.visible = true;
    place.position.set((x - 0.5) * visW, -(y - 0.5) * visH, 0);
    const sc = (h * visH) / a.BH; place.scale.set(sc, sc, sc);
    place.rotation.set(pitch * D2R, 0, -roll * D2R);
    spinG.rotation.y = S.spin;
    renderer.render(scene, camera);
    // keep the fly-to-cart placeholder on the pack
    const pk = $("#bzPack"), hr = hero.getBoundingClientRect();
    pk.style.cssText = `left:${x * innerWidth - hr.left}px;top:${y * innerHeight - hr.top}px;height:${h * innerHeight}px;width:${(h * innerHeight) / a.BH}px`;
  }
  gsap.ticker.add(frame);
  cleanup.push(() => gsap.ticker.remove(frame));
  setProduct(0, false);

  return {
    enter(delay = 0) {
      if (S.entered) return;
      S.entered = true;
      root.classList.add("entered");
      if (reduce) { S.rise = 1; return; }
      gsap.fromTo(hero, { opacity: 0, filter: "blur(24px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.48, ease: "power2.out", delay, clearProps: "filter,opacity" });
      gsap.to(S, { rise: 1, duration: 0.75, ease: "power3.out", delay: delay + 0.3 });
      gsap.from($$(".bz-vh, .bz-thumbs, .bz-review, .bz-arrows, .bz-chips, .bz-cta, .bz-ring, .bz-handle, .bz-name"), { opacity: 0, duration: 0.45, ease: "power1.out", delay: delay + 0.35, clearProps: "opacity" });
      gsap.from($$(".bz-prop"), { opacity: 0, scale: 0.6, duration: 0.55, ease: "back.out(1.8)", stagger: 0.06, delay: delay + 0.7, clearProps: "opacity,transform" });
      gsap.from([$(".bz-price"), $(".bz-step")], { y: 40, opacity: 0, duration: 0.5, ease: "power3.out", stagger: 0.1, delay: delay + 1.15, clearProps: "opacity,transform" });
    },
    dispose() {
      S.dead = true; cleanup.forEach((f) => f()); document.body.classList.remove("dragging");
      if (renderer) { renderer.dispose(); renderer.forceContextLoss?.(); canvas.remove(); }
    },
  };
}
