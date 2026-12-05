import { COUPONS, BRANCHES, byId, baht, priceOf } from "./data.js";
import { productArt, dog, cat, paw, sticker, tape } from "./toon.js";
import { card } from "./views.js";
import { profileHead } from "./profile.js";

export const PROVINCES = ["กรุงเทพมหานคร", "นนทบุรี", "ปทุมธานี", "สมุทรปราการ", "เชียงใหม่", "เชียงราย", "ขอนแก่น", "นครราชสีมา", "อุดรธานี", "ชลบุรี", "ระยอง", "ภูเก็ต", "สงขลา", "สุราษฎร์ธานี", "นครปฐม", "อยุธยา", "อื่นๆ"];
export const DELIVERY = [
  { id: "std", name: "ส่งธรรมดา", note: "2–3 วันทำการ", add: 0 },
  { id: "exp", name: "ส่งด่วน", note: "ถึงพรุ่งนี้ (กทม. และปริมณฑล)", add: 60 },
  { id: "pickup", name: "รับที่สาขา", note: "พร้อมรับใน 2 ชม. · ไม่มีค่าส่ง", pickup: true },
];
export const PAY = [
  { id: "qr", name: "พร้อมเพย์ QR", note: "สแกนจ่ายผ่านแอปธนาคาร", icon: "📱" },
  { id: "card", name: "บัตรเครดิต / เดบิต", note: "เชื่อมระบบรับบัตรตอนเปิดร้านจริง", icon: "💳" },
  { id: "bank", name: "โอนผ่านธนาคาร", note: "แนบสลิปภายหลัง", icon: "🏦" },
  { id: "cod", name: "เก็บเงินปลายทาง", note: "ค่าบริการ ฿20", icon: "📦", add: 20 },
];
export const STATUS = [
  { id: "pending", th: "รอชำระเงิน", icon: "⏳" },
  { id: "paid", th: "ยืนยันออเดอร์", icon: "✅" },
  { id: "packing", th: "กำลังแพ็กของ", icon: "📦" },
  { id: "shipped", th: "กำลังจัดส่ง", icon: "🚚" },
  { id: "done", th: "ถึงมือน้องแล้ว", icon: "🐾" },
];
const stIdx = (s) => Math.max(0, STATUS.findIndex((x) => x.id === s));
const esc = (t = "") => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const demo = `<p class="demo">🧪 <b>โหมดทดลอง</b> ข้อมูลทั้งหมดเก็บไว้ในเบราว์เซอร์นี้เท่านั้น ไม่ได้ส่งไปที่ไหน และไม่มีการตัดเงินจริง</p>`;
const field = (id, label, attrs = "", val = "", full = false) =>
  `<label class="fld${full ? " fld--full" : ""}"><span>${label}</span><input id="${id}" name="${id}" value="${esc(val)}" ${attrs} /><em class="fld__err" data-err="${id}"></em></label>`;

/* mock QR: a deterministic pattern from the order id. Not a real PromptPay payload. */
export function mockQR(seed) {
  let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const n = 21, cells = [];
  const finder = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (finder(x, y)) continue;
    h = (h * 1103515245 + 12345) >>> 0;
    if ((h >>> 16) & 1) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
  }
  const eye = (x, y) => `<rect x="${x + .5}" y="${y + .5}" width="6" height="6" fill="none" stroke="#2a1a2e" stroke-width="1"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  return `<svg class="qr" viewBox="-1 -1 ${n + 2} ${n + 2}" role="img" aria-label="QR ตัวอย่าง"><rect x="-1" y="-1" width="${n + 2}" height="${n + 2}" fill="#fff"/><g fill="#2a1a2e">${cells.join("")}${eye(0, 0)}${eye(n - 7, 0)}${eye(0, n - 7)}</g></svg>`;
}

const sumRows = (T, extra = 0, extraLabel = "") => {
  const row = (k, v, cls = "") => `<dt class="${cls}">${k}</dt><dd class="${cls}">${v}</dd>`;
  return [
    row("ราคาสินค้า", baht(T.full)),
    T.saleSave ? row("ส่วนลดราคาพิเศษ", "−" + baht(T.saleSave), "neg") : "",
    T.deal ? row("ซื้อ 2 แถม 1", "−" + baht(T.deal), "neg") : "",
    T.coupon ? row(`โค้ด ${T.code || ""}`, "−" + baht(T.coupon), "neg") : "",
    row("ค่าจัดส่ง", T.ship ? baht(T.ship) : "ฟรี"),
    extra ? row(extraLabel, extra < 0 ? "−" + baht(-extra) : baht(extra), extra < 0 ? "neg" : "") : "",
    row("ยอดชำระ", baht(T.total + extra), "tot"),
  ].join("");
};
const lines = (items) => items.map((i) => {
  const p = byId(i.id); if (!p) return "";
  return `<li class="oline" style="--c:${p.c}"><span class="oline__img">${productArt(p)}<b>${i.q}</b></span><span class="oline__t"><b>${p.name}</b><small>${p.sizes[i.s].s} · ${p.flavors[i.f]}</small></span><span class="oline__p">${baht(priceOf(p, i.s) * i.q)}</span></li>`;
}).join("");

/* ======================= CHECKOUT ======================= */
export const checkout = (items, T, code, user) => {
  if (!items.length) return `<section class="pagehead pagehead--sm"><h1 class="h1"><span data-hero>ตะกร้าว่าง</span></h1></section>
  <section class="empty-big">${cat()}<p>ยังไม่มีของในตะกร้าเลย ไปเลือกของให้น้องก่อนนะ</p><a class="btn btn--pink" href="#shop"><span>ไปช้อปกัน →</span></a></section>`;
  const a = (user && user.address) || {};
  return `
<section class="pagehead pagehead--sm">
  <p class="kick">ชำระเงิน</p>
  <h1 class="h1"><span data-hero>เกือบ</span> <span data-hero class="hl">เสร็จแล้ว!</span></h1>
  <ol class="steps" aria-label="ขั้นตอน"><li class="done">ตะกร้า</li><li class="on">ที่อยู่ & ชำระเงิน</li><li>สำเร็จ</li></ol>
</section>
<section class="co">
  <form class="co__form" id="coForm" novalidate>
    ${demo}
    ${user ? `<p class="co__hi">👋 สวัสดี <b>${esc(user.name)}</b> ออเดอร์นี้จะบันทึกในบัญชีของคุณ</p>` : `<p class="co__hi">มีบัญชีอยู่แล้ว? <a href="#login?checkout">เข้าสู่ระบบ</a> เพื่อใช้ที่อยู่ที่บันทึกไว้ หรือสั่งแบบไม่สมัครก็ได้</p>`}
    <fieldset class="box"><legend><i>1</i> ที่อยู่จัดส่ง</legend>
      <div class="grid2">
        ${field("name", "ชื่อ–นามสกุล", 'autocomplete="name" required', a.name || (user && user.name) || "")}
        ${field("phone", "เบอร์โทร", 'type="tel" inputmode="tel" autocomplete="tel" placeholder="08x-xxx-xxxx" required', a.phone || (user && user.phone) || "")}
        ${user ? "" : field("email", "อีเมล (รับใบเสร็จ)", 'type="email" autocomplete="email"', "", true)}
        ${field("addr", "บ้านเลขที่ ถนน แขวง/ตำบล เขต/อำเภอ", 'autocomplete="street-address" required', a.addr || "", true)}
        <label class="fld"><span>จังหวัด</span><select id="prov" name="prov">${PROVINCES.map((p) => `<option${p === (a.prov || "กรุงเทพมหานคร") ? " selected" : ""}>${p}</option>`).join("")}</select></label>
        ${field("zip", "รหัสไปรษณีย์", 'inputmode="numeric" maxlength="5" autocomplete="postal-code" required', a.zip || "")}
        <label class="fld fld--full"><span>หมายเหตุถึงร้าน (ถ้ามี)</span><input id="note" name="note" placeholder="เช่น ฝากไว้กับ รปภ." /></label>
      </div>
      ${user ? `<label class="chk"><input type="checkbox" id="saveAddr" checked /> บันทึกที่อยู่นี้ไว้ใช้ครั้งหน้า</label>` : ""}
    </fieldset>
    <fieldset class="box"><legend><i>2</i> การจัดส่ง</legend>
      <div class="opts">${DELIVERY.map((d, i) => `<label class="optc"><input type="radio" name="deliv" value="${d.id}"${i ? "" : " checked"} /><span class="optc__b"><b>${d.name}</b><small>${d.note}</small></span><em>${d.pickup ? "ฟรี" : d.add ? "+" + baht(d.add) : T.ship ? baht(T.ship) : "ฟรี"}</em></label>`).join("")}</div>
      <label class="fld fld--full pickbr" id="pickBr" hidden><span>เลือกสาขาที่จะไปรับ</span><select id="branch" name="branch">${BRANCHES.map((b) => `<option value="${b.id}">${b.name} (${b.area}) · ${String(b.open[0]).padStart(2, "0")}:00–${b.open[1]}:00</option>`).join("")}</select></label>
    </fieldset>
    <fieldset class="box"><legend><i>3</i> วิธีชำระเงิน</legend>
      <div class="opts">${PAY.map((p, i) => `<label class="optc"><input type="radio" name="pay" value="${p.id}"${i ? "" : " checked"} /><span class="optc__i">${p.icon}</span><span class="optc__b"><b>${p.name}</b><small>${p.note}</small></span></label>`).join("")}</div>
      <div class="paynote" id="payNote"></div>
    </fieldset>
    <label class="chk"><input type="checkbox" id="agree" /> ฉันยอมรับ <a href="#promo" data-terms>เงื่อนไขการสั่งซื้อ</a> และเข้าใจว่านี่คือร้านทดลอง</label>
    <em class="fld__err" data-err="agree"></em>
  </form>
  <aside class="co__sum box">
    <h2>สรุปออเดอร์ <small>${items.reduce((a, i) => a + i.q, 0)} ชิ้น</small></h2>
    <ul class="olist">${lines(items)}</ul>
    <div class="co__code">${code ? `<span class="pchip used" style="--c:${(COUPONS.find((c) => c.code === code) || {}).c}"><b>${code}</b></span> ใช้โค้ดแล้ว` : `ยังไม่ได้ใช้โค้ด · <button type="button" class="linkb" data-opencart>ใส่โค้ดในตะกร้า</button>`}</div>
    <dl class="sum" id="coSum">${sumRows({ ...T, code })}</dl>
    <button class="btn btn--pink btn--block" form="coForm" type="submit" id="coSubmit"><span>ยืนยันสั่งซื้อ · <b id="coTotal">${baht(T.total)}</b></span></button>
    <p class="tiny">🔒 ร้านทดลอง ไม่มีการตัดเงินจริง</p>
  </aside>
</section>`;
};

/* ======================= ORDER RESULT ======================= */
export const orderPage = (o) => {
  if (!o) return `<section class="pagehead pagehead--sm"><h1 class="h1"><span data-hero>ไม่พบออเดอร์</span></h1></section><section class="empty-big">${dog()}<p>ลองดูในบัญชีของฉันนะ</p><a class="btn btn--pink" href="#account"><span>บัญชีของฉัน</span></a></section>`;
  const si = stIdx(o.status), pay = PAY.find((p) => p.id === o.pay) || PAY[0], deliv = DELIVERY.find((d) => d.id === o.deliv) || DELIVERY[0];
  return `
<section class="pagehead pagehead--sm ok">
  <div class="ok__burst" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="--i:${i};--c:${["#ffb3cb", "#ffe28a", "#a9e5cb", "#b4d9ff", "#d7c6ff"][i % 5]}">${paw()}</i>`).join("")}</div>
  <p class="kick">ออเดอร์ #${o.id}</p>
  <h1 class="h1"><span data-hero>${o.status === "pending" ? "อีกนิดเดียว!" : "สั่งซื้อสำเร็จ"}</span> <span data-hero class="hl">${o.status === "pending" ? "รอชำระเงิน" : "ขอบคุณนะ!"}</span></h1>
  <ol class="steps"><li class="done">ตะกร้า</li><li class="done">ที่อยู่ & ชำระเงิน</li><li class="${o.status === "pending" ? "on" : "done"}">สำเร็จ</li></ol>
</section>
<section class="od">
  <div class="od__main">
    ${o.status === "pending" ? `<div class="box pay-box">
      ${o.pay === "qr" ? `<div class="pay-box__qr">${mockQR(o.id)}<span class="pay-box__tag">ตัวอย่าง</span></div>` : `<div class="pay-box__bank"><p>ธนาคารตัวอย่าง</p><b>xxx-x-xxxxx-x</b><small>บจก. ออล อะเบาท์ เพ็ท (ตัวอย่าง)</small></div>`}
      <div><h2>ชำระ <b>${baht(o.total)}</b></h2><p>${o.pay === "qr" ? "สแกน QR ด้วยแอปธนาคาร" : "โอนแล้วแนบสลิปในบัญชีของฉัน"} ภายใน 24 ชม.</p>
      <p class="tiny">QR นี้เป็นภาพตัวอย่าง สแกนจ่ายจริงไม่ได้ ตอนเปิดร้านจริงจะสร้าง QR พร้อมเพย์ของร้านให้อัตโนมัติ</p>
      <button class="btn btn--ink" id="mockPaid" data-oid="${o.id}"><span>จำลองว่าชำระแล้ว ✓</span></button></div>
    </div>` : ""}
    <div class="box">
      <h2>สถานะออเดอร์</h2>
      <ol class="track" style="--p:${si / (STATUS.length - 1)}">${STATUS.map((s, i) => `<li class="${i < si ? "done" : i === si ? "on" : ""}"><span>${s.icon}</span><b>${s.th}</b></li>`).join("")}</ol>
      ${o.status !== "pending" && o.status !== "done" ? `<button class="linkb" id="mockNext" data-oid="${o.id}">จำลองสถานะถัดไป →</button>` : ""}
    </div>
    <div class="box od__info">
      <div><h3>${o.branch ? "ผู้รับ" : "จัดส่งถึง"}</h3><p><b>${esc(o.addr.name)}</b> · ${esc(o.addr.phone)}<br />${o.branch ? `รับที่ <b>${esc((BRANCHES.find((b) => b.id === o.branch) || {}).name || "")}</b>` : `${esc(o.addr.addr)} ${esc(o.addr.prov)} ${esc(o.addr.zip)}`}</p>${o.note ? `<p class="tiny">หมายเหตุ: ${esc(o.note)}</p>` : ""}</div>
      <div><h3>การจัดส่ง</h3><p>${deliv.name} · ${deliv.note}</p></div>
      <div><h3>ชำระด้วย</h3><p>${pay.icon} ${pay.name}</p></div>
      <div><h3>วันที่สั่ง</h3><p>${new Date(o.at).toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" })}</p></div>
    </div>
  </div>
  <aside class="box co__sum">
    <h2>รายการสินค้า</h2>
    <ul class="olist">${lines(o.items)}</ul>
    <dl class="sum">${sumRows(o.T, o.extra, o.extraLabel)}</dl>
    <div class="od__cta"><a class="btn btn--pink btn--block" href="#shop"><span>ช้อปต่อ</span></a><a class="btn btn--line btn--block" href="#account"><span>ดูออเดอร์ทั้งหมด</span></a></div>
  </aside>
</section>`;
};

/* ======================= LOGIN / SIGNUP ======================= */
export const auth = (mode, next = "") => {
  const up = mode === "signup";
  return `
<section class="auth">
  <div class="auth__art" aria-hidden="true">
    ${tape("#ffe28a", -10)}
    <div class="auth__pets">${up ? dog("#fff6e9", "#c9803f", "#ffb3cb") : cat("#ffcc99", "#e08a3c", "#a9e5cb")}</div>
    <h2>${up ? "เป็นสมาชิก<br/>รับ ฿100 ทันที" : "ยินดีต้อนรับ<br/>กลับมานะ!"}</h2>
    <ul>${["เก็บที่อยู่ไว้ สั่งครั้งหน้าเร็วขึ้น", "ดูสถานะออเดอร์ได้ตลอด", "บันทึกของที่ชอบไว้ในรายการโปรด", "รับโค้ดลับเฉพาะสมาชิก"].map((t) => `<li>${t}</li>`).join("")}</ul>
    <div class="auth__stk">${sticker(up ? "฿100" : "HI!", up ? "#ffb3cb" : "#ffe28a", 12)}</div>
  </div>
  <form class="auth__form box" id="authForm" data-mode="${mode}" data-next="${esc(next)}" novalidate>
    <div class="auth__tabs" role="tablist"><a href="#login${next ? "?" + next : ""}" class="${up ? "" : "on"}" role="tab" aria-selected="${!up}">เข้าสู่ระบบ</a><a href="#signup${next ? "?" + next : ""}" class="${up ? "on" : ""}" role="tab" aria-selected="${up}">สมัครสมาชิก</a></div>
    <h1 class="auth__h"><span data-hero>${up ? "สมัครสมาชิก" : "เข้าสู่ระบบ"}</span></h1>
    ${up ? field("name", "ชื่อเล่น หรือ ชื่อ–นามสกุล", 'autocomplete="name" required', "", true) : ""}
    ${field("phone", "เบอร์โทร", 'type="tel" inputmode="tel" autocomplete="tel" placeholder="08x-xxx-xxxx" required', "", true)}
    ${up ? field("email", "อีเมล <small>(ไม่บังคับ)</small>", 'type="email" autocomplete="email" placeholder="ไว้รับใบเสร็จและโปร"', "", true) : ""}
    <label class="fld fld--full"><span>รหัสผ่าน</span><span class="pw"><input id="pw" name="pw" type="password" autocomplete="${up ? "new-password" : "current-password"}" required /><button type="button" class="pw__eye" data-eye aria-label="แสดงรหัสผ่าน">👁</button></span><em class="fld__err" data-err="pw"></em></label>
    ${up ? `<div class="pwmeter" aria-hidden="true"><i id="pwBar"></i></div><p class="pwtip" id="pwTip" aria-live="polite">ตั้งได้ตามสะดวก ยาวขึ้นและผสมตัวอักษรจะปลอดภัยขึ้น</p>
    <label class="chk"><input type="checkbox" id="agree" /> <span>ยอมรับ <a href="#terms">ข้อกำหนด</a> และ <a href="#privacy">นโยบายความเป็นส่วนตัว</a></span></label><em class="fld__err" data-err="agree"></em>
    <label class="chk"><input type="checkbox" id="news" /> รับโปรและโค้ดลับทาง SMS / อีเมล</label>` : `<div class="auth__row"><label class="chk"><input type="checkbox" checked /> จำฉันไว้</label><button type="button" class="linkb" data-forgot>ลืมรหัสผ่าน?</button></div>`}
    <button class="btn btn--pink btn--block" type="submit"><span>${up ? "สมัครเลย รับ ฿100" : "เข้าสู่ระบบ"}</span></button>
    <div class="auth__or"><span>หรือ</span></div>
    <div class="auth__social"><button type="button" class="btn btn--line btn--block" data-social="LINE"><span><b class="line-dot">L</b> ต่อด้วย LINE</span></button><button type="button" class="btn btn--line btn--block" data-social="Google"><span><b class="g-dot">G</b> ต่อด้วย Google</span></button></div>
    ${demo}
  </form>
</section>`;
};

/* ======================= ACCOUNT ======================= */
export const account = (user, orders, wish, tab = "orders") => {
  const T = [["orders", "ออเดอร์ของฉัน", "📦"], ["wish", "รายการโปรด", "♥"], ["addr", "ที่อยู่ & ข้อมูล", "🏠"]];
  const a = (user && user.address) || {};
  const body = tab === "wish"
    ? (wish.length ? `<div class="grid grid--3">${wish.map((id) => byId(id)).filter(Boolean).map(card).join("")}</div>` : `<div class="empty-big">${cat()}<p>ยังไม่มีของในรายการโปรด กด ♥ ที่สินค้าเพื่อเก็บไว้ดูทีหลัง</p><a class="btn btn--pink" href="#shop"><span>ไปดูสินค้า</span></a></div>`)
    : tab === "addr"
      ? (user ? `<form class="box" id="addrForm" novalidate><div class="grid2">
          ${field("name", "ชื่อผู้รับ", 'autocomplete="name"', a.name || user.name)}
          ${field("phone", "เบอร์โทร", 'type="tel" autocomplete="tel"', a.phone || user.phone)}
          ${field("addr", "ที่อยู่", 'autocomplete="street-address"', a.addr || "", true)}
          <label class="fld"><span>จังหวัด</span><select id="prov">${PROVINCES.map((p) => `<option${p === (a.prov || "กรุงเทพมหานคร") ? " selected" : ""}>${p}</option>`).join("")}</select></label>
          ${field("zip", "รหัสไปรษณีย์", 'inputmode="numeric" maxlength="5"', a.zip || "")}
        </div><button class="btn btn--ink" type="submit"><span>บันทึก</span></button></form>` : `<div class="empty-big">${dog()}<p>เข้าสู่ระบบเพื่อบันทึกที่อยู่ไว้ใช้ครั้งหน้า</p><a class="btn btn--pink" href="#login?account"><span>เข้าสู่ระบบ</span></a></div>`)
      : (orders.length ? `<div class="orders">${orders.map((o) => { const s = STATUS[stIdx(o.status)]; return `<a class="orow box" href="#order-${o.id}">
          <span class="orow__imgs">${o.items.slice(0, 3).map((i) => { const p = byId(i.id); return p ? `<i style="--c:${p.c}">${productArt(p)}</i>` : ""; }).join("")}</span>
          <span class="orow__t"><b>#${o.id}</b><small>${new Date(o.at).toLocaleDateString("th-TH", { dateStyle: "medium" })} · ${o.items.reduce((a, i) => a + i.q, 0)} ชิ้น</small></span>
          <span class="orow__s st--${o.status}">${s.icon} ${s.th}</span><b class="orow__p">${baht(o.total)}</b></a>`; }).join("")}</div>`
        : `<div class="empty-big">${dog()}<p>ยังไม่มีออเดอร์ ลองสั่งของให้น้องดูสิ</p><a class="btn btn--pink" href="#shop"><span>ไปช้อปกัน</span></a></div>`);
  return `
${user ? profileHead(user, orders, wish) : `<section class="pagehead pagehead--sm acct__head">
  <div class="acct__me">
    <span class="acct__av">${user ? esc(user.name.slice(0, 1).toUpperCase()) : paw()}</span>
    <div><p class="kick">${user ? "สมาชิก AllAboutPet" : "ผู้มาเยือน"}</p><h1 class="h1"><span data-hero>${user ? `สวัสดี ${esc(user.name)}` : "บัญชีของฉัน"}</span></h1>
    ${user ? `<p class="acct__mail">${esc(user.phone)}${user.email ? " · " + esc(user.email) : ""} · <button class="linkb" id="logout">ออกจากระบบ</button></p>` : `<p class="acct__mail">เข้าสู่ระบบเพื่อเก็บออเดอร์และที่อยู่ไว้ในบัญชี</p><div class="hero__cta"><a class="btn btn--pink btn--sm" href="#login?account"><span>เข้าสู่ระบบ</span></a><a class="btn btn--line btn--sm" href="#signup?account"><span>สมัครสมาชิก รับ ฿100</span></a></div>`}</div>
  </div>
  <div class="acct__stats"><div><b>${orders.length}</b><span>ออเดอร์</span></div><div><b>${wish.length}</b><span>ของที่ชอบ</span></div><div><b>${baht(orders.reduce((a, o) => a + o.total, 0))}</b><span>ยอดสั่งซื้อ</span></div></div>
</section>
`}
<section class="acct">
  <nav class="ptabs" aria-label="เมนูบัญชี">${T.map(([id, t, ic]) => `<a class="ptab${tab === id ? " on" : ""}" href="#account${id === "orders" ? "" : "-" + id}"${tab === id ? ' aria-current="page"' : ""}><i aria-hidden="true">${ic}</i><span>${t}</span></a>`).join("")}</nav>
  <div class="acct__body">${body}</div>
  <p class="demo">🧪 โหมดทดลอง ข้อมูลบัญชี ออเดอร์ และรายการโปรด เก็บไว้ในเบราว์เซอร์นี้เท่านั้น</p>
</section>`;
};
