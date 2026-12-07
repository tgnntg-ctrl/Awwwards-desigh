/* ---------- my profile: dark warm screen in a phone frame (full screen on phones), glass buttons,
   hero = the customer's own photo or GIF. Front-end only: stored in this browser. */
import { PRODUCTS, byId, brandOf } from './data.js';
import { thumb } from './gl.js';
import { RM, esc, toast } from './main.js';
import { me, logout, firstName, fmtPhone } from './auth.js';

const GIF_MAX = 1.5 * 1024 * 1024, IMG_MAX = 12 * 1024 * 1024, SIDE = 900;
const profKey = ph => 'aap-prof-' + ph, avaKey = ph => 'aap-ava-' + ph;
const load = ph => { try { return JSON.parse(localStorage.getItem(profKey(ph))) || {}; } catch { return {}; } };
const seedOf = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 100003; return h; };

const laurel = flip => { let leaves = ''; for (let i = 0; i < 7; i++) { const t = i / 6, a = -70 + t * 120;
    leaves += `<ellipse cx="${(46 - t * 22 + Math.sin(t * 3) * 6).toFixed(1)}" cy="${(88 - t * 74).toFixed(1)}" rx="5" ry="11" transform="rotate(${(-40 + t * 30).toFixed(0)} ${(46 - t * 22 + Math.sin(t * 3) * 6).toFixed(1)} ${(88 - t * 74).toFixed(1)})"/><ellipse cx="${(58 - t * 20 + Math.sin(t * 3) * 6).toFixed(1)}" cy="${(80 - t * 70).toFixed(1)}" rx="4.5" ry="10" transform="rotate(${(40 - t * 10).toFixed(0)} ${(58 - t * 20 + Math.sin(t * 3) * 6).toFixed(1)} ${(80 - t * 70).toFixed(1)})"/>`; }
  return `<svg class="pf__laurel ${flip ? 'r' : 'l'}" viewBox="0 0 80 100" aria-hidden="true"><path d="M52 98C30 80 24 48 40 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><g fill="currentColor">${leaves}</g></svg>`; };

const ACH = [['สมาชิกใหม่', 'สมัครสมาชิกแล้ว'], ['นักชิม', 'ลองครบ 3 สูตร'], ['ขาประจำ', 'สั่งติดกัน 3 เดือน'], ['สายประหยัด', 'ใช้โค้ดครั้งแรก'], ['เพื่อนซี้สาขา', 'แวะร้าน 2 สาขา'], ['ขนมไม่ขาด', 'ซื้อขนม 10 ซอง']];

/* liquid glass: displacement map from a rounded-rect SDF, applied as an SVG backdrop filter (Chromium only) */
let gid = 0;
function liquid(root) {
  const ok = /Chrome\//.test(navigator.userAgent) && CSS.supports('backdrop-filter', 'blur(1px)');
  if (!ok) return;
  const svgNS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.style.position = 'absolute'; root.appendChild(svg);
  root.querySelectorAll('[data-liquid]').forEach(el => {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight); if (!w || !h) return;
    const r = Math.min(parseFloat(getComputedStyle(el).borderRadius) || 0, h / 2, w / 2), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const c = cv.getContext('2d'), im = c.createImageData(w, h), bezel = Math.min(14, h / 3);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = x + .5 - w / 2, py = y + .5 - h / 2, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      const d = Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r; // <0 inside
      let dx = 0, dy = 0; const k = clamp01(1 + d / bezel);
      if (k > 0) { const e = .5, gx = sdf(px + e, py) - sdf(px - e, py), gy = sdf(px, py + e) - sdf(px, py - e), gl = Math.hypot(gx, gy) || 1; dx = -gx / gl * k * k; dy = -gy / gl * k * k; }
      const i = (y * w + x) * 4; im.data[i] = 128 + dx * 127; im.data[i + 1] = 128 + dy * 127; im.data[i + 2] = 128; im.data[i + 3] = 255;
    }
    function sdf(px, py) { const qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r); return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r; }
    c.putImageData(im, 0, 0);
    const id = 'lq' + (++gid), f = document.createElementNS(svgNS, 'filter');
    f.setAttribute('id', id); f.setAttribute('x', 0); f.setAttribute('y', 0); f.setAttribute('width', w); f.setAttribute('height', h); f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('color-interpolation-filters', 'sRGB');
    f.innerHTML = `<feImage href="${cv.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="18" xChannelSelector="R" yChannelSelector="G"/>`;
    svg.appendChild(f); el.style.backdropFilter = el.style.webkitBackdropFilter = `url(#${id}) blur(.3px) saturate(1.3)`;
  });
}
const clamp01 = v => Math.max(0, Math.min(1, v));

export function mountProfile(app) {
  const u = me();
  if (!u) {
    app.innerHTML = `<section class="pfx"><div class="pfx__in"><p class="pfx__k disp">MY PROFILE</p><h1 class="pfx__h">เข้าสู่ระบบเพื่อดูโปรไฟล์</h1><p class="pfx__p">ดูสถิติการสั่ง สูตรโปรด และตั้งรูปโปรไฟล์ของคุณ</p>
      <div class="pfx__cta"><a class="auth__go" href="#login">เข้าสู่ระบบ →</a><a class="auth__ghost" href="#signup">สมัครสมาชิก</a></div></div></section>`;
    return { destroy() {} };
  }
  const prof = load(u.phone), sd = seedOf(u.phone), favs = ['chicken', 'tuna', 'salmon', 'jerky', 'duck'].sort((a, b) => ((seedOf(a) + sd) % 7) - ((seedOf(b) + sd) % 7));
  const stats = [['chicken', 6 + sd % 30, 'ถุงที่สั่ง'], ['jerky', 3 + sd % 18, 'ขนมที่ให้น้อง'], ['tuna', 1 + sd % 4, 'สาขาที่แวะ']];
  let fav = 0, ava = localStorage.getItem(avaKey(u.phone)) || '';
  const petLine = () => prof.pet ? `${prof.type === 'cat' ? 'ทาสของ' : 'เจ้าของ'}น้อง${prof.pet} · ${prof.type === 'cat' ? 'น้องแมว' : 'น้องหมา'}` : 'ยังไม่ได้ใส่ชื่อน้อง แตะ "ข้อมูลน้อง" ด้านล่าง';

  app.innerHTML = `<section class="pfp" id="pfp">
    <div class="pfp__side" aria-hidden="true"><p class="disp">MY<br>PROFILE</p><span>หน้าของคุณ${esc(firstName(u.name))}</span></div>
    <div class="phone"><div class="screen" id="pfScreen">
      <div class="pf__hero" id="pfHero">${ava ? `<img class="pf__ava" src="${ava}" alt="รูปโปรไฟล์">` : `<div class="pf__def" aria-hidden="true"><svg viewBox="0 0 40 40"><ellipse cx="20" cy="27" rx="8" ry="7"/><circle cx="9" cy="17" r="4"/><circle cx="16" cy="9" r="4"/><circle cx="24" cy="9" r="4"/><circle cx="31" cy="17" r="4"/></svg></div>`}
        <div class="pf__fade" aria-hidden="true"></div>
        <div class="pf__top"><label class="glass circle" data-liquid title="เปลี่ยนรูปโปรไฟล์"><input type="file" id="pfFile" accept="image/png,image/jpeg,image/webp,image/gif" class="sr"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span class="sr">เปลี่ยนรูปโปรไฟล์</span></label>
          <button type="button" class="glass circle" data-liquid id="pfClose" aria-label="ปิด"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>
        <p class="pf__msg" id="pfMsg" role="status"></p>
      </div>
      <div class="pf__id">${laurel(false)}<h1 class="pf__name">${esc(firstName(u.name))}</h1>${laurel(true)}<p class="pf__sub" id="pfSub">${esc(petLine())}</p></div>
      <button type="button" class="glass pill pf__ach" data-liquid id="pfAch" aria-expanded="false" aria-controls="pfAchList"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M10 14h4v3h-4zM8 20h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>${ACH.length} ความสำเร็จ</button>
      <ul class="pf__achl" id="pfAchList" hidden>${ACH.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ul>
      <div class="pf__stats">${stats.map(([id, n, l], i) => `<div class="pf__card" style="--i:${i}"><img src="${thumb(id)}" alt=""><b>${n}</b><span>${l}</span></div>`).join('')}</div>
      <div class="pf__card pf__fav"><img id="pfFavImg" src="${thumb(favs[0])}" alt=""><div><span>สูตรโปรด</span><b id="pfFavN">${esc(byId(favs[0]).th)}</b><small id="pfFavC">สั่งไปแล้ว ${4 + sd % 20} ครั้ง</small></div>
        <button type="button" class="glass circle sm" data-liquid id="pfShuf" aria-label="ดูสูตรโปรดอันถัดไป"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
      <form class="pf__card pf__pet" id="pfPet"><h2>ข้อมูลน้อง</h2>
        <label for="pfPetN">ชื่อน้อง</label><input id="pfPetN" maxlength="24" autocomplete="off" placeholder="เช่น โมจิ" value="${esc(prof.pet || '')}">
        <div class="pf__seg" role="group" aria-label="ประเภทน้อง"><button type="button" data-ty="dog" aria-pressed="${prof.type !== 'cat'}">น้องหมา</button><button type="button" data-ty="cat" aria-pressed="${prof.type === 'cat'}">น้องแมว</button></div>
        <button class="pf__save" type="submit">บันทึก</button></form>
      <div class="pf__card pf__acc"><h2>บัญชี</h2><dl><dt>ชื่อ</dt><dd>${esc(u.name)}</dd><dt>เบอร์มือถือ</dt><dd>${esc(fmtPhone(u.phone))}</dd><dt>อีเมล</dt><dd>${u.email ? esc(u.email) : 'ยังไม่ได้ใส่'}</dd></dl>
        <button type="button" class="pf__out" id="pfOut">ออกจากระบบ</button></div>
      <p class="pf__note">สถิติเป็นตัวอย่าง (ยังไม่มีระบบสั่งซื้อจริง) · รูปโปรไฟล์เก็บไว้ในเบราว์เซอร์นี้เท่านั้น</p>
    </div></div>
  </section>`;
  const $ = s => app.querySelector(s), msg = t => { $('#pfMsg').textContent = t; $('#pfMsg').classList.toggle('on', !!t); };

  // profile picture: GIF kept as-is (max 1.5 MB, keeps animation); photos resized to 900px JPEG
  $('#pfFile').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return; msg('');
    if (!/^image\/(png|jpeg|webp|gif)$/.test(f.type)) return msg('ใช้ได้เฉพาะไฟล์ JPG, PNG, WEBP หรือ GIF');
    let url;
    if (f.type === 'image/gif') { if (f.size > GIF_MAX) return msg(`GIF ใหญ่ ${(f.size / 1048576).toFixed(1)} MB เกินกำหนด 1.5 MB ลองย่อหรือตัดให้สั้นลง`); url = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); }); }
    else {
      if (f.size > IMG_MAX) return msg('รูปใหญ่เกิน 12 MB ลองรูปที่เล็กกว่านี้');
      const img = await createImageBitmap(f).catch(() => null); if (!img) return msg('เปิดรูปนี้ไม่ได้ ลองไฟล์อื่น');
      const s = Math.min(1, SIDE / Math.max(img.width, img.height)), cv = document.createElement('canvas'); cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); url = cv.toDataURL('image/jpeg', .85);
    }
    try { localStorage.setItem(avaKey(u.phone), url); } catch { return msg('พื้นที่เก็บในเบราว์เซอร์เต็ม ลองรูปที่เล็กกว่านี้'); }
    ava = url; const hero = $('#pfHero'); hero.querySelector('.pf__def, .pf__ava')?.remove();
    const im = document.createElement('img'); im.className = 'pf__ava'; im.alt = 'รูปโปรไฟล์'; im.src = url; hero.prepend(im); toast('เปลี่ยนรูปโปรไฟล์แล้ว');
  };
  $('#pfClose').onclick = () => { if (history.length > 1) history.back(); else location.hash = 'home'; };
  $('#pfAch').onclick = () => { const l = $('#pfAchList'), o = l.hidden; l.hidden = !o; $('#pfAch').setAttribute('aria-expanded', o); };
  $('#pfShuf').onclick = () => { fav = (fav + 1) % favs.length; const p = byId(favs[fav]), im = $('#pfFavImg');
    if (!RM) im.animate([{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(.6) rotate(-20deg)', opacity: 0 }, { transform: 'scale(1) rotate(0)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    setTimeout(() => { im.src = thumb(p.id); $('#pfFavN').textContent = p.th; $('#pfFavC').textContent = `สั่งไปแล้ว ${2 + (sd + fav * 7) % 20} ครั้ง`; }, RM ? 0 : 140); };
  let type = prof.type || 'dog';
  app.querySelectorAll('[data-ty]').forEach(b => b.onclick = () => { type = b.dataset.ty; app.querySelectorAll('[data-ty]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#pfPet').onsubmit = e => { e.preventDefault(); prof.pet = $('#pfPetN').value.trim(); prof.type = type; localStorage.setItem(profKey(u.phone), JSON.stringify(prof)); $('#pfSub').textContent = petLine(); toast('บันทึกข้อมูลน้องแล้ว'); };
  $('#pfOut').onclick = () => { logout(); toast('ออกจากระบบแล้ว'); location.hash = 'home'; };
  requestAnimationFrame(() => liquid($('#pfScreen')));
  return { destroy() {} };
}
