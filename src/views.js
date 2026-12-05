import { PRODUCTS, CATS, COUPONS, SHIP, BRANCHES, byId, baht, priceOf, kindOf, branchOpen } from "./data.js";
import { inWish, inCompare, recent, myReviews, hasBought, notifyFor } from "./store.js";
import { stockBadge, stockNote, reviewsBlock, cmpBtn, recentRow, sampleReviews, ratingOf, stars } from "./extras.js";
import { productArt, dog, cat, INGS, bowl, kibble, paw, squiggle, sticker, tape, star, kib } from "./toon.js";

const catTh = (c) => (CATS.find((x) => x.id === c) || {}).th || "";

export const badges = (p) => [
  p.off ? `<span class="bdg bdg--off">-${p.off}%</span>` : "",
  p.flash ? `<span class="bdg bdg--flash">⚡ แฟลชเซล</span>` : "",
  p.deal === "b2g1" ? `<span class="bdg bdg--deal">ซื้อ 2 แถม 1</span>` : "",
  p.badge ? `<span class="bdg bdg--new">${p.badge}</span>` : "",
].join("");
export const priceHtml = (p, s = 0, cls = "price") => {
  const now = priceOf(p, s), was = p.sizes[s].p;
  return `<span class="${cls}"><b>${p.sizes.length > 1 && cls === "price" ? `<small>เริ่ม</small> ` : ""}${baht(now)}</b>${now < was ? `<s>${baht(was)}</s>` : ""}</span>`;
};

export const heart = (p, cls = "") => `<button class="heart ${cls}${inWish(p.id) ? " on" : ""}" data-wish="${p.id}" aria-pressed="${inWish(p.id)}" aria-label="เพิ่ม ${p.name} ในรายการโปรด"><svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.6 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg></button>`;

export const card = (p) => `
<article class="card" style="--c:${p.c};--c2:${p.c2}">
  ${heart(p)}
  <a class="card__media" href="#product-${p.id}" data-cursor="ดูเลย" aria-label="${p.name}">
    <div class="card__bdgs">${badges(p)}${stockBadge(p)}</div>
    <div class="card__art card__art--a">${productArt(p)}</div>
    <div class="card__art card__art--b">${productArt(p, "life")}</div>
  </a>
  <div class="card__body">
    <p class="card__cat">${catTh(p.cat)}</p>
    <h3><a href="#product-${p.id}">${p.name}</a></h3>
    <p class="card__th">${p.th}</p>
    ${p.flash ? `<div class="stock"><i style="--v:${p.sold}%"></i><span>ขายแล้ว ${p.sold}%</span></div>` : ""}
    <div class="card__row">${priceHtml(p)}${p.stock === 0 ? `<a class="qadd qadd--off" href="#product-${p.id}" aria-label="${p.name} หมด กดเพื่อรับแจ้งเตือน" title="แจ้งเมื่อมีของ">🔔</a>` : `<button class="qadd" data-add="${p.id}" aria-label="ใส่ ${p.name} ลงตะกร้า">+</button>`}</div>
    ${cmpBtn(p, inCompare(p.id), "cmpb--card")}
  </div>
</article>`;

const cd = (big) => big
  ? `<div class="cd" data-cd><div><b data-h>00</b><span>ชั่วโมง</span></div><i>:</i><div><b data-m>00</b><span>นาที</span></div><i>:</i><div><b data-s>00</b><span>วินาที</span></div></div>`
  : `<span class="cdi" data-cd><b data-h>00</b>:<b data-m>00</b>:<b data-s>00</b></span>`;

const couponCard = (c, i) => `
<div class="coupon" style="--c:${c.c};--r:${[-2, 1.5, -1][i % 3]}deg">
  <div class="coupon__l"><p class="coupon__v">${c.type === "amt" ? `฿${c.v}` : c.type === "pct" ? `${c.v}%` : "ส่งฟรี"}</p><p class="coupon__t">${c.th}</p></div>
  <div class="coupon__r"><code>${c.code}</code><button class="btn btn--ink btn--sm" data-coupon="${c.code}"><span>เก็บโค้ด</span></button></div>
</div>`;

const HERO = ["rose-dog", "butter-cat", "puppy-box"].map(byId);
const FLASH = PRODUCTS.filter((p) => p.flash);

/* ======================= HOME ======================= */
export const home = () => `
<section class="hero" id="top">
  <div class="hero__dots" aria-hidden="true"></div>
  <div class="deco" aria-hidden="true">
    <i style="--x:84%;--y:13%;--s:42px;--d:0s;color:var(--pink)">${paw()}</i>
    <i style="--x:4%;--y:10%;--s:34px;--d:-1.2s">${kibble("#e0a35a")}</i>
    <i style="--x:93%;--y:4%;--s:40px;--d:-2s">${kibble("#c9803f")}</i>
    <i style="--x:38%;--y:88%;--s:54px;--d:-.6s;color:var(--mint)">${paw()}</i>
    <i style="--x:2%;--y:92%;--s:44px;--d:-2.6s"><svg viewBox="0 0 120 120">${star(60, 60, 54, "#ffe28a")}</svg></i>
    <i style="--x:58%;--y:2%;--s:36px;--d:-1.8s"><svg viewBox="0 0 120 120">${star(60, 60, 54, "#b4d9ff")}</svg></i>
    <i style="--x:90%;--y:94%;--s:38px;--d:-3s">${kibble("#e0a35a")}</i>
    <i class="deco__sq" style="--x:66%;--y:91%;--s:120px;--d:-1s">${squiggle("#c4527a")}</i>
  </div>
  <div class="hero__copy">
    <p class="hero__kicker"><span class="dotlive"></span>ร้านของน้อง ส่งทั่วไทย</p>
    <h1 class="hero__title">
      <span class="ln"><span data-hero>ALL</span> <span data-hero class="o">ABOUT</span></span>
      <span class="ln"><span data-hero class="pk">PET!</span></span>
      <span class="ln"><span data-hero class="hero__thai">ทุกอย่างเพื่อน้อง</span></span>
    </h1>
    <p class="hero__lede">อาหาร ขนม ของเล่น และของใช้ที่น้องชอบ คัดมาแล้ว ราคาดี โปรแน่น กดสั่งได้เลย</p>
    <div class="hero__cta">
      <a class="btn btn--pink" href="#shop" data-magnetic><span>ช้อปเลย →</span></a>
      <a class="btn btn--line" href="#promo" data-magnetic><span>ดูโปรวันนี้</span></a>
    </div>
    <p class="hand hero__note">อร่อยจนเลียชาม! ${squiggle("#ffb3cb")}</p>
  </div>
  <div class="hero__stage" id="heroStage">
    <div class="hero__disc" id="heroDisc"></div>
    <div class="hero__ring" aria-hidden="true">${[..."FRESH • TASTY • HAPPY PETS • ส่งไว • "].map((c, i, a) => `<span style="--i:${i};--n:${a.length}">${c}</span>`).join("")}</div>
    <div class="hero__prods">${HERO.map((p, i) => `<a class="hero__prod${i ? "" : " on"}" href="#product-${p.id}" data-i="${i}" data-cursor="ดูเลย">${productArt(p)}</a>`).join("")}</div>
    <div class="hero__pet hero__pet--dog">${dog()}</div>
    <div class="hero__pet hero__pet--cat">${cat()}</div>
    <div class="hero__price">${HERO.map((p, i) => `<div class="hp${i ? "" : " on"}" data-i="${i}"><p>${p.name}</p>${priceHtml(p, 0, "price price--lg")}</div>`).join("")}</div>
    <div class="hero__stk">${HERO.map((p, i) => `<div class="hs${i ? "" : " on"}" data-i="${i}">${sticker(p.off ? `-${p.off}%` : p.badge || "HOT", i === 1 ? "#ffb3cb" : "#ffe28a", 10)}</div>`).join("")}</div>
    <div class="hero__tabs" role="tablist" aria-label="สินค้าแนะนำ">${HERO.map((p, i) => `<button class="htab${i ? "" : " on"}" data-i="${i}" role="tab" aria-selected="${!i}" aria-label="${p.name}" style="--c:${p.c}">${productArt(p)}</button>`).join("")}</div>
  </div>
</section>

<div class="band" aria-hidden="true"><div class="band__row">${Array(2).fill(`<span>ส่งฟรีเมื่อช้อปครบ ${baht(SHIP.free)}</span><i>✦</i><span>โค้ด HELLOPET ลด ฿100</span><i>✦</i><span>ปาเต้แมว ซื้อ 2 แถม 1</span><i>✦</i><span>แฟลชเซลทุกวัน เที่ยงคืนรีเซ็ต</span><i>✦</i>`).join("")}</div></div>

<section class="trust" aria-label="บริการของร้าน">
  ${[["🚚", "ส่งฟรี", `ครบ ${baht(SHIP.free)}`], ["⚡", "ส่งไว", "กทม. ถึงพรุ่งนี้"], ["✅", "ของแท้ 100%", "จากตัวแทนจำหน่าย"], ["🔁", "เปลี่ยนคืนได้", "ภายใน 7 วัน"], ["🏪", "รับที่สาขา", "ไม่มีค่าส่ง"], ["💬", "ถามได้ทุกวัน", "10:00–20:00"]]
    .map(([e, t, d]) => `<div class="trust__i"><span>${e}</span><p><b>${t}</b><small>${d}</small></p></div>`).join("")}
</section>

${recentRow(recent())}
<section class="deals">
  <article class="deal deal--flash">${tape("#b4d9ff", -8)}<p class="deal__k">⚡ แฟลชเซลวันนี้</p><h3>ลดสูงสุด 25%</h3><p>หมดเขตในอีก ${cd(false)}</p><a class="btn btn--ink btn--sm" href="#promo"><span>ดูสินค้าแฟลช</span></a></article>
  <article class="deal deal--coupon">${tape("#ffb3cb", 6)}<p class="deal__k">🎟️ คูปองลูกค้าใหม่</p><h3>ลด ฿100</h3><p>เมื่อช้อปครบ ฿500 ใช้โค้ด <code>HELLOPET</code></p><button class="btn btn--ink btn--sm" data-coupon="HELLOPET"><span>เก็บโค้ด</span></button></article>
  <article class="deal deal--b2g1">${tape("#ffe28a", -4)}<p class="deal__k">🐟 ปาเต้แมว</p><h3>ซื้อ 2 แถม 1</h3><p>ใส่ 3 กระป๋องในตะกร้า ระบบลดให้อัตโนมัติ</p><a class="btn btn--ink btn--sm" href="#product-petal-pate"><span>เลือกรสเลย</span></a></article>
</section>

<section class="cats">
  <div class="head"><p class="kick">เลือกตามน้อง</p><h2 class="h2">ช้อปตาม<span class="hl">หมวด</span></h2></div>
  <div class="cats__grid">
    ${[["dog", dog(), "#ffb3cb"], ["cat", cat(), "#ffe28a"], ["treat", productArt(byId("honey-bites")), "#ffcc99"], ["care", productArt(byId("silk-coat")), "#a9e5cb"], ["toy", productArt(byId("cloud-bone")), "#d7c6ff"], ["set", productArt(byId("kitty-box")), "#b4d9ff"]]
      .map(([id, art, c], i) => `<a class="cat" href="#shop-${id}" style="--c:${c};--r:${[-3, 2, -1.5, 3, -2, 1.5][i]}deg" data-cursor="ไปเลย"><div class="cat__art">${art}</div><b>${catTh(id)}</b><span>${PRODUCTS.filter((p) => p.cat === id).length} รายการ →</span></a>`).join("")}
  </div>
</section>

<section class="finder" id="finder">
  <div class="head"><p class="kick">ช้อปง่ายๆ</p><h2 class="h2">เลือกของให้<span class="hl hl--b">ตรงกับน้อง</span></h2></div>
  <div class="finder__box">
    <div class="finder__q"><p>น้องของคุณคือ</p><div class="finder__opts" data-fq="pet">
      <button class="fopt on" data-v="dog" aria-pressed="true"><span>${dog()}</span>น้องหมา</button>
      <button class="fopt" data-v="cat" aria-pressed="false"><span>${cat()}</span>น้องแมว</button>
    </div></div>
    <div class="finder__q"><p>กำลังหา</p><div class="finder__opts finder__opts--k" data-fq="kind">
      ${[["all", "✦", "ทั้งหมด"], ["food", "🍖", "อาหาร"], ["treat", "🍪", "ขนม"], ["toy", "🎾", "ของเล่น"], ["care", "🫧", "อาบน้ำ"], ["set", "🎁", "เซ็ตคุ้ม"]].map(([v, e, t], i) => `<button class="chip${i ? "" : " on"}" data-v="${v}" aria-pressed="${!i}"><i>${e}</i>${t}</button>`).join("")}
    </div></div>
  </div>
  <p class="finder__count" id="finderCount" role="status"></p>
  <div class="grid grid--4 finder__grid" id="finderGrid">${PRODUCTS.map((p) => `<div class="finder__cell" data-pets="${p.pets.join(" ")}" data-kind="${kindOf(p)}">${card(p)}</div>`).join("")}</div>
  <div class="finder__empty" id="finderEmpty" hidden>${cat()}<p>หมวดนี้สำหรับน้องยังไม่มีของ เร็วๆ นี้นะ ลองดูหมวดอื่นก่อน</p></div>
  <div class="finder__more"><a class="btn btn--line" id="finderMore" href="#shop-dog" data-magnetic><span>ดูของน้องหมาทั้งหมด →</span></a></div>
</section>

<section class="words" id="words">
  ${[["กิน", "อร่อย", "rose-dog", "#ffb3cb", "เม็ดกรอบ หอมไก่"], ["เล่น", "สนุก", "cloud-bone", "#d7c6ff", "บีบแล้วมีเสียง!"], ["หอม", "ฟุ้ง", "silk-coat", "#a9e5cb", "กลิ่นพีชอ่อนๆ"]].map(([a, b, id, c, note], i) => {
    const p = byId(id);
    return `<div class="word word--${i}" style="--c:${c}">
      <h2 class="word__big"><span>${a}</span><em>${b}</em></h2>
      <a class="polaroid" href="#product-${id}" style="--r:${[6, -7, 5][i]}deg" data-cursor="ดูเลย">${tape(["#ffe28a", "#b4d9ff", "#ffb3cb"][i], [-12, 8, -6][i])}<div class="polaroid__img" style="--c:${p.c}">${productArt(p)}</div><p class="hand">${note}</p></a>
      <div class="word__info"><div class="word__bdg">${badges(p)}</div><p class="card__cat">${catTh(p.cat)}</p><h3>${p.name}</h3><p class="word__short">${p.short}</p><ul class="word__hl">${(p.highlights || []).slice(0, 3).map((h) => `<li>${h}</li>`).join("")}</ul>${priceHtml(p)}<div class="word__cta"><button class="btn btn--ink btn--sm" data-add="${p.id}"><span>ใส่ตะกร้า</span></button><a class="word__more" href="#product-${p.id}">ดูรายละเอียด →</a></div><span class="word__paw">${paw()}</span></div>
    </div>`;
  }).join("")}
</section>

<section class="build" id="build">
  <div class="build__stage" id="buildStage">
    <div class="build__copy">
      <p class="kick">ข้างในมีอะไร?</p>
      <h2 class="h2">ทุกเม็ดมาจาก<br /><span class="hl hl--y">ของจริง</span></h2>
      <ol class="build__list">${INGS.slice(0, 5).map((g, i) => `<li data-i="${i}" style="--c:${g.c}"><span class="build__ico">${g.svg}</span><b>${g.t}</b><em>${g.d}</em></li>`).join("")}</ol>
    </div>
    <div class="build__scene">
      <div class="build__drops">${INGS.slice(0, 5).map((g, i) => `<div class="drop" data-i="${i}">${g.svg}</div>`).join("")}</div>
      <div class="build__kib">${INGS.slice(0, 5).flatMap((g, i) => Array.from({ length: 5 }, (_, k) => {
        const w = 1 - i * 0.15, x = 0.5 + ((k - 2) / 4) * w * 0.86 + (((i * 7 + k * 3) % 5) - 2) * 0.012, y = i * 0.21 + ((k * 5 + i) % 3) * 0.03;
        return `<span class="kib" data-g="${i}" data-x="${x.toFixed(3)}" data-y="${y.toFixed(3)}" style="--x:${x.toFixed(3)};--y:${y.toFixed(3)};--r:${((i * 53 + k * 71) % 120) - 60}deg">${kib(g.k)}</span>`;
      })).join("")}</div>
      <div class="build__bowl">${bowl("#ffb3cb")}</div>
      <a class="build__pack" href="#product-rose-dog" data-cursor="ดูเลย" aria-label="Happy Kibble"><span class="build__ghost">${productArt(byId("rose-dog"))}</span><span class="build__fill">${productArt(byId("rose-dog"))}</span></a>
      <div class="build__puff" aria-hidden="true">${Array.from({ length: 8 }, (_, i) => `<i style="--a:${i * 45}deg"></i>`).join("")}</div>
      <div class="build__eq"><span class="hand">ผสมกันแล้วได้…</span><b>Happy Kibble!</b></div>
    </div>
  </div>
</section>

<section class="flash" id="flash">
  <div class="flash__head">
    <div><p class="kick kick--ink">⚡ Flash Sale</p><h2 class="h2">ลดแรง<br />ถึงเที่ยงคืน</h2></div>
    ${cd(true)}
  </div>
  <div class="grid grid--flash">${FLASH.map(card).join("")}
    <a class="flash__more" href="#promo"><span class="hand">ยังมีอีก!</span><b>ดูโปรทั้งหมด →</b>${sticker("SALE", "#ffb3cb", -12)}</a>
  </div>
</section>

<section class="shelf" id="shelf">
  <div class="head head--row"><div><p class="kick">ชั้นวางของเรา</p><h2 class="h2">ของมันต้องมี <span class="hl">ทุกชิ้น</span></h2></div><a class="btn btn--line" href="#shop" data-magnetic><span>ดูทั้งหมด</span></a></div>
  <div class="shelf__bar"><p class="shelf__hint">👆 ปัด หรือลาก ดูสินค้าทั้งร้าน <b>${PRODUCTS.length} ชิ้น</b></p><div class="shelf__nav"><button class="arw" id="shelfPrev" aria-label="เลื่อนซ้าย">←</button><button class="arw" id="shelfNext" aria-label="เลื่อนขวา">→</button></div></div>
  <div class="shelf__belt" id="shelfBelt" data-lenis-prevent tabindex="0" aria-label="ชั้นวางสินค้าทั้งหมด เลื่อนซ้ายขวาได้"><div class="shelf__inner"><div class="shelf__track" id="shelfTrack">${PRODUCTS.map((p, i) => `<div class="item" style="--c:${p.c}"><a href="#product-${p.id}" class="item__link" data-cursor="ดูเลย" draggable="false"><div class="item__art">${productArt(p)}</div><span class="tag" style="--r:${[-6, 5, -3, 7][i % 4]}deg">${p.name}<b>${baht(priceOf(p))}${p.off ? ` <s>${baht(p.sizes[0].p)}</s>` : ""}</b></span>${p.off ? `<span class="item__off">-${p.off}%</span>` : p.deal === "b2g1" ? `<span class="item__off">2 แถม 1</span>` : p.bundle ? `<span class="item__off">เซ็ต</span>` : ""}</a><button class="qadd item__add" data-add="${p.id}" aria-label="ใส่ ${p.name} ลงตะกร้า">+</button></div>`).join("")}</div><div class="shelf__plank"></div></div></div>
  <div class="shelf__prog" aria-hidden="true"><i id="shelfProg"></i></div>
</section>

<section class="sets">
  <div class="head"><p class="kick">เซ็ตคุ้ม</p><h2 class="h2">จัดมาให้แล้ว<br /><span class="hl hl--b">ถูกกว่าซื้อแยก</span></h2></div>
  <div class="sets__grid">${PRODUCTS.filter((p) => p.bundle).map((p) => {
    const sep = +p.feed[p.feed.length - 1][1].replace(/[^\d]/g, "");
    return `<a class="set" href="#product-${p.id}" style="--c:${p.c}" data-cursor="ดูเลย"><div class="set__art">${productArt(p)}</div><div class="set__info"><h3>${p.name}</h3><p>${p.th}</p><ul>${p.highlights.slice(0, 3).map((h) => `<li>${h}</li>`).join("")}</ul><div class="set__price">${priceHtml(p)}<span class="save">ประหยัด ${baht(sep - p.sizes[0].p)}</span></div></div></a>`;
  }).join("")}</div>
</section>

<section class="journey" id="journey">
  <div class="head"><p class="kick">สั่งง่ายมาก</p><h2 class="h2">จากร้าน<span class="hl hl--y">ถึงชาม</span>น้อง</h2></div>
  <div class="journey__map" id="journeyMap">
    <svg class="journey__svg" id="jSvg" aria-hidden="true"><path id="jGhost" fill="none" stroke="#2a1a2e" stroke-opacity=".18" stroke-width="5" stroke-dasharray="3 14" stroke-linecap="round"/><path id="jPath" fill="none" stroke="#ffb3cb" stroke-width="9" stroke-linecap="round"/></svg>
    <div class="journey__dog" id="jDog">${dog()}</div>
    ${[["01", "เลือกของ", "กรองตามน้อง ดูรายละเอียดครบ", "🛒", "#ffe28a"], ["02", "ใส่โค้ด", "ส่วนลดคิดให้อัตโนมัติในตะกร้า", "🎟️", "#ffb3cb"], ["03", "แพ็กด้วยรัก", "ห่อกันกระแทก แถมสติกเกอร์", "📦", "#a9e5cb"], ["04", "ถึงบ้าน", "กรุงเทพฯ 1 วัน ต่างจังหวัด 2–3 วัน", "🏠", "#b4d9ff"]]
      .map(([n, t, d, e, c], i) => `<div class="stop stop--${i}" style="--c:${c}"><span class="stop__e">${e}</span><p class="stop__n">${n}</p><h3>${t}</h3><p>${d}</p></div>`).join("")}
  </div>
</section>

<section class="branches" id="branches">
  <div class="head head--row"><div><p class="kick">มาหาเราได้</p><h2 class="h2">สาขา<span class="hl hl--y">ใกล้คุณ</span></h2></div><p class="note">ข้อมูลสาขาเป็นตัวอย่าง รอใส่ที่อยู่จริงของร้าน</p></div>
  <div class="branches__grid">${BRANCHES.map((b) => {
    const on = branchOpen(b);
    return `<article class="branch" style="--c:${b.c}">
      <div class="branch__map" aria-hidden="true"><svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMid slice"><rect width="100" height="60" fill="${b.c}"/><g fill="#fff" opacity=".55"><rect x="6" y="6" width="22" height="14" rx="2"/><rect x="34" y="6" width="18" height="20" rx="2"/><rect x="58" y="8" width="30" height="12" rx="2"/><rect x="8" y="34" width="26" height="18" rx="2"/><rect x="40" y="36" width="14" height="16" rx="2"/><rect x="62" y="30" width="30" height="22" rx="2"/></g><path d="M0 28 H100 M31 0 V60 M56 0 V60" stroke="#fff" stroke-width="4"/><path d="M0 28 H100 M31 0 V60 M56 0 V60" stroke="#2a1a2e" stroke-width=".6" stroke-dasharray="2 2" opacity=".35"/></svg><span class="branch__pin" style="left:${b.pin[0]}%;top:${b.pin[1]}%">${paw()}</span></div>
      <div class="branch__body">
        <p class="branch__area">${b.area}</p>
        <h3>${b.name}</h3>
        <p class="branch__st ${on ? "is-open" : ""}"><i></i>${on ? "เปิดอยู่ตอนนี้" : "ปิดอยู่ตอนนี้"} · ${String(b.open[0]).padStart(2, "0")}:00–${b.open[1]}:00 · ${b.days}</p>
        <p class="branch__addr">${b.addr}</p>
        <ul class="branch__sv">${b.services.map((x) => `<li>${x}</li>`).join("")}</ul>
        <div class="branch__cta"><a class="btn btn--ink btn--sm" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("AllAboutPet " + b.name)}" target="_blank" rel="noopener"><span>นำทาง</span></a><a class="btn btn--line btn--sm" href="tel:${b.tel.replace(/-/g, "")}"><span>โทร ${b.tel}</span></a></div>
      </div>
    </article>`;
  }).join("")}</div>
  <div class="branches__pick">🏪 <b>สั่งออนไลน์ รับที่สาขา</b> เลือก "รับที่สาขา" ตอนชำระเงิน ไม่มีค่าส่ง พร้อมรับภายใน 2 ชั่วโมง</div>
</section>

<section class="club">
  <div class="head"><p class="kick">AllAboutPet Club</p><h2 class="h2">แก๊งน้องๆ <span class="hl">ของเรา</span></h2><p class="note">ภาพประกอบตัวอย่าง รอรูปน้องจริงจากลูกค้า แท็ก #AllAboutPet</p></div>
  <div class="club__wall">${[["มะลิ", "cat", "#ffe28a"], ["โมจิ", "dog", "#ffb3cb"], ["ข้าวตู", "dog", "#a9e5cb"], ["ส้มจี๊ด", "cat", "#d7c6ff"], ["บัตเตอร์", "dog", "#b4d9ff"], ["ทาโร่", "cat", "#ffcc99"]]
    .map(([n, k, c], i) => `<figure class="snap" style="--c:${c};--r:${[-6, 4, -3, 7, -5, 3][i]}deg">${tape(["#ffe28a", "#b4d9ff", "#ffb3cb"][i % 3], [-10, 8, -4][i % 3])}<div class="snap__img">${k === "cat" ? cat(["#ffcc99", "#fff6e9", "#9a8a9e"][i % 3], ["#e08a3c", "#e7d6c4", "#6e5f73"][i % 3]) : dog(["#fff6e9", "#f2c08f", "#fff6e9"][i % 3], ["#b07a54", "#a0603a", "#2a1a2e"][i % 3])}</div><figcaption class="hand">${n}</figcaption></figure>`).join("")}</div>
</section>

<section class="faq" id="faq">
  <div class="faq__side">
    <p class="kick">มีคำถาม?</p>
    <h2 class="h2">ถาม<span class="hl">บ่อย</span></h2>
    <p class="faq__help">ไม่เจอคำตอบ? ทักแชทได้ทุกวัน 10:00–20:00</p>
    <div class="news">
      <p class="news__t"><b>สมาชิกใหม่ รับโค้ดลด ฿100</b><span>กรอกอีเมล รับโค้ดทันที</span></p>
      <form class="news__form" id="newsForm"><label class="sr" for="newsEmail">อีเมล</label><input id="newsEmail" type="email" required placeholder="อีเมลของคุณ" /><button class="btn btn--pink btn--sm" type="submit"><span>รับโค้ด</span></button></form>
      <p class="news__msg" id="newsMsg" role="status"></p>
    </div>
  </div>
  <div class="acc acc--faq">${(() => { const Q = [
    ["ส่งฟรีไหม?", `ส่งฟรีเมื่อยอดสินค้าหลังหักส่วนลดครบ ${baht(SHIP.free)} หรือใช้โค้ด FREESHIP ถ้าไม่ถึง ค่าส่ง ${baht(SHIP.fee)}`],
    ["ใช้คูปองหลายใบพร้อมกันได้ไหม?", "ใช้ได้ 1 โค้ดต่อออเดอร์ แต่ราคาลดในหน้าสินค้า และโปรซื้อ 2 แถม 1 ใช้ร่วมกับคูปองได้"],
    ["ซื้อ 2 แถม 1 ทำงานยังไง?", "ใส่สินค้าที่ร่วมโปรครบ 3 ชิ้น (คละรสได้) ระบบจะลดชิ้นที่ถูกที่สุดให้อัตโนมัติ"],
    ["แฟลชเซลหมดเมื่อไหร่?", "ทุกวันเวลาเที่ยงคืน หรือจนกว่าสินค้าจะหมด"],
    ["ส่งกี่วันถึง?", "ส่งธรรมดา 2–3 วันทำการ ส่งด่วนถึงพรุ่งนี้ในกรุงเทพฯ และปริมณฑล สั่งก่อนบ่าย 2 โมงแพ็กส่งในวันเดียวกัน"],
    ["จ่ายเงินได้ช่องทางไหนบ้าง?", "พร้อมเพย์ QR บัตรเครดิต/เดบิต โอนผ่านธนาคาร และเก็บเงินปลายทาง (ค่าบริการ ฿20)"],
    ["สั่งออนไลน์แล้วไปรับที่สาขาได้ไหม?", "ได้เลย เลือก \"รับที่สาขา\" ตอนชำระเงิน ไม่มีค่าส่ง สินค้าพร้อมรับภายใน 2 ชั่วโมง เราจะแจ้งเมื่อของพร้อม"],
    ["ไม่แน่ใจว่าน้องควรกินสูตรไหน?", "ทักแชทมาถามได้ทุกวัน 10:00–20:00 บอกอายุ น้ำหนัก และสิ่งที่น้องแพ้ เราช่วยเลือกให้"],
    ["เปลี่ยนหรือคืนสินค้าได้ไหม?", "สินค้าที่ยังไม่เปิดใช้ เปลี่ยนได้ภายใน 7 วัน ทักแชตได้เลย (ข้อมูลตัวอย่าง ปรับตามนโยบายร้าน)"],
  ];
    const row = ([q, a]) => `<details><summary>${q}</summary><div class="acc__b"><p>${a}</p></div></details>`;
    return Q.slice(0, 4).map(row).join("") + `<div class="faq__rest" hidden>${Q.slice(4).map(row).join("")}</div><button class="faq__more" type="button" data-faq-more aria-expanded="false">ดูคำถามทั้งหมด (${Q.length}) <i>↓</i></button>`;
  })()}</div>
</section>`;

/* ======================= SHOP ======================= */
export const shop = (cat0 = "all") => `
<section class="shophero">
  <nav class="crumb"><a href="#home">หน้าแรก</a><span>/</span>ร้านค้า</nav>
  <h1 class="bigt"><span data-hero>ร้าน</span><span data-hero class="o">ค้า</span><span data-hero class="pk">!</span></h1>
  <p class="shophero__sub">${PRODUCTS.length} รายการ สำหรับน้องหมา น้องแมว และทุกช่วงเวลาสนุกๆ</p>
  <div class="shophero__pets"><div>${dog()}</div><div>${cat()}</div></div>
</section>
<div class="promo-strip">${COUPONS.map((c) => `<button class="pchip" data-coupon="${c.code}" style="--c:${c.c}"><b>${c.code}</b><span>${c.th}</span></button>`).join("")}</div>
<section class="shopbody">
  <div class="tools">
    <div class="chips" role="tablist" aria-label="หมวดหมู่">${CATS.map((c) => `<button class="chip${c.id === cat0 ? " on" : ""}" data-cat="${c.id}" role="tab" aria-selected="${c.id === cat0}"><i>${c.emoji}</i>${c.th}</button>`).join("")}</div>
    <div class="tools__right">
      <label class="search"><span class="sr">ค้นหา</span><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16.5 16.5L21 21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><input id="q" type="search" placeholder="ค้นหา เช่น แมว, ขนม" /></label>
      <label class="sort"><span class="sr">เรียงตาม</span><select id="sort"><option value="feat">แนะนำ</option><option value="off">ลดเยอะสุด</option><option value="low">ราคาน้อยไปมาก</option><option value="high">ราคามากไปน้อย</option></select></label>
    </div>
  </div>
  <p class="count" id="count"></p>
  <div class="grid grid--shop" id="grid"></div>
  <div class="empty" id="empty" hidden>${paw("empty__paw")}<p>ไม่เจอสินค้าที่ค้นหา ลองคำอื่นดูนะ</p><button class="btn btn--line" id="reset"><span>ล้างตัวกรอง</span></button></div>
  <p class="sample">ชื่อสินค้า ราคา โปรโมชัน และรายละเอียดทั้งหมดเป็นข้อมูลตัวอย่าง</p>
</section>`;

/* ======================= PROMO ======================= */
export const promo = () => `
<section class="promohero">
  <nav class="crumb"><a href="#home">หน้าแรก</a><span>/</span>โปรโมชัน</nav>
  <div class="promohero__in">
    <h1 class="bigt"><span data-hero>โปร</span><span data-hero class="o">เด็ด</span><br /><span data-hero class="pk">เดือนนี้!</span></h1>
    <div class="promohero__stk">${sticker("SALE", "#ffe28a", -10)}${sticker("-25%", "#ffb3cb", 12)}${sticker("FREE", "#a9e5cb", -4)}</div>
  </div>
</section>
<section class="flash flash--page">
  <div class="flash__head"><div><p class="kick kick--ink">⚡ Flash Sale</p><h2 class="h2">หมดเขตใน</h2></div>${cd(true)}</div>
  <div class="grid grid--flash">${FLASH.map(card).join("")}</div>
</section>
<section class="coupons">
  <div class="head"><p class="kick">คูปอง</p><h2 class="h2">กดเก็บ <span class="hl">ใช้ได้เลย</span></h2><p class="note">กดเก็บโค้ดแล้ว ระบบจะใส่ให้ในตะกร้าอัตโนมัติ (ใช้ได้ 1 โค้ดต่อออเดอร์)</p></div>
  <div class="coupons__list">${COUPONS.map(couponCard).join("")}</div>
</section>
<section class="pgroup">
  <div class="head"><p class="kick">ลดราคา</p><h2 class="h2">ราคาพิเศษ</h2></div>
  <div class="grid grid--shop">${PRODUCTS.filter((p) => (p.off && !p.flash) || p.deal).map(card).join("")}</div>
</section>
<section class="pgroup pgroup--sets">
  <div class="head"><p class="kick">เซ็ตคุ้ม</p><h2 class="h2">ซื้อเป็นเซ็ต <span class="hl hl--b">ถูกกว่า</span></h2></div>
  <div class="grid grid--shop">${PRODUCTS.filter((p) => p.bundle).map(card).join("")}</div>
</section>
<section class="terms">
  <h3>เงื่อนไขโปรโมชัน</h3>
  <ul><li>ราคาลดและโปรซื้อ 2 แถม 1 ใช้ร่วมกับคูปองได้ 1 ใบต่อออเดอร์</li><li>ส่งฟรีเมื่อยอดหลังหักส่วนลดครบ ${baht(SHIP.free)}</li><li>แฟลชเซลรีเซ็ตทุกเที่ยงคืน หรือจนกว่าสินค้าจะหมด</li><li>โปรโมชันทั้งหมดในหน้านี้เป็นตัวอย่าง ร้านปรับได้ตามจริง</li></ul>
</section>`;

/* ======================= PRODUCT ======================= */
export const product = (p) => {
  const rel = PRODUCTS.filter((x) => x.id !== p.id).sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat)).slice(0, 4);
  const pair = (p.bundle ? p.bundle.map(byId) : PRODUCTS.filter((x) => x.id !== p.id && !x.bundle && (x.cat === p.cat || x.cat === "treat" || x.cat === "toy"))).slice(0, p.bundle ? 3 : 2);
  const views = [["front", "ด้านหน้า"], ["back", "ด้านหลัง"], ["life", "กับน้อง"]];
  return `
<section class="pd" style="--c:${p.c};--c2:${p.c2}">
  <nav class="crumb"><a href="#home">หน้าแรก</a><span>/</span><a href="#shop">ร้านค้า</a><span>/</span><a href="#shop-${p.cat}">${catTh(p.cat)}</a><span>/</span>${p.name}</nav>
  <div class="pd__grid">
    <div class="pd__gallery">
      <div class="pd__main" id="pdMain" data-cursor="ซูม">
        <div class="pd__bdgs">${badges(p)}</div>
        ${views.map(([v], i) => `<div class="pd__slide${i ? "" : " on"}" data-v="${i}"><div class="pd__zoom">${productArt(p, v)}</div></div>`).join("")}
        <div class="pd__arrows"><button data-step="-1" aria-label="รูปก่อนหน้า">←</button><button data-step="1" aria-label="รูปถัดไป">→</button></div>
      </div>
      <div class="pd__thumbs" role="tablist" aria-label="มุมมองสินค้า">${views.map(([v, t], i) => `<button class="pd__thumb${i ? "" : " on"}" data-v="${i}" role="tab" aria-selected="${!i}">${productArt(p, v)}<span>${t}</span></button>`).join("")}</div>
    </div>
    <div class="pd__info">
      <p class="card__cat">${catTh(p.cat)}</p>
      <h1 class="pd__name"><span data-hero>${p.name}</span></h1>
      <p class="pd__th">${p.th}</p>
      <a class="pd__rate" href="#reviews">${stars(ratingOf([...myReviews(p.id), ...sampleReviews(p)]))}<span>${ratingOf([...myReviews(p.id), ...sampleReviews(p)]).toFixed(1)} · ${myReviews(p.id).length + sampleReviews(p).length} รีวิว <small>(มีรีวิวตัวอย่าง)</small></span></a>
      <div class="pd__price"><b id="pdPrice">${baht(priceOf(p))}</b><s id="pdWas"${p.off ? "" : " hidden"}>${baht(p.sizes[0].p)}</s><span class="save" id="pdSave"${p.off ? "" : " hidden"}>ประหยัด ${baht(p.sizes[0].p - priceOf(p))}</span></div>
      ${p.flash ? `<div class="pd__flash"><span>⚡ แฟลชเซล หมดเขตใน ${cd(false)}</span><div class="stock"><i style="--v:${p.sold}%"></i><span>ขายแล้ว ${p.sold}%</span></div></div>` : ""}
      ${p.deal === "b2g1" ? `<div class="pd__deal">🐟 <b>ซื้อ 2 แถม 1</b> ใส่ 3 ชิ้น (คละรสได้) ลดชิ้นที่ถูกสุดให้อัตโนมัติ</div>` : ""}
      <p class="pd__short">${p.short}</p>
      ${stockNote(p, notifyFor(p.id))}
      <div class="opt"><p class="opt__t">${p.bundle ? "แบบ" : "ขนาด"}</p><div class="pills" data-opt="size">${p.sizes.map((s, i) => `<button class="pill2${i ? "" : " on"}" data-i="${i}" aria-pressed="${!i}"><b>${s.s}</b><span>${baht(priceOf(p, i))}</span></button>`).join("")}</div></div>
      <div class="opt"><p class="opt__t">${p.cat === "toy" ? "สี" : p.cat === "care" ? "กลิ่น" : "รสชาติ"}</p><div class="pills" data-opt="flavor">${p.flavors.map((f, i) => `<button class="pill2 pill2--s${i ? "" : " on"}" data-i="${i}" aria-pressed="${!i}">${f}</button>`).join("")}</div></div>
      <div class="buy" id="buy">
        <div class="qty"><button id="qMinus" aria-label="ลดจำนวน">−</button><output id="qVal">1</output><button id="qPlus" aria-label="เพิ่มจำนวน">+</button></div>
        ${heart(p, "heart--lg")}
        <button class="btn btn--pink btn--grow" id="addCart" data-magnetic${p.stock === 0 ? " disabled" : ""}><span>${p.stock === 0 ? "สินค้าหมดชั่วคราว" : `ใส่ตะกร้า · <b id="pdTotal">${baht(priceOf(p))}</b>`}</span></button>
      </div>
      <button class="btn btn--ink btn--block" id="buyNow"${p.stock === 0 ? " disabled" : ""}><span>ซื้อเลย</span></button>
      ${cmpBtn(p, inCompare(p.id), "cmpb--pd")}
      <div class="pd__ship" id="pdShip"></div>
      <div class="pd__coupons">${COUPONS.slice(0, 2).map((c) => `<button class="pchip pchip--sm" data-coupon="${c.code}" style="--c:${c.c}"><b>${c.code}</b><span>${c.th}</span></button>`).join("")}</div>
      <ul class="pd__hl">${p.highlights.map((h) => `<li>${h}</li>`).join("")}</ul>
      <div class="acc">
        <details open><summary>${p.bundle ? "ในเซ็ตมี" : "ส่วนประกอบ"}</summary><div class="acc__b"><div class="tags">${p.ingredients.map((x) => `<span>${x}</span>`).join("")}</div></div></details>
        <details><summary>${p.feedTitle || "ปริมาณที่แนะนำต่อวัน"}</summary><div class="acc__b"><table class="feed"><tbody>${p.feed.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</tbody></table></div></details>
        ${p.nutrition ? `<details><summary>คุณค่าทางโภชนาการ</summary><div class="acc__b"><div class="bars">${p.nutrition.map(([k, v]) => `<div class="bar"><span>${k}</span><i><b style="width:${Math.min(100, v * (v > 50 ? 1 : 2.5))}%"></b></i><em>${v}%</em></div>`).join("")}</div><p class="tiny">ค่าโดยประมาณ</p></div></details>` : ""}
        <details><summary>การจัดส่ง & คืนสินค้า</summary><div class="acc__b"><p>กรุงเทพฯ 1 วัน ต่างจังหวัด 2–3 วัน ส่งฟรีเมื่อครบ ${baht(SHIP.free)} เปลี่ยนได้ใน 7 วันถ้ายังไม่เปิดใช้ (ข้อมูลตัวอย่าง)</p></div></details>
      </div>
    </div>
  </div>
</section>
${reviewsBlock(p, myReviews(p.id), hasBought(p.id))}
${pair.length ? `<section class="pair">
  <div class="head"><p class="kick">${p.bundle ? "ในเซ็ตนี้" : "ซื้อคู่กัน"}</p><h2 class="h2">${p.bundle ? `ซื้อแยก<span class="hl">ก็ได้</span>` : `น้องชอบ<span class="hl">คู่กัน</span>`}</h2></div>
  <div class="pair__row" id="pair">
    ${(p.bundle ? pair : [p, ...pair]).map((x, i) => `${i ? `<span class="pair__plus">+</span>` : ""}<label class="pair__item" style="--c:${x.c}"><input type="checkbox" checked data-pid="${x.id}" /><span class="pair__art">${productArt(x)}</span><b>${x.name}</b>${priceHtml(x, 0, "price price--sm")}</label>`).join("")}
    <div class="pair__sum"><p>รวม <b id="pairTotal"></b></p><button class="btn btn--pink" id="pairAdd"><span>ใส่ตะกร้าที่เลือก</span></button></div>
  </div>
</section>` : ""}
<section class="related">
  <div class="head head--row"><div><p class="kick">ดูต่อ</p><h2 class="h2">คุณอาจ<span class="hl">ชอบ</span></h2></div><a class="btn btn--line" href="#shop" data-magnetic><span>กลับไปร้านค้า</span></a></div>
  <div class="grid grid--4">${rel.map(card).join("")}</div>
</section>
${recentRow(recent(), p.id)}
<div class="mbar" id="mbar"><div><b>${p.name}</b><span id="mbarPrice">${baht(priceOf(p))}</span></div><button class="btn btn--pink btn--sm" id="mbarAdd"${p.stock === 0 ? " disabled" : ""}><span>${p.stock === 0 ? "หมดชั่วคราว" : "ใส่ตะกร้า"}</span></button></div>`;
};

const rollChars = (t) => [...t].map((c, i) => `<span class="char" style="--i:${i}">${c === " " ? "&nbsp;" : c}</span>`).join("");
const arcLine = (t) => { const L = [...t]; return `<span class="line">${L.map((c, i) => `<span class="clip" style="--i:${i};--letters:${L.length}"><span class="char">${c === " " ? "&nbsp;" : c}</span></span>`).join("")}</span>`; };
const BALLS = [
  ["rose-dog", 10], ["butter-cat", 9.5], ["mark", 7.5, "SALE", "#ffe28a"], ["honey-bites", 8.5], ["petal-pate", 8.5], ["paw", 6.5, "", "#a9e5cb"],
  ["cloud-bone", 9], ["mark", 6.5, "♥", "#b4d9ff"], ["dream-ball", 8], ["mark", 7, "-25%", "#fff6e9"], ["kitty-box", 9], ["mark", 6.5, "ส่งฟรี", "#d7c6ff"],
];
export const footer = () => `
<footer class="foot" id="foot">
  <nav class="foot__nav" aria-label="ลิงก์ท้ายเว็บ"><ul>
    ${[["ร้านค้า", "#shop"], ["โปรโมชัน", "#promo"], ["สาขา", "#branches"], ["เกี่ยวกับเรา", "#about"], ["บัญชีของฉัน", "#account"]].map(([t, h], i) => `<li style="--r:${[-7, 4, -3, 6, -4][i]}deg;--y:${[0.25, -0.15, 0.4, -0.1, 0.2][i]}em;--x:${[0, -0.1, 0.05, -0.05, 0.1][i]}em"><a class="foot__link" href="${h}"><span class="foot__label">${rollChars(t)}</span></a></li>`).join("")}
  </ul></nav>
  <div class="foot__bottom" id="footBottom">
    <div class="foot__mark">${paw()}</div>
    <h2 class="foot__head" aria-label="All About Pet">${arcLine("ALL ABOUT")}${arcLine("PET!")}</h2>
    <div class="foot__balls" id="footBalls">${BALLS.map(([id, d, t, c], i) => {
      const p = byId(id);
      if (p) return `<a class="ball" href="#product-${p.id}" style="--d:${d};--bc:${p.c}" aria-label="${p.name}">${productArt(p)}</a>`;
      return `<span class="ball ball--mark" style="--d:${d};--bc:${c}" aria-hidden="true">${id === "paw" ? paw() : `<b>${t}</b>`}</span>`;
    }).join("")}</div>
  </div>
  <div class="foot__bar">
    <p>© 2026 AllAboutPet</p>
    <nav aria-label="นโยบาย"><a href="#privacy">ความเป็นส่วนตัว</a><a href="#terms">ข้อกำหนด</a><button type="button" data-cookie-open>ตั้งค่าคุกกี้</button><a href="#compare">เปรียบเทียบสินค้า</a></nav>
    <p>LINE @allaboutpet · IG @allaboutpet · เปิดทุกวัน 10:00–20:00</p>
  </div>
</footer>`;
