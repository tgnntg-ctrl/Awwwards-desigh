/* ---------- 12.12 SPIN & WIN: the counter wheel (#spin) ----------
   The staff wheel from the standalone V6 file, rebuilt in the site's style: a canvas wheel in the shop palette with
   black rules, a hard-shadow counter desk beside it, and the same rules underneath:
   - demo mode spins freely (nothing saved); record mode needs a staff sign-in (and a Supabase sign-in when the
     data is in the cloud), checks receipt + amount, and saves the award BEFORE the wheel stops
   - a "choose your gift" tier is kept on this device as pending, so a reload brings the same choice back, never a re-roll
   - the winning slot comes from crypto.getRandomValues; the wheel only animates to it */
import { RM, esc, toast, fast, bezier } from './main.js';
import { sfx, hush } from './sfx.js';
import { lite, dpr } from './perf.js';
import * as S from './spinstore.js';
import { staffNow } from './admin.js';

/* segment look: the shop's recipe colours, black rules; the big prize is the black slice */
export const DEF = {
  p1: { l: '1 แต้ม', c: '#FFE27A', e: '⭐' }, p2: { l: '2 แต้ม', c: '#FF9EC7', e: '⭐' }, p3: { l: '3 แต้ม', c: '#B9A4FF', e: '⭐' },
  basic: { l: 'ของทั่วไป', c: '#8FD16F', e: '🎁' }, special: { l: 'ของพิเศษ', c: '#5DB7F2', e: '🎁' }, grand: { l: 'รางวัลใหญ่', c: '#000', t: '#FFC23D', e: '🏆' },
  duck: { l: 'เป็ดยาง', c: '#5DB7F2', e: '🦆' }, scoop: { l: 'ที่ตัก', c: '#8FD16F', e: '🥄' }, extras: { l: 'ของพิเศษ', c: '#000', t: '#FFC23D', e: '🎁' },
};
const BK = 'aap-spin-branch';
const num = n => Number(n || 0).toLocaleString('th-TH');
const thDate = d => { const t = new Date(d + 'T00:00:00'); return isNaN(t) ? d : t.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }); };
const thDT = t => new Date(t).toLocaleString('th-TH', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' });
/* unbiased random integer 0..max-1 */
const pickInt = max => { const z = new Uint32Array(1), lim = Math.floor(4294967296 / max) * max; do crypto.getRandomValues(z); while (z[0] >= lim); return z[0] % max; };
const EASE = bezier(.13, .72, .12, 1);
export const inventory = (db, branch, tier) => (db.branches[branch]?.items || []).filter(x => x.tier === tier && !x.archived && x.active !== false && x.remaining > 0);
/* the slots on the wheel: 9 point slots + 3 prize slots; a prize slot with nothing left becomes 1 point */
export function slots(db, branch) {
  const inv = t => inventory(db, branch, t).length;
  const bonus = branch === 'ekkamai' ? ['basic', 'special', 'grand'] : ['duck', 'scoop', inv('extras') ? 'extras' : 'p3'];
  return ['p1', 'p2', 'p1', 'p2', 'p1', 'p3', 'p1', 'p2', 'p3', ...bonus].map(v => !v.startsWith('p') && !inv(v) ? 'p1' : v);
}
function choosePrize(db, branch, t) {
  if (t.startsWith('p')) { const n = +t.slice(1); return { name: n + ' แต้มสมาชิก', emoji: '⭐', points: n, giftId: null, tier: t }; }
  const pool = inventory(db, branch, t);
  if (!pool.length) return { name: '1 แต้มสมาชิก', emoji: '⭐', points: 1, giftId: null, tier: 'p1' };
  if (t !== 'duck' && t !== 'scoop') return { choose: true, tier: t };
  const it = pool[0]; return { name: it.name, emoji: it.emoji || '🎁', points: 0, giftId: it.id, tier: t };
}

/* a small modal: focus trap, Escape (when allowed), returns focus */
function modal(cls, html, { label, esc: canEsc = true, onClose } = {}) {
  const el = document.createElement('div'); el.className = 'smod ' + cls; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', label || '');
  el.innerHTML = `<div class="smod__p">${html}</div>`; const prev = document.activeElement;
  document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
  const key = e => { if (e.key === 'Escape' && canEsc) { e.preventDefault(); close(); } else if (e.key === 'Tab') { const f = [...el.querySelectorAll('button:not([disabled]),a[href],input')].filter(x => x.offsetParent); if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } } };
  addEventListener('keydown', key);
  function close(now) { removeEventListener('keydown', key); el.classList.remove('on'); setTimeout(() => el.remove(), now || RM ? 0 : 260); prev?.isConnected && prev.focus({ preventScroll: true }); onClose?.(); }
  el.close = close; return el;
}

export function mountSpin(app) {
  /* staff only: no sign-in (or no wheel permission) shows the door, not the wheel */
  const who = staffNow();
  if (!who?.spin) {
    app.innerHTML = `<section class="adg spn-gate"><div class="adg__stripes" aria-hidden="true"></div><div class="adg__card">
      <p class="adg__k disp">STAFF ONLY · 12.12</p><h1 class="adg__h disp">SPIN<br>&amp; WIN</h1>
      <p>${who ? `บัญชี ${esc(who.name)} ยังไม่มีสิทธิ์ "วงล้อ 12.12" ให้ผู้จัดการเพิ่มสิทธิ์ในหลังร้าน แท็บทีมงาน` : 'หน้าวงล้อ 12.12 ใช้ที่เคาน์เตอร์สำหรับพนักงานเท่านั้น เข้าสู่ระบบพนักงานก่อน'}</p>
      <a class="adg__go" href="#admin-spin">${who ? 'ไปหลังร้าน' : 'เข้าสู่ระบบพนักงาน'} <span aria-hidden="true">→</span></a>
      <a class="adg__back" href="#home">← กลับหน้าร้าน</a></div></section>`;
    return { destroy() {} };
  }
  let db = S.SEED, branch = localStorage.getItem(BK) || 'ekkamai', mode = 'demo', busy = false, rot = 0, raf = 0, dirty = false, signed = null, loadErr = '', alive = true;
  const staff = () => staffNow();
  const canRecord = () => { const s = staff(); return !!(s?.spin && !loadErr && (!S.isCloud() || signed) && S.canStore()); };

  app.innerHTML = `<section class="spn" id="spn">
    <div class="grid-bg" aria-hidden="true"></div>
    <header class="spn__hd">
      <p class="spn__k">12.12 · SPIN &amp; WIN · <span id="spEv"></span></p>
      <h1 class="spn__t disp" aria-label="Spin and win"><span>SPIN</span><span>&amp; WIN</span></h1>
      <p class="spn__s">ซื้อครบ <b id="spTh">1,212</b> บาท ต่อบิล หมุนได้ 1 ครั้ง ลุ้นแต้มสมาชิกและของพรีเมียมจากแบรนด์</p>
    </header>
    <div class="spn__stage">
      <div class="whl" id="whl">
        <span class="whl__ptr" id="whlPtr" aria-hidden="true"></span>
        <canvas id="whlC" role="img" aria-label="วงล้อรางวัล"></canvas>
        <button class="whl__hub" id="whlHub" type="button" aria-label="หมุนวงล้อ"><img src="img/mark.svg" alt="" width="64" height="64"><b class="disp">SPIN</b></button>
      </div>
      <ul class="whl__key" id="whlKey" aria-label="ช่องบนวงล้อ"></ul>
    </div>
    <aside class="spn__desk" aria-label="เคาน์เตอร์พนักงาน">
      <div class="spn__src" id="spSrc"></div>
      <div class="spn__f"><span class="spn__l" id="spBrL">สาขา</span><div class="chipsx spn__br" id="spBr" role="radiogroup" aria-labelledby="spBrL"></div></div>
      <div class="spn__f"><span class="spn__l" id="spMdL">โหมด</span>
        <div class="seg spn__mode" role="group" aria-labelledby="spMdL"><button type="button" data-mode="demo" aria-pressed="true">ทดลอง</button><button type="button" data-mode="record" aria-pressed="false">บันทึกจริง</button></div>
        <p class="spn__mi" id="spMi"></p></div>
      <form class="spn__form" id="spF" novalidate autocomplete="off">
        <label class="fl"><span>เลขใบเสร็จ</span><input id="spRc" name="receipt" autocapitalize="characters" spellcheck="false" placeholder="เช่น INV-0001"></label>
        <label class="fl"><span>ยอดซื้อในบิล (บาท)</span><input id="spAm" name="amount" inputmode="decimal" placeholder="1,212"></label>
        <label class="fl"><span>พนักงาน</span><input id="spSt" name="staff" readonly></label>
      </form>
      <p class="spn__msg" id="spMsg" role="status" aria-live="polite"></p>
      <button type="button" class="btn btn--ink spn__go" id="spGo">หมุนวงล้อทดลอง</button>
      <a class="spn__adm" href="#admin-spin">บันทึก แต้มรอยืนยัน และสต็อก ในหลังร้าน →</a>
    </aside>
    <section class="spn__stock" aria-labelledby="spStH"><h2 class="spn__h2 disp" id="spStH">ของรางวัลสาขานี้</h2><ul class="spn__items" id="spItems"></ul></section>
  </section>`;
  const $ = s => app.querySelector(s), C = $('#whlC'), msg = (t, k = '') => { const m = $('#spMsg'); m.textContent = t; m.className = 'spn__msg' + (k ? ' ' + k : ''); };

  /* ---------- draw ---------- */
  let list = [];
  function drawWheel() {
    list = slots(db, branch); const s = C.clientWidth || 480, k = dpr(2), g = C.getContext('2d'), R = s / 2, n = list.length, per = Math.PI * 2 / n;
    C.width = C.height = Math.round(s * k); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, s, s);
    const rIn = R * .9;
    g.fillStyle = '#000'; g.beginPath(); g.arc(R, R, R, 0, Math.PI * 2); g.fill();
    list.forEach((t, i) => {
      const d = DEF[t], a0 = -Math.PI / 2 + i * per, a1 = a0 + per, mid = (a0 + a1) / 2;
      g.beginPath(); g.moveTo(R, R); g.arc(R, R, rIn, a0, a1); g.closePath(); g.fillStyle = d.c; g.fill();
      g.lineWidth = Math.max(2, s * .006); g.strokeStyle = '#000'; g.stroke();
      g.save(); g.translate(R, R); g.rotate(mid); g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = d.t || '#000';
      g.font = `800 ${Math.round(s * .043)}px Kanit, Anuphan, sans-serif`; g.fillText(d.l, rIn - s * .1, 1);
      g.font = `${Math.round(s * .05)}px sans-serif`; g.fillText(d.e, rIn - s * .025, 1); g.restore();
    });
    /* marquee bulbs on the black rim */
    for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * per / 2; g.beginPath(); g.arc(R + Math.cos(a) * R * .95, R + Math.sin(a) * R * .95, Math.max(2.5, s * .011), 0, Math.PI * 2); g.fillStyle = i % 2 ? '#FFC23D' : '#FFFCF6'; g.fill(); }
    C.setAttribute('aria-label', `วงล้อรางวัล ${n} ช่อง: ` + list.map(t => DEF[t].l).join(', '));
    const cnt = {}; list.forEach(t => cnt[t] = (cnt[t] || 0) + 1);
    $('#whlKey').innerHTML = Object.entries(cnt).map(([t, c]) => `<li><i style="--c:${DEF[t].c}" aria-hidden="true"></i>${esc(DEF[t].l)}<small>${c} ช่อง</small></li>`).join('');
  }
  function drawSide() {
    const b = db.branches[branch] || Object.values(db.branches)[0];
    $('#spEv').textContent = thDate(db.eventDate); $('#spTh').textContent = num(db.threshold); $('#spAm').placeholder = num(db.threshold);
    $('#spBr').innerHTML = Object.entries(db.branches).map(([id, x]) => `<button type="button" role="radio" data-br="${esc(id)}" aria-checked="${id === branch}">${esc(x.name)}</button>`).join('');
    const items = (b?.items || []).filter(x => !x.archived);
    $('#spItems').innerHTML = items.map(x => `<li class="${x.remaining <= 0 || x.active === false ? 'out' : x.remaining <= 2 ? 'low' : ''}"><span class="spn__e" aria-hidden="true">${esc(x.emoji || '🎁')}</span><span class="spn__n">${esc(x.name)}<small>${esc(S.TIER[x.tier] || x.tier)}</small></span><b>${x.active === false ? 'ปิด' : x.remaining <= 0 ? 'หมด' : num(x.remaining)}</b></li>`).join('') || '<li class="empty">ยังไม่มีของรางวัลในสาขานี้</li>';
    const st = staff(), cloud = S.isCloud();
    $('#spSt').value = st ? st.name : '';
    $('#spSt').placeholder = st ? '' : 'เข้าสู่ระบบพนักงานก่อน';
    $('#spSrc').innerHTML = `<span class="spn__badge ${cloud ? 'cl' : ''}">${cloud ? '☁ Supabase · ข้อมูลทุกสาขา' : '💾 เก็บในเครื่องนี้'}</span>`
      + (st ? `<span class="spn__who">${esc(st.name)}</span>` : `<a class="spn__who out" href="#admin-spin">เข้าสู่ระบบพนักงาน</a>`)
      + (!cloud && st?.edit ? `<a class="spn__so" href="#admin-spin">เชื่อม Supabase ให้ทุกสาขาใช้ข้อมูลเดียวกัน →</a>` : '')
      + (loadErr ? `<p class="spn__err">${esc(loadErr)}</p>` : '')
      + (cloud && st && !signed ? `<form class="spn__sb" id="spSb" novalidate><p>บันทึกจริงต้องเข้าสู่ระบบ Supabase ของร้าน</p><label class="fl"><span>อีเมล</span><input id="sbE" type="email" autocomplete="username"></label><label class="fl"><span>รหัสผ่าน</span><input id="sbP" type="password" autocomplete="current-password"></label><button class="btn" type="submit">เข้าสู่ระบบ Supabase</button></form>` : '')
      + (cloud && signed ? `<button type="button" class="spn__so" id="spSo">ออกจาก Supabase (${esc(signed.user?.email || '')})</button>` : '');
    const rec = $('[data-mode=record]'); rec.setAttribute('aria-disabled', !canRecord());
    if (mode === 'record' && !canRecord()) setMode('demo', true);
    $('#spMi').textContent = mode === 'record' ? 'ใบเสร็จ 1 ใบใช้ได้ 1 ครั้งต่อสาขา หักของและบันทึกทันที' : !st ? 'ทดลองหมุนได้ ไม่บันทึก · บันทึกจริงต้องเข้าสู่ระบบพนักงานที่มีสิทธิ์ "วงล้อ 12.12"' : !st.spin ? 'บัญชีนี้ไม่มีสิทธิ์บันทึกวงล้อ ขอผู้จัดการเพิ่มสิทธิ์ "วงล้อ 12.12"' : cloud && !signed ? 'ทดลองหมุนได้ · บันทึกจริงต้องเข้าสู่ระบบ Supabase ด้านบน' : 'ทดลองหมุนได้ทันที ไม่หักสต็อก ไม่บันทึกใบเสร็จ';
    wireSide();
  }
  function draw() { drawWheel(); drawSide(); }

  function setMode(m, quiet) {
    if (busy || S.pending()) return;
    if (m === 'record' && !canRecord()) { const st = staff(); msg(!st ? 'บันทึกจริงต้องเข้าสู่ระบบพนักงานก่อน: กดลิงก์ "เข้าสู่ระบบพนักงาน" ด้านบน' : !st.spin ? 'บัญชีนี้ไม่มีสิทธิ์ "วงล้อ 12.12" ให้ผู้จัดการเพิ่มสิทธิ์ในแท็บทีมงาน' : loadErr ? loadErr : S.isCloud() && !signed ? 'บันทึกจริงต้องเข้าสู่ระบบ Supabase ในกล่องด้านบนก่อน' : 'เบราว์เซอร์นี้บันทึกข้อมูลไม่ได้', 'err'); return; }
    mode = m; app.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
    $('#spn').classList.toggle('rec', m === 'record'); $('#spF').classList.toggle('on', m === 'record');
    $('#spGo').textContent = m === 'record' ? 'หมุนและบันทึกสิทธิ์' : 'หมุนวงล้อทดลอง';
    if (!quiet) { msg(m === 'record' ? 'ตรวจใบเสร็จและยอดซื้อก่อนหมุนทุกครั้ง' : 'ทดลองได้ทันที ไม่หักสต็อก', m === 'record' ? 'ok' : ''); if (m === 'record') setTimeout(() => $('#spRc').focus(), 30); }
    drawSide();
  }
  function wireSide() {
    app.querySelectorAll('[data-br]').forEach(b => b.onclick = () => { if (busy || S.pending() || b.dataset.br === branch) return; branch = b.dataset.br; localStorage.setItem(BK, branch); draw(); });
    const f = $('#spSb'); if (f) f.onsubmit = async e => { e.preventDefault(); const b = f.querySelector('button'); b.disabled = true;
      try { signed = await S.signIn($('#sbE').value.trim(), $('#sbP').value); toast('เข้าสู่ระบบ Supabase แล้ว'); await refresh(); } catch (er) { msg(S.errText(er), 'err'); b.disabled = false; } };
    const so = $('#spSo'); if (so) so.onclick = async () => { await S.signOut(); signed = null; loadErr = ''; db = S.SEED; setMode('demo', true); draw(); toast('ออกจาก Supabase แล้ว'); };
  }
  app.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => setMode(b.dataset.mode));

  /* ---------- data ---------- */
  async function refresh() {
    if (S.isCloud()) { signed = await S.session(); if (!signed) { db = S.SEED; loadErr = ''; return draw(); } }
    try { db = await S.load(); loadErr = ''; } catch (e) { loadErr = S.errText(e); db = S.SEED; }
    if (!db.branches[branch]) branch = Object.keys(db.branches)[0];
    if (alive) draw();
  }
  const unwatch = S.watch(() => { if (busy) { dirty = true; return; } refresh(); });

  function validate() {
    const receipt = S.receiptKey($('#spRc').value), raw = $('#spAm').value.replace(/[,\s฿]/g, ''), amount = Number(raw), st = staff()?.name || '';
    const bad = (t, f) => { const el = f && $(f); if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); el.addEventListener('input', () => el.removeAttribute('aria-invalid'), { once: true }); } return { error: t }; };
    if (!receipt) return bad('กรอกเลขใบเสร็จก่อน', '#spRc');
    if (!raw) return bad('กรอกยอดซื้อในบิลก่อน', '#spAm');
    if (!st) return bad('เข้าสู่ระบบพนักงานก่อน');
    if (!Number.isFinite(amount) || amount < db.threshold) return bad(`ยอดซื้อต้องถึง ${num(db.threshold)} บาทต่อบิล`, '#spAm');
    if (db.records.some(r => r.branch === branch && S.receiptKey(r.receipt) === receipt)) return bad('ใบเสร็จนี้ใช้สิทธิ์ไปแล้วในสาขานี้', '#spRc');
    return { receipt, amount, staff: st };
  }

  /* ---------- spin ---------- */
  const lock = on => { busy = on; ['#spGo', '#whlHub'].forEach(s => $(s).disabled = on); app.querySelectorAll('[data-br],[data-mode]').forEach(b => b.disabled = on); $('#spn').classList.toggle('spinning', on); };
  async function spin() {
    if (busy) return;
    if (S.pending()) return resume();
    const rec = mode === 'record', chk = rec ? validate() : {};
    if (chk.error) { msg(chk.error, 'err'); return; }
    const opts = slots(db, branch), i = pickInt(opts.length), prize = choosePrize(db, branch, opts[i]);
    let row = null;
    lock(true);
    if (prize.choose) { if (rec && !S.setPending({ branch, tier: prize.tier, receipt: chk.receipt, amount: chk.amount, staff: chk.staff, time: new Date().toISOString() })) { lock(false); return msg('บันทึกในเบราว์เซอร์ไม่ได้ ห้ามใช้โหมดบันทึกจริงบนเครื่องนี้', 'err'); } }
    else if (rec) {
      msg('กำลังบันทึกสิทธิ์…', 'ok');
      try { row = await S.award({ branch, receipt: chk.receipt, amount: chk.amount, staff: chk.staff, prize: prize.name, points: prize.points, giftId: prize.giftId, tier: prize.tier }); S.setUnseen({ row, emoji: prize.emoji }); }
      catch (e) { lock(false); msg(S.errText(e), 'err'); refresh(); return; }
    }
    msg('กำลังหมุน…', 'ok');
    await turn(i, opts.length);
    if (!alive) return;
    if (prize.choose) return showChoose({ tier: prize.tier, rec, chk });
    show(row ? { ...row, emoji: prize.emoji } : { time: new Date().toISOString(), branch, receipt: '', amount: 0, staff: '-', prize: prize.name, points: prize.points, tier: prize.tier, emoji: prize.emoji, demo: true });
  }
  /* animate to slot i: whole turns + land somewhere inside the slot, a tick and a pointer flick at every rule */
  function turn(i, n) {
    const per = 360 / n, cur = ((rot % 360) + 360) % 360, off = (pickInt(1000) / 1000 - .5) * per * .6;
    const goal = ((360 - (i + .5) * per - off) % 360 + 360) % 360, diff = ((goal - cur) + 360) % 360;
    const turns = RM ? 1 : fast() ? 3 : 6, dur = RM ? 900 : fast() ? 2600 : 6100, from = rot, to = rot + 360 * turns + diff, ptr = $('#whlPtr');
    sfx('wheelGo');
    let last = Math.floor((((-from) % 360) + 360) % 360 / per);
    return new Promise(res => {
      const t0 = performance.now();
      const step = t => {
        if (!alive) return res();
        const k = Math.min(1, (t - t0) / dur), r = from + (to - from) * EASE(k); rot = r;
        C.style.transform = `rotate(${r}deg)`;
        const idx = Math.floor((((-r) % 360) + 360) % 360 / per);
        if (idx !== last) { last = idx; sfx('wheelTick', { k }); if (!lite() && !RM) ptr.animate([{ transform: 'translateX(-50%) rotate(-22deg)' }, { transform: 'translateX(-50%) rotate(0)' }], { duration: 140, easing: 'cubic-bezier(.3,1.6,.6,1)' }); }
        if (k < 1) raf = requestAnimationFrame(step); else res();
      };
      raf = requestAnimationFrame(step);
    });
  }

  /* ---------- choose a gift (grouped tiers) ---------- */
  function showChoose(p) {
    const items = inventory(db, branch, p.tier), bname = db.branches[branch]?.name || '';
    let pick = null;
    sfx('wheelWin');
    const m = modal('schz', `<p class="smod__k disp">${esc(DEF[p.tier]?.e || '🎁')} ได้กลุ่ม</p><h2 class="smod__h disp">${esc(S.TIER[p.tier] || 'ของพิเศษ')}</h2>
      <p class="smod__s">ให้ลูกค้าเลือกของ 1 ชิ้น · ${p.rec ? 'ใบเสร็จ ' + esc(p.chk.receipt) + ' · ' : 'โหมดทดลอง · '}สาขา${esc(bname)}</p>
      <div class="schz__g" role="radiogroup" aria-label="ของรางวัลให้เลือก">${items.map(x => `<button type="button" role="radio" aria-checked="false" data-g="${esc(x.id)}"><span aria-hidden="true">${esc(x.emoji || '🎁')}</span><b>${esc(x.name)}</b><small>เหลือ ${num(x.remaining)} ชิ้น</small></button>`).join('')
        || `<p class="smod__warn">ของในกลุ่มนี้หมดแล้ว ห้ามหมุนใหม่ ให้ผู้จัดการเติมสต็อกกลุ่ม "${esc(S.TIER[p.tier] || p.tier)}" ในหลังร้าน แล้วกลับมาหน้านี้ ระบบจะเปิดให้เลือกของเดิมอีกครั้ง</p>`}</div>
      <p class="spn__msg err" id="chE" role="alert"></p>
      <div class="smod__ft">${items.length ? `<button type="button" class="btn btn--ink" id="chOk" disabled>เลือกของก่อนยืนยัน</button>` : `<a class="btn" href="#admin-spin">ไปเติมสต็อกในหลังร้าน</a>`}</div>`, { label: 'เลือกของรางวัล', esc: !p.rec || !items.length, onClose: () => { lock(false); if (S.pending()) { msg('ยังมีรางวัลที่ต้องเลือกของค้างอยู่ กดหมุนเพื่อเปิดหน้าต่างเลือกของเดิม', 'err'); $('#spGo').textContent = 'กลับไปเลือกของเดิม'; } } });
    const ok = m.querySelector('#chOk');
    m.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { pick = b.dataset.g; m.querySelectorAll('[data-g]').forEach(x => x.setAttribute('aria-checked', x === b)); ok.disabled = false; ok.textContent = 'ยืนยันรับของชิ้นนี้'; });
    setTimeout(() => (m.querySelector('[data-g]') || m.querySelector('.btn'))?.focus(), 80);
    if (ok) ok.onclick = async () => {
      const it = items.find(x => x.id === pick); if (!it) return; ok.disabled = true;
      const prize = { name: it.name, emoji: it.emoji || '🎁', points: 0, giftId: it.id, tier: p.tier };
      if (!p.rec) { m.close(true); return show({ time: new Date().toISOString(), branch, receipt: '', amount: 0, staff: '-', prize: prize.name, points: 0, tier: p.tier, emoji: prize.emoji, demo: true }); }
      try { const row = await S.award({ branch, ...p.chk, prize: prize.name, points: 0, giftId: it.id, tier: p.tier }); S.setPending(null); S.setUnseen({ row, emoji: prize.emoji }); m.close(true); show({ ...row, emoji: prize.emoji }); }
      catch (e) { m.querySelector('#chE').textContent = S.errText(e); if (String(e.message).includes('receipt_used')) { S.setPending(null); m.querySelector('.smod__ft').innerHTML = '<button type="button" class="btn" id="chX">ปิด</button>'; m.querySelector('#chX').onclick = () => m.close(); m.querySelector('#chX').focus(); } else ok.disabled = false;
        if (String(e.message).includes('out_of_stock')) { await refresh(); m.close(true); lock(true); showChoose(p); } }
    };
  }
  function resume() {
    const p = S.pending(); if (!p || !db.branches[p.branch]) { S.setPending(null); return; }
    branch = p.branch; mode = 'record'; $('#spRc').value = p.receipt; $('#spAm').value = p.amount; draw();
    app.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === 'record')); $('#spF').classList.add('on'); $('#spn').classList.add('rec');
    msg('มีรางวัลที่หมุนได้แล้ว รอลูกค้าเลือกของ ทำให้เสร็จก่อนเริ่มบิลใหม่', 'err');
    lock(true); showChoose({ tier: p.tier, rec: true, chk: { receipt: p.receipt, amount: p.amount, staff: p.staff } });
  }

  /* ---------- result ---------- */
  function show(r) {
    const big = r.tier === 'grand', bname = db.branches[r.branch]?.name || '';
    sfx(big ? 'wheelBig' : 'wheelWin');
    const m = modal('sres' + (big ? ' big' : ''), `<div class="sres__burst" aria-hidden="true"><span>${esc(r.emoji || '🎁')}</span></div>
      <p class="smod__k disp">${r.demo ? 'ทดลอง · ไม่บันทึก' : 'ยินดีด้วย!'}</p><h2 class="smod__h disp">${esc(r.prize)}</h2>
      <dl class="sres__dl">${r.demo ? '' : `<div><dt>ใบเสร็จ</dt><dd>${esc(r.receipt)}</dd></div><div><dt>ยอดซื้อ</dt><dd>${num(r.amount)} บาท</dd></div><div><dt>พนักงาน</dt><dd>${esc(r.staff)}</dd></div>`}<div><dt>สาขา</dt><dd>${esc(bname)}</dd></div><div><dt>เวลา</dt><dd>${thDT(r.time)}</dd></div></dl>
      ${!r.demo && r.points > 0 ? `<p class="smod__warn">อย่าลืมเพิ่ม ${r.points} แต้มในระบบสมาชิก แล้วกด "ยืนยันแต้ม" ในหลังร้าน (วงล้อไม่ได้เพิ่มแต้มให้เอง)</p>` : ''}
      <div class="smod__ft">${r.demo ? '' : `<button type="button" class="btn" id="rsPr">พิมพ์สลิป</button>`}<button type="button" class="btn btn--ink" id="rsOk">${r.demo ? 'ปิด' : 'ลูกค้าคนถัดไป'}</button></div>`,
      { label: 'ผลการหมุน', onClose: () => { S.setUnseen(null); lock(false); if (!r.demo) { $('#spRc').value = ''; $('#spAm').value = ''; } msg(r.demo ? 'ทดลองเสร็จแล้ว ไม่มีการบันทึก' : 'บันทึกแล้ว พร้อมรับลูกค้าคนถัดไป', 'ok'); setMode(mode, true); if (dirty || !r.demo) { dirty = false; refresh(); } else drawWheel(); } });
    m.querySelector('#rsOk').onclick = () => m.close();
    const pr = m.querySelector('#rsPr'); if (pr) pr.onclick = () => slip(r, bname);
    setTimeout(() => m.querySelector('#rsOk').focus(), 80);
    confetti(big ? 70 : 40);
  }
  function confetti(n) {
    if (RM) return; if (lite()) n = Math.round(n / 3);
    const box = document.createElement('div'); box.className = 'sconf'; box.setAttribute('aria-hidden', 'true'); document.body.appendChild(box);
    const cols = ['#FFC23D', '#FF9EC7', '#8FD16F', '#5DB7F2', '#B9A4FF', '#000'];
    for (let i = 0; i < n; i++) { const p = document.createElement('i'); p.style.background = cols[i % cols.length]; p.style.left = (Math.random() * 100) + 'vw'; box.appendChild(p);
      p.animate([{ transform: `translate(0,-10vh) rotate(0)` }, { transform: `translate(${(Math.random() - .5) * 30}vw,110vh) rotate(${Math.random() * 900 - 450}deg)` }], { duration: 1800 + Math.random() * 1400, delay: Math.random() * 300, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' }); }
    setTimeout(() => box.remove(), 3600);
  }
  function slip(r, bname) {
    const el = document.createElement('div'); el.className = 'sprint';
    el.innerHTML = `<b>ALLABOUTPET · 12.12 SPIN &amp; WIN</b><p>สาขา${esc(bname)}</p><hr><p>ใบเสร็จ ${esc(r.receipt)}</p><p>ยอดซื้อ ${num(r.amount)} บาท</p><h3>${esc(r.emoji || '')} ${esc(r.prize)}</h3>${r.points ? `<p>แต้มสมาชิก ${r.points} แต้ม (เพิ่มในระบบสมาชิก)</p>` : ''}<hr><p>พนักงาน ${esc(r.staff)}</p><p>${thDT(r.time)}</p><p>รหัส ${esc(r.id || '')}</p>`;
    document.body.appendChild(el); document.body.classList.add('printing');
    const done = () => { document.body.classList.remove('printing'); el.remove(); removeEventListener('afterprint', done); };
    addEventListener('afterprint', done); print(); setTimeout(done, 1500);
  }

  $('#spGo').onclick = spin; $('#whlHub').onclick = spin;
  $('#spF').onsubmit = e => { e.preventDefault(); spin(); };
  const ro = new ResizeObserver(() => { if (!busy) drawWheel(); }); ro.observe(C);

  /* first paint with the clean start data, then the real data; then bring back anything left half-done */
  draw();
  (document.fonts?.ready || Promise.resolve()).then(() => alive && drawWheel());
  refresh().then(() => {
    if (!alive) return;
    const u = S.unseen(); if (S.pending()) resume(); else if (u?.row) { lock(true); show({ ...u.row, emoji: u.emoji }); }
    else msg(mode === 'record' ? '' : 'ทดลองหมุนได้ทันที โดยไม่หักสต็อก');
  });

  return { destroy() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); unwatch(); hush(); document.querySelectorAll('.smod,.sconf').forEach(x => x.remove()); } };
}
