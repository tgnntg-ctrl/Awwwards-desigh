/* Customer profile, Instagram-style: photo, bio, links, "into lately", pet highlights, theme colour.
   Demo only: everything (photos included, resized small) is stored in this browser's localStorage. */
import { PRODUCTS, byId, baht } from "./data.js";
import * as store from "./store.js";
import { productArt, tape, dog, cat, sticker } from "./toon.js";

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const THEMES = [["#b4d9ff", "ฟ้า"], ["#ffb3cb", "ชมพู"], ["#ffe28a", "เหลือง"], ["#a9e5cb", "มิ้นต์"], ["#d7c6ff", "ม่วง"], ["#ffcc99", "พีช"]];
const PET_C = ["#ffe28a", "#b4d9ff", "#ffb3cb", "#a9e5cb", "#d7c6ff", "#ffcc99"];
export const PET_EMOJI = ["🐶", "🐱", "🐰", "🐹", "🐦", "🐠", "🐢", "🦜"];
const KINDS = [["dog", "น้องหมา"], ["cat", "น้องแมว"], ["other", "อื่น ๆ"]];
const BIO_MAX = 150;

export const prof = (u) => ({ bio: "", line: "", ig: "", fb: "", mood: "", fav: "", avatar: "", theme: THEMES[0][0], pets: [], ...((u && u.profile) || {}) });
const tierOf = (spent) => (spent >= 5000 ? "แฟนพันธุ์แท้ 💎" : spent >= 1000 ? "ขาประจำ ⭐" : "สมาชิกใหม่ 🌱");
export function petAge(bday) {
  if (!bday) return "";
  const [y, m] = bday.split("-").map(Number); if (!y || !m) return "";
  const now = new Date(); const mo = (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m);
  if (mo < 0) return "";
  if (mo < 1) return "เพิ่งเกิด";
  return mo < 12 ? `${mo} เดือน` : `${Math.floor(mo / 12)} ปี${mo % 12 ? ` ${mo % 12} เดือน` : ""}`;
}
const ic = {
  line: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 4C7 4 3 7.2 3 11.2c0 3.5 3.1 6.5 7.3 7.1l-.6 2.2c-.1.4.3.7.7.5l3.4-2.4c4.1-.6 7.2-3.6 7.2-7.4C21 7.2 17 4 12 4z"/></svg>`,
  ig: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".8" fill="currentColor"/></svg>`,
  fb: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8.5"/><path d="M13.2 20.4v-6.8h2.2l.3-2.6h-2.5V9.5c0-.8.3-1.3 1.3-1.3h1.3V5.9a17 17 0 0 0-2-.1c-2 0-3.2 1.2-3.2 3.3V11H8.5v2.6h2.1v6.8"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 20s-7-4.4-8.6-8.6C2.2 8.3 4 5 7.3 5c1.9 0 3.3 1.1 4.7 2.8C13.4 6.1 14.8 5 16.7 5 20 5 21.8 8.3 20.6 11.4 19 15.6 12 20 12 20z"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
  out: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10"/></svg>`,
  cam: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.5"/></svg>`,
};
const avatar = (u, P) => (P.avatar ? `<img src="${P.avatar}" alt="รูปโปรไฟล์ของ ${esc(u.name)}" />` : `<b>${esc((u.name || "?").slice(0, 1).toUpperCase())}</b>`);
const petFace = (p) => (p.photo ? `<img src="${p.photo}" alt="" />` : `<em>${p.emoji || "🐾"}</em>`);

export const profileHead = (u, orders, wish) => {
  const P = prof(u), spent = orders.reduce((a, o) => a + o.total, 0), fav = byId(P.fav);
  const chips = [
    P.line && `<span class="pst" style="--c:#c8f0d8;--r:-2deg">${ic.line}<span>${esc(P.line)}</span></span>`,
    P.ig && `<span class="pst" style="--c:#ffd6e4;--r:1.5deg">${ic.ig}<span>${esc(P.ig)}</span></span>`,
    P.fb && `<span class="pst" style="--c:#d6e8ff;--r:-1deg">${ic.fb}<span>${esc(P.fb)}</span></span>`,
  ].filter(Boolean);
  const into = P.mood || fav;
  return `
<section class="prof" style="--pc:${esc(P.theme)}">
  <div class="prof__card">
    <div class="prof__grid">
      <div class="prof__pol">
        ${tape("#ffe28a", -7)}
        <button class="prof__photo" data-prof-edit aria-label="เปลี่ยนรูปโปรไฟล์">${avatar(u, P)}<i class="prof__cam">${ic.cam}</i></button>
        <p class="prof__cap">${P.pets.length ? `ทาสของ ${esc(P.pets.map((p) => p.name).slice(0, 2).join(" & "))}` : "ทาสน้อง ๆ"} ♥</p>
      </div>
      <div class="prof__info">
        <p class="kick">บัตรสมาชิก · ${tierOf(spent)}</p>
        <h1 class="prof__name"><span data-hero>${esc(u.name)}</span></h1>
        ${P.bio ? `<p class="prof__note">${esc(P.bio)}</p>` : `<button class="prof__note prof__note--empty" data-prof-edit>✎ เขียนอะไรเกี่ยวกับคุณกับน้อง ๆ หน่อย…</button>`}
        ${chips.length ? `<div class="prof__chips">${chips.join("")}</div>` : ""}
        ${into ? `${fav ? `<a class="prof__into" href="#product-${fav.id}" style="--c:${fav.c}">` : `<p class="prof__into" style="--c:#ffe28a">`}<em>กำลังอินช่วงนี้</em><b>${esc(P.mood || fav.name)}</b>${fav ? `<span class="prof__into-art">${productArt(fav)}</span></a>` : "</p>"}` : ""}
        <div class="prof__btns">
          <button class="btn btn--ink btn--sm" data-prof-edit><span>แก้ไขโปรไฟล์</span></button>
          <button class="btn btn--line btn--sm" data-prof-share><span>แชร์การ์ด</span></button>
          <button class="linkb prof__out" id="logout">ออกจากระบบ</button>
        </div>
      </div>
    </div>
    <div class="prof__stats">
      <a href="#account" style="--c:#ffe28a;--r:-2deg"><b>${orders.length}</b><span>ออเดอร์</span></a>
      <a href="#account-wish" style="--c:#ffb3cb;--r:1.5deg"><b>${wish.length}</b><span>ของที่ชอบ</span></a>
      <span style="--c:#a9e5cb;--r:-1deg"><b>${P.pets.length}</b><span>น้อง ๆ</span></span>
      <span style="--c:#b4d9ff;--r:2deg"><b>${baht(spent)}</b><span>ยอดช้อป</span></span>
    </div>
  </div>
  <div class="prof__petsec">
    <h2 class="h3">น้อง ๆ ใน<span class="hl">บ้าน</span></h2>
    <div class="prof__pets" data-lenis-prevent>
      ${P.pets.map((p, i) => `<button class="ppet" data-pet="${p.id}" style="--c:${p.c};--r:${[-2.5, 2, -1.5, 2.5][i % 4]}deg">${tape(["#ffb3cb", "#a9e5cb", "#b4d9ff", "#ffe28a"][i % 4], [6, -5, 4, -6][i % 4])}<span class="ppet__face">${petFace(p)}</span><b>${esc(p.name)}</b><small>${p.kind === "cat" ? "น้องแมว" : p.kind === "dog" ? "น้องหมา" : "น้อง"}${petAge(p.bday) ? " · " + petAge(p.bday) : ""}</small>${p.note ? `<em>${esc(p.note)}</em>` : ""}</button>`).join("")}
      <button class="ppet ppet--new" data-pet-new><span class="ppet__face">${ic.plus}</span><b>เพิ่มน้อง</b><small>ใส่รูป ชื่อ วันเกิด</small></button>
    </div>
  </div>
</section>
${profModal(u, P)}
<div class="pmodal" id="petModal" hidden></div>`;
};

const profModal = (u, P) => `
<div class="pmodal" id="profModal" hidden>
  <div class="pmodal__bg" data-pm-close></div>
  <form class="pmodal__box" id="profForm" role="dialog" aria-modal="true" aria-labelledby="pfTitle" novalidate data-lenis-prevent>
    <div class="pmodal__head"><h2 id="pfTitle">แต่งโปรไฟล์ ✎</h2><button type="button" class="pmodal__x" data-pm-close aria-label="ปิด">×</button></div>
    <div class="pf__photo">
      <span class="prof__photo prof__photo--sm" id="pfPreview">${avatar(u, P)}</span>
      <div><label class="btn btn--line btn--sm pf__up">${ic.cam}<span>เปลี่ยนรูป</span><input type="file" id="pfPhoto" accept="image/*" hidden /></label>
      <button type="button" class="linkb" id="pfRm"${P.avatar ? "" : " hidden"}>ลบรูป</button><p class="tiny">รูปถูกย่อและเก็บไว้ในเครื่องนี้เท่านั้น</p></div>
    </div>
    <label class="fld fld--full"><span>ชื่อที่แสดง</span><input id="pfName" maxlength="40" value="${esc(u.name)}" /><em class="fld__err" data-err="pfName"></em></label>
    <label class="fld fld--full"><span>ไบโอ <small id="pfBioN">${P.bio.length}/${BIO_MAX}</small></span><textarea id="pfBio" rows="3" maxlength="${BIO_MAX}" placeholder="ทาสหมาสองตัว ชอบพาไปเที่ยวคาเฟ่ ☕🐶">${esc(P.bio)}</textarea></label>
    <div class="pf__grid">
      <label class="fld"><span>LINE ID</span><input id="pfLine" maxlength="30" value="${esc(P.line)}" placeholder="@yourline" /></label>
      <label class="fld"><span>Instagram</span><input id="pfIg" maxlength="30" value="${esc(P.ig)}" placeholder="yourname" /></label>
      <label class="fld fld--full"><span>Facebook</span><input id="pfFb" maxlength="50" value="${esc(P.fb)}" placeholder="ชื่อเพจหรือโปรไฟล์" /></label>
    </div>
    <label class="fld fld--full"><span>กำลังอินช่วงนี้</span><input id="pfMood" maxlength="40" value="${esc(P.mood)}" placeholder="พาน้องไปว่ายน้ำ, ขนมใหม่..." /></label>
    <label class="fld fld--full"><span>ของชิ้นโปรดของน้อง</span><select id="pfFav"><option value="">— ไม่เลือก —</option>${PRODUCTS.map((p) => `<option value="${p.id}"${P.fav === p.id ? " selected" : ""}>${p.name} · ${p.th}</option>`).join("")}</select></label>
    <fieldset class="pf__themes"><legend>สีพื้นหลังโปรไฟล์</legend>${THEMES.map(([c, t]) => `<label style="--c:${c}"><input type="radio" name="pfTheme" value="${c}"${P.theme === c ? " checked" : ""} /><span aria-hidden="true"></span><small>${t}</small></label>`).join("")}</fieldset>
    <div class="pmodal__acts"><button type="button" class="btn btn--line" data-pm-close><span>ยกเลิก</span></button><button class="btn btn--pink" type="submit"><span>บันทึก</span></button></div>
  </form>
</div>`;

export const petForm = (p) => {
  const isNew = !p; p = p || { name: "", kind: "dog", emoji: "🐶", bday: "", note: "", photo: "" };
  return `
  <div class="pmodal__bg" data-pm-close></div>
  <form class="pmodal__box" id="petForm" role="dialog" aria-modal="true" aria-labelledby="ptTitle" novalidate data-lenis-prevent data-id="${p.id || ""}">
    <div class="pmodal__head"><h2 id="ptTitle">${isNew ? "เพิ่มน้องในบ้าน 🐾" : esc(p.name)}</h2><button type="button" class="pmodal__x" data-pm-close aria-label="ปิด">×</button></div>
    ${!isNew && petAge(p.bday) ? `<p class="pt__age">อายุ ${petAge(p.bday)} · <a href="#shop-${p.kind === "cat" ? "cat" : p.kind === "dog" ? "dog" : "toy"}">ดูของที่เหมาะกับ${esc(p.name)}</a></p>` : ""}
    <div class="pf__photo">
      <span class="ppet__face ppet__face--big" id="ptPreview" style="--c:${p.c || PET_C[0]}">${petFace(p)}</span>
      <div><label class="btn btn--line btn--sm pf__up">${ic.cam}<span>ใส่รูปน้อง</span><input type="file" id="ptPhoto" accept="image/*" hidden /></label>
      <button type="button" class="linkb" id="ptRm"${p.photo ? "" : " hidden"}>ใช้อีโมจิแทน</button></div>
    </div>
    <div class="pt__emoji" role="radiogroup" aria-label="อีโมจิของน้อง">${PET_EMOJI.map((e) => `<button type="button" role="radio" aria-checked="${p.emoji === e}" class="${p.emoji === e ? "on" : ""}" data-emoji="${e}">${e}</button>`).join("")}</div>
    <label class="fld fld--full"><span>ชื่อน้อง</span><input id="ptName" maxlength="20" value="${esc(p.name)}" placeholder="เช่น ข้าวปั้น" /><em class="fld__err" data-err="ptName"></em></label>
    <div class="pf__grid">
      <label class="fld"><span>เป็น</span><select id="ptKind">${KINDS.map(([k, t]) => `<option value="${k}"${p.kind === k ? " selected" : ""}>${t}</option>`).join("")}</select></label>
      <label class="fld"><span>เดือน/ปีเกิด <small>(ไม่บังคับ)</small></span><input id="ptBday" type="month" value="${esc(p.bday)}" /></label>
    </div>
    <label class="fld fld--full"><span>โน้ต <small>(แพ้อะไร ชอบอะไร)</small></span><input id="ptNote" maxlength="60" value="${esc(p.note)}" placeholder="แพ้ไก่ ชอบขนมปลา" /></label>
    <div class="pmodal__acts"><button type="button" class="btn btn--line" data-pm-close><span>ยกเลิก</span></button><button class="btn btn--pink" type="submit"><span>${isNew ? "เพิ่มน้อง" : "บันทึก"}</span></button></div>
    ${isNew ? "" : `<button type="button" class="pt__del" id="ptDel">ลบ${esc(p.name)}ออกจากโปรไฟล์</button>`}
  </form>`;
};

/* square-crop and shrink an image file to a small JPEG data URL */
function readImg(file, size) {
  return new Promise((res, rej) => {
    if (!file || !/^image\//.test(file.type)) return rej(new Error("type"));
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height), c = document.createElement("canvas");
      c.width = c.height = size;
      c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("load")); };
    img.src = url;
  });
}

export function initProfile({ $, $$, toast, refresh, lenis }) {
  const u = store.currentUser(); if (!u || !$(".prof")) return;
  const save = (patch) => { const cur = store.currentUser(); store.updateUser({ profile: { ...prof(cur), ...patch } }); };
  let open = null, back = null;
  const show = (m) => { back = document.activeElement; open = m; m.hidden = false; document.body.classList.add("pm-open"); lenis.stop(); requestAnimationFrame(() => { m.classList.add("on"); const f = $("input:not([type=file]):not([type=radio]), textarea", m); f && f.focus({ preventScroll: true }); }); };
  const hide = () => { if (!open) return; const m = open; open = null; m.classList.remove("on"); document.body.classList.remove("pm-open"); lenis.start(); setTimeout(() => { m.hidden = true; }, 250); if (back && document.contains(back)) back.focus({ preventScroll: true }); };
  const onKey = (e) => { if (e.key === "Escape" && open) hide(); };
  addEventListener("keydown", onKey);

  /* ---- edit profile ---- */
  const pm = $("#profModal"), pf = $("#profForm");
  let photo = prof(u).avatar;
  $$("[data-prof-edit]").forEach((b) => b.addEventListener("click", () => show(pm)));
  pm.addEventListener("click", (e) => { if (e.target.closest("[data-pm-close]")) hide(); });
  $("#pfBio").addEventListener("input", (e) => { $("#pfBioN").textContent = `${e.target.value.length}/${BIO_MAX}`; });
  $$('input[name="pfTheme"]', pf).forEach((r) => r.addEventListener("change", () => $(".prof").style.setProperty("--pc", r.value)));
  $("#pfPhoto").addEventListener("change", async (e) => {
    try { photo = await readImg(e.target.files[0], 320); $("#pfPreview").innerHTML = `<img src="${photo}" alt="" />`; $("#pfRm").hidden = false; }
    catch { toast("เปิดรูปนี้ไม่ได้ ลองไฟล์ JPG หรือ PNG นะ"); }
    e.target.value = "";
  });
  $("#pfRm").addEventListener("click", () => { photo = ""; $("#pfPreview").innerHTML = `<b>${esc(u.name.slice(0, 1).toUpperCase())}</b>`; $("#pfRm").hidden = true; });
  pf.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = (id) => $("#" + id, pf).value.trim();
    if (!v("pfName")) { $('[data-err="pfName"]', pf).textContent = "ใส่ชื่อด้วยนะ"; $("#pfName").focus(); return; }
    store.updateUser({ name: v("pfName") });
    save({ avatar: photo, bio: v("pfBio"), line: v("pfLine"), ig: v("pfIg").replace(/^@/, ""), fb: v("pfFb"), mood: v("pfMood"), fav: v("pfFav"), theme: ($('input[name="pfTheme"]:checked', pf) || {}).value || THEMES[0][0] });
    hide(); toast("บันทึกโปรไฟล์แล้ว ✓"); setTimeout(refresh, 260);
  });

  /* ---- pets ---- */
  const tm = $("#petModal");
  const openPet = (id) => {
    const P = prof(store.currentUser()), pet = id ? P.pets.find((x) => x.id === id) : null;
    tm.innerHTML = petForm(pet); show(tm);
    const f = $("#petForm", tm); let ph = pet ? pet.photo : "", em = pet ? pet.emoji : "🐶";
    const face = () => { $("#ptPreview", tm).innerHTML = ph ? `<img src="${ph}" alt="" />` : `<em>${em}</em>`; $("#ptRm", tm).hidden = !ph; };
    $$("[data-emoji]", f).forEach((b) => b.addEventListener("click", () => { em = b.dataset.emoji; ph = ""; $$("[data-emoji]", f).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", String(x === b)); }); face(); }));
    $("#ptKind", f).addEventListener("change", (e) => { if (!ph && (em === "🐶" || em === "🐱")) { em = e.target.value === "cat" ? "🐱" : e.target.value === "dog" ? "🐶" : em; face(); } });
    $("#ptPhoto", f).addEventListener("change", async (e) => { try { ph = await readImg(e.target.files[0], 240); face(); } catch { toast("เปิดรูปนี้ไม่ได้ ลองไฟล์ JPG หรือ PNG นะ"); } e.target.value = ""; });
    $("#ptRm", f).addEventListener("click", () => { ph = ""; face(); });
    const del = $("#ptDel", f);
    if (del) del.addEventListener("click", () => { save({ pets: prof(store.currentUser()).pets.filter((x) => x.id !== id) }); hide(); toast("ลบออกจากโปรไฟล์แล้ว"); setTimeout(refresh, 260); });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#ptName", f).value.trim();
      if (!name) { $('[data-err="ptName"]', f).textContent = "น้องชื่ออะไรเอ่ย"; $("#ptName", f).focus(); return; }
      const pets = prof(store.currentUser()).pets;
      const data = { name, kind: $("#ptKind", f).value, bday: $("#ptBday", f).value, note: $("#ptNote", f).value.trim(), photo: ph, emoji: em };
      if (pet) Object.assign(pets.find((x) => x.id === id), data);
      else pets.push({ id: "p" + Date.now().toString(36), c: PET_C[pets.length % PET_C.length], ...data });
      save({ pets: [...pets] }); hide(); toast(pet ? "บันทึกแล้ว ✓" : `ยินดีต้อนรับ ${name} 🐾`); setTimeout(refresh, 260);
    });
  };
  tm.addEventListener("click", (e) => { if (e.target.closest("[data-pm-close]")) hide(); });
  $$("[data-pet-new]").forEach((b) => b.addEventListener("click", () => openPet(null)));
  $$("[data-pet]").forEach((b) => b.addEventListener("click", () => openPet(b.dataset.pet)));

  /* ---- share ---- */
  const sh = $("[data-prof-share]");
  if (sh) sh.addEventListener("click", async () => {
    const P = prof(store.currentUser()), cu = store.currentUser();
    const text = [`${cu.name} · AllAboutPet 🐾`, P.bio, P.pets.length ? "น้อง ๆ: " + P.pets.map((p) => `${p.emoji || "🐾"} ${p.name}`).join(", ") : ""].filter(Boolean).join("\n");
    try { if (navigator.share) { await navigator.share({ title: "โปรไฟล์ AllAboutPet", text }); return; } } catch (err) { if (err && err.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(text); toast("คัดลอกการ์ดโปรไฟล์แล้ว ✓ ไปวางใน LINE หรือ IG ได้เลย"); }
    catch { toast("เบราว์เซอร์นี้ไม่ให้คัดลอก ลองกดค้างที่ชื่อเพื่อคัดลอกเองนะ"); }
  });
  return () => { removeEventListener("keydown", onKey); document.body.classList.remove("pm-open"); };
}

/* visitors who have not signed up yet: a member pitch with a preview of the card they get */
export const guestHead = (orders, wish) => `
<section class="ghero">
  <div class="ghero__l">
    <p class="kick">บัญชีของฉัน</p>
    <h1 class="ghero__h"><span data-hero>บัตรสมาชิก</span><br /><span data-hero>ของคุณกับ<span class="hl">น้อง</span></span></h1>
    <p class="ghero__lede">สมัครด้วยเบอร์โทร ไม่ถึงนาที รับโค้ดลด ฿100 ทันที</p>
    <ol class="ghero__list">
      <li><em>01</em><b>ติดตามออเดอร์</b><span>ดูสถานะการจัดส่งได้ตลอด</span></li>
      <li><em>02</em><b>เก็บที่อยู่ไว้</b><span>สั่งครั้งหน้าไม่ต้องกรอกใหม่</span></li>
      <li><em>03</em><b>โปรไฟล์น้อง ๆ</b><span>ใส่รูป วันเกิด และของที่น้องชอบ</span></li>
      <li><em>04</em><b>แต่งบัตรของคุณ</b><span>รูป ไบโอ สีพื้นหลัง ตามใจ</span></li>
    </ol>
    <div class="ghero__cta"><a class="btn btn--pink" href="#signup?account"><span>สมัครสมาชิก รับ ฿100</span></a><a class="btn btn--line" href="#login?account"><span>เข้าสู่ระบบ</span></a></div>
    ${orders.length ? `<p class="ghero__note">📦 มี ${orders.length} ออเดอร์ที่สั่งไว้ในเครื่องนี้ สมัครหรือเข้าสู่ระบบแล้วจะย้ายเข้าบัญชีให้อัตโนมัติ</p>` : ""}
    <p class="ghero__demo">🧪 โหมดทดลอง ข้อมูลเก็บไว้ในเบราว์เซอร์นี้เท่านั้น</p>
  </div>
  <div class="ghero__r" aria-hidden="true">
    <div class="ghero__card">
      <div class="ghero__pol">${tape("#ffe28a", -7)}<span class="ghero__ph">${dog("#fff6e9", "#c9803f", "#ffb3cb")}</span><i>ทาสของ ส้มโอ ♥</i></div>
      <div class="ghero__meta"><span class="ghero__k">บัตรสมาชิก · สมาชิกใหม่ 🌱</span><b>ชื่อของคุณ</b><span class="ghero__lines"><i></i><i></i></span>
        <div class="ghero__tix"><span style="--c:#ffe28a;--r:-3deg"><b>${orders.length}</b>ออเดอร์</span><span style="--c:#ffb3cb;--r:2deg"><b>${wish.length}</b>ของที่ชอบ</span><span style="--c:#a9e5cb;--r:-1.5deg"><b>1</b>น้อง ๆ</span></div></div>
    </div>
    <div class="ghero__pet">${tape("#a9e5cb", 6)}<span class="ghero__ph" style="background:#ffcc99">${cat("#ffcc99", "#e08a3c", "#a9e5cb")}</span><b>ข้าวปั้น</b><small>น้องแมว · 2 ปี</small></div>
    <div class="ghero__stk">${sticker("฿100", "#ffb3cb", 12)}</div>
  </div>
</section>`;
