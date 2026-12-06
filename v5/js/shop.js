import { PRODUCTS, PET, KIND, baht } from './data.js';
import { thumb } from './gl.js';
import { addToCart, esc, RM, TOUCH } from './main.js';

export const card = p => `<a class="pc" href="#p-${p.id}" style="--c:${p.color}">
  <div class="img">${p.kind !== 'dry' ? `<span class="badge">${KIND[p.kind]}</span>` : ''}<img src="${thumb(p.id)}" alt="ถุง ${esc(p.th)} ด้านหน้า" loading="lazy"><img src="${thumb(p.id, true)}" alt="" loading="lazy"></div>
  <div class="body"><h3>${p.en}</h3><p class="th">${p.th}</p><p class="meta">${PET[p.pet]} · ${KIND[p.kind]} · ${p.sizes.length} ขนาด</p>
    <div class="foot"><span class="price" style="font-size:30px"><small>เริ่ม</small>${baht(p.sizes[0][1])}</span><button class="add" type="button" data-add="${p.id}" aria-label="ใส่ ${esc(p.th)} ${esc(p.sizes[0][0])} ลงตะกร้า">+</button></div></div></a>`;
export function bindAdd(root) { root.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) { e.preventDefault(); addToCart(b.dataset.add, 0, 1, b.closest('.pc').querySelector('img')); } }); }

const F = [['all', 'ทั้งหมด'], ['dog', 'หมา'], ['cat', 'แมว'], ['treat', 'ขนม']];
export function mountShop(app, f) {
  if (!F.some(x => x[0] === f)) f = 'all';
  const word = f === 'dog' ? 'DOGS' : f === 'cat' ? 'CATS' : f === 'treat' ? 'TREATS' : 'SHOP';
  app.innerHTML = `<section class="shead"><h1 class="disp" aria-label="${word}">${[...word].map(c => `<i>${c}</i>`).join('')}</h1>
      <p>อาหารเม็ด อาหารเปียก และขนม ทุกสูตรเนื้อแท้มาก่อน</p></section>
    <div class="tools"><div class="chips" role="group" aria-label="กรองประเภท">${F.map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${k === f}">${l}</button>`).join('')}</div>
      <label class="sr" for="q">ค้นหาสินค้า</label><input id="q" type="search" placeholder="ค้นหา เช่น แซลมอน, ไก่" autocomplete="off">
      <label class="sr" for="sort">เรียงตาม</label><select id="sort"><option value="pop">แนะนำ</option><option value="lo">ราคาต่ำไปสูง</option><option value="hi">ราคาสูงไปต่ำ</option><option value="pro">โปรตีนสูงสุด</option></select>
      <span class="cnt" id="cnt" aria-live="polite"></span></div>
    <section class="pgrid" id="grid" aria-label="รายการสินค้า"></section>`;
  const $ = s => app.querySelector(s), grid = $('#grid');
  let q = '';
  function draw() {
    let list = PRODUCTS.filter(p => f === 'all' || (f === 'treat' ? p.kind === 'treat' : p.pet === f));
    if (q) list = list.filter(p => (p.en + ' ' + p.th + ' ' + p.ing).toLowerCase().includes(q.toLowerCase()));
    const s = $('#sort').value;
    if (s === 'lo') list.sort((a, b) => a.sizes[0][1] - b.sizes[0][1]); if (s === 'hi') list.sort((a, b) => b.sizes[0][1] - a.sizes[0][1]);
    if (s === 'pro') list.sort((a, b) => parseFloat(b.nut.โปรตีน) - parseFloat(a.nut.โปรตีน));
    $('#cnt').textContent = `${list.length} รายการ`;
    grid.innerHTML = list.length ? list.map(card).join('') : `<div class="empty"><h2>ไม่เจอ “${esc(q)}”</h2><p>ลองคำอื่น เช่น ไก่ ทูน่า หรือ <button class="btn" type="button" id="clr" style="margin-top:12px">ล้างการค้นหา</button></p></div>`;
    $('#clr') && ($('#clr').onclick = () => { $('#q').value = q = ''; draw(); });
    if (!RM) grid.querySelectorAll('.pc').forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: i * 60, easing: 'cubic-bezier(.22,.9,.24,1)', fill: 'backwards' }));
  }
  app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { location.hash = b.dataset.f === 'all' ? 'shop' : 'shop-' + b.dataset.f; });
  $('#q').oninput = e => { q = e.target.value.trim(); draw(); };
  $('#sort').onchange = draw;
  bindAdd(grid); draw();
  // kinetic heading: letters stretch with scroll speed
  const letters = [...app.querySelectorAll('.shead i')]; let ly = scrollY, v = 0;
  return { frame() { if (RM) return; const y = scrollY; v += ((y - ly) - v) * .15; ly = y; const k = Math.min(.5, Math.abs(v) / 60);
      letters.forEach((l, i) => l.style.transform = `scaleY(${1 + k * (0.5 + 0.5 * Math.sin(i * 1.3 + performance.now() / 300))}) skewX(${-v * .25}deg)`); } };
}
