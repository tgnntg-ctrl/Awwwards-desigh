import { PRODUCTS, CATS, byId, baht } from "./data.js";
import { productArt, poodle, catSil, INGS, monogram, paw } from "./art.js";

const catTh = (c) => (CATS.find((x) => x.id === c) || {}).th || "";
const split = (name) => { const [a, ...r] = name.split(" "); return `${a} <em>${r.join(" ")}</em>`; };
const from = (p) => p.sizes.length > 1 ? `เริ่ม ${baht(p.sizes[0].p)}` : baht(p.sizes[0].p);

export const card = (p, i = 0) => `
<a class="pcard" href="#product-${p.id}" data-cursor="ดู" style="--a:${p.tone.a};--b:${p.tone.b}">
  <div class="pcard__media">
    <div class="pcard__art pcard__art--front">${productArt(p, "front")}</div>
    <div class="pcard__art pcard__art--alt">${productArt(p, "life")}</div>
    <span class="pcard__cat">${catTh(p.cat)}</span>
  </div>
  <div class="pcard__info">
    <h3>${split(p.name)}</h3>
    <p>${p.th}</p>
    <span class="pcard__price">${from(p)}</span>
  </div>
</a>`;

/* ======================= HOME ======================= */
const FEATURED = ["rose-dog", "butter-cat", "silk-coat"].map(byId);
const PETS = [
  ["Mochi", "poodle", "#f2c4d0"], ["Mali", "cat", "#f7e3a1"], ["Butter", "poodle", "#c9d6c1"], ["Nori", "cat", "#e8dcef"],
  ["Latte", "poodle", "#fbe7c6"], ["Sakura", "cat", "#f6d6de"], ["Kanom", "poodle", "#f7e3a1"], ["Tofu", "cat", "#c9d6c1"], ["Peach", "poodle", "#f2c4d0"],
];
const petCard = ([n, k, c], i) => `<figure class="petcard" style="--c:${c}"><div class="petcard__arch">${k === "cat" ? catSil(i % 3 ? "#3a1f2b" : "#7a4e3a") : poodle(i % 2 ? "#3a1f2b" : "#fbf6ee")}</div><figcaption><b>${n}</b><span>${k === "cat" ? "น้องแมว" : "น้องหมา"}</span></figcaption></figure>`;

export const home = () => `
<section class="hero" data-bg="#fbf6ee">
  <canvas class="hero__dust" id="dust"></canvas>
  <div class="hero__grid">
    <p class="hero__eyebrow"><span>${monogram()}</span>คัดสรรเพื่อน้องที่คุณรัก ตั้งแต่ปี 2026</p>
    <h1 class="hero__title" aria-label="All About Pet">
      <span class="hero__w hero__w--1"><span class="mask"><span data-hero>All</span></span></span>
      <span class="hero__w hero__w--2"><span class="mask"><span data-hero>About</span></span></span>
      <span class="hero__w hero__w--3"><span class="mask"><span data-hero><em>Pet</em></span></span></span>
    </h1>
    <div class="hero__arch" id="heroArch">
      <div class="hero__glow"></div>
      <svg class="hero__ring" viewBox="0 0 400 400" aria-hidden="true"><defs><path id="ringPath" d="M200 200 m-170 0 a170 170 0 1 1 340 0 a170 170 0 1 1 -340 0"/></defs>
        <text font-family="'Bodoni Moda',serif" font-size="17" letter-spacing="6" fill="#c9a24b"><textPath href="#ringPath">ALL ABOUT PET · MAISON DE PETITS SOINS · ALL ABOUT PET · </textPath></text></svg>
      <div class="hero__prod" data-depth="1">${productArt(FEATURED[0], "front")}</div>
      ${INGS.slice(0, 4).map((g, i) => `<div class="hero__float hero__float--${i + 1}" data-depth="${[1.8, 2.4, 1.4, 2.8][i]}">${g.svg}</div>`).join("")}
    </div>
    <div class="hero__side">
      <p class="hero__lede">อาหาร ขนม และของใช้ระดับพรีเมียม คัดทีละชิ้นราวกับเลือกให้น้องที่บ้านเราเอง</p>
      <div class="hero__cta">
        <a class="btn btn--ink" href="#shop" data-magnetic><span>ช้อปคอลเลกชัน</span></a>
        <button class="btn btn--line" data-go="collection" data-magnetic><span>สินค้าเด่น</span></button>
      </div>
    </div>
    <div class="hero__scroll"><i></i><span>เลื่อนเพื่อเดินตามเส้นทอง</span></div>
  </div>
</section>

<section class="marq" aria-hidden="true">
  <div class="marq__row" data-marq="-1"><div class="marq__in">คัดทุกชิ้นด้วยมือ <i>✦</i> ส่วนผสมจากธรรมชาติ <i>✦</i> <em>small batch</em> <i>✦</i> แพ็กอย่างใส่ใจ <i>✦</i> ส่งทั่วไทย <i>✦</i>&nbsp;</div></div>
</section>

<section class="manifesto" id="manifesto" data-bg="#f6d6de">
  <p class="label">เรื่องของเรา</p>
  <p class="manifesto__text" data-words>
    เราเชื่อว่า<span class="pill" style="--c:#f7e3a1">${poodle("#3a1f2b")}</span>ทุกมื้อของน้อง ควรได้รับความใส่ใจ
    เท่ากับมื้อของเรา จึงเลือกเฉพาะ<span class="pill" style="--c:#fbf6ee">${productArt(byId("honey-bites"))}</span>ส่วนผสมที่อ่านออก
    เข้าใจได้ และรู้ที่มา เพื่อให้ทุกวันของ<span class="pill" style="--c:#c9d6c1">${catSil("#3a1f2b")}</span>เขา อ่อนโยน และอร่อยกว่าเดิม
  </p>
  <div class="manifesto__sig"><span>ด้วยรัก,</span><em>AllAboutPet</em></div>
</section>

<section class="coll" id="collection" data-bg="#fbf6ee">
  <div class="coll__stage" id="collStage">
    <div class="coll__blob" id="collBlob"></div>
    <div class="coll__names">${FEATURED.map((p, i) => `<p class="coll__name" data-i="${i}">${p.name.split(" ")[0]}</p>`).join("")}</div>
    <div class="coll__prods">${FEATURED.map((p, i) => `<div class="coll__prod" data-i="${i}">${productArt(p)}</div>`).join("")}</div>
    <div class="coll__left">
      <p class="label">คอลเลกชันเด่น</p>
      <div class="coll__count"><b id="collNum">01</b><span>/ 03</span></div>
      <div class="coll__texts">${FEATURED.map((p, i) => `<div class="coll__text" data-i="${i}"><h3>${split(p.name)}</h3><p>${p.short}</p></div>`).join("")}</div>
    </div>
    <div class="coll__right">${FEATURED.map((p, i) => `<div class="coll__info" data-i="${i}"><ul>${p.highlights.slice(0, 3).map((h) => `<li>${h}</li>`).join("")}</ul><p class="coll__price">${from(p)}</p><a class="btn btn--ink btn--sm" href="#product-${p.id}" data-magnetic><span>ดูรายละเอียด</span></a></div>`).join("")}</div>
    <div class="coll__dots">${FEATURED.map(() => "<i></i>").join("")}</div>
  </div>
</section>

<section class="ings" id="ings" data-bg="#3a1f2b">
  <div class="ings__stage" id="ingsStage">
    <div class="ings__head">
      <p class="label label--gold">ส่วนผสม</p>
      <h2 class="h2 h2--light">จากธรรมชาติ<br /><em>สู่ชามของน้อง</em></h2>
    </div>
    <div class="ings__track" id="ingsTrack">
      ${INGS.map((g, i) => `<article class="ing" style="--c:${g.c}"><span class="ing__n">0${i + 1}</span><div class="ing__art">${g.svg}</div><h3>${g.t}</h3><p>${g.d}</p></article>`).join("")}
      <article class="ing ing--end"><p>ทุกสูตร<br /><em>อ่านฉลากได้</em><br />ทุกบรรทัด</p></article>
    </div>
  </div>
</section>

<section class="ritual" data-bg="#f7e3a1">
  <div class="ritual__head"><p class="label">พิธีเล็กๆ ประจำวัน</p><h2 class="h2">สามขั้น<br /><em>ของวันดีๆ</em></h2></div>
  <div class="ritual__stack">
    ${[
      ["เลือกให้ตรงกับน้อง", "อายุ ขนาด และนิสัยการกินต่างกัน บอกเราได้ เราช่วยเลือกสูตรที่ใช่ให้", "rose-dog", "#f6d6de"],
      ["เสิร์ฟอย่างพอดี", "ตวงตามตารางบนถุง แบ่งเป็นมื้อเช้า-เย็น และมีน้ำสะอาดวางไว้เสมอ", "butter-cat", "#fbf6ee"],
      ["ดูแลจนถึงปลายขน", "อาบน้ำด้วยสูตรอ่อนโยน แปรงขนสม่ำเสมอ แล้วปิดท้ายด้วยขนมชิ้นโปรด", "silk-coat", "#c9d6c1"],
    ].map(([t, d, pid, c], i) => `<article class="rcard" style="--c:${c}"><div class="rcard__txt"><span class="rcard__n">0${i + 1}</span><h3>${t}</h3><p>${d}</p></div><div class="rcard__art">${productArt(byId(pid))}</div></article>`).join("")}
  </div>
</section>

<section class="best" data-bg="#fbf6ee">
  <div class="best__head"><div><p class="label">ขายดี</p><h2 class="h2">ของโปรด<br /><em>ประจำบ้าน</em></h2></div><a class="btn btn--line" href="#shop" data-magnetic><span>ดูสินค้าทั้งหมด</span></a></div>
  <div class="grid grid--4">${["rose-dog", "petal-pate", "honey-bites", "cloud-bone"].map((id, i) => card(byId(id), i)).join("")}</div>
</section>

<section class="film" id="film">
  <canvas class="film__gl" id="silk"></canvas>
  <div class="film__text">
    <p class="film__small">AllAboutPet</p>
    <h2 class="film__big"><span>ทำด้วย</span><em>ความรัก</em><span>ทุกชิ้น</span></h2>
  </div>
</section>

<section class="pets" data-bg="#f6d6de">
  <div class="pets__head"><p class="label">ครอบครัวของเรา</p><h2 class="h2">น้องๆ<br /><em>ที่บ้านลูกค้า</em></h2><p class="pets__note">ภาพประกอบตัวอย่าง: รอรูปน้องจริงจากลูกค้า</p></div>
  <div class="pets__cols">
    ${[0, 1, 2].map((c) => `<div class="pets__col" data-speed="${[-12, 10, -18][c]}">${PETS.filter((_, i) => i % 3 === c).concat(PETS.filter((_, i) => i % 3 === (c + 1) % 3)).map(petCard).join("")}</div>`).join("")}
  </div>
</section>

<section class="news" data-bg="#fbf6ee">
  <div class="news__box">
    ${monogram("news__mono")}
    <h2 class="h2">รับข่าวคอลเลกชันใหม่<br /><em>ก่อนใคร</em></h2>
    <form class="news__form" id="newsForm"><label class="sr" for="newsEmail">อีเมล</label><input id="newsEmail" type="email" required placeholder="อีเมลของคุณ" /><button class="btn btn--ink" type="submit"><span>สมัคร</span></button></form>
    <p class="news__msg" id="newsMsg" role="status"></p>
  </div>
</section>`;

/* ======================= SHOP ======================= */
export const shop = () => `
<section class="shophero" data-bg="#f6d6de">
  <nav class="crumb"><a href="#home">หน้าแรก</a><span>/</span>ร้านค้า</nav>
  <h1 class="shophero__title"><span class="mask"><span data-hero>The</span></span> <span class="mask"><span data-hero><em>Boutique</em></span></span></h1>
  <p class="shophero__sub">สินค้า ${PRODUCTS.length} รายการ คัดมาเพื่อน้องหมา น้องแมว และทุกช่วงเวลาดีๆ</p>
</section>
<section class="shopbody" data-bg="#fbf6ee">
  <div class="tools">
    <div class="chips" role="tablist" aria-label="หมวดหมู่">${CATS.map((c, i) => `<button class="chip${i ? "" : " on"}" data-cat="${c.id}" role="tab" aria-selected="${!i}">${c.th}</button>`).join("")}</div>
    <div class="tools__right">
      <label class="search"><span class="sr">ค้นหา</span><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16.5 16.5L21 21" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><input id="q" type="search" placeholder="ค้นหาสินค้า" /></label>
      <label class="sort"><span class="sr">เรียงตาม</span><select id="sort"><option value="feat">แนะนำ</option><option value="low">ราคาน้อยไปมาก</option><option value="high">ราคามากไปน้อย</option><option value="name">ชื่อ A–Z</option></select></label>
    </div>
  </div>
  <p class="count" id="count"></p>
  <div class="grid grid--shop" id="grid"></div>
  <div class="empty" id="empty" hidden>${paw("empty__paw")}<p>ไม่พบสินค้าที่ตรงกัน</p><button class="btn btn--line" id="reset"><span>ล้างตัวกรอง</span></button></div>
  <p class="sample">ชื่อสินค้า ราคา และรายละเอียดทั้งหมดเป็นข้อมูลตัวอย่าง</p>
</section>`;

/* ======================= PRODUCT ======================= */
export const product = (p) => {
  const rel = PRODUCTS.filter((x) => x.id !== p.id).sort((a, b) => (a.cat === p.cat ? -1 : 0) - (b.cat === p.cat ? -1 : 0)).slice(0, 4);
  const views = [["front", "ด้านหน้า"], ["back", "ด้านหลัง"], ["life", "กับน้อง"]];
  return `
<section class="pd" data-bg="#fbf6ee" style="--a:${p.tone.a};--b:${p.tone.b}">
  <nav class="crumb"><a href="#home">หน้าแรก</a><span>/</span><a href="#shop">ร้านค้า</a><span>/</span>${p.name}</nav>
  <div class="pd__grid">
    <div class="pd__gallery">
      <div class="pd__main" id="pdMain" data-cursor="ซูม">
        ${views.map(([v], i) => `<div class="pd__slide${i ? "" : " on"}" data-v="${i}"><div class="pd__zoom">${productArt(p, v)}</div></div>`).join("")}
        <span class="pd__badge">${catTh(p.cat)}</span>
      </div>
      <div class="pd__thumbs" role="tablist" aria-label="มุมมองสินค้า">${views.map(([v, t], i) => `<button class="pd__thumb${i ? "" : " on"}" data-v="${i}" role="tab" aria-selected="${!i}" aria-label="${t}">${productArt(p, v)}<span>${t}</span></button>`).join("")}</div>
    </div>
    <div class="pd__info">
      <p class="label">${catTh(p.cat)}</p>
      <h1 class="pd__name"><span class="mask"><span data-hero>${split(p.name)}</span></span></h1>
      <p class="pd__th">${p.th}</p>
      <p class="pd__price"><span id="pdPrice">${baht(p.sizes[0].p)}</span><small id="pdUnit">/ ${p.sizes[0].s}</small></p>
      <p class="pd__short">${p.short}</p>
      <div class="opt"><p class="opt__t">ขนาด</p><div class="pills" data-opt="size">${p.sizes.map((s, i) => `<button class="pill2${i ? "" : " on"}" data-i="${i}" aria-pressed="${!i}"><b>${s.s}</b><span>${baht(s.p)}</span></button>`).join("")}</div></div>
      <div class="opt"><p class="opt__t">${p.cat === "toy" || p.art === "ball" ? "สี" : p.cat === "care" ? "กลิ่น" : "รสชาติ"}</p><div class="pills" data-opt="flavor">${p.flavors.map((f, i) => `<button class="pill2 pill2--s${i ? "" : " on"}" data-i="${i}" aria-pressed="${!i}">${f}</button>`).join("")}</div></div>
      <div class="buy" id="buy">
        <div class="qty"><button id="qMinus" aria-label="ลดจำนวน">−</button><output id="qVal">1</output><button id="qPlus" aria-label="เพิ่มจำนวน">+</button></div>
        <button class="btn btn--ink btn--grow" id="addCart" data-magnetic><span>ใส่ตะกร้า · <b id="pdTotal">${baht(p.sizes[0].p)}</b></span></button>
      </div>
      <ul class="pd__hl">${p.highlights.map((h) => `<li>${h}</li>`).join("")}</ul>
      <div class="acc">
        <details open><summary>ส่วนประกอบ</summary><div class="acc__b"><div class="tags">${p.ingredients.map((x) => `<span>${x}</span>`).join("")}</div></div></details>
        <details><summary>${p.feedTitle || "ปริมาณที่แนะนำต่อวัน"}</summary><div class="acc__b"><table class="feed"><thead><tr><th>${p.feedTitle ? "รายการ" : "น้ำหนักน้อง"}</th><th>${p.feedTitle ? "รายละเอียด" : "ปริมาณ"}</th></tr></thead><tbody>${p.feed.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</tbody></table></div></details>
        ${p.nutrition ? `<details><summary>คุณค่าทางโภชนาการ</summary><div class="acc__b"><div class="bars">${p.nutrition.map(([k, v]) => `<div class="bar"><span>${k}</span><i><b style="width:${Math.min(100, v * (v > 50 ? 1 : 2.5))}%"></b></i><em>${v}%</em></div>`).join("")}</div><p class="tiny">ค่าโดยประมาณ (ขั้นต่ำ/สูงสุด)</p></div></details>` : ""}
        <details><summary>การจัดส่ง</summary><div class="acc__b"><p>จัดส่งภายใน 1–2 วันทำการ แพ็กกล่องพร้อมกระดาษห่อ (ข้อมูลตัวอย่าง ปรับตามนโยบายร้าน)</p></div></details>
      </div>
    </div>
  </div>
</section>
<section class="related" data-bg="#f6d6de">
  <div class="best__head"><div><p class="label">เข้ากันได้ดี</p><h2 class="h2">คุณอาจ<em>ชอบ</em></h2></div><a class="btn btn--line" href="#shop" data-magnetic><span>กลับไปร้านค้า</span></a></div>
  <div class="grid grid--4">${rel.map(card).join("")}</div>
</section>
<div class="mbar" id="mbar"><div><b>${p.name}</b><span id="mbarPrice">${baht(p.sizes[0].p)}</span></div><button class="btn btn--ink btn--sm" id="mbarAdd"><span>ใส่ตะกร้า</span></button></div>`;
};

export const footer = () => `
<footer class="foot" data-bg="#3a1f2b">
  <div class="foot__top">
    <div class="foot__cols">
      <div><h4>ร้านค้า</h4><a href="#shop">สินค้าทั้งหมด</a><a href="#product-rose-dog">อาหารน้องหมา</a><a href="#product-butter-cat">อาหารน้องแมว</a><a href="#product-cloud-bone">ของเล่น</a></div>
      <div><h4>ติดต่อ</h4><p>LINE @allaboutpet</p><p>IG @allaboutpet</p><p>hello@allaboutpet.shop</p></div>
      <div><h4>หน้าร้าน</h4><p>เปิดทุกวัน 10:00–20:00</p><p class="muted">ใส่ที่อยู่ร้านตรงนี้</p></div>
    </div>
    ${monogram("foot__mono")}
  </div>
  <p class="foot__word" aria-label="AllAboutPet">${[..."AllAboutPet"].map((c) => `<span>${c}</span>`).join("")}</p>
  <div class="foot__bot"><span>© 2026 AllAboutPet</span><span>ทำด้วยความรัก ในกรุงเทพฯ</span></div>
</footer>`;
