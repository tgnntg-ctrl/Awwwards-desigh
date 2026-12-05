/* product story: the long scroll under the buy box (big visual, benefits, bowl, analysis, ingredients, feeding) */
import { productArt, dog, cat, INGS, kib, sticker, tape } from "./toon.js";
import { byId, baht, priceOf, SHIP } from "./data.js";

const ICONS = [
  `<path d="M24 41s-14-8.6-17.4-17.2C4.2 17.6 7.9 11 14.6 11c3.9 0 6.7 2.2 9.4 5.6C26.7 13.2 29.5 11 33.4 11c6.7 0 10.4 6.6 8 12.8C38 32.4 24 41 24 41z"/>`,
  `<path d="M10 38C10 20 22 9 40 8c0 19-10 30-27 30"/><path d="M10 38l16-16"/>`,
  `<path d="M24 6l4.6 11.4L40 22l-11.4 4.6L24 38l-4.6-11.4L8 22l11.4-4.6z"/>`,
  `<path d="M24 6l15 6v10c0 9.5-6.4 16.6-15 20-8.6-3.4-15-10.5-15-20V12z"/><path d="M17 23l5 5 9-10"/>`,
];
const icon = (i) => `<svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[i % ICONS.length]}</svg>`;

const ING_KEY = [["ไก่", "chicken"], ["แซลมอน", "salmon"], ["ทูน่า", "salmon"], ["ปลา", "salmon"], ["ฟักทอง", "pumpkin"], ["บลูเบอร์รี่", "blueberry"], ["แครอท", "carrot"], ["โอ๊ต", "oat"]];
const ingKey = (name) => (ING_KEY.find(([w]) => name.includes(w)) || [])[1];

const forWho = (p) => {
  const kind = p.pets.length > 1 ? "น้องหมาและน้องแมว" : p.pets[0] === "cat" ? "น้องแมว" : "น้องหมา";
  const age = /ลูก/.test(p.th) ? "วัยเด็ก" : /โต/.test(p.th) ? "วัยโต" : "ทุกวัย";
  return { kind, age, en: p.pets.length > 1 ? "Dogs & Cats" : p.pets[0] === "cat" ? "Cats" : "Dogs" };
};

export function story(p) {
  const food = !!p.nutrition;
  const who = forWho(p);
  const keys = [...new Set(p.ingredients.map(ingKey).filter(Boolean))];
  const hero = INGS.find((x) => x.k === keys[0]);
  const prot = food ? p.nutrition.find(([k]) => k === "โปรตีน") : null;
  const ga = food ? p.nutrition.map(([k, v]) => [k, v, k === "โปรตีน" || k === "ไขมัน" ? "ไม่น้อยกว่า" : "ไม่เกิน"]) : null;
  const pets = Array.from({ length: 5 }, (_, i) => (p.pets.length > 1 ? i % 2 : p.pets[0] === "cat") ? cat(["#ffcc99", "#fff6e9", "#9a8a9e"][i % 3], ["#e08a3c", "#e7d6c4", "#6e5f73"][i % 3]) : dog(["#fff6e9", "#f2c08f", "#fff6e9"][i % 3], ["#b07a54", "#a0603a", "#2a1a2e"][i % 3]));
  const plate = food
    ? `<div class="ps-plate__food">${Array.from({ length: 26 }, (_, i) => { const a = i * 2.399, r = 8 + Math.sqrt(i) * 7.4; return `<i style="--x:${(50 + Math.cos(a) * r).toFixed(1)}%;--y:${(50 + Math.sin(a) * r).toFixed(1)}%;--r:${(i * 47) % 360}deg">${kib(keys[i % Math.max(1, keys.length)] || "chicken")}</i>`; }).join("")}</div>`
    : `<div class="ps-plate__art">${productArt(p, "life")}</div>`;
  const items = p.bundle ? p.bundle.map(byId).filter(Boolean) : null;

  return `
<section class="ps" id="story" style="--c:${p.c};--c2:${p.c2}">
  <div class="ps-hero">
    <div class="ps-hero__art" data-rv><span class="ps-hero__shelf"></span>${productArt(p, "front")}</div>
    <div class="ps-hero__txt" data-rv>
      <p class="ps-hero__en">${p.name}</p>
      <p class="ps-hero__sub">${p.th}</p>
      <p class="ps-ribbon"><span>${p.highlights[0]}</span></p>
      <p class="ps-hero__short">${p.short}</p>
    </div>
  </div>

  <div class="ps-for" data-rv>
    <span class="ps-for__pet">${p.pets[0] === "cat" && p.pets.length === 1 ? cat() : dog()}</span>
    <h2 class="ps-for__h">For ${who.en}</h2>
    <p class="ps-for__th">เหมาะสำหรับ${who.kind} ${who.age}</p>
    <p class="ps-for__sizes">${p.sizes.map((s) => s.s).join(" · ")}</p>
  </div>

  <div class="ps-band">
    <div class="ps-band__in">
      <div class="ps-ben" id="psBen" data-lenis-prevent>${p.highlights.map((h, i) => `<article class="ps-ben__i" data-rv><span class="ps-ben__ic">${icon(i)}</span><b>${h}</b><small>${String(i + 1).padStart(2, "0")} / ${String(p.highlights.length).padStart(2, "0")}</small></article>`).join("")}</div>
      <div class="ps-ben__dots" aria-hidden="true">${p.highlights.map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</div>
    </div>
    <div class="ps-plate" data-rv>
      <div class="ps-plate__dish">${plate}</div>
      <span class="ps-plate__stk ps-plate__stk--a">${sticker(p.badge || (food ? "อร่อย!" : "ใหม่"), "#fff6e9", -10)}</span>
      ${prot ? `<span class="ps-plate__stk ps-plate__stk--b"><b>โปรตีน</b><em>${prot[1]}%</em></span>` : p.off ? `<span class="ps-plate__stk ps-plate__stk--b"><b>ลด</b><em>${p.off}%</em></span>` : ""}
    </div>
  </div>

  <div class="ps-split">
    <div class="ps-split__art" data-rv>${tape("#ffe28a", -6)}${productArt(p, items ? "front" : "back")}</div>
    <div class="ps-split__txt" data-rv>
      <p class="kick">${items ? "ในกล่องมี" : food ? "ของดีข้างใน" : "ทำไมน้องชอบ"}</p>
      <h2 class="ps-h">${items ? `${items.length} อย่าง<br />ในกล่องเดียว` : hero ? `${hero.t}แท้ ๆ<br />เป็นส่วนผสมแรก` : `${p.highlights[1] || p.highlights[0]}`}</h2>
      <div class="ps-checks">${p.highlights.slice(1, 4).map((h) => `<span>✓ ${h}</span>`).join("")}</div>
      ${items ? `<div class="ps-items">${items.map((x) => `<a href="#product-${x.id}" style="--c:${x.c}"><span>${productArt(x)}</span><b>${x.name}</b></a>`).join("")}</div>`
        : hero ? `<div class="ps-ing" style="--ic:${hero.c}">${hero.svg}<p><b>${hero.t}</b><span>${hero.d}</span></p></div>` : ""}
    </div>
  </div>

  ${ga ? `<div class="ps-ga" data-rv>
    <h2 class="ps-h ps-h--c">คุณค่าทาง<span class="hl">โภชนาการ</span></h2>
    <div class="ps-ga__grid">${ga.map(([k, v, m]) => `<div><span>${k}<small>${m}</small></span><b data-count="${v}">${v}%</b></div>`).join("")}</div>
    <p class="ps-note">ค่าโดยประมาณจากข้อมูลตัวอย่าง ร้านปรับตามฉลากจริง</p>
  </div>` : ""}

  <div class="ps-info">
    <div class="ps-info__c" data-rv>
      <h3 class="ps-h3">${items ? "ของในเซ็ต" : "ส่วนประกอบ"}</h3>
      <p class="ps-info__list">${p.ingredients.join(", ")}</p>
      ${keys.length ? `<div class="ps-info__kib">${keys.map((k) => `<i>${kib(k)}</i>`).join("")}</div>` : ""}
    </div>
    <div class="ps-info__c" data-rv>
      <h3 class="ps-h3">${p.feedTitle || "ปริมาณที่แนะนำต่อวัน"}</h3>
      <table class="ps-feed"><thead><tr><th>${food ? "น้ำหนัก / วัย" : "รายการ"}</th><th>${food ? "ต่อวัน" : "รายละเอียด"}</th></tr></thead><tbody>${p.feed.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</tbody></table>
      ${food ? `<p class="ps-note">เริ่มจากค่ากลาง แล้วปรับตามรูปร่างและกิจกรรมของน้อง มีน้ำสะอาดให้ตลอด</p>` : ""}
    </div>
  </div>

  <div class="ps-buy" id="psBuy" data-rv>
    <div class="ps-buy__art">${productArt(p, "front")}${p.off ? `<span class="ps-buy__off">-${p.off}%</span>` : ""}</div>
    <div class="ps-buy__box">
      <p class="kick">สั่งได้เลยที่นี่</p>
      <h2 class="ps-buy__h">${p.name}</h2>
      <p class="ps-buy__price"><b id="psPrice">${baht(priceOf(p))}</b>${p.off ? `<s id="psWas">${baht(p.sizes[0].p)}</s>` : ""}</p>
      <div class="ps-buy__opt"><span>${p.bundle ? "แบบ" : "ขนาด"}</span><div class="pills" data-opt="size">${p.sizes.map((s, i) => `<button class="pill2 pill2--s${i ? "" : " on"}" data-i="${i}" aria-pressed="${!i}">${s.s}</button>`).join("")}</div></div>
      <div class="ps-buy__opt"><span>${p.cat === "toy" ? "สี" : p.cat === "care" ? "กลิ่น" : "รสชาติ"}</span><div class="pills" data-opt="flavor">${p.flavors.map((f, i) => `<button class="pill2 pill2--s${i ? "" : " on"}" data-i="${i}" aria-pressed="${!i}">${f}</button>`).join("")}</div></div>
      <div class="ps-buy__acts">
        <button class="btn btn--pink btn--grow" id="psAdd"${p.stock === 0 ? " disabled" : ""}><span>${p.stock === 0 ? "สินค้าหมดชั่วคราว" : `ใส่ตะกร้า · <b id="psTotal">${baht(priceOf(p))}</b>`}</span></button>
        <button class="btn btn--ink" id="psNow"${p.stock === 0 ? " disabled" : ""}><span>ซื้อเลย</span></button>
      </div>
      <ul class="ps-buy__trust"><li>🚚 ส่งฟรีเมื่อครบ ${baht(SHIP.free)}</li><li>🏪 รับที่สาขาได้ใน 2 ชม.</li><li>💳 พร้อมเพย์ · บัตร · ปลายทาง</li></ul>
    </div>
  </div>

  <div class="ps-ground" aria-hidden="true">${pets.map((s, i) => `<span style="--i:${i}">${s}</span>`).join("")}</div>
</section>`;
}
