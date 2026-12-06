import { Pack, raycast, view, thumb, PHONE } from './gl.js';
import { HERO, byId, baht, bitURL, SHIP_FREE } from './data.js';
import { RM, TOUCH, clamp, lerp, easeIO, bezier, setFlav, addToCart, subtotal, onCart, unlock, scrollY_, scrollTo, esc } from './main.js';

const SLOTS = [[0, 0, 430, 0, 0], [245, 24, 330, 4, 16], [452, 44, 312, 8, 26], [660, 80, 296, 12, 34], [860, 118, 280, 15, 40]];
const glide = bezier(.25, .75, .2, 1), rise = bezier(.16, 1, .3, 1);
const STEPS = [
  ['REAL MEAT FIRST', 'เนื้อแท้เป็นวัตถุดิบอันดับหนึ่งเสมอ ดูได้จากฉลาก', 'เนื้อแท้'],
  ['READ THE BACK', 'พลิกถุงดู ตารางโภชนาการอ่านจบในสิบวินาที', 'ฉลาก'],
  ['SLOW BAKED', 'อบช้าที่ 90°C ทีละถาด เม็ดหอม กรอบ ย่อยง่าย', 'อบช้า'],
  ['', 'สูตรที่คุณเลือก พร้อมส่งถึงหน้าบ้าน', 'สูตรนี้'],
];
const ANG = [0, 180, 360, 720];

export function mountHome(app, withIntro) {
  const N = HERO.length;
  app.innerHTML = `
  <section class="hero" id="hero" aria-label="เลือกสูตร">
    <div class="grid-bg"></div><div class="reveal" id="reveal"></div>
    <h1 class="htitle disp" id="title" aria-live="polite"></h1>
    <p class="hint">ลากซ้ายขวา หรือแตะถุงเพื่อเลือกสูตร</p>
    <div class="hbar">
      <div class="hinfo"><h2 id="hTh"></h2><p id="hBlurb"></p>
        <div class="row"><span class="price" id="hPrice"></span></div>
        <div class="row"><a class="btn" id="hMore" href="#">ดูรายละเอียด</a><button class="btn btn--ink" id="hAdd" type="button">ใส่ตะกร้า</button></div></div>
      <div class="hctl"><div class="count" id="count"><span>02</span></div>
        <div class="row"><button class="auto" id="auto" type="button" aria-pressed="${!RM}"><i></i><span>เล่นอัตโนมัติ</span></button>
        <button class="sq" id="prev" type="button" aria-label="สูตรก่อนหน้า"><svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5M11 6l-6 6 6 6"/></svg></button>
        <button class="sq" id="next" type="button" aria-label="สูตรถัดไป"><svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button></div></div>
    </div>
  </section>
  <div class="ribbon" aria-hidden="true"><svg viewBox="0 0 1440 240" preserveAspectRatio="none"><path id="rbP" d="M-260 120 C 120 40, 380 220, 760 190 S 1300 40, 1700 110" fill="none" stroke="#fff" stroke-width="110"/><path d="M-260 120 C 120 40, 380 220, 760 190 S 1300 40, 1700 110" fill="none" stroke="#000" stroke-width="116" stroke-dasharray="0" opacity="0"/><text dy="22"><textPath id="rbT" href="#rbP">${'REAL FOOD FOR REAL PETS ✦ อบช้า เนื้อแท้ ✦ '.repeat(6)}</textPath></text></svg></div>
  <section class="inside" id="inside" aria-label="ในถุงมีอะไร">
    <div class="pin"><div class="in-dark" id="inDark"></div>
      <div class="in-num" id="inNum">01</div>
      <h2 class="in-head" id="inHead"><span id="inEn">REAL MEAT FIRST</span><span class="in-th" id="inTh"></span></h2>
      <div class="in-steps" id="inSteps">${STEPS.map((s, i) => `<button type="button" data-i="${i}"><b>0${i + 1}</b><span>${s[2]}</span></button>`).join('')}</div>
      <div id="inBar"></div><div class="storm" id="storm"></div>
    </div>
  </section>
  <section class="bento" id="bento" aria-label="เลือกให้น้อง">
    <div class="sechead"><h2><span class="kin"><span>PICK FOR</span></span><span class="kin"><span>YOUR PET</span></span></h2>
      <p>สูตรที่คุณเลือกด้านบนอยู่ในช่องใหญ่แล้ว ลองคำนวณปริมาณต่อวัน หรือไปเลือกตามประเภทน้องได้เลย</p></div>
    <div class="bgrid">
      <article class="cell c-live" id="live"><span class="tag">สูตรที่เลือก</span>
        <div class="txt"><h3 id="lvEn"></h3><p class="th" id="lvTh"></p><span class="price" id="lvPrice"></span>
          <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn--ink" id="lvAdd" type="button">ใส่ตะกร้า</button><a class="btn" id="lvMore" href="#">ดูสูตร</a></div></div>
        <div class="slot" id="slot"></div></article>
      <a class="cell c-pet" href="#shop-dog" style="--c:#FFC23D" data-eyes><div><h3>DOGS</h3><p class="th">น้องหมา</p></div>${dog()}<span class="go" aria-hidden="true">${arrow()}</span></a>
      <a class="cell c-pet" href="#shop-cat" style="--c:#5DB7F2" data-eyes><div><h3>CATS</h3><p class="th">น้องแมว</p></div>${cat()}<span class="go" aria-hidden="true">${arrow()}</span></a>
      <div class="cell c-calc"><div><h3>กินวันละเท่าไร</h3>
          <div class="seg" role="group" aria-label="ประเภทน้อง"><button type="button" data-pet="dog" aria-pressed="true">หมา</button><button type="button" data-pet="cat" aria-pressed="false">แมว</button></div>
          <label for="kg">น้ำหนักน้อง <b id="kgv">10</b> กก.</label><input id="kg" type="range" min="1" max="40" value="10" step="0.5">
          <label for="act">กิจกรรม</label><div class="seg" id="act" role="group" aria-label="กิจกรรม"><button type="button" data-a=".9" aria-pressed="false">ชิล</button><button type="button" data-a="1" aria-pressed="true">ปกติ</button><button type="button" data-a="1.25" aria-pressed="false">ซน</button></div></div>
        <div class="res"><output id="grams" for="kg">0</output><p>กรัมต่อวัน แบ่ง 2 มื้อ</p><p class="note">ค่าประมาณจากพลังงานของสูตรที่เลือก ปรึกษาสัตวแพทย์สำหรับน้องที่มีโรคประจำตัว</p></div></div>
      <a class="cell c-pet" href="#shop-treat" style="--c:#FF9EC7"><div><h3>TREATS</h3><p class="th">ขนมรางวัล</p></div><img src="${bitURL('bone')}" alt="" style="width:46%;align-self:flex-end;transform:rotate(-14deg)"><span class="go" aria-hidden="true">${arrow()}</span></a>
      <div class="cell c-ship"><div><h3>FREE SHIP</h3><p class="th">ส่งฟรีครบ ${baht(SHIP_FREE)}</p></div><div><div class="meter"><i id="shipBar"></i></div><p id="shipTxt"></p></div></div>
      <div class="cell c-trial"><div class="packs"><img src="${thumb('chicken')}" alt=""><img src="${thumb('salmon')}" alt=""><img src="${thumb('tuna')}" alt=""></div>
        <div class="card"><h3 style="font-size:clamp(28px,2.6vw,40px)">ยังไม่แน่ใจ ลองก่อน</h3><p>ซองทดลอง 3 สูตร ซองละ 100 ก. ราคา ${baht(99)} ให้น้องเลือกเอง</p><button class="btn btn--ink" id="trial" type="button">ใส่ชุดทดลองลงตะกร้า</button></div></div>
    </div>
  </section>`;
  const $ = s => app.querySelector(s);

  /* ---------- state ---------- */
  let pos = withIntro && !RM ? -2.6 : 1, target = 1, tw = null, revealRun = null, autoOn = !RM, lastAct = withIntro && !RM ? Infinity : performance.now(), live = 1;
  const pool = Array.from({ length: 11 }, () => new Pack()), trav = new Pack();
  const flav = j => HERO[((j % N) + N) % N];
  const slotPx = () => 245 * U() * (PHONE() ? 1.02 : 1);
  const U = () => { const { vw, vh } = view(); return PHONE() ? Math.min(vw / 560, vh / 980) : Math.min(vw / 1440, vh / 900); };
  function arcState(k, j, now) {
    const { vw } = view(), hero = $('#hero'), hh = hero.offsetHeight, u = U(), a = Math.min(Math.abs(k), 4), i = Math.floor(a), f = a - i;
    const s0 = SLOTS[i], s1 = SLOTS[Math.min(4, i + 1)], L = n => lerp(s0[n], s1[n], f), sg = Math.sign(k);
    const cy = PHONE() ? hh * .43 : hh / 2 - 60 * u, b = RM ? 0 : Math.sin(now / 4600 * 6.283 + 1.37 * j);
    return { x: vw / 2 + sg * L(0) * u * (PHONE() ? 1.02 : 1), y: cy + L(1) * u - (b * .5 + .5) * 9 * u, h: L(2) * u * .9, rz: sg * L(3) + .4 * b, ry: -sg * L(4), z: -a * 34 * u,
      op: a < 3.3 ? 1 : clamp(1 - (a - 3.3) / .6), shadow: 1 };
  }

  /* ---------- title / info ---------- */
  const title = $('#title');
  function setTitle(id, dir = 1, instant) {
    const p = byId(id), [a, b] = p.en.split(' & '), { vw } = view();
    const ctx = setTitle.c || (setTitle.c = document.createElement('canvas').getContext('2d')); ctx.font = '400 100px Anton';
    const size = l => Math.min(PHONE() ? 120 : 300, (vw * .94) * 100 / ctx.measureText(l).width, innerHeight * (PHONE() ? .14 : .3));
    const lines = [a, '& ' + b];
    const old = [...title.querySelectorAll('i')];
    old.forEach((el, k) => { el.style.transitionDelay = k * 11 + 'ms'; el.style.transitionTimingFunction = 'cubic-bezier(.45,0,.75,.3)'; el.style.transform = `translateY(${-110 * dir}%)`; el.style.opacity = 0; });
    const build = () => {
      title.innerHTML = lines.map(l => `<span class="ln" style="font-size:${size(l)}px">${[...l].map(c => `<i>${c === ' ' ? '&nbsp;' : esc(c)}</i>`).join('')}</span>`).join('');
      const ns = [...title.querySelectorAll('i')];
      ns.forEach((el, k) => { el.style.transition = 'none'; el.style.transform = `translateY(${110 * dir}%)`; el.style.opacity = 0; });
      title.offsetWidth;
      ns.forEach((el, k) => { el.style.transition = ''; el.style.transitionDelay = (instant ? 0 : 120 + k * 22) + 'ms'; el.style.transform = 'none'; el.style.opacity = 1; });
      title.setAttribute('aria-label', p.en + ' ' + p.th);
    };
    if (instant || RM || !old.length) build(); else setTimeout(build, 300);
    $('#hTh').textContent = p.th; $('#hBlurb').textContent = p.blurb;
    $('#hPrice').innerHTML = `<small>เริ่ม</small>${baht(p.sizes[0][1])}`; $('#hMore').href = '#p-' + id;
    const c = $('#count'), n = String(HERO.indexOf(id) + 1).padStart(2, '0');
    if (instant || RM) c.firstElementChild.textContent = n;
    else { const sp = c.firstElementChild; sp.animate([{ translate: '0 0', opacity: 1 }, { translate: '0 -10px', opacity: 0 }], { duration: 220, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }).onfinish = () => { sp.textContent = n; sp.animate([{ translate: '0 14px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }); }; }
    // bento live cell + story step 4
    $('#lvEn').textContent = p.en; $('#lvTh').textContent = p.th; $('#lvPrice').innerHTML = `<small>เริ่ม</small>${baht(p.sizes[0][1])}`; $('#lvMore').href = '#p-' + id;
    if (step === 3) { $('#inEn').textContent = p.en; $('#inTh').textContent = p.th + ' · ' + p.blurb; }
    calc();
  }
  function reveal(color) {
    const { vw } = view(), hero = $('#hero'), hh = hero.offsetHeight, cy = PHONE() ? hh * .43 : hh / 2 - 60 * U();
    if (revealRun) revealRun.finish();
    if (RM) return setFlav(color);
    const el = $('#reveal'), R = 1.45 * Math.hypot(Math.max(vw / 2, vw / 2), Math.max(cy, hh - cy));
    el.style.setProperty('--rv', color); const t0 = performance.now();
    revealRun = { finish() { setFlav(color); el.style.setProperty('--rv', 'transparent'); el.style.maskImage = el.style.webkitMaskImage = ''; revealRun = null; },
      tick(now) { const t = clamp((now - t0) / 420), r = R * glide(t), f = Math.max(60, .35 * r);
        el.style.maskImage = el.style.webkitMaskImage = `radial-gradient(circle at ${vw / 2}px ${cy}px, #000 ${Math.max(0, r - f)}px, transparent ${r}px)`; if (t >= 1) this.finish(); } };
  }
  function goTo(to, dur) {
    lastAct = performance.now();
    const from = pos, d = Math.abs(to - from), t0 = performance.now(), D = dur ?? (RM ? 0 : 650 + 160 * Math.max(0, Math.round(d) - 1));
    const dir = Math.sign(to - target) || 1, changed = flav(Math.round(to)) !== flav(target);
    target = to; let fired = false;
    tw = { tick(now) { const t = D ? clamp((now - t0) / D) : 1; pos = lerp(from, to, glide(t)); if (!fired && t >= .12) { fired = true; if (changed) change(dir); } if (t >= 1) tw = null; } };
    if (!D) tw.tick(t0);
  }
  function change(dir) { const id = flav(target); live = HERO.indexOf(id); reveal(byId(id).color); setTitle(id, dir); }

  /* ---------- input ---------- */
  const hero = $('#hero'); let drag = null, vel = 0;
  hero.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button,a')) return; drag = { x: e.clientX, p0: pos, on: false, lx: e.clientX, lt: performance.now(), id: e.pointerId }; vel = 0; });
  hero.addEventListener('pointermove', e => {
    if (!drag) { if (!TOUCH && !e.target.closest('button,a')) hero.style.cursor = raycast(pool, e.clientX, e.clientY) ? 'pointer' : ''; return; }
    const dx = e.clientX - drag.x;
    if (!drag.on && Math.abs(dx) > 6) { drag.on = true; tw = null; hero.setPointerCapture(drag.id); document.body.classList.add('dragging'); }
    if (drag.on) { pos = drag.p0 - dx / slotPx(); const now = performance.now(), v = -(e.clientX - drag.lx) / slotPx() / Math.max(1, now - drag.lt); vel = lerp(vel, v, .4); drag.lx = e.clientX; drag.lt = now; lastAct = now; }
  });
  const release = e => {
    if (!drag) return; const d = drag; drag = null; document.body.classList.remove('dragging');
    if (d.on) { const to = Math.round(pos + clamp(vel * 220, -2, 2)); target = Math.round(d.p0); goTo(to, Math.max(380, 650 * Math.min(1, Math.abs(to - pos) + .35))); }
    else if (e.type === 'pointerup') { const hit = raycast(pool, e.clientX, e.clientY); if (hit) goTo(target + hit.k); }
  };
  hero.addEventListener('pointerup', release); hero.addEventListener('pointercancel', release);
  $('#next').onclick = () => goTo(target + 1); $('#prev').onclick = () => goTo(target - 1);
  const onKey = e => { const r = hero.getBoundingClientRect(); if (r.bottom < innerHeight / 2 || e.target.closest('input')) return; if (e.key === 'ArrowRight') goTo(target + 1); if (e.key === 'ArrowLeft') goTo(target - 1); };
  addEventListener('keydown', onKey);
  const auto = $('#auto'); auto.onclick = () => { autoOn = !autoOn; auto.setAttribute('aria-pressed', autoOn); lastAct = performance.now(); };
  $('#hAdd').onclick = e => addToCart(flav(target), 0, 1, e.currentTarget);
  $('#lvAdd').onclick = e => addToCart(flav(target), 0, 1, $('#slot'));
  $('#trial').onclick = e => { ['chicken', 'salmon', 'tuna'].forEach((id, i) => setTimeout(() => addToCart(id, 0, 1, e.currentTarget), i * 140)); };

  /* ---------- calculator ---------- */
  let pet = 'dog', act = 1;
  function calc() { const kg = +$('#kg').value, p = byId(flav(target)); $('#kgv').textContent = kg;
    const rer = 70 * Math.pow(kg, .75), mer = rer * (pet === 'dog' ? 1.6 : 1.2) * act; $('#grams').textContent = Math.round(mer / (p.kcal / 1000)); }
  $('#kg').oninput = calc;
  app.querySelectorAll('[data-pet]').forEach(b => b.onclick = () => { pet = b.dataset.pet; app.querySelectorAll('[data-pet]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#kg').max = pet === 'cat' ? 10 : 40; if (+$('#kg').value > +$('#kg').max) $('#kg').value = 4; calc(); });
  app.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { act = +b.dataset.a; app.querySelectorAll('[data-a]').forEach(x => x.setAttribute('aria-pressed', x === b)); calc(); });
  const ship = () => { const s = subtotal(); $('#shipBar').style.width = clamp(s / SHIP_FREE) * 100 + '%'; $('#shipTxt').textContent = s >= SHIP_FREE ? 'ตะกร้านี้ส่งฟรีแล้ว' : `ตะกร้าตอนนี้ ${baht(s)} อีก ${baht(SHIP_FREE - s)} ส่งฟรี`; };
  const offCart = onCart(ship); ship();

  /* ---------- bento micro-interactions: tilt + eyes follow ---------- */
  const cells = [...app.querySelectorAll('.cell')];
  const onMove = e => {
    for (const c of cells) {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      if (Math.abs(x) < .5 && Math.abs(y) < .5 && !c.classList.contains('c-live')) c.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-4px)`; else c.style.transform = '';
      c.querySelectorAll('.pupil').forEach(p => { const pr = p.parentNode.getBoundingClientRect(), a = Math.atan2(e.clientY - pr.top - pr.height / 2, e.clientX - pr.left - pr.width / 2); p.setAttribute('transform', `translate(${Math.cos(a) * 3.5} ${Math.sin(a) * 3.5})`); });
    }
  };
  if (!TOUCH && !RM) addEventListener('pointermove', onMove);
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('seen')), { threshold: .18 });
  io.observe($('.sechead'));

  /* ---------- story steps ---------- */
  let step = 0, ang = 0, flip = null;
  app.querySelectorAll('#inSteps button').forEach(b => b.onclick = () => { const s = $('#inside'), top = s.offsetTop, len = s.offsetHeight - innerHeight; scrollTo(top + len * (+b.dataset.i * .19 + .095)); });
  function setStep(s) {
    if (s === step && flip) return; const from = ang, to = ANG[s], half = Math.abs(to - from) / 180, D = RM ? 0 : 720 * clamp(half, .4, 2), t0 = performance.now(); let swapped = false;
    step = s; flip = { tick(now) { const t = D ? clamp((now - t0) / D) : 1; ang = lerp(from, to, -(Math.cos(Math.PI * t) - 1) / 2);
      if (!swapped && (now - t0) >= .38 * Math.min(D, 720)) { swapped = true; swapText(s); } if (t >= 1) flip = null; } };
    app.querySelectorAll('#inSteps button').forEach((b, i) => b.classList.toggle('on', i === s));
  }
  function swapText(s) {
    const p = byId(flav(target)), [en, th] = s === 3 ? [p.en, p.th + ' · ' + p.blurb] : STEPS[s];
    const els = [$('#inHead'), $('#inNum')];
    els.forEach(el => el.animate([{ translate: '0 0', opacity: 1 }, { translate: '0 -10px', opacity: 0 }], { duration: RM ? 0 : 240, fill: 'forwards' }).onfinish = () => {
      if (el.id === 'inNum') el.textContent = '0' + (s + 1); else { $('#inEn').textContent = en; $('#inTh').textContent = th; }
      el.animate([{ translate: '0 14px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: RM ? 0 : 460, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }); });
  }
  swapText(0); app.querySelector('#inSteps button').classList.add('on');
  // storm pieces
  const storm = $('#storm'), pieces = Array.from({ length: 22 }, (_, i) => { const im = new Image(); im.alt = ''; storm.appendChild(im); let s = i * 7919 % 1000 / 1000;
    return { im, a: s * 6.283 + i, ph: i / 22 + (i * 37 % 10) / 330, spin: (i % 2 ? 1 : -1) * 360, size: .7 + (i * 53 % 70) / 100, own: i % 10 < 7, k: ['drum', 'fish', 'pumpkin', 'pea', 'berry', 'leaf', 'potato', 'kibble'][i % 8] }; });
  let stormFor = null;
  function stormSrc() { const p = byId(flav(target)); if (stormFor === p.id) return; stormFor = p.id; pieces.forEach((pc, i) => pc.im.src = bitURL(pc.own ? p.bits[i % p.bits.length] : pc.k)); }

  /* ---------- intro (kinetic letters + colour flood) ---------- */
  setTitle(flav(target), 1, true); setFlav(byId(flav(target)).color);
  if (withIntro && document.getElementById('intro')) runIntro(() => { const to = target, from = to - 3.6, t0 = performance.now(); pos = from; tw = { tick(now) { const t = clamp((now - t0) / 1700); pos = lerp(from, to, rise(t)); if (t >= 1) tw = null; } }; lastAct = performance.now() + 1500; });
  else pos = 1;

  /* ---------- frame ---------- */
  let sOff = 0;
  function frame(now, dt) {
    tw?.tick(now); revealRun?.tick(now); flip?.tick(now);
    const { vw, vh } = view(), y = scrollY_();
    // autoplay
    const hr = hero.getBoundingClientRect();
    if (autoOn && !drag && !tw && now - lastAct > 3200 && !document.hidden && hr.bottom > vh * .6) goTo(target + 1);
    // ribbon marquee
    const tp = app.querySelector('#rbT'); if (tp && !RM) { sOff = (sOff - dt * .07) % 900; tp.setAttribute('startOffset', sOff); }
    // story mapping
    const ins = $('#inside'), ir = ins.getBoundingClientRect(), len = ins.offsetHeight - vh, p = clamp(-ir.top / len);
    const s = Math.floor(Math.min(p, .759) / .19); if (ir.top < vh && ir.bottom > 0 && s !== step) setStep(s);
    const q = clamp((p - .76) / .24);
    $('#inDark').style.opacity = clamp(3.5 * q) * .9; $('#inHead').style.opacity = $('#inSteps').style.opacity = 1 - clamp(4 * q); $('#inNum').style.opacity = .9 * (1 - clamp(4 * q));
    if (q > 0 && q < 1 && !RM) { stormSrc(); const R = .55 * Math.hypot(vw, vh), base = .09 * Math.min(vw, vh);
      pieces.forEach(pc => { const ss = clamp((q - .45 * pc.ph) / .55); if (ss <= 0 || ss >= 1) { pc.im.style.opacity = 0; return; }
        const rad = (.06 + Math.pow(ss, 1.5) * .95) * R, sc = (.2 + 1.7 * ss) * pc.size * base / 100;
        pc.im.style.transform = `translate(${vw / 2 + Math.cos(pc.a) * rad - 50}px,${vh / 2 + Math.sin(pc.a) * rad * .8 - 50}px) scale(${sc}) rotate(${pc.spin * ss}deg)`;
        pc.im.style.opacity = Math.sin(Math.PI * ss) * clamp(5 * q) * clamp(6 * (1 - q)); });
    } else pieces.forEach(pc => pc.im.style.opacity = 0);
    // arc pool
    const jT = Math.round(target), p1 = clamp(1 - ir.top / vh), fade = 1 - clamp(1.6 * p1), base = Math.floor(pos);
    pool.forEach((pk, i) => { const j = base - 5 + i, k = j - pos; pk.k = j - target; if (j === jT || hr.bottom < 0) return pk.visible(false); pk.set(flav(j)); const st = arcState(k, j, now); st.y += hr.top; st.op *= fade; pk.place(st); });
    // traveller
    trav.set(flav(jT));
    let st = arcState(jT - pos, jT, now); st.y += hr.top;
    if (p1 > 0) { const b = $('#inBar').getBoundingClientRect(), bob = RM ? 0 : Math.sin(now / 2600 * 6.283) * 6, e = easeIO(p1);
      const B = { x: b.left + b.width / 2, y: b.top + b.height / 2 + bob, h: b.height, rz: PHONE() ? 6 : 12, ry: ang + (RM ? 0 : 720 * q), rx: 0, z: 0, op: 1, shadow: 1 };
      st = mixS(st, B, e);
      const sl = $('#slot').getBoundingClientRect(), p3 = clamp((vh - $('#bento').getBoundingClientRect().top) / (.75 * vh));
      if (p3 > 0) { const C = { x: sl.left + sl.width / 2, y: sl.top + sl.height / 2, h: sl.height, rz: -4, ry: Math.round(B.ry / 360) * 360 - 18, rx: 4, z: 30, op: 1, shadow: 0 }; st = mixS(st, C, easeIO(p3)); }
    }
    trav.place(st);
  }
  const mixS = (a, b, t) => { const o = {}; for (const k of ['x', 'y', 'h', 'rz', 'ry', 'rx', 'z', 'op', 'shadow']) o[k] = lerp(a[k] || 0, b[k] || 0, t); return o; };

  const onResize = () => setTitle(flav(target), 1, true); addEventListener('resize', onResize);
  return { frame, destroy() { pool.forEach(p => p.dispose()); trav.dispose(); removeEventListener('keydown', onKey); removeEventListener('pointermove', onMove); removeEventListener('resize', onResize); offCart(); io.disconnect(); } };
}

function runIntro(done) {
  const intro = document.getElementById('intro'), word = intro.querySelector('.intro__word');
  const finish = () => { if (!intro.isConnected) return; intro.remove(); unlock(); done(); };
  intro.querySelector('.intro__skip').onclick = finish;
  if (RM) return finish();
  word.querySelectorAll('span').forEach(s => s.innerHTML = [...s.textContent].map(c => `<i>${c}</i>`).join(''));
  const cols = HERO.map(id => byId(id).color).concat('#000'), letters = [...word.querySelectorAll('i')];
  letters.forEach((l, i) => {
    l.animate([{ transform: 'translateY(110%) scaleY(.4)' }, { transform: 'translateY(-8%) scaleY(1.15)', offset: .6 }, { transform: 'none' }], { duration: 700, delay: 500 + i * 70, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards' });
    cols.forEach((c, k) => setTimeout(() => l.style.color = c, 500 + i * 70 + k * 70));
  });
  intro.querySelector('.intro__th').animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 1500, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
  setTimeout(() => {
    if (!intro.isConnected) return; const R = Math.hypot(innerWidth, innerHeight), c = byId(HERO[1]).color;
    const pts = [[.5, 1.05, 1.1], [.15, 1, .55], [.85, 1.02, .6], [.32, .78, .45], [.7, .8, .5], [.05, .6, .4], [.95, .55, .42], [.5, .5, .9], [.25, .3, .5], [.78, .25, .55], [.5, .05, .7]];
    pts.forEach(([x, y, s], i) => { const e = document.createElement('i'); e.style.cssText = `position:absolute;left:${x * 100}%;top:${y * 100}%;width:${R * s}px;height:${R * s}px;border-radius:50%;background:${c};transform:translate(-50%,-50%) scale(0)`; intro.appendChild(e);
      e.animate([{ transform: 'translate(-50%,-50%) scale(0)' }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: 550, delay: i * 35, easing: 'cubic-bezier(.33,1,.68,1)', fill: 'forwards' }); });
    setTimeout(() => intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = finish, 900);
  }, 3000);
}
const arrow = () => `<svg viewBox="0 0 24 24" width="24" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19L19 5M9 5h10v10"/></svg>`;
function eyes(cx, cy) { return [-1, 1].map(s => `<g transform="translate(${cx + s * 15} ${cy})"><circle r="9" fill="#fff" stroke="#000" stroke-width="3"/><circle class="pupil" r="4.2" fill="#000"/></g>`).join(''); }
function dog() { return `<svg viewBox="0 0 120 110" aria-hidden="true"><g stroke="#000" stroke-width="3.5" stroke-linejoin="round"><ellipse cx="60" cy="62" rx="40" ry="36" fill="#fff"/><path d="M24 40c-14 4-18 30-8 42 8-6 12-22 14-34zM96 40c14 4 18 30 8 42-8-6-12-22-14-34z" fill="#000"/><ellipse cx="60" cy="80" rx="18" ry="13" fill="#FFE2A6"/><ellipse cx="60" cy="74" rx="7" ry="5" fill="#000"/><path d="M60 79v6M52 88c4 4 12 4 16 0" fill="none" stroke-linecap="round"/></g>${eyes(60, 55)}</svg>`; }
function cat() { return `<svg viewBox="0 0 120 110" aria-hidden="true"><g stroke="#000" stroke-width="3.5" stroke-linejoin="round"><path d="M24 50L26 12l26 22zM96 50L94 12 68 34z" fill="#fff"/><ellipse cx="60" cy="64" rx="42" ry="34" fill="#fff"/><path d="M56 74h8l-4 5z" fill="#FF7AA8"/><path d="M60 79c-2 5-8 6-11 3m11-3c2 5 8 6 11 3M30 74l-18-3m18 9l-17 4m78-10l18-3m-18 9l17 4" fill="none" stroke-linecap="round"/></g>${eyes(60, 58)}</svg>`; }
