// Pearl-Tea-style effects, adapted: foam dissolve, gooey pour, treat-pile physics, stickers
import { bitImg } from './gl.js';

/* ---------- foam dissolve: colour sheet breaks into growing bubbles ---------- */
export function foam(canvas, color, dur, done) {
  const c = canvas.getContext('2d'), dpr = Math.min(devicePixelRatio, 1.5);
  const W = innerWidth, H = innerHeight; canvas.width = W * dpr; canvas.height = H * dpr; c.scale(dpr, dpr);
  const n = W < 600 ? 5 : 7, cell = W / n, rows = Math.ceil(H / cell) + 1, cells = [];
  for (let y = -1; y <= rows; y++) for (let x = -1; x <= n; x++) { const h1 = fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5), h2 = fract(Math.sin(x * 269.5 + y * 183.3) * 43758.5); cells.push({ x, y, h1, h2 }); }
  const t0 = performance.now();
  (function step(now) {
    const t = Math.min(1, (now - t0) / dur), tt = now / 1000;
    c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); c.fillStyle = color; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'destination-out'; c.beginPath();
    for (const k of cells) {
      const r = clampR((t - .42 * k.h1) / .5) * (2.4 + .4 * k.h2) * .62 * cell;
      if (r <= 0) continue;
      const cx = (k.x + .5 + .42 * Math.sin(6.28 * k.h1 + 1.5 * tt)) * cell, cy = (k.y + .5 + .42 * Math.sin(6.28 * k.h2 + 1.5 * tt)) * cell;
      c.moveTo(cx + r, cy); c.arc(cx, cy, r, 0, 7);
    }
    c.fill();
    if (t < 1) requestAnimationFrame(step); else done();
  })(t0);
}
const fract = v => v - Math.floor(v), clampR = v => Math.max(0, Math.min(1, v));

/* ---------- gooey pour: soft dots thresholded at low res + kibble pellets ---------- */
export class Pour {
  constructor(canvas) {
    this.cv = canvas; this.c = canvas.getContext('2d'); this.lo = document.createElement('canvas'); this.lc = this.lo.getContext('2d', { willReadFrequently: true });
    this.dot = document.createElement('canvas'); this.dot.width = this.dot.height = 32;
    const d = this.dot.getContext('2d'), g = d.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); d.fillStyle = g; d.fillRect(0, 0, 32, 32);
    this.on = false; this.rgb = [0, 0, 0]; this.bits = ['kibble']; this.resize();
    const N = innerWidth < 600 ? 180 : 300; this.P = Array.from({ length: N }, (_, i) => ({ dead: true, d: i / N }));
    this.K = Array.from({ length: innerWidth < 600 ? 18 : 30 }, (_, i) => ({ dead: true, d: i / 30 }));
    this.strip = null;
  }
  resize() { this.W = innerWidth; this.H = innerHeight; const dpr = Math.min(devicePixelRatio, 2); this.cv.width = this.W * dpr; this.cv.height = this.H * dpr; this.c.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.s = 3; this.lo.width = Math.ceil(this.W / this.s); this.lo.height = Math.ceil(this.H / this.s); this.u = Math.min(this.W / 1440, this.H / 900) * (this.W < 820 ? 1.6 : 1); }
  start() { const now = performance.now(); this.on = true; this.P.forEach(p => { p.dead = true; p.born = now + p.d * 260; }); this.K.forEach(k => { k.dead = true; k.born = now + 120 + k.d * 900; }); }
  rip(x, y, w, color, rz) { this.strip = { x, y, w, h: w * .13, color, vx: 4, vy: -9, a: rz * Math.PI / 180, va: .09, life: 1 }; }
  spawn(o, p) { const sp = (1.6 + Math.random() * 2.4) * this.u * 2.2, ang = o.ang + (Math.random() - .5) * .5;
    Object.assign(p, { dead: false, x: o.x + (Math.random() - .5) * 10 * this.u, y: o.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: (10 + Math.random() * 12) * this.u }); }
  frame(o, dt, now) {
    const k = Math.min(3, dt / 16.67), g = .32 * this.u * 2 * k, { c, lc, W, H, s } = this;
    c.clearRect(0, 0, W, H); lc.clearRect(0, 0, this.lo.width, this.lo.height);
    let alive = 0; lc.globalCompositeOperation = 'lighter';
    for (const p of this.P) {
      if (p.dead) { if (this.on && o && now >= p.born) this.spawn(o, p); else continue; }
      p.vy += g; p.vx *= .995; p.x += p.vx * k; p.y += p.vy * k; alive++;
      if (p.y > H + 60) { p.dead = true; p.born = now; continue; }
      const r = p.r / s * 2.2; lc.drawImage(this.dot, p.x / s - r, p.y / s - r, r * 2, r * 2);
    }
    if (alive) {
      const im = lc.getImageData(0, 0, this.lo.width, this.lo.height), d = im.data, [R, G, B] = this.rgb;
      for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255, t = a < .3 ? 0 : a > .6 ? 1 : (a - .3) / .3, hi = a > .95 ? .14 : 0;
        d[i] = R + (255 - R) * hi; d[i + 1] = G + (255 - G) * hi; d[i + 2] = B + (255 - B) * hi; d[i + 3] = t * 255; }
      lc.globalCompositeOperation = 'source-over'; lc.putImageData(im, 0, 0);
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.filter = 'blur(1.5px)'; c.drawImage(this.lo, 0, 0, this.lo.width * s, this.lo.height * s); c.filter = 'none';
    }
    for (const q of this.K) {
      if (q.dead) { if (this.on && o && now >= q.born) { this.spawn(o, q); q.r *= 1.2; q.a = Math.random() * 6; q.va = (Math.random() - .5) * .2; q.img = bitImg(this.bits[Math.floor(Math.random() * this.bits.length)]); } else continue; }
      q.vy += g; q.x += q.vx * k; q.y += q.vy * k; q.a += q.va * k;
      if (q.y > H + 60) { q.dead = true; q.born = now + Math.random() * 400; continue; }
      if (q.img) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.drawImage(q.img, -q.r, -q.r, q.r * 2, q.r * 2); c.restore(); }
    }
    const st = this.strip;
    if (st && st.life > 0) {
      st.vy += g * .8; st.x += st.vx * k; st.y += st.vy * k; st.a += st.va * k; st.life -= .012 * k;
      c.save(); c.globalAlpha = Math.max(0, st.life); c.translate(st.x, st.y); c.rotate(st.a); c.fillStyle = st.color; c.strokeStyle = '#000'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(-st.w / 2, -st.h / 2); c.lineTo(st.w / 2, -st.h / 2);
      for (let x = st.w / 2; x > -st.w / 2; x -= st.w / 14) c.lineTo(x - st.w / 28, st.h / 2 + (Math.round(x) % 2 ? 6 : -2)); c.closePath(); c.fill(); c.stroke(); c.restore();
    }
  }
}
export const hexRGB = (h, dark = 0) => [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - dark)));

/* ---------- treat pile: rain from cursor, circle physics, grows on the floor ---------- */
export class Pile {
  constructor(canvas, kinds) { this.cv = canvas; this.c = canvas.getContext('2d'); this.kinds = kinds; this.B = []; this.max = innerWidth < 600 ? 60 : 100; this.resize(); }
  resize() { const r = this.cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2); this.W = r.width; this.H = r.height; this.cv.width = this.W * dpr; this.cv.height = this.H * dpr; this.c.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.U = this.H / 4.56; this.size = Math.min(this.H * .1, this.W * .19) * (this.W < 600 ? 1.1 : 1); }
  add(x, y) {
    const k = this.kinds[this.B.length % this.kinds.length], b = this.B.length >= this.max ? this.B.shift() : {};
    Object.assign(b, { x: x + (Math.random() - .5) * 12, y, vx: (Math.random() - .5) * 40, vy: 0, a: Math.random() * 6.28, va: (Math.random() - .5) * 4, img: bitImg(k), born: performance.now(), r: this.size * .36 });
    this.B.push(b);
  }
  frame(dt, now) {
    const d = Math.min(.05, dt / 1000), { B, W, H, U, c } = this;
    for (const b of B) {
      b.vy = Math.min(2.2 * U, b.vy + 5 * U * d); b.x += b.vx * d; b.y += b.vy * d; b.a += Math.max(-1, Math.min(1, b.va)) * d;
      if (b.y > H - b.r) { b.y = H - b.r; b.vy *= -.05; b.vx *= .9; b.va *= .9; }
      if (b.x < b.r) { b.x = b.r; b.vx *= -.4; } if (b.x > W - b.r) { b.x = W - b.r; b.vx *= -.4; }
    }
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const a = B[i], e = B[j], dx = e.x - a.x, dy = e.y - a.y, m = a.r + e.r; if (Math.abs(dx) > m || Math.abs(dy) > m) continue;
      const dd = Math.hypot(dx, dy) || .01; if (dd >= m) continue;
      const o = (m - dd) / 2, nx = dx / dd, ny = dy / dd; a.x -= nx * o; a.y -= ny * o; e.x += nx * o; e.y += ny * o;
      const rv = (e.vx - a.vx) * nx + (e.vy - a.vy) * ny; if (rv < 0) { const q = rv * .5; a.vx += nx * q; a.vy += ny * q; e.vx -= nx * q; e.vy -= ny * q; a.va += q * .002; e.va -= q * .002; }
    }
    c.clearRect(0, 0, W, H);
    for (const b of B) { const sc = Math.min(1, (now - b.born) / 200), z = this.size * sc; c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.drawImage(b.img, -z / 2, -z / 2, z, z); c.restore(); }
  }
}

/* ---------- sticker SVGs ---------- */
export function starburst(l1, l2, fill = '#000', ink = '#fff') {
  const pts = []; for (let i = 0; i < 48; i++) { const r = i % 2 ? 80 : 100, a = i / 48 * Math.PI * 2; pts.push((100 + Math.cos(a) * r).toFixed(1) + ',' + (100 + Math.sin(a) * r).toFixed(1)); }
  return `<svg viewBox="0 0 200 200"><polygon points="${pts.join(' ')}" fill="${fill}"/><text x="100" y="92" text-anchor="middle" font-family="Anton" font-size="46" fill="${ink}">${l1}</text><text x="100" y="138" text-anchor="middle" font-family="Kanit" font-weight="800" font-size="34" fill="${ink}">${l2}</text></svg>`;
}
export function ringBadge(txt, id) {
  return `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#fff" stroke="#000" stroke-width="4"/><path id="${id}" d="M100,26 a74,74 0 1,1 -0.1,0" fill="none"/>
  <g class="spin"><text font-family="Anton" font-size="23" letter-spacing="1"><textPath href="#${id}" textLength="462" lengthAdjust="spacing">${txt}</textPath></text></g>
  <g fill="#000"><ellipse cx="100" cy="114" rx="17" ry="14"/><circle cx="76" cy="94" r="8"/><circle cx="90" cy="78" r="8"/><circle cx="110" cy="78" r="8"/><circle cx="124" cy="94" r="8"/></g></svg>`;
}
export const eyesSVG = () => `<svg viewBox="0 0 90 60"><g stroke="#000" stroke-width="5"><ellipse cx="30" cy="30" rx="17" ry="26" fill="#fff"/><ellipse cx="66" cy="30" rx="17" ry="26" fill="#fff"/></g><ellipse cx="35" cy="38" rx="8" ry="11"/><ellipse cx="71" cy="38" rx="8" ry="11"/><path d="M4 18l-4-6M4 34H-3" stroke="#000" stroke-width="4" stroke-linecap="round"/></svg>`;
export const smileySVG = () => `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="#FFC23D" stroke="#000" stroke-width="6"/><circle cx="42" cy="50" r="7"/><circle cx="78" cy="50" r="7"/><path d="M34 72c10 16 42 16 52 0" fill="none" stroke="#000" stroke-width="6" stroke-linecap="round"/></svg>`;
export const ICONS = {
  spark: '<path d="M20 0C22 14 26 18 40 20C26 22 22 26 20 40C18 26 14 22 0 20C14 18 18 14 20 0Z"/>',
  plus: '<path d="M16 4h8v12h12v8H24v12h-8V24H4v-8h12z"/>',
  paw: '<ellipse cx="20" cy="27" rx="8" ry="7"/><circle cx="9" cy="17" r="4"/><circle cx="16" cy="9" r="4"/><circle cx="24" cy="9" r="4"/><circle cx="31" cy="17" r="4"/>',
  bolt: '<path d="M24 0L6 23h12l-4 17 20-25H22z"/>',
  ring: '<circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" stroke-width="4"/>',
};
export const icon = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 40 40" fill="currentColor">${ICONS[k]}</svg>`;

/* stop-motion jiggle every 6 s: steps every 125 ms */
export function jiggle(els) {
  let stop = false;
  const run = () => { if (stop) return; els.forEach(({ el, dur, off, j, base = 0, pulse }) => { const t0 = performance.now();
      const id = setInterval(() => { const p = (performance.now() - t0) / dur; if (p >= 1 || stop) { clearInterval(id); el.style.rotate = base + 'deg'; el.style.scale = ''; return; }
        el.style.rotate = (base + off * Math.sin(Math.PI * p) + (Math.random() * 2 - 1) * j) + 'deg'; if (pulse) el.style.scale = 1 + (pulse - 1) * Math.sin(Math.PI * p); }, 125); }); };
  const iv = setInterval(run, 6000); setTimeout(run, 1200);
  return () => { stop = true; clearInterval(iv); };
}
