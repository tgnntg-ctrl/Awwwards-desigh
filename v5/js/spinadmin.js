/* ---------- back office: 12.12 wheel tab ----------
   Records from every counter, the points queue (points are added in the member system by hand, then confirmed here),
   prize stock per branch with a change log, threshold + event date, CSV/JSON export, and the Supabase connection.
   Works the same on local data (this browser) and on Supabase; with Supabase the list updates live. */
import * as S from './spinstore.js';
import { esc, toast } from './main.js';
import { download } from './xlsx.js';

const num = n => Number(n || 0).toLocaleString('th-TH');
const thDT = t => t ? new Date(t).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
const TIERS = ['basic', 'special', 'grand', 'duck', 'scoop', 'extras'];
const ADJ = { edit: 'แก้ของรางวัล', create: 'เพิ่มของรางวัล', archive: 'นำออก', restore: 'นำกลับ', stock: 'ปรับสต็อก', confirm_points_manual: 'ยืนยันแต้ม', confirm_points: 'ยืนยันแต้ม', import_from_browser: 'ส่งข้อมูลขึ้น Supabase' };
let br = 'all', q = '', more = 60, unwatch = null;

export function spinTab(M, { can, who, did, bar, ic }) {
  unwatch?.(); unwatch = null;
  const edit = can('spin.edit'), cloud = S.isCloud();
  M.innerHTML = bar('วงล้อ 12.12', `<div class="adm__tools"><a class="abtn y" href="#spin">${ic('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v9l6 4')}เปิดหน้าวงล้อ</a><button type="button" class="abtn" id="swCsv" disabled>CSV</button><button type="button" class="abtn" id="swJson" disabled>สำรอง JSON</button></div>`)
    + `<div id="swBody"><p class="adm__note">กำลังโหลด…</p></div>`;
  const B = () => M.querySelector('#swBody');
  let db = null, session = null;

  async function load() {
    if (!M.isConnected) return;
    if (cloud) session = await S.session();
    if (cloud && !session) { db = null; return paint(); }
    try { db = await S.load(); } catch (e) { db = null; return paint(S.errText(e)); }
    paint();
  }
  const srcCard = err => `<section class="acard sw-src"><header class="acard__hd"><div><h2>ที่เก็บข้อมูล</h2><p>${cloud ? 'ทุกเคาน์เตอร์ทุกสาขาใช้ข้อมูลชุดเดียวกัน อัปเดตสด' : 'ตอนนี้เก็บในเบราว์เซอร์เครื่องนี้เท่านั้น แต่ละเครื่องแยกกัน'}</p></div><span class="spn__badge ${cloud ? 'cl' : ''}">${cloud ? '☁ Supabase' : '💾 เครื่องนี้'}</span></header>
    ${err ? `<p class="spn__err">${esc(err)}</p>` : ''}
    ${cloud && !session ? `<form class="sw-in" id="swIn" novalidate><p>เข้าสู่ระบบ Supabase ของร้านเพื่อดูและบันทึกข้อมูล</p><label class="fl"><span>อีเมล</span><input id="swE" type="email" autocomplete="username"></label><label class="fl"><span>รหัสผ่าน</span><input id="swP" type="password" autocomplete="current-password"></label><button class="abtn y" type="submit">เข้าสู่ระบบ</button></form>` : ''}
    ${cloud && session ? `<p class="sw-me">เข้าสู่ระบบเป็น <b>${esc(session.user?.email || '')}</b> <button type="button" class="abtn sm" id="swOut">ออก</button></p>` : ''}
    ${edit ? `<details class="sw-cfg"${!cloud ? ' open' : ''}><summary>${cloud ? 'ตั้งค่าการเชื่อม Supabase' : 'เชื่อม Supabase (ให้ทุกสาขาเห็นข้อมูลเดียวกัน)'}</summary>
      <ol class="sw-steps"><li>เปิด Supabase → SQL Editor → <button type="button" class="abtn sm" id="swSql">คัดลอกคำสั่ง SQL</button> วางแล้วกด Run (รันซ้ำได้ ไม่ทับข้อมูล)</li><li>Authentication → Users → เพิ่มผู้ใช้ให้พนักงาน/เคาน์เตอร์</li><li>Project Settings → API → คัดลอก Project URL และ anon public key มาวางด้านล่าง</li></ol>
      <form id="swCfg" class="sw-cfgf" novalidate><label class="fl"><span>Project URL</span><input id="swU" placeholder="https://xxxx.supabase.co" value="${esc(S.cfg()?.url || '')}" spellcheck="false"></label>
        <label class="fl"><span>anon public key</span><input id="swK" placeholder="eyJhbGciOi… หรือ sb_publishable_…" value="${esc(S.cfg()?.key || '')}" spellcheck="false"></label>
        <p class="spn__err" id="swCe" role="alert" hidden></p>
        <div class="sw-row"><button class="abtn y" type="submit">บันทึกการเชื่อม</button>${cloud && !S.cfg()?.file ? '<button type="button" class="abtn" id="swOff">เลิกเชื่อม (กลับไปเก็บในเครื่อง)</button>' : ''}</div>
        ${S.cfg()?.file ? '<p class="adm__note">ค่านี้มาจากไฟล์ js/config.js ใช้กับทุกเครื่อง</p>' : '<p class="adm__note">ค่าที่บันทึกตรงนี้ใช้เฉพาะเบราว์เซอร์นี้ ถ้าจะใช้ทุกเครื่องให้ใส่ใน js/config.js</p>'}</form>
      ${cloud && session ? `<p class="adm__note">ย้ายข้อมูลที่เคยเก็บในเบราว์เซอร์นี้ (ของรางวัล สต็อก ประวัติ) ขึ้น Supabase ใช้ตอนเริ่มเชื่อมครั้งแรกเท่านั้น</p><button type="button" class="abtn" id="swPush">ส่งข้อมูลในเครื่องขึ้น Supabase</button>` : ''}
      ${!cloud ? `<p class="adm__note">นำเข้าไฟล์สำรอง JSON จากโปรแกรมวงล้อ V6 (ทับข้อมูลในเครื่องนี้)</p><label class="abtn sm sw-file">นำเข้า JSON<input type="file" id="swImp" accept="application/json,.json"></label>` : ''}
    </details>` : ''}</section>`;

  function paint(err) {
    if (!M.isConnected) return;
    if (!db) { B().innerHTML = srcCard(err); return wire(); }
    M.querySelector('#swCsv').disabled = M.querySelector('#swJson').disabled = false;
    const branches = Object.entries(db.branches), inB = r => br === 'all' || r.branch === br, bn = id => db.branches[id]?.name || id;
    const recs = db.records.filter(inB), today = new Date().toDateString();
    const pend = recs.filter(r => r.points > 0 && r.pointsStatus !== 'done');
    const items = branches.filter(([id]) => br === 'all' || id === br).flatMap(([, b]) => b.items.filter(x => !x.archived));
    const qk = S.receiptKey(q), shown = recs.filter(r => !qk || S.receiptKey(r.receipt).includes(qk) || (r.staff || '').toUpperCase().includes(qk) || (r.prize || '').toUpperCase().includes(qk)).slice().reverse();
    const sb = br === 'all' ? branches[0]?.[0] : br, sitems = db.branches[sb]?.items || [];
    B().innerHTML = srcCard(err) + `
      <div class="seg sw-br" role="group" aria-label="สาขา"><button type="button" data-b="all" aria-pressed="${br === 'all'}">ทุกสาขา</button>${branches.map(([id, b]) => `<button type="button" data-b="${esc(id)}" aria-pressed="${br === id}">${esc(b.name)}</button>`).join('')}</div>
      <div class="kpis"><div class="kpi big"><span>หมุนแล้ว (บันทึกจริง)</span><b>${num(recs.length)}</b><small class="dl">วันนี้ ${num(recs.filter(r => new Date(r.time).toDateString() === today).length)} ครั้ง</small></div>
        <div class="kpi ${pend.length ? 'warn' : ''}"><span>แต้มรอยืนยัน</span><b>${num(pend.length)}</b><small class="dl">${num(pend.reduce((a, r) => a + r.points, 0))} แต้ม</small></div>
        <div class="kpi"><span>แจกของไปแล้ว</span><b>${num(recs.filter(r => r.giftId).length)}</b><small class="dl">ชิ้น</small></div>
        <div class="kpi ${items.some(x => x.remaining <= 0) ? 'bad' : ''}"><span>ของคงเหลือ</span><b>${num(items.reduce((a, x) => a + x.remaining, 0))}</b><small class="dl">${items.filter(x => x.remaining <= 0).length} รายการหมด</small></div></div>
      <div class="agrid">
        <section class="acard"><header class="acard__hd"><div><h2>แต้มรอยืนยัน</h2><p>เพิ่มแต้มในระบบสมาชิกก่อน แล้วค่อยกดยืนยันที่นี่ (วงล้อไม่ได้เพิ่มแต้มเอง)</p></div></header>
          ${pend.length ? `<ul class="sw-q">${pend.slice().reverse().map(r => `<li><span><b>${esc(r.receipt)}</b><small>${esc(bn(r.branch))} · ${thDT(r.time)} · ${esc(r.staff)}</small></span><em>${r.points} แต้ม</em><button type="button" class="abtn sm" data-cf="${esc(r.id)}">เพิ่มแล้ว ยืนยัน</button></li>`).join('')}</ul>` : '<p class="empty">ไม่มีแต้มค้าง เยี่ยม!</p>'}</section>
        <section class="acard"><header class="acard__hd"><div><h2>ขั้นต่ำและวันกิจกรรม</h2><p>ใช้กับทุกสาขา</p></div></header>
          <form id="swSet" class="sw-set" novalidate><label class="fl"><span>ยอดซื้อขั้นต่ำต่อบิล (บาท)</span><input id="swTh" inputmode="numeric" value="${db.threshold}" ${edit ? '' : 'readonly'}></label>
            <label class="fl"><span>วันกิจกรรม</span><input id="swDt" type="date" value="${esc(db.eventDate)}" ${edit ? '' : 'readonly'}></label>${edit ? '<button class="abtn y" type="submit">บันทึก</button>' : ''}</form></section>
      </div>
      <section class="acard sw-wide"><header class="acard__hd"><div><h2>ของรางวัล · ${esc(bn(sb))}</h2><p>${br === 'all' ? 'เลือกสาขาด้านบนเพื่อดูสาขาอื่น · ' : ''}${edit ? 'แก้ชื่อ กลุ่ม หรือจำนวนคงเหลือ แล้วกดบันทึก ทุกการแก้มีบันทึกย้อนหลัง' : 'ดูอย่างเดียว'}</p></div></header>
        <div class="atbl-wrap sw-tw"><table class="atbl sw-pt"><thead><tr><th>ของ</th><th>กลุ่ม</th><th class="n">เริ่มต้น</th><th class="n">คงเหลือ</th><th>เปิด</th>${edit ? '<th></th>' : ''}</tr></thead><tbody>
          ${sitems.filter(x => !x.archived).map(x => edit ? `<tr data-id="${esc(x.id)}"><td><span class="sw-nm"><input class="sw-em" value="${esc(x.emoji || '🎁')}" aria-label="อีโมจิ" maxlength="4"><input class="sw-n" value="${esc(x.name)}" aria-label="ชื่อของรางวัล"></span></td>
              <td><select class="sw-t" aria-label="กลุ่ม">${TIERS.map(t => `<option value="${t}" ${t === x.tier ? 'selected' : ''}>${S.TIER[t]}</option>`).join('')}</select></td><td class="n">${num(x.original)}</td>
              <td class="n"><input class="sw-r" inputmode="numeric" value="${x.remaining}" aria-label="คงเหลือ"></td><td><input type="checkbox" class="sw-a" ${x.active !== false ? 'checked' : ''} aria-label="เปิดให้สุ่ม"></td><td><button type="button" class="abtn sm" data-ar="${esc(x.id)}">นำออก</button></td></tr>`
            : `<tr><td>${esc(x.emoji || '🎁')} ${esc(x.name)}</td><td>${esc(S.TIER[x.tier] || x.tier)}</td><td class="n">${num(x.original)}</td><td class="n">${x.remaining <= 0 ? '<span class="zero">หมด</span>' : num(x.remaining)}</td><td>${x.active !== false ? '✓' : '–'}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">ยังไม่มีของรางวัล</td></tr>'}
        </tbody></table></div>
        ${edit ? `<div class="sw-row"><button type="button" class="abtn y" id="swSave">บันทึกของรางวัล</button></div>
          <form id="swAdd" class="sw-add" novalidate><b>เพิ่มของรางวัล</b><input id="aEm" value="🎁" aria-label="อีโมจิ" maxlength="4" class="sw-em"><input id="aN" placeholder="ชื่อของรางวัล" aria-label="ชื่อของรางวัล"><select id="aT" aria-label="กลุ่ม">${TIERS.map(t => `<option value="${t}">${S.TIER[t]}</option>`).join('')}</select><input id="aR" inputmode="numeric" placeholder="จำนวน" aria-label="จำนวน"><button class="abtn" type="submit">เพิ่ม</button></form>
          ${sitems.some(x => x.archived) ? `<p class="adm__note">ที่นำออกแล้ว: ${sitems.filter(x => x.archived).map(x => `<button type="button" class="abtn sm" data-rs="${esc(x.id)}">${esc(x.emoji || '')} ${esc(x.name)} · นำกลับ</button>`).join(' ')}</p>` : ''}` : ''}
      </section>
      <section class="acard sw-wide"><header class="acard__hd"><div><h2>ประวัติการหมุน</h2><p>${num(recs.length)} รายการ · ใบเสร็จ 1 ใบใช้ได้ 1 ครั้งต่อสาขา</p></div><input class="sw-q-in" id="swQ" type="search" placeholder="ค้นใบเสร็จ พนักงาน รางวัล" value="${esc(q)}" aria-label="ค้นหาประวัติ"></header>
        <div class="atbl-wrap sw-tw"><table class="atbl"><thead><tr><th>เวลา</th><th>สาขา</th><th>ใบเสร็จ</th><th class="n">ยอดซื้อ</th><th>พนักงาน</th><th>รางวัล</th><th>แต้ม</th></tr></thead><tbody>
          ${shown.slice(0, more).map(r => `<tr><td>${thDT(r.time)}</td><td>${esc(bn(r.branch))}</td><td><b>${esc(r.receipt)}</b></td><td class="n">${num(r.amount)}</td><td>${esc(r.staff)}</td><td>${esc(r.prize)}</td><td>${r.points ? `${r.points} ${r.pointsStatus === 'done' ? '<span class="ast ast--done">✓ ยืนยันแล้ว</span>' : '<span class="ast ast--packing">รอ</span>'}` : '–'}</td></tr>`).join('') || `<tr><td colspan="7" class="empty">${q ? 'ไม่พบรายการที่ค้น' : 'ยังไม่มีการหมุนแบบบันทึกจริง'}</td></tr>`}
        </tbody></table></div>${shown.length > more ? `<button type="button" class="abtn more" id="swMore">ดูเพิ่ม (${num(shown.length - more)})</button>` : ''}</section>
      <section class="acard sw-wide"><header class="acard__hd"><div><h2>บันทึกการแก้ไข</h2><p>ล่าสุด 40 รายการ</p></div></header>
        <ul class="sw-log">${db.adjustments.filter(a => br === 'all' || a.branch === br || !a.branch).slice(-40).reverse().map(a => `<li><time>${thDT(a.time)}</time><b>${esc(ADJ[a.type] || a.type)}</b><span>${esc(a.itemName || a.receipt || '')}${a.branch ? ' · ' + esc(bn(a.branch)) : ''}${a.type === 'stock' ? ` · ${a.from} → ${a.to}` : ''}${a.staff ? ' · ' + esc(a.staff) : ''}</span></li>`).join('') || '<li class="empty">ยังไม่มี</li>'}</ul></section>`;
    wire();
  }

  const busy = async (btn, f) => { if (btn) btn.disabled = true; try { await f(); } catch (e) { toast(S.errText(e)); if (String(e.message).includes('stock_changed')) await load(); } finally { if (btn?.isConnected) btn.disabled = false; } };
  function wire() {
    const $ = s => M.querySelector(s);
    const f = $('#swIn'); if (f) f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('button'), async () => { await S.signIn($('#swE').value.trim(), $('#swP').value); toast('เข้าสู่ระบบ Supabase แล้ว'); await load(); }); };
    const o = $('#swOut'); if (o) o.onclick = async () => { await S.signOut(); toast('ออกจาก Supabase แล้ว'); load(); };
    const cf = $('#swCfg'); if (cf) cf.onsubmit = e => { e.preventDefault(); const ce = $('#swCe'), r = S.cleanCfg($('#swU').value, $('#swK').value);
      [$('#swU'), $('#swK')].forEach(x => x.removeAttribute('aria-invalid'));
      if (r.error) { ce.textContent = r.error; ce.hidden = false; const f = $(r.field === 'u' ? '#swU' : '#swK'); f.setAttribute('aria-invalid', 'true'); f.focus(); return; }
      if (!S.setCfg(r)) { ce.textContent = 'เบราว์เซอร์นี้บันทึกค่าไม่ได้ (โหมดไม่ระบุตัวตนหรือปิดที่เก็บข้อมูล) ให้ใส่ค่าใน js/config.js แทน'; ce.hidden = false; return; }
      did('spin', 'บันทึกการเชื่อม Supabase แล้ว เข้าสู่ระบบด้วยบัญชี Supabase ของร้านเพื่อเริ่มใช้'); spinTab(M, { can, who, did, bar, ic }); };
    const off = $('#swOff'); if (off) off.onclick = () => { S.setCfg(null); did('spin', 'เลิกเชื่อม Supabase กลับไปเก็บในเครื่อง'); spinTab(M, { can, who, did, bar, ic }); };
    const sq = $('#swSql'); if (sq) sq.onclick = () => busy(sq, async () => { const r = await fetch('supabase/spin.sql'); if (!r.ok) throw new Error('โหลดไฟล์ SQL ไม่ได้'); const t = await r.text();
      try { await navigator.clipboard.writeText(t); toast('คัดลอก SQL แล้ว ไปวางใน Supabase SQL Editor ได้เลย'); } catch { download(new Blob([t], { type: 'text/plain' }), 'spin.sql'); toast('ดาวน์โหลด spin.sql แล้ว เปิดไฟล์แล้วคัดลอกไปวาง'); } });
    const push = $('#swPush'); if (push) push.onclick = () => { if (push.dataset.sure !== '1') { push.dataset.sure = '1'; push.textContent = 'กดอีกครั้งเพื่อส่งขึ้น Supabase'; return; } busy(push, async () => { db = await S.pushLocalToCloud(); did('spin', 'ส่งข้อมูลวงล้อในเครื่องขึ้น Supabase แล้ว'); paint(); }); };
    const imp = $('#swImp'); if (imp) imp.onchange = () => { const file = imp.files[0]; if (!file) return; file.text().then(t => { try { db = S.importLocal(JSON.parse(t)); did('spin', `นำเข้าข้อมูลวงล้อ ${db.records.length} รายการ`); paint(); } catch (e) { toast(S.errText(e).includes('JSON') ? 'ไฟล์ไม่ใช่ JSON' : S.errText(e)); } }); };
    M.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { br = b.dataset.b; more = 60; paint(); });
    M.querySelectorAll('[data-cf]').forEach(b => b.onclick = () => { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'แน่ใจ? กดอีกครั้ง'; b.classList.add('y'); return; }
      busy(b, async () => { const r = db.records.find(x => x.id === b.dataset.cf); db = await S.confirmPoints(b.dataset.cf, who()); did('spin', `ยืนยันแต้ม ${r?.points || ''} แต้ม ใบเสร็จ ${r?.receipt || ''}`, r?.receipt); paint(); }); });
    const set = $('#swSet'); if (set && edit) set.onsubmit = e => { e.preventDefault(); const th = Math.round(Number($('#swTh').value.replace(/[,\s]/g, ''))), dt = $('#swDt').value;
      if (!Number.isFinite(th) || th < 1 || th > 1e7 || !dt) { toast('ใส่ยอดขั้นต่ำและวันที่ให้ถูกต้อง'); return; }
      busy(set.querySelector('button'), async () => { db = await S.saveSettings(br === 'all' ? Object.keys(db.branches)[0] : br, th, dt, [], null); did('spin', `ตั้งขั้นต่ำวงล้อ ${num(th)} บาท วันที่ ${dt}`); paint(); }); };
    const sv = $('#swSave'); if (sv) sv.onclick = () => { const sb = br === 'all' ? Object.keys(db.branches)[0] : br, shown = db.branches[sb].items;
      const edits = [...M.querySelectorAll('.sw-pt tr[data-id]')].map(tr => ({ id: tr.dataset.id, name: tr.querySelector('.sw-n').value.trim(), emoji: tr.querySelector('.sw-em').value.trim() || '🎁', tier: tr.querySelector('.sw-t').value, remaining: Number(tr.querySelector('.sw-r').value), active: tr.querySelector('.sw-a').checked }));
      const bad = edits.find(x => !x.name || !Number.isInteger(x.remaining) || x.remaining < 0 || x.remaining > 99999); if (bad) { toast('ชื่อห้ามว่าง และจำนวนต้องเป็นเลขเต็ม 0 ขึ้นไป'); return; }
      busy(sv, async () => { const r = await S.savePrizes(sb, edits, shown); db = r.db; did('spin', r.changed ? `บันทึกของรางวัล ${r.changed} รายการ (${db.branches[sb].name})` : 'ไม่มีอะไรเปลี่ยน'); paint(); }); };
    const add = $('#swAdd'); if (add) add.onsubmit = e => { e.preventDefault(); const sb = br === 'all' ? Object.keys(db.branches)[0] : br, n = $('#aN').value.trim(), r = Number($('#aR').value);
      if (!n || !Number.isInteger(r) || r < 0 || r > 99999) { toast('ใส่ชื่อและจำนวนให้ถูกต้อง'); return; }
      busy(add.querySelector('button'), async () => { db = await S.addPrize(sb, { name: n, emoji: $('#aEm').value.trim(), tier: $('#aT').value, remaining: r }); did('spin', `เพิ่มของรางวัล ${n}`); paint(); }); };
    M.querySelectorAll('[data-ar],[data-rs]').forEach(b => b.onclick = () => { const sb = br === 'all' ? Object.keys(db.branches)[0] : br, ar = !!b.dataset.ar, id = b.dataset.ar || b.dataset.rs;
      busy(b, async () => { db = await S.setArchived(sb, id, ar); did('spin', ar ? 'นำของรางวัลออกจากวงล้อ' : 'นำของรางวัลกลับเข้าวงล้อ'); paint(); }); });
    const qi = $('#swQ'); if (qi) qi.oninput = () => { clearTimeout(qi._t); qi._t = setTimeout(() => { q = qi.value; more = 60; const pos = qi.selectionStart; paint(); const n = M.querySelector('#swQ'); n.focus(); n.setSelectionRange(pos, pos); }, 250); };
    const mo = $('#swMore'); if (mo) mo.onclick = () => { more += 100; paint(); };
    const csv = $('#swCsv'); csv.onclick = () => { if (!db) return; const bn = id => db.branches[id]?.name || id, cell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const rows = [['เวลา', 'สาขา', 'เลขใบเสร็จ', 'ยอดซื้อ', 'พนักงาน', 'รางวัล', 'แต้ม', 'รหัสของรางวัล', 'สถานะแต้ม', 'ผู้ยืนยันแต้ม', 'เวลายืนยันแต้ม'], ...db.records.filter(r => br === 'all' || r.branch === br).map(r => [new Date(r.time).toLocaleString('th-TH'), bn(r.branch), r.receipt, r.amount, r.staff, r.prize, r.points, r.giftId || '', r.points ? (r.pointsStatus === 'done' ? 'ยืนยันแล้ว' : 'รอยืนยัน') : '', r.pointsConfirmedBy || '', r.pointsConfirmedAt ? new Date(r.pointsConfirmedAt).toLocaleString('th-TH') : ''])];
      download(new Blob(['﻿' + rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }), `AAP_12-12_${br}_${new Date().toISOString().slice(0, 10)}.csv`); did('report', 'ดาวน์โหลด CSV วงล้อ 12.12'); };
    $('#swJson').onclick = () => { if (!db) return; download(new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' }), `AAP_12-12_backup_${new Date().toISOString().slice(0, 10)}.json`); did('report', 'สำรอง JSON วงล้อ 12.12'); };
  }

  load();
  unwatch = S.watch(() => { if (!M.isConnected) { unwatch?.(); unwatch = null; return; } if (M.querySelector(':focus')?.matches('input,select')) return; load(); });
}
