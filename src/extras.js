/* Extra customer features, all demo-only (no backend): search, recently viewed, sample reviews,
   stock alerts, product comparison, about page and PDPA pages. */
import { PRODUCTS, CATS, BRANCHES, LOW_STOCK, byId, baht, priceOf } from "./data.js";
import { productArt, dog, cat, paw, sticker, tape } from "./toon.js";

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const catTh = (c) => (CATS.find((x) => x.id === c) || {}).th || "";
const crumb = (t) => `<nav class="crumb"><a href="#home">หน้าแรก</a><span>/</span>${t}</nav>`;

/* ---------------- search ---------------- */
export const POPULAR = ["อาหารแมว", "ขนมหมา", "แชมพู", "ของเล่น", "ลูกหมา", "เซ็ตคุ้ม"];
const SYN = { "หมา": "dog", "สุนัข": "dog", "แมว": "cat", "ขนม": "treat", "ของเล่น": "toy", "อาบน้ำ": "care", "แชมพู": "care", "เซ็ต": "set", "ลูกหมา": "puppy", "ลูกแมว": "kitten" };
const hay = (p) => [p.name, p.th, p.short, p.cat, catTh(p.cat), ...(p.pets || []), ...(p.flavors || []), ...(p.ingredients || [])].join(" ").toLowerCase();
export function searchProducts(q) {
  const s = q.trim().toLowerCase(); if (!s) return [];
  const words = s.split(/\s+/);
  return PRODUCTS.map((p) => {
    const h = hay(p); let score = 0;
    for (const w of words) {
      if (p.name.toLowerCase().includes(w) || p.th.includes(w)) score += 3;
      else if (h.includes(w)) score += 1;
      for (const [k, v] of Object.entries(SYN)) if (w.includes(k) && h.includes(v)) score += 2;
    }
    return { p, score };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).map((x) => x.p);
}
const mark = (t, q) => { const s = q.trim(); if (!s) return esc(t); const i = t.toLowerCase().indexOf(s.toLowerCase()); return i < 0 ? esc(t) : esc(t.slice(0, i)) + "<mark>" + esc(t.slice(i, i + s.length)) + "</mark>" + esc(t.slice(i + s.length)); };
const sItem = (p, q = "") => `<a class="sitem" href="#product-${p.id}" style="--c:${p.c}"><span class="sitem__art">${productArt(p)}</span><span class="sitem__t"><b>${mark(p.name, q)}</b><small>${mark(p.th, q)}</small></span><span class="sitem__p">${baht(priceOf(p))}</span></a>`;

export function searchBody(q, recentIds, words) {
  if (!q.trim()) {
    const rec = recentIds.map(byId).filter(Boolean).slice(0, 4);
    return `
      ${words.length ? `<div class="sgrp"><p class="sgrp__h">ค้นหาล่าสุด <button type="button" class="linkb" data-sclear>ล้าง</button></p><div class="schips">${words.map((w) => `<button type="button" class="schip" data-sq="${esc(w)}">${esc(w)}</button>`).join("")}</div></div>` : ""}
      <div class="sgrp"><p class="sgrp__h">คำยอดฮิต</p><div class="schips">${POPULAR.map((w) => `<button type="button" class="schip" data-sq="${w}">${w}</button>`).join("")}</div></div>
      <div class="sgrp"><p class="sgrp__h">หมวดหมู่</p><div class="schips">${CATS.filter((c) => c.id !== "all").map((c) => `<a class="schip schip--cat" href="#shop-${c.id}">${c.emoji} ${c.th}</a>`).join("")}</div></div>
      ${rec.length ? `<div class="sgrp"><p class="sgrp__h">ดูล่าสุด</p><div class="slist">${rec.map((p) => sItem(p)).join("")}</div></div>` : ""}`;
  }
  const list = searchProducts(q);
  const cats = CATS.filter((c) => c.id !== "all" && (c.th.includes(q.trim()) || c.id.includes(q.trim().toLowerCase())));
  if (!list.length && !cats.length) return `<div class="sempty">${cat()}<p>ไม่เจอ “${esc(q)}” ลองคำอื่น เช่น</p><div class="schips">${POPULAR.slice(0, 4).map((w) => `<button type="button" class="schip" data-sq="${w}">${w}</button>`).join("")}</div></div>`;
  return `
    ${cats.length ? `<div class="schips">${cats.map((c) => `<a class="schip schip--cat" href="#shop-${c.id}">${c.emoji} ดูหมวด${c.th}</a>`).join("")}</div>` : ""}
    <div class="slist">${list.slice(0, 6).map((p) => sItem(p, q)).join("")}</div>
    ${list.length ? `<a class="btn btn--ink btn--block sall" href="#shop?q=${encodeURIComponent(q.trim())}"><span>ดูผลทั้งหมด ${list.length} รายการ</span></a>` : ""}`;
}

/* ---------------- recently viewed ---------------- */
export const recentRow = (ids, except = "") => {
  const list = ids.filter((id) => id !== except).map(byId).filter(Boolean).slice(0, 6);
  if (!list.length) return "";
  return `<section class="recent">
  <div class="head head--row"><div><p class="kick">ดูล่าสุด</p><h2 class="h3">กลับมาดู<span class="hl">อีกที</span></h2></div><button class="linkb" data-recent-clear>ล้างประวัติ</button></div>
  <div class="recent__row" data-lenis-prevent>${list.map((p) => `<a class="rmini" href="#product-${p.id}" style="--c:${p.c}"><span class="rmini__art">${productArt(p)}</span><b>${p.name}</b><span>${baht(priceOf(p))}</span></a>`).join("")}</div>
</section>`;
};

/* ---------------- stock ---------------- */
export const stockBadge = (p) => p.stock === 0 ? `<span class="bdg bdg--out">สินค้าหมด</span>` : p.stock <= LOW_STOCK ? `<span class="bdg bdg--low">เหลือ ${p.stock} ชิ้น</span>` : "";
export const stockNote = (p, saved) => {
  if (p.stock === 0) return `<form class="notify box" id="notifyForm" novalidate>
    <p class="notify__h"><span class="dot dot--out"></span><b>หมดชั่วคราว</b> กรอกอีเมลไว้ มีของเมื่อไหร่เราแจ้งทันที</p>
    ${saved ? `<p class="notify__ok">✓ จะแจ้งไปที่ <b>${esc(saved)}</b> เมื่อมีของ <button type="button" class="linkb" data-notify-edit>เปลี่ยน</button></p>` : `<div class="notify__row"><input id="notifyEmail" type="email" autocomplete="email" placeholder="อีเมลของคุณ" aria-label="อีเมลสำหรับแจ้งเตือน" /><button class="btn btn--ink btn--sm" type="submit"><span>แจ้งฉัน</span></button></div><em class="fld__err" data-err="notify"></em>`}
    <p class="tiny">เดโม: บันทึกไว้ในเครื่องนี้เท่านั้น ยังไม่ส่งอีเมลจริง</p></form>`;
  if (p.stock <= LOW_STOCK) return `<p class="lowstock"><span class="dot dot--low"></span>ใกล้หมด เหลือเพียง <b>${p.stock}</b> ชิ้น</p>`;
  return `<p class="lowstock lowstock--ok"><span class="dot"></span>มีสินค้า พร้อมส่ง</p>`;
};

/* ---------------- reviews (SAMPLE data, labelled on screen) ---------------- */
const RTEXT = [
  [5, "น้องกินเกลี้ยงชาม ขนาดถุงพอดี เปิดปิดง่าย"],
  [5, "ส่งไว แพ็กมาดี มีโน้ตน่ารักแนบมาด้วย"],
  [4, "น้องชอบ แต่อยากให้มีถุงเล็กกว่านี้ให้ลองก่อน"],
  [5, "ขนน้องดูนุ่มขึ้นหลังเปลี่ยนมาใช้ราวสองสัปดาห์"],
  [4, "กลิ่นไม่แรง น้องไม่เบื่อ จะสั่งซ้ำ"],
  [3, "ใช้ได้ แต่น้องบ้านเรากินช้าหน่อยช่วงแรก"],
  [5, "พนักงานแนะนำดีมาก ถามทาง LINE ตอบเร็ว"],
];
const hashId = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export function sampleReviews(p) {
  if (p.real) return [];
  const h = hashId(p.id), n = 3 + (h % 3);
  return Array.from({ length: n }, (_, i) => { const [stars, text] = RTEXT[(h + i * 3) % RTEXT.length]; return { stars, text, name: `ลูกค้าตัวอย่าง ${String.fromCharCode(65 + i)}`, sample: true }; });
}
export const ratingOf = (list) => list.length ? list.reduce((a, r) => a + r.stars, 0) / list.length : 0;
const stars = (v, cls = "") => `<span class="stars ${cls}" style="--v:${(v / 5) * 100}%" aria-label="${v.toFixed(1)} จาก 5 ดาว"><i>★★★★★</i><i>★★★★★</i></span>`;
export { stars };

export const reviewsBlock = (p, mine, canWrite) => {
  const all = [...mine, ...sampleReviews(p)];
  const avg = ratingOf(all);
  const dist = [5, 4, 3, 2, 1].map((s) => [s, all.filter((r) => r.stars === s).length]);
  return `<section class="reviews" id="reviews">
  <div class="head"><p class="kick">รีวิว</p><h2 class="h2">น้อง ๆ <span class="hl">ว่าไง</span></h2></div>
  <p class="demo-note">⚠︎ รีวิวที่ติดป้าย “ตัวอย่าง” เป็นข้อมูลจำลองสำหรับเดโมหน้าเว็บ ไม่ใช่รีวิวจริงจากลูกค้า</p>
  <div class="reviews__grid">
    <div class="rsum box">
      <p class="rsum__v">${avg.toFixed(1)}</p>${stars(avg, "stars--lg")}<p class="tiny">จาก ${all.length} รีวิว</p>
      <div class="rsum__bars">${dist.map(([s, n]) => `<div class="rbar"><span>${s}★</span><i><b style="width:${all.length ? (n / all.length) * 100 : 0}%"></b></i><em>${n}</em></div>`).join("")}</div>
      ${canWrite ? `<button class="btn btn--pink btn--block" data-review-open><span>เขียนรีวิว</span></button>` : `<p class="rsum__lock">✎ เขียนรีวิวได้หลังสั่งซื้อสินค้านี้ เพื่อให้ทุกรีวิวมาจากคนที่ใช้จริง</p>`}
    </div>
    <div class="rlist">
      ${canWrite ? `<form class="rform box" id="reviewForm" hidden novalidate>
        <p class="rform__h">ให้กี่ดาวดี?</p>
        <div class="rstars" role="radiogroup" aria-label="ให้คะแนน">${[1, 2, 3, 4, 5].map((s) => `<button type="button" role="radio" aria-checked="${s === 5}" data-star="${s}" class="${s <= 5 ? "on" : ""}" aria-label="${s} ดาว">★</button>`).join("")}</div>
        <label class="fld fld--full"><span>เล่าให้ฟังหน่อย</span><textarea id="reviewText" rows="3" maxlength="400" placeholder="น้องชอบไหม ใช้แล้วเป็นยังไง"></textarea><em class="fld__err" data-err="review"></em></label>
        <div class="rform__row"><button type="button" class="btn btn--line btn--sm" data-review-cancel><span>ยกเลิก</span></button><button class="btn btn--ink btn--sm" type="submit"><span>ส่งรีวิว</span></button></div>
        <p class="tiny">เดโม: รีวิวจะเก็บไว้ในเครื่องนี้เท่านั้น</p>
      </form>` : ""}
      ${all.map((r) => `<article class="rcard${r.sample ? "" : " rcard--mine"}">
        <div class="rcard__top">${stars(r.stars)}<b>${esc(r.name)}</b>${r.sample ? `<span class="rtag">ตัวอย่าง</span>` : `<span class="rtag rtag--ok">✓ ซื้อแล้ว · รีวิวของคุณ</span>`}</div>
        <p>${esc(r.text)}</p></article>`).join("")}
    </div>
  </div>
</section>`;
};

/* ---------------- compare ---------------- */
export const cmpBtn = (p, on, cls = "") => `<button class="cmpb ${cls}${on ? " on" : ""}" data-cmp="${p.id}" aria-pressed="${on}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 4v16M16 4v16M4 8h8M12 16h8" stroke-linecap="round"/></svg><span>${on ? "อยู่ในรายการเทียบ" : "เปรียบเทียบ"}</span></button>`;

export const comparePage = (ids) => {
  const list = ids.map(byId).filter(Boolean);
  if (!list.length) return `<section class="cmp">${crumb("เปรียบเทียบ")}<div class="empty-big">${dog()}<p>ยังไม่มีสินค้าให้เทียบ กด “เปรียบเทียบ” ที่สินค้าได้สูงสุด 3 ชิ้น</p><a class="btn btn--pink" href="#shop"><span>ไปเลือกสินค้า</span></a></div></section>`;
  const nut = (p, k) => { const r = (p.nutrition || []).find(([n]) => n === k); return r ? `${r[1]}%` : "—"; };
  const rows = [
    ["ราคา", (p) => `<b>${baht(priceOf(p))}</b>${priceOf(p) < p.sizes[0].p ? ` <s>${baht(p.sizes[0].p)}</s>` : ""}`],
    ["ขนาด / แบบ", (p) => p.sizes.map((s) => s.s).join(" · ")],
    ["เหมาะกับ", (p) => (p.pets || []).map((x) => (x === "dog" ? "🐶 น้องหมา" : "🐱 น้องแมว")).join("<br/>")],
    ["หมวด", (p) => catTh(p.cat)],
    ["คะแนนรีวิว <small>(ตัวอย่าง)</small>", (p) => { const v = ratingOf(sampleReviews(p)); return `${stars(v)} ${v.toFixed(1)}`; }],
    ["สต็อก", (p) => p.stock === 0 ? `<span class="t-out">หมดชั่วคราว</span>` : p.stock <= LOW_STOCK ? `<span class="t-low">เหลือ ${p.stock}</span>` : "มีของ"],
    ["โปรตีน", (p) => nut(p, "โปรตีน")],
    ["ไขมัน", (p) => nut(p, "ไขมัน")],
    ["ไฟเบอร์", (p) => nut(p, "ไฟเบอร์")],
    ["ส่วนประกอบหลัก", (p) => p.ingredients.slice(0, 4).join(", ")],
    ["จุดเด่น", (p) => `<ul>${p.highlights.slice(0, 3).map((h) => `<li>${h}</li>`).join("")}</ul>`],
  ];
  return `<section class="cmp">
  ${crumb("เปรียบเทียบ")}
  <div class="head head--row"><div><p class="kick">เทียบกันชัด ๆ</p><h1 class="h2"><span data-hero>เปรียบเทียบสินค้า</span></h1></div><button class="btn btn--line btn--sm" data-cmp-clear><span>ล้างทั้งหมด</span></button></div>
  <div class="cmp__wrap" data-lenis-prevent><table class="cmp__t" style="--n:${list.length}">
    <thead><tr><th scope="col"><span class="sr">หัวข้อ</span></th>${list.map((p) => `<th scope="col"><div class="cmp__p" style="--c:${p.c}"><button class="cmp__x" data-cmp="${p.id}" aria-label="เอา ${p.name} ออก">×</button><a href="#product-${p.id}" class="cmp__art">${productArt(p)}</a><a href="#product-${p.id}"><b>${p.name}</b></a><small>${p.th}</small></div></th>`).join("")}${list.length < 3 ? `<th scope="col"><a class="cmp__add" href="#shop"><span>+</span>เพิ่มสินค้า</a></th>` : ""}</tr></thead>
    <tbody>${rows.map(([k, f]) => `<tr><th scope="row">${k}</th>${list.map((p) => `<td>${f(p)}</td>`).join("")}${list.length < 3 ? "<td></td>" : ""}</tr>`).join("")}
      <tr><th scope="row"></th>${list.map((p) => `<td>${p.stock === 0 ? `<a class="btn btn--line btn--sm" href="#product-${p.id}"><span>แจ้งเมื่อมีของ</span></a>` : `<button class="btn btn--pink btn--sm" data-add="${p.id}"><span>ใส่ตะกร้า</span></button>`}</td>`).join("")}${list.length < 3 ? "<td></td>" : ""}</tr>
    </tbody></table></div>
</section>`;
};

/* ---------------- about ---------------- */
export const about = () => `<section class="about">
  ${crumb("เกี่ยวกับเรา")}
  <p class="demo-note">✎ ข้อความในหน้านี้เป็นตัวอย่าง ให้เจ้าของร้านแก้เป็นเรื่องจริงของร้านก่อนเปิดใช้งาน</p>
  <div class="about__hero">
    <div><p class="kick">เรื่องของเรา</p><h1 class="h1"><span data-hero>ร้านเล็ก ๆ</span><br/><span data-hero>ที่รักน้อง<span class="hl">เท่าคุณ</span></span></h1>
      <p class="lede">AllAboutPet เริ่มจากคนเลี้ยงหมาแมวที่อยากได้ร้านเดียวซึ่งเลือกของดีไว้ให้แล้ว อ่านฉลากเข้าใจง่าย ถามได้ทุกเรื่อง และส่งถึงบ้านแบบไม่ต้องรอนาน</p>
      <div class="about__cta"><a class="btn btn--pink" href="#shop"><span>เลือกของให้น้อง</span></a><a class="btn btn--line" href="#branches"><span>แวะมาที่สาขา</span></a></div></div>
    <div class="about__art">${tape("#ffb3cb", -8)}<div class="about__pets">${dog()}${cat()}</div>${sticker("SINCE 20XX", "#ffe28a", 10)}</div>
  </div>
  <div class="about__vals">
    ${[["🥣", "เลือกเหมือนเลือกให้น้องตัวเอง", "ทุกชิ้นผ่านการลองใช้กับน้อง ๆ ของทีมก่อนวางขาย", "#ffe28a"],
       ["📖", "ฉลากอ่านง่าย", "บอกส่วนประกอบ ปริมาณที่ควรให้ และเหมาะกับน้องแบบไหน ชัดเจน", "#b4d9ff"],
       ["💬", "ถามได้ ไม่ต้องเกรงใจ", "ทักแชทหรือแวะสาขา เราช่วยเลือกตามอายุ สายพันธุ์ และนิสัยน้อง", "#a9e5cb"],
       ["🌱", "แพ็กให้พอดี", "ลดพลาสติกเกินจำเป็น ใช้กล่องรีไซเคิลได้เมื่อทำได้", "#ffcc99"]]
      .map(([e, t, d, c], i) => `<article class="val" style="--c:${c};--r:${[-1.5, 1, -0.5, 1.5][i]}deg"><i>${e}</i><h3>${t}</h3><p>${d}</p></article>`).join("")}
  </div>
  <div class="about__team">
    <div class="head"><p class="kick">ทีมของเรา</p><h2 class="h2">คนหลังร้าน<span class="hl">(ตัวอย่าง)</span></h2></div>
    <div class="team">${[["ผู้ก่อตั้ง", "ดูแลการคัดสินค้า", dog("#fff6e9", "#c9803f", "#ffb3cb"), "#ffb3cb"], ["ทีมโภชนาการ", "ช่วยตอบเรื่องอาหารและปริมาณ", cat("#ffcc99", "#e08a3c", "#a9e5cb"), "#a9e5cb"], ["ทีมดูแลลูกค้า", "ตอบแชท จัดส่ง และเคลมสินค้า", dog("#ffe28a", "#8a5a3c", "#b4d9ff"), "#b4d9ff"]]
      .map(([r, d, art, c]) => `<figure class="mate" style="--c:${c}"><div class="mate__art">${art}</div><figcaption><b>ชื่อทีมงาน</b><span>${r}</span><small>${d}</small></figcaption></figure>`).join("")}</div>
  </div>
  <div class="about__branches box">
    <div><p class="kick">มาเจอกัน</p><h2 class="h3">${BRANCHES.length} สาขา พร้อมรับของที่ร้าน</h2><p>${BRANCHES.map((b) => b.name).join(" · ")}</p></div>
    <a class="btn btn--ink" href="#branches"><span>ดูแผนที่และเวลาเปิด</span></a>
  </div>
</section>`;

/* ---------------- legal templates ---------------- */
const legal = (title, kick, sections) => `<section class="legal">
  ${crumb(title)}
  <div class="legal__head"><p class="kick">${kick}</p><h1 class="h2"><span data-hero>${title}</span></h1><p class="tiny">ปรับปรุงล่าสุด: (ใส่วันที่) · ฉบับร่าง</p></div>
  <p class="demo-note">⚠︎ เทมเพลตตัวอย่างเพื่อวางโครงหน้าเว็บ ไม่ใช่คำแนะนำทางกฎหมาย ให้เจ้าของร้านหรือที่ปรึกษากฎหมายตรวจและแก้ข้อมูลในวงเล็บก่อนใช้จริง</p>
  <div class="legal__grid">
    <nav class="legal__toc" aria-label="สารบัญ">${sections.map(([h], i) => `<button type="button" data-legal="${i}">${i + 1}. ${h}</button>`).join("")}</nav>
    <div class="legal__body">${sections.map(([h, body], i) => `<section id="lg${i}"><h2>${i + 1}. ${h}</h2>${body}</section>`).join("")}</div>
  </div>
</section>`;
export const privacy = () => legal("นโยบายความเป็นส่วนตัว", "PDPA", [
  ["ใครเป็นผู้ควบคุมข้อมูล", `<p>(ชื่อนิติบุคคล/ร้าน) ที่อยู่ (ที่อยู่) อีเมล (อีเมลติดต่อ) เป็นผู้ควบคุมข้อมูลส่วนบุคคลตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562</p>`],
  ["ข้อมูลที่เราเก็บ", `<ul><li>ข้อมูลบัญชี: ชื่อ อีเมล เบอร์โทร</li><li>ข้อมูลการสั่งซื้อและจัดส่ง: ที่อยู่ รายการสินค้า ประวัติการสั่งซื้อ</li><li>ข้อมูลการชำระเงิน: เราไม่เก็บเลขบัตรเต็ม ผู้ให้บริการชำระเงิน (ชื่อผู้ให้บริการ) เป็นผู้ประมวลผล</li><li>ข้อมูลการใช้งานเว็บ: คุกกี้ตามที่คุณอนุญาต</li></ul>`],
  ["เราใช้ข้อมูลเพื่ออะไร", `<ul><li>ทำตามสัญญาซื้อขาย: จัดส่ง ออกใบเสร็จ ดูแลหลังการขาย</li><li>ประโยชน์โดยชอบด้วยกฎหมาย: ป้องกันการทุจริต ปรับปรุงบริการ</li><li>ความยินยอม: ส่งโปรโมชันทางอีเมล และคุกกี้วิเคราะห์/การตลาด ซึ่งถอนได้ทุกเมื่อ</li><li>หน้าที่ตามกฎหมาย: เช่น ภาษีและบัญชี</li></ul>`],
  ["เก็บนานแค่ไหน", `<p>ข้อมูลบัญชีเก็บตลอดที่คุณเป็นสมาชิก ข้อมูลการสั่งซื้อเก็บ (จำนวน) ปีตามกฎหมายบัญชี เมื่อพ้นกำหนดจะลบหรือทำให้ระบุตัวตนไม่ได้</p>`],
  ["เปิดเผยให้ใครบ้าง", `<p>เฉพาะเท่าที่จำเป็นให้ บริษัทขนส่ง (ชื่อ) ผู้ให้บริการชำระเงิน (ชื่อ) ผู้ให้บริการระบบ/โฮสติ้ง (ชื่อ) และหน่วยงานรัฐเมื่อกฎหมายกำหนด เราไม่ขายข้อมูลของคุณ</p>`],
  ["สิทธิของคุณ", `<p>คุณขอเข้าถึง ขอสำเนา แก้ไข ลบ ระงับการใช้ คัดค้าน โอนย้ายข้อมูล และถอนความยินยอมได้ ติดต่อ (อีเมล/LINE) เราจะตอบภายใน 30 วัน และคุณร้องเรียนต่อสำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคลได้</p>`],
  ["คุกกี้", `<p>คุกกี้ที่จำเป็นใช้ให้ตะกร้าและการเข้าสู่ระบบทำงาน ส่วนคุกกี้วิเคราะห์และการตลาดจะใช้เมื่อคุณอนุญาตเท่านั้น เปลี่ยนได้ที่ <button type="button" class="linkb" data-cookie-open>ตั้งค่าคุกกี้</button></p><p class="tiny">เวอร์ชันเดโมนี้เก็บข้อมูลไว้ในเบราว์เซอร์ของคุณเท่านั้น และยังไม่มีคุกกี้วิเคราะห์หรือการตลาดใด ๆ</p>`],
  ["ติดต่อเจ้าหน้าที่คุ้มครองข้อมูล", `<p>(ชื่อ DPO หรือผู้รับผิดชอบ) · (อีเมล) · (เบอร์โทร)</p>`],
]);
export const terms = () => legal("ข้อกำหนดการใช้บริการ", "เงื่อนไข", [
  ["การสั่งซื้อ", `<p>ออเดอร์จะยืนยันเมื่อชำระเงินสำเร็จหรือเลือกเก็บเงินปลายทาง ร้านขอสงวนสิทธิ์ยกเลิกออเดอร์กรณีสินค้าหมดหรือราคาผิดพลาด และคืนเงินเต็มจำนวน</p>`],
  ["ราคาและโปรโมชัน", `<p>ราคารวมภาษีมูลค่าเพิ่มแล้ว (ถ้ามี) โค้ดส่วนลดใช้ได้ 1 โค้ดต่อออเดอร์ และเป็นไปตามเงื่อนไขของแต่ละโค้ด</p>`],
  ["การชำระเงิน", `<p>รับ QR พร้อมเพย์ บัตร โอนเงิน และเก็บเงินปลายทาง (ค่าบริการ ฿20) ผ่านผู้ให้บริการ (ชื่อ)</p>`],
  ["การจัดส่งและรับที่สาขา", `<p>กรุงเทพฯ ประมาณ 1 วันทำการ ต่างจังหวัด 2–3 วันทำการ รับที่สาขาได้เมื่อได้รับแจ้งว่าพร้อม และเก็บไว้ให้ (จำนวน) วัน</p>`],
  ["การคืนและเปลี่ยนสินค้า", `<p>คืนได้ภายใน 7 วันหากสินค้าเสียหายหรือส่งผิด โดยแจ้งพร้อมรูปถ่าย อาหารที่เปิดแล้วคืนได้เฉพาะกรณีสินค้ามีปัญหา</p>`],
  ["บัญชีสมาชิก", `<p>เก็บรหัสผ่านเป็นความลับ แจ้งเราทันทีหากสงสัยว่ามีผู้อื่นใช้บัญชีของคุณ</p>`],
  ["ทรัพย์สินทางปัญญา", `<p>ภาพประกอบ โลโก้ และเนื้อหาบนเว็บเป็นของ (ชื่อร้าน) ห้ามนำไปใช้เชิงพาณิชย์โดยไม่ได้รับอนุญาต</p>`],
  ["ติดต่อเรา", `<p>LINE @allaboutpet · (อีเมล) · (เบอร์โทร)</p>`],
]);
