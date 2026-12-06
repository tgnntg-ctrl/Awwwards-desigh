/* Formal home: cream paper, red condensed headlines, hand-drawn ink pets that move.
   The dog and cat are drawn here from code (seeded strokes), so they are our own artwork. */
import { PRODUCTS, CATS, byId } from "./data.js";
import { productArt } from "./toon.js";

export const INK = "#1c1a17", RED = "#ec4b92";
/* ---------------- the hero dog: our bulldog in loose ink ----------------
   Hand-drawn brush style on cream: black-and-white bulldog markings (our mascot's coat),
   round yellow glasses and a red scarf. Drawn from code; parts are grouped for animation. */
const fx = (n) => Math.round(n * 10) / 10;
const rnd = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* a ragged blob (brushed edge) */
const rag = (cx, cy, rx, ry, n, R, j = 0.06) => {
  let d = "";
  const pts = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = 1 + (R() - 0.5) * j * 2; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; });
  pts.forEach((p, i) => { const q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; d += i ? `Q${fx(p[0])} ${fx(p[1])} ${fx(m[0])} ${fx(m[1])}` : `M${fx(m[0])} ${fx(m[1])}`; });
  const p = pts[0], q = pts[1];
  return d + `Q${fx(p[0])} ${fx(p[1])} ${fx((p[0] + q[0]) / 2)} ${fx((p[1] + q[1]) / 2)}Z`;
};
/* a short brush tick */
const tick = (x, y, a, L, b, w) => {
  const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L, mx = (x + x2) / 2 + Math.cos(a + 1.57) * b, my = (y + y2) / 2 + Math.sin(a + 1.57) * b;
  return `<path d="M${fx(x)} ${fx(y)}Q${fx(mx)} ${fx(my)} ${fx(x2)} ${fx(y2)}" stroke-width="${fx(w)}"/>`;
};
export function dogSvg() {
  const R = rnd(11);
  const K = `fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round"`;
  const GOLD = "#e9b62a", BLK = "#1f1b19";
  const head = "M188 432C182 318 276 250 400 250C524 250 618 318 612 432C608 522 544 590 400 594C256 590 192 522 188 432Z";
  const earL = "M252 326C212 258 204 168 236 112C292 132 344 216 352 280Z", earLi = "M266 296C242 246 240 190 254 158C284 184 312 232 320 270Z";
  const mir = (d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${800 - +x} ${y}`);
  // texture ticks: cheeks, chest, legs
  let tx = "";
  [[250, 520, 0.3], [550, 520, 2.8], [235, 470, 0.1], [565, 470, 3.0]].forEach(([x, y, a]) => { for (let k = 0; k < 3; k++) tx += tick(x + (R() - 0.5) * 30, y + k * 16, a + (R() - 0.5) * 0.4, 18 + R() * 14, (R() - 0.5) * 6, 4); });
  for (let k = 0; k < 16; k++) { const y = 700 + R() * 270, s = R() < 0.5 ? -1 : 1, x = 400 + s * (40 + R() * 120); tx += tick(x, y, Math.PI / 2 + s * (0.15 + R() * 0.2), 26 + R() * 30, (R() - 0.5) * 10, 4 + R() * 1.6); }
  return `<svg class="dog dog--ink" viewBox="0 70 800 930" aria-hidden="true">
  <defs><filter id="boil" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence id="boilT" type="fractalNoise" baseFrequency="0.024" numOctaves="2" seed="1"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter>
    <clipPath id="lensL"><circle cx="318" cy="404" r="50"/></clipPath><clipPath id="lensR"><circle cx="482" cy="404" r="50"/></clipPath></defs>
  <circle cx="400" cy="760" r="420" fill="#fbf9f3"/>
  <g id="dAll" filter="url(#boil)">
    <g id="dBody">
      <path d="M232 1004C222 830 262 676 326 596H474C538 676 578 830 568 1004Z" fill="#fff"/>
      <path d="M326 600C268 680 236 820 240 1004M474 600C532 680 564 820 560 1004" ${K} stroke-width="6" stroke-dasharray="150 18 80 14 600"/>
      <path d="M318 690C350 712 450 712 482 690M336 742C364 758 436 758 464 742" ${K} stroke-width="4.5" stroke-dasharray="60 12 200"/>
      <path d="M346 800C340 880 338 940 342 1000M454 800C460 880 462 940 458 1000" ${K} stroke-width="5.5"/>
      <g ${K}>${tx}</g>
      <path d="M272 1004C276 966 332 956 346 998M528 1004C524 966 468 956 454 998" ${K} stroke-width="5.5"/>
      <path d="M296 982l2 18M318 980l1 18M504 982l-2 18M482 980l-1 18" ${K} stroke-width="4.5"/>
      <path d="${rag(500, 990, 22, 12, 9, R, 0.12)}" fill="${BLK}"/>
    </g>
    <g id="dHead">
      <g id="dEarL"><path d="${earL}" fill="${BLK}"/><path d="${earLi}" fill="#efc7bf"/></g>
      <g id="dEarR"><path d="${mir(earL)}" fill="${BLK}"/><path d="${mir(earLi)}" fill="#efc7bf"/></g>
      <path d="${head}" fill="#fff"/>
      <path d="${rag(312, 384, 104, 108, 16, R, 0.07)}" fill="${BLK}"/>
      <path d="${rag(496, 380, 86, 92, 14, R, 0.07)}" fill="${BLK}"/>
      <path d="M392 262C380 300 378 350 372 392C366 430 330 456 318 494L482 494C470 456 434 430 428 392C422 350 420 300 408 262Z" fill="#fff"/>
      <ellipse cx="400" cy="512" rx="112" ry="76" fill="#fff"/>
      <path d="${head}" ${K} stroke-width="6" stroke-dasharray="190 18 90 16 260 20 120 12"/>
      <g id="dEyeL"><circle cx="318" cy="404" r="27" fill="#fff"/><g class="iris"><circle cx="318" cy="406" r="18" fill="${INK}"/><circle cx="325" cy="398" r="6" fill="#fff"/></g></g>
      <g id="dEyeR"><circle cx="482" cy="404" r="27" fill="#fff"/><g class="iris"><circle cx="482" cy="406" r="18" fill="${INK}"/><circle cx="489" cy="398" r="6" fill="#fff"/></g></g>
      <g id="dBrows" ${K} stroke="#fff" stroke-width="6"><path d="M286 338Q312 326 340 334"/><path d="M514 338Q488 326 460 334"/></g>
      <g id="dGlasses" fill="none" stroke="${GOLD}" stroke-linecap="round">
        <circle cx="318" cy="404" r="50" stroke-width="9" stroke-dasharray="250 10 60"/><circle cx="482" cy="404" r="50" stroke-width="9" stroke-dasharray="220 12 100"/>
        <path d="M366 396Q400 380 434 396" stroke-width="8"/><path d="M268 398L222 388M532 398L578 388" stroke-width="8"/>
        <g clip-path="url(#lensL)"><path class="glint" d="M260 430L330 350L346 362L276 442Z" fill="#fff" stroke="none" opacity=".75" transform="translate(-110 0)"/></g>
        <g clip-path="url(#lensR)"><path class="glint" d="M424 430L494 350L510 362L440 442Z" fill="#fff" stroke="none" opacity=".75" transform="translate(-110 0)"/></g>
      </g>
      <path d="M362 476C362 452 438 452 438 476C438 502 414 514 400 514C386 514 362 502 362 476Z" fill="${INK}"/><ellipse cx="386" cy="470" rx="9" ry="4.5" fill="#fff" opacity=".65"/>
      <g fill="${INK}" opacity=".55"><circle cx="350" cy="520" r="2.6"/><circle cx="338" cy="534" r="2.6"/><circle cx="354" cy="540" r="2.6"/><circle cx="450" cy="520" r="2.6"/><circle cx="462" cy="534" r="2.6"/><circle cx="446" cy="540" r="2.6"/></g>
      <g id="dMouth">
        <path d="M344 536C360 580 440 580 456 536C432 552 368 552 344 536Z" fill="${INK}"/>
        <g id="dTongue"><path d="M374 550C371 594 389 616 400 616C411 616 429 594 426 550C414 558 386 558 374 550Z" fill="#ea5f5a"/><path d="M400 562v30" stroke="#b83a36" stroke-width="3.5" stroke-linecap="round"/></g>
        <path d="M400 514v18M400 532C388 552 352 556 330 534M400 532C412 552 448 556 470 534" ${K} stroke-width="5.5"/>
        <path d="M300 526C306 566 334 588 358 592M500 526C494 566 466 588 442 592" ${K} stroke-width="4.5" stroke-dasharray="70 12 40"/>
      </g>
    </g>
    <g id="dScarf">
      <path d="M300 588Q400 646 500 588L494 624Q400 680 306 624Z" fill="#ec4b92"/>
      <path d="M344 636L400 740L456 636Q400 662 344 636Z" fill="#ec4b92"/>
      <path d="M352 650L400 738M400 652V720" fill="none" stroke="#c9306f" stroke-width="3" stroke-linecap="round" opacity=".6"/>
      <g id="dKnot"><path d="M490 600L580 578L560 618Z" fill="#ec4b92"/><path d="M490 614L572 646L536 664Z" fill="#ec4b92"/><circle cx="492" cy="608" r="14" fill="#ec4b92"/></g>
    </g>
  </g>
</svg>`;
}

/* ---------------- the cat (club section) ---------------- */
export function catSvg() {
  const SK = `fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round"`;
  const head = "M188 262C186 186 242 156 300 156C358 156 414 186 412 262C410 330 362 358 300 358C238 358 190 330 188 262Z";
  return `<svg class="catd" viewBox="0 0 640 520" aria-hidden="true">
  <g>
    <g id="cTail"><path d="M386 452C470 446 520 390 512 330C506 290 470 286 466 312" ${SK} stroke-width="34"/><path d="M386 452C470 446 520 390 512 330C506 290 470 286 466 312" fill="none" stroke="#f6b26b" stroke-width="24" stroke-linecap="round"/><path d="M494 300l10 22M512 350l-20 6" ${SK} stroke-width="4.5"/></g>
    <path d="M212 476C206 404 236 344 300 340C364 344 394 404 388 476Z" fill="#f6b26b"/><path d="M212 476C206 404 236 344 300 340C364 344 394 404 388 476" ${SK} stroke-width="5" stroke-dasharray="130 14 400"/>
    <g id="cHead">
      <g id="cEarL"><path d="M204 214Q206 120 222 98Q252 128 278 166Z" fill="#f6b26b"/><path d="M204 214Q206 120 222 98Q252 128 278 166" ${SK} stroke-width="5"/><path d="M222 140Q232 150 244 166" ${SK} stroke-width="4"/></g>
      <g id="cEarR"><path d="M396 214Q394 120 378 98Q348 128 322 166Z" fill="#f6b26b"/><path d="M396 214Q394 120 378 98Q348 128 322 166" ${SK} stroke-width="5"/><path d="M378 140Q368 150 356 166" ${SK} stroke-width="4"/></g>
      <path d="${head}" fill="#f6b26b"/><ellipse cx="300" cy="312" rx="56" ry="34" fill="#fff"/><path d="${head}" ${SK} stroke-width="5" stroke-dasharray="150 14 70 12 400"/>
      <g fill="none" stroke="#d9823a" stroke-width="7" stroke-linecap="round"><path d="M286 178l4 22M300 172v26M314 178l-4 22"/></g><path d="M222 380Q300 410 378 380" fill="none" stroke="${RED}" stroke-width="14" stroke-linecap="round"/><circle cx="300" cy="404" r="10" fill="#f2bf2f" stroke="${INK}" stroke-width="3"/>
      <g id="cEyes"><g id="cEyeL"><ellipse cx="254" cy="262" rx="15" ry="20" fill="${INK}"/><circle cx="259" cy="254" r="5" fill="#fff"/></g><g id="cEyeR"><ellipse cx="346" cy="262" rx="15" ry="20" fill="${INK}"/><circle cx="351" cy="254" r="5" fill="#fff"/></g></g>
      <path d="M290 294h20l-10 11z" fill="${RED}" stroke="${RED}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M300 306v6M300 312q-10 14-24 4M300 312q10 14 24 4" ${SK} stroke-width="4.5"/>
      <g id="cWhisk" ${SK} stroke-width="3.5"><path d="M236 300L168 290M236 312L166 318M240 324L180 344"/><path d="M364 300L432 290M364 312L434 318M360 324L420 344"/></g>
    </g>
    <path d="M300 352Q300 372 300 380" ${SK} stroke-width="4"/>
    <g ${SK} stroke-width="5"><path d="M226 476C226 452 286 452 288 476" fill="#fff"/><path d="M312 476C314 452 374 452 374 476" fill="#fff"/><path d="M246 466v10M266 466v10M334 466v10M354 466v10" stroke-width="4"/></g>
    <g id="cYarn"><circle cx="122" cy="444" r="34" fill="${RED}"/><g fill="none" stroke="#fbf9f3" stroke-width="3.5" stroke-linecap="round" opacity=".9"><path d="M96 424q26 10 52 0M92 446q30 12 60 0M100 466q22 8 44 0M110 414q-8 30 6 62M136 412q10 30-4 64"/></g><path d="M150 460q40 30 80 16" fill="none" stroke="${RED}" stroke-width="3.5" stroke-linecap="round"/></g>
    <path d="M30 478H610" ${SK} stroke-width="5" stroke-dasharray="300 14 120 10 600"/>
  </g>
</svg>`;
}

/* ---------------- markup ---------------- */
const PICKS = ["rose-dog", "butter-cat", "honey-bites", "petal-pate"].map(byId).filter(Boolean);
const ROWS = ["dog", "cat", "treat", "toy", "care", "set"].map((id) => CATS.find((c) => c.id === id)).filter(Boolean);
const firstOf = (id) => PRODUCTS.find((p) => (id === "set" ? p.bundle : p.cat === id));
const words = (t) => t.split(" ").map((w) => `<span class="fx-w">${w}</span>`).join(" ");

export const heroF = () => `
<section class="fx-hero" id="top">
  <p class="fx-kick" data-fx>ร้านอาหารและของใช้สำหรับน้องหมาน้องแมว ที่คุณไว้ใจ</p>
  <h1 class="fx-title" aria-label="น้องอิ่ม น้องก็แฮปปี้!"><span class="fx-line" aria-hidden="true">น้องอิ่ม</span> <span class="fx-line" aria-hidden="true">น้องก็แฮปปี้!</span></h1>
  <div class="fx-dog" id="fxDog" role="img" aria-label="ภาพวาดน้องหมาบูลด็อกขาวดำใส่แว่น ผูกผ้าพันคอสีแดง">${dogSvg()}<span class="fx-bark" id="fxBark" aria-hidden="true">โฮ่ง!</span></div>
  <p class="fx-hint" aria-hidden="true">แตะน้องได้นะ</p>
</section>`;

export const homeF = (card) => `
${heroF()}
<section class="fx-intro">
  <p class="fx-say">${words("เราคัดอาหาร ขนม และของใช้ทุกชิ้น เหมือนเลือกให้น้องที่บ้าน อ่านฉลากให้แล้ว แพ็กไว ส่งถึงหน้าบ้าน")}</p>
  <div class="fx-cta"><a class="btn btn--pink" href="#shop"><span>เลือกซื้อสินค้า</span></a><a class="btn btn--line" href="#promo"><span>โปรโมชันเดือนนี้</span></a></div>
</section>
<section class="fx-best">
  <div class="fx-head"><p class="fx-k">แนะนำ</p><h2 class="fx-h">ของที่น้องๆ ชอบ</h2><a class="fx-more" href="#shop">ดูสินค้าทั้งหมด →</a></div>
  <div class="grid grid--4">${PICKS.map(card).join("")}</div>
</section>
<section class="fx-cats" id="fxCats">
  <div class="fx-head"><p class="fx-k">หมวดสินค้า</p><h2 class="fx-h">เลือกตามหมวด</h2></div>
  <ul class="fx-rows">${ROWS.map((c, i) => { const p = firstOf(c.id); return `<li><a href="#shop-${c.id}" data-i="${i}"><em>${String(i + 1).padStart(2, "0")}</em><span>${c.th}</span><i aria-hidden="true">→</i></a></li>`; }).join("")}</ul>
  <div class="fx-peek" id="fxPeek" aria-hidden="true">${ROWS.map((c) => { const p = firstOf(c.id); return `<div class="fx-peek__i" style="--c:${p ? p.c : "#ebe7dc"}">${p ? productArt(p) : ""}</div>`; }).join("")}</div>
</section>
<section class="fx-prom">
  ${[["ส่งไว", "กรุงเทพฯ ถึงพรุ่งนี้ ต่างจังหวัด 2–3 วันทำการ", `<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>`],
     ["ของแท้", "รับจากตัวแทนจำหน่ายโดยตรง เก็บรักษาอย่างดี", `<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>`],
     ["ถามได้ทุกวัน", "ทักแชตปรึกษาเรื่องอาหารและการดูแลน้อง 10:00–20:00", `<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>`]]
    .map(([t, d, ic]) => `<div class="fx-p"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ic}</svg><h3>${t}</h3><p>${d}</p></div>`).join("")}
</section>
<section class="fx-club">
  <div class="fx-club__txt">
    <p class="fx-k">AllAboutPet Club</p>
    <h2 class="fx-h">สมัครสมาชิก<br />รับโค้ดลด ฿100</h2>
    <p>สะสมออเดอร์ เก็บที่อยู่ไว้สั่งครั้งต่อไป และรับข่าวโปรก่อนใคร</p>
    <div class="fx-cta"><a class="btn btn--pink" href="#signup?account"><span>สมัครสมาชิก</span></a><a class="btn btn--line" href="#login?account"><span>เข้าสู่ระบบ</span></a></div>
  </div>
  <div class="fx-cat" id="fxCat" role="img" aria-label="ภาพวาดน้องแมวนั่งข้างไหมพรม">${catSvg()}</div>
</section>`;

/* ---------------- motion ---------------- */
const seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("th", { granularity: "grapheme" }) : null;
const letters = (el) => { const t = el.textContent; el.innerHTML = (seg ? [...seg.segment(t)].map((s) => s.segment) : [...t]).map((g) => `<span class="fx-l">${g}</span>`).join(""); return el.querySelectorAll(".fx-l"); };

export function initHomeF(app, { gsap, ScrollTrigger, reduce }) {
  const offs = [];
  const q = (s) => app.querySelector(s);
  const dog = q("#fxDog"); if (!dog) return () => {};
  app.querySelectorAll(".fx-line").forEach(letters);
  const fine = matchMedia("(pointer: fine)").matches;

  const S = (sel, o) => { const el = q(sel); if (el) gsap.set(el, { svgOrigin: o }); };
  S("#dHead", "400 594"); S("#dEarL", "300 300"); S("#dEarR", "500 300"); S("#dKnot", "492 608"); S("#dScarf", "400 600");
  S("#dTongue", "400 552"); S("#dBody", "400 1004"); S("#dEyeL", "318 404"); S("#dEyeR", "482 404");
  // hand-drawn wobble: the ink boils a few times a second (desktop only, saves battery on phones)
  const turb = q("#boilT");
  if (reduce || !fine) q("#dAll")?.removeAttribute("filter");
  else { let sd = 1; const id = setInterval(() => { if (!document.hidden) { sd = (sd % 5) + 1; turb.setAttribute("seed", sd); } }, 140); offs.push(() => clearInterval(id)); }
  S("#cHead", "300 350"); S("#cTail", "386 452"); S("#cEarL", "220 200"); S("#cEarR", "380 200"); S("#cEyeL", "254 262"); S("#cEyeR", "346 262");

  if (!reduce) {
    // idle: breathing, panting, scarf in the breeze
    gsap.to("#dBody", { scaleY: 1.012, duration: 1.7, ease: "sine.inOut", yoyo: true, repeat: -1 });
    gsap.to("#dHead", { y: -5, duration: 1.7, ease: "sine.inOut", yoyo: true, repeat: -1 });
    const pant = gsap.timeline({ repeat: -1 });
    pant.to("#dTongue", { scaleY: 1.14, duration: 0.22, ease: "sine.inOut", yoyo: true, repeat: 9 }).to("#dTongue", { scaleY: 1, duration: 2.4 });
    const knot = gsap.fromTo("#dKnot", { rotation: -5 }, { rotation: 9, duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: -1 });
    const blink = (a, b) => { const go = () => { gsap.to([a, b].map(q), { scaleY: 0.08, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.in" }); t = setTimeout(go, 2400 + Math.random() * 3200); }; let t = setTimeout(go, 1800); offs.push(() => clearTimeout(t)); };
    blink("#dEyeL", "#dEyeR"); blink("#cEyeL", "#cEyeR");
    // every few seconds one ear twitches
    const twitch = () => { const e = Math.random() < 0.5 ? "#dEarL" : "#dEarR"; gsap.fromTo(e, { rotation: 0 }, { rotation: e === "#dEarL" ? -12 : 12, duration: 0.09, yoyo: true, repeat: 3, ease: "power1.inOut" }); tw = setTimeout(twitch, 3000 + Math.random() * 4000); };
    let tw = setTimeout(twitch, 2600); offs.push(() => clearTimeout(tw));
    gsap.to("#cTail", { rotation: 9, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
    gsap.to("#cWhisk", { y: -2, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: -1 });

    // head, eyes and ears follow the pointer; the ears lag behind like they have weight
    const hr = gsap.quickTo("#dHead", "rotation", { duration: 0.8, ease: "power3.out" }), hx = gsap.quickTo("#dHead", "x", { duration: 0.8, ease: "power3.out" });
    const irises = [...app.querySelectorAll("#dEyeL .iris, #dEyeR .iris")].map((el) => [gsap.quickTo(el, "x", { duration: 0.35 }), gsap.quickTo(el, "y", { duration: 0.35 })]);
    const cats = ["#cEyeL", "#cEyeR"].map((s) => [gsap.quickTo(s, "x", { duration: 0.35 }), gsap.quickTo(s, "y", { duration: 0.35 })]);
    const elr = gsap.quickTo("#dEarL", "rotation", { duration: 1.3, ease: "elastic.out(1, 0.35)" }), err = gsap.quickTo("#dEarR", "rotation", { duration: 1.3, ease: "elastic.out(1, 0.35)" });
    const ch = gsap.quickTo("#cHead", "rotation", { duration: 1, ease: "power3.out" });
    let tilt = 0;
    const look = (nx, ny) => {
      hr(nx * 6 + tilt); hx(nx * 10);
      elr(-nx * 10 - tilt * 0.7); err(-nx * 10 - tilt * 0.7);
      irises.forEach(([x, y]) => { x(nx * 6); y(ny * 5); });
      cats.forEach(([x, y]) => { x(nx * 6); y(ny * 4); });
      ch(nx * 5);
    };
    let last = [0, 0];
    const mv = (e) => { const nx = Math.max(-1, Math.min(1, (e.clientX / innerWidth) * 2 - 1)), ny = Math.max(-1, Math.min(1, (e.clientY / innerHeight) * 2 - 1)); last = [nx, ny]; look(nx, ny); };
    if (fine) { addEventListener("pointermove", mv, { passive: true }); offs.push(() => removeEventListener("pointermove", mv)); }
    else {
      // phones: the dog looks around on its own
      const idle = () => { last = [(Math.random() * 2 - 1) * 0.8, (Math.random() - 0.5) * 0.6]; look(...last); t = setTimeout(idle, 1800 + Math.random() * 1800); };
      let t = setTimeout(idle, 1500); offs.push(() => clearTimeout(t));
    }

    // tap: curious head tilt, ears perk up, glasses glint, the scarf flaps, a bark
    const bark = q("#fxBark");
    let busy = false;
    const pet = () => {
      if (busy) return; busy = true;
      tilt = Math.random() < 0.5 ? -11 : 11; look(...last);
      gsap.fromTo(["#dEarL", "#dEarR"].map(q), { scaleY: 1 }, { scaleY: 1.12, duration: 0.18, yoyo: true, repeat: 1, repeatDelay: 0.6, ease: "power2.out" });
      gsap.fromTo(app.querySelectorAll("#dGlasses .glint"), { x: -110 }, { x: 130, duration: 0.6, ease: "power2.inOut" });
      gsap.fromTo("#dBrows", { y: 0 }, { y: -9, duration: 0.2, yoyo: true, repeat: 1, repeatDelay: 0.6 });
      gsap.fromTo("#dTongue", { scaleY: 1 }, { scaleY: 1.3, duration: 0.15, yoyo: true, repeat: 5 });
      knot.timeScale(4); gsap.delayedCall(1.4, () => knot.timeScale(1));
      gsap.fromTo(bark, { scale: 0.3, opacity: 0, rotation: tilt > 0 ? 10 : -10 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.5, ease: "back.out(2.5)" });
      gsap.to(bark, { opacity: 0, y: -20, duration: 0.4, delay: 1.2, onComplete: () => { gsap.set(bark, { y: 0 }); tilt = 0; look(...last); busy = false; } });
      app.querySelector(".fx-hint")?.classList.add("off");
    };
    dog.addEventListener("click", pet);
    dog.addEventListener("pointerenter", () => knot.timeScale(2)); dog.addEventListener("pointerleave", () => knot.timeScale(1));
    // cat: ear twitch + yarn roll
    const cat = q("#fxCat");
    cat?.addEventListener("pointerenter", () => {
      gsap.fromTo("#cEarL", { rotation: 0 }, { rotation: -14, duration: 0.12, yoyo: true, repeat: 3 });
      gsap.fromTo("#cYarn", { x: 0, rotation: 0 }, { x: -30, rotation: -120, duration: 0.8, ease: "power2.out", yoyo: true, repeat: 1, svgOrigin: "122 444" });
    });

    // scrolling: the dog settles into the page, the title lifts away
    gsap.to(".fx-dog .dog", { yPercent: -6, ease: "none", scrollTrigger: { trigger: ".fx-hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".fx-title", { yPercent: -30, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".fx-hero", start: "top top", end: "60% top", scrub: true } });
    // statement words ink in as you read
    gsap.fromTo(app.querySelectorAll(".fx-say .fx-w"), { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".fx-say", start: "top 80%", end: "bottom 45%", scrub: true } });
    gsap.from(app.querySelectorAll(".fx-p"), { y: 40, opacity: 0, stagger: 0.12, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: ".fx-prom", start: "top 80%" } });
    gsap.from("#fxCat svg", { yPercent: 30, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: ".fx-club", start: "top 75%" } });
  }

  // category rows: the product peeks out next to the cursor
  const peek = q("#fxPeek"), its = peek ? [...peek.children] : [];
  if (peek && fine && !reduce) {
    const px = gsap.quickTo(peek, "x", { duration: 0.5, ease: "power3.out" }), py = gsap.quickTo(peek, "y", { duration: 0.5, ease: "power3.out" });
    const box = q("#fxCats");
    box.addEventListener("pointermove", (e) => { const r = box.getBoundingClientRect(); px(e.clientX - r.left); py(e.clientY - r.top); });
    app.querySelectorAll(".fx-rows a").forEach((a) => {
      a.addEventListener("pointerenter", () => { its.forEach((el, k) => el.classList.toggle("on", k === +a.dataset.i)); peek.classList.add("on"); });
      a.addEventListener("pointerleave", () => peek.classList.remove("on"));
    });
  }
  return () => offs.forEach((fn) => fn());
}

/* entrance: kicker fades, letters rise, the dog pops up from below with a floppy-ear bounce */
export function homeInF(app, gsap, delay = 0) {
  const ls = app.querySelectorAll(".fx-title .fx-l"); if (!ls.length) return;
  gsap.fromTo(ls, { yPercent: 110 }, { yPercent: 0, duration: 1, ease: "power4.out", stagger: 0.035, delay, clearProps: "transform" });
  gsap.fromTo(".fx-kick", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, delay, ease: "power2.out" });
  gsap.fromTo(".fx-dog .dog", { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.3, ease: "power4.out", delay: delay + 0.35 });
  gsap.fromTo(["#dEarL", "#dEarR"], { rotation: (i) => (i ? -18 : 18) }, { rotation: 0, duration: 1.8, ease: "elastic.out(1, 0.3)", delay: delay + 0.7 });
  gsap.fromTo(".fx-hint", { opacity: 0 }, { opacity: 1, duration: 0.6, delay: delay + 1.6 });
}
