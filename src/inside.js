/* product page: a pinned "what's inside" stage on the product's colour.
   The 3D pack flips 180° at every step, then spins through a burst of its own ingredients; the last step has the price and cart. */
import { INGS } from "./toon.js";
import { baht, priceOf } from "./data.js";
import { initPack3D } from "./arc3d.js";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ING_KEY = [["ไก่", "chicken"], ["แซลมอน", "salmon"], ["ทูน่า", "salmon"], ["ปลา", "salmon"], ["ฟักทอง", "pumpkin"], ["บลูเบอร์รี่", "blueberry"], ["แครอท", "carrot"], ["ข้าวโอ๊ต", "oat"]];
const keysOf = (p) => { const k = [...new Set((p.ingredients || []).map((n) => (ING_KEY.find(([w]) => n.includes(w)) || [])[1]).filter(Boolean))]; return k.length ? k : ["chicken", "oat", "pumpkin"]; };
const svgOf = (k) => (INGS.find((x) => x.k === k) || INGS[0]).svg;
const ICONS = [
  `<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14z M5 19l7-7" />`,
  `<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" />`,
  `<path d="M8 4h8M9 4v5l-4 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-4-8V4" />`,
  `<path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z M9 8V6.5a3 3 0 0 1 6 0V8" />`,
];
const steps = (p) => [
  { h: ["คัดของดี", "มาให้น้อง"], c: p.short, ry: 0 },
  { h: ["พลิกดู", "ด้านหลัง"], c: p.nutrition ? p.nutrition.map(([k, v]) => `${k} ${v}%`).join(" · ") : p.highlights.slice(0, 2).join(" · "), ry: 180 },
  { h: ["ส่วนผสม", "ที่อ่านออก"], c: p.ingredients.slice(0, 5).join(" · "), ry: 360 },
  { h: p.name.split(" "), c: `${p.sizes[0].s} · ${baht(priceOf(p, 0))}${p.sizes.length > 1 ? ` · มี ${p.sizes.length} ขนาด` : ""}`, ry: 720 },
];

export const insideSec = (p) => {
  if (p.img) return "";
  const S = steps(p), ks = keysOf(p);
  return `<section class="pin3" id="pin3" style="--pc:${p.c}" aria-label="ข้างในมีอะไร">
  <div class="pin3__st">
    <div class="pin3__dark"></div>
    <p class="pin3__num" id="pin3Num" aria-hidden="true">01</p>
    <div class="pin3__pack" id="pin3Pack"></div>
    <div class="pin3__txt"><p class="pin3__k" id="pin3K">01 / 04</p><h2 class="pin3__h" id="pin3H">${S[0].h.map((w) => `<span>${w}</span>`).join("")}</h2><p class="pin3__c" id="pin3C">${S[0].c}</p></div>
    <div class="pin3__icons" role="group" aria-label="ขั้นตอน">${ICONS.map((d, i) => `<button class="pin3__ic${i ? "" : " on"}" data-i="${i}" aria-label="ขั้นที่ ${i + 1}"><svg viewBox="0 0 24 24">${d}</svg></button>`).join("")}</div>
    <div class="pin3__buy" id="pin3Buy"><b>${baht(priceOf(p, 0))}</b><button class="btn btn--pink" id="pin3Add"${p.stock === 0 ? " disabled" : ""}><span>${p.stock === 0 ? "หมดชั่วคราว" : "ใส่ตะกร้า"}</span></button></div>
    <div class="pin3__storm" aria-hidden="true">${Array.from({ length: 20 }, (_, i) => `<i>${svgOf(i % 10 < 7 ? ks[0] : ks[i % ks.length])}</i>`).join("")}</div>
  </div>
</section>`;
};

export function initInside(app, p, { gsap, lenis, addToCart, reduce }) {
  const sec = app.querySelector("#pin3"); if (!sec) return () => {};
  const $ = (s) => sec.querySelector(s);
  const S = steps(p), pk = initPack3D($("#pin3Pack"), p, { gsap });
  const icons = [...sec.querySelectorAll(".pin3__ic")], storm = [...sec.querySelectorAll(".pin3__storm i")];
  let R = 7; const rnd = () => { R = (R * 16807) % 2147483647; return R / 2147483647; };
  const bits = storm.map((el, i) => ({ el, a: rnd() * Math.PI * 2, ph: i / 20 + rnd() * 0.03, spin: (rnd() - 0.5) * 720, sz: 0.7 + rnd() * 0.7 }));
  let step = -1, timers = [];
  const soft = (el, swap) => {
    if (reduce) { swap(); return; }
    el.animate([{ translate: "0 0", opacity: 1 }, { translate: "0 -10px", opacity: 0 }], { duration: 240, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" });
    timers.push(setTimeout(() => { swap(); el.animate([{ translate: "0 14px", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 460, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }); }, 280));
  };
  const setStep = (n) => {
    if (n === step) return;
    const first = step < 0; step = n;
    pk.aim(S[n].ry);
    icons.forEach((b, i) => b.classList.toggle("on", i === n));
    sec.classList.toggle("last", n === 3);
    const sw = () => {
      $("#pin3Num").textContent = String(n + 1).padStart(2, "0");
      $("#pin3K").textContent = `${String(n + 1).padStart(2, "0")} / 04`;
      $("#pin3H").innerHTML = S[n].h.map((w) => `<span>${w}</span>`).join("");
      $("#pin3C").textContent = S[n].c;
    };
    if (first) sw(); else [$(".pin3__txt"), $("#pin3Num")].forEach((el, i) => (i ? soft(el, () => {}) : soft(el, sw)));
  };
  const frame = () => {
    const r = sec.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
    if (r.bottom < 0 || r.top > innerHeight) return;
    const pr = clamp(-r.top / span), q = clamp((pr - 0.76) / 0.24);
    setStep(Math.floor(Math.min(pr, 0.759) / 0.19));
    pk.extra(reduce ? 0 : 720 * q);
    $(".pin3__dark").style.opacity = clamp(3.5 * q) * 0.42;
    $(".pin3__txt").style.opacity = $("#pin3Num").style.opacity = 1 - clamp(4 * q);
    const W = innerWidth, H = innerHeight, Rr = 0.55 * Math.hypot(W, H), base = 0.085 * Math.min(W, H);
    bits.forEach((b) => {
      const s = clamp((q - 0.45 * b.ph) / 0.55), vis = !reduce && s > 0 && s < 1;
      b.el.style.visibility = vis ? "visible" : "hidden";
      if (!vis) return;
      const rad = (0.06 + Math.pow(s, 1.5) * 0.95) * Rr;
      b.el.style.transform = `translate(${W / 2 + Math.cos(b.a) * rad - base / 2}px, ${H / 2 + Math.sin(b.a) * rad * 0.8 - base / 2}px) scale(${(0.2 + 1.7 * s) * b.sz}) rotate(${b.spin * s}deg)`;
      b.el.style.width = b.el.style.height = base + "px";
      b.el.style.opacity = Math.sin(Math.PI * s) * clamp(5 * q) * clamp(6 * (1 - q));
    });
  };
  gsap.ticker.add(frame);
  icons.forEach((b, i) => b.addEventListener("click", () => {
    const top = sec.getBoundingClientRect().top + scrollY, span = sec.offsetHeight - innerHeight;
    lenis.scrollTo(top + span * (i * 0.19 + 0.095), { duration: 1.2 });
  }));
  $("#pin3Add")?.addEventListener("click", () => { pk.burst(); addToCart(p.id, 0, 0, 1, $("#pin3Pack")); });
  return () => { gsap.ticker.remove(frame); timers.forEach(clearTimeout); pk.dispose(); };
}
