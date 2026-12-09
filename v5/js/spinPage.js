/* ---------- #1212: the customer page for the in-store 12.12 SPIN & WIN.
   A poster for the event: the wheel itself is the picture, then how it works, every prize per branch with what is left,
   what points are worth, and the rules. "ลองหมุนเล่น" spins for fun and records nothing. ---------- */
import { TIERS, BRANCH_IDS, load, slots, items, giftsLeft, wheelSVG, turn, pick } from './spin.js';
import { RM, esc } from './main.js';
import { sfx } from './sfx.js';

const fmt = n => Number(n).toLocaleString('th-TH');
const thDate = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'][m - 1]} ${y + 543}`; };
const daysTo = iso => { const [y, m, d] = iso.split('-').map(Number), a = new Date(y, m - 1, d), n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((a - n) / 864e5); };

export function mountSpinPage(app) {
  const db = load();
  let br = 'ekkamai', rot = 0, busy = false;
  const left = daysTo(db.date);
  const when = left > 1 ? `อีก ${left} วัน` : left === 1 ? 'พรุ่งนี้!' : left === 0 ? 'วันนี้!' : 'จบกิจกรรมแล้ว';
  const total = BRANCH_IDS.reduce((a, b) => a + giftsLeft(db, b), 0);

  app.innerHTML = `<section class="spp" id="spp">
    <div class="grid-bg" aria-hidden="true"></div>
    <header class="spp__hero">
      <div class="spp__copy">
        <p class="spp__k"><span class="spp__chip">IN-STORE ONLY</span><span class="spp__chip w">${thDate(db.date)} · ${when}</span></p>
        <h1 class="spp__h disp"><span>12.12</span><span>SPIN&nbsp;&amp;&nbsp;WIN</span></h1>
        <p class="spp__lead">ช้อปที่หน้าร้านครบ <b>฿${fmt(db.threshold)}</b> ต่อบิล หมุนวงล้อได้ 1 ครั้ง <b>ทุกช่องมีรางวัล</b> ได้ทั้งแต้มสะสมและของพรีเมียมจากแบรนด์ดัง</p>
        <div class="spp__cta"><button type="button" class="spp__go" id="sppTry"><span>ลองหมุนเล่น</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button><a class="spp__ghost" href="#stores">ดู 4 สาขาที่ร่วม</a></div>
        <p class="spp__fine">หมุนเล่นบนเว็บไม่ได้รางวัลจริง สิทธิ์จริงหมุนที่เคาน์เตอร์กับพนักงาน</p>
      </div>
      <div class="spp__wheel">
        <div class="spp__sun" aria-hidden="true"></div>
        <div class="spp__w" id="sppW"></div>
        <p class="spp__res" id="sppRes" role="status" aria-live="polite"></p>
      </div>
      <div class="spp__burst" aria-hidden="true"><svg viewBox="-60 -60 120 120">${burst()}<text y="-6">ของรางวัล</text><text class="big" y="22">${fmt(total)}</text></svg></div>
    </header>

    <div class="spp__tape" aria-hidden="true"><div>${Array(8).fill('<span>12.12 SPIN &amp; WIN</span><i>✦</i><span>ซื้อครบ ฿' + fmt(db.threshold) + ' หมุนเลย</span><i>✦</i>').join('')}</div></div>

    <section class="spp__steps" aria-labelledby="sppHow">
      <h2 class="spp__h2 disp" id="sppHow">HOW IT WORKS</h2>
      <ol>
        <li style="--c:#FFC23D"><span class="disp">01</span><div><h3>ช้อปครบ ฿${fmt(db.threshold)}</h3><p>ยอดรวมต่อ 1 ใบเสร็จ ที่สาขาที่ร่วมกิจกรรม วันที่ ${thDate(db.date)}</p></div></li>
        <li style="--c:#FF9EC7"><span class="disp">02</span><div><h3>หมุนที่เคาน์เตอร์</h3><p>พนักงานกรอกเลขใบเสร็จแล้วให้คุณหมุน 1 ใบเสร็จ = 1 สิทธิ์ ไม่ต้องใช้รหัสสมาชิก</p></div></li>
        <li style="--c:#8FD16F"><span class="disp">03</span><div><h3>เลือกของเอง</h3><p>หมุนได้กลุ่มไหน เลือกของในกลุ่มนั้นได้ 1 ชิ้นจากที่ยังมีของ ได้แต้ม พนักงานบันทึกให้</p></div></li>
      </ol>
    </section>

    <section class="spp__prizes" aria-labelledby="sppPz">
      <div class="spp__ph"><h2 class="spp__h2 disp" id="sppPz">PRIZES</h2><p>ของรางวัลแต่ละสาขาไม่เหมือนกัน เลือกสาขาเพื่อดูรายการ</p></div>
      <div class="spp__tabs" role="tablist" aria-label="สาขา">${BRANCH_IDS.map(b => `<button type="button" role="tab" data-b="${b}" aria-selected="${b === br}">${esc(db.branches[b].name)}<small>${fmt(giftsLeft(db, b))} ชิ้น</small></button>`).join('')}</div>
      <div class="spp__grid" id="sppGrid" role="tabpanel"></div>
      <p class="spp__note">จำนวนเป็นยอดตั้งต้นของกิจกรรม ของอาจหมดระหว่างวัน ถามพนักงานที่สาขาได้เลย</p>
    </section>

    <section class="spp__pts" aria-labelledby="sppPt">
      <div class="spp__ticket"><span class="disp">50</span><b>แต้ม</b><i aria-hidden="true">=</i><span class="disp">฿200</span><b>ส่วนลด</b></div>
      <div><h2 id="sppPt">ได้แต้มก็คุ้ม</h2><p>ช่อง 1, 2 และ 3 แต้ม พนักงานบันทึกเข้าบัญชีสมาชิกให้ที่เคาน์เตอร์ สะสมครบ 50 แต้ม แลกส่วนลด 200 บาทในการซื้อครั้งถัดไป</p></div>
    </section>

    <section class="spp__rules" aria-labelledby="sppR">
      <h2 class="spp__h2 disp" id="sppR">THE RULES</h2>
      <ul>
        <li>เฉพาะการซื้อที่หน้าร้าน ${BRANCH_IDS.map(b => esc(db.branches[b].name)).join(' · ')} วันที่ ${thDate(db.date)}</li>
        <li>ยอดซื้อขั้นต่ำ ฿${fmt(db.threshold)} ต่อใบเสร็จ 1 ใบเสร็จหมุนได้ 1 ครั้ง ใบเสร็จที่ใช้สิทธิ์แล้วใช้ซ้ำไม่ได้</li>
        <li>วงล้อมี 12 ช่อง ทุกช่องมีโอกาสเท่ากัน ช่องของรางวัลที่ของหมดแล้วจะเปลี่ยนเป็น 1 แต้ม</li>
        <li>ของรางวัลเปลี่ยนเป็นเงินสดหรือสินค้าอื่นไม่ได้ จำนวนมีจำกัด</li>
        <li>บริษัทขอสงวนสิทธิ์ในการเปลี่ยนแปลงเงื่อนไขโดยไม่ต้องแจ้งล่วงหน้า</li>
      </ul>
    </section>
  </section>`;

  const $ = s => app.querySelector(s), W = $('#sppW'), res = $('#sppRes');
  const drawWheel = () => { W.innerHTML = wheelSVG(slots(db, br), { id: 'sppRot' }); const g = $('#sppRot'); g.style.transform = `rotate(${rot}deg)`; };
  const drawGrid = () => {
    const list = items(db, br).filter(x => x.active !== false), order = ['grand', 'special', 'basic', 'duck', 'scoop'];
    list.sort((a, b) => order.indexOf(a.tier) - order.indexOf(b.tier));
    $('#sppGrid').innerHTML = list.map(x => { const T = TIERS[x.tier], pct = x.original ? x.remaining / x.original : 0, out = x.remaining <= 0;
      return `<article class="spz${out ? ' out' : ''}" style="--c:${T.c === '#000' ? '#FFC23D' : T.c}">
        <span class="spz__ic" aria-hidden="true">${esc(x.emoji)}</span>
        <div class="spz__b"><span class="spz__tier">${T.th}</span><h3>${esc(x.name)}</h3>
          <div class="spz__bar" aria-hidden="true"><i style="width:${Math.round(pct * 100)}%"></i></div>
          <p>${out ? 'หมดแล้ว' : `เหลือ <b>${fmt(x.remaining)}</b> จาก ${fmt(x.original)}`}</p></div></article>`; }).join('') || '<p class="spp__note">สาขานี้ยังไม่มีรายการ</p>';
  };
  drawWheel(); drawGrid();

  $('.spp__tabs').addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (!b || busy || b.dataset.b === br) return; sfx('tap');
    br = b.dataset.b; app.querySelectorAll('.spp__tabs [data-b]').forEach(x => x.setAttribute('aria-selected', x === b)); res.textContent = ''; drawWheel(); drawGrid(); });

  $('#sppTry').onclick = async () => {
    if (busy) return; busy = true; const btn = $('#sppTry'); btn.disabled = true; res.textContent = ''; res.className = 'spp__res';
    const sl = slots(db, br), i = pick(sl.length); sfx('spin');
    rot = await turn($('#sppRot'), i, sl.length, { from: rot, reduce: RM, onTick: () => sfx('tap') });
    const T = TIERS[sl[i]]; sfx(T.gift ? 'bell' : 'pop');
    res.innerHTML = T.gift ? `<b>${T.th}!</b> ถ้าหมุนจริง เลือกของในกลุ่มนี้ได้ 1 ชิ้น` : `<b>+${T.pts} แต้ม</b> ถ้าหมุนจริง พนักงานบันทึกแต้มให้`;
    res.classList.add('on'); busy = false; btn.disabled = false;
  };

  return { v: 'spin' };
}

function burst() { const p = []; for (let i = 0; i < 32; i++) { const a = Math.PI / 16 * i, r = i % 2 ? 46 : 58; p.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`); } return `<polygon points="${p.join(' ')}" fill="#000"/>`; }
