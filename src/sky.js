// Canvas sky: day → sunset gradient, drifting clouds, floating treats that dodge the pointer.
// mode "night": stars + shooting stars. Pauses itself when off-screen.

const lerp = (a, b, t) => a + (b - a) * t;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(",")})`; };

export class Sky {
  constructor(canvas, { mode = "day" } = {}) {
    this.c = canvas; this.x = canvas.getContext("2d"); this.mode = mode;
    this.p = 0; this.scroll = 0; this.t = 0; this.running = false;
    this.mouse = { x: -999, y: -999 };
    this.small = matchMedia("(max-width: 700px)").matches;
    this.resize(); this.seed();
    addEventListener("resize", () => { this.resize(); this.seed(); });
    canvas.parentElement.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect(); this.mouse.x = e.clientX - r.left; this.mouse.y = e.clientY - r.top;
    });
    canvas.parentElement.addEventListener("pointerleave", () => (this.mouse.x = this.mouse.y = -999));
    new IntersectionObserver(([e]) => (e.isIntersecting ? this.start() : this.stop())).observe(canvas);
  }
  resize() {
    const d = Math.min(devicePixelRatio || 1, this.small ? 1.5 : 2);
    this.w = this.c.clientWidth; this.h = this.c.clientHeight;
    this.c.width = this.w * d; this.c.height = this.h * d; this.x.setTransform(d, 0, 0, d, 0, 0);
  }
  seed() {
    const { w, h } = this, R = Math.random;
    this.clouds = Array.from({ length: this.small ? 7 : 11 }, (_, i) => ({
      layer: i % 3, x: R() * w * 1.2 - w * 0.1, y: R() * h * 0.55, s: 0.5 + R() * 0.9 + (i % 3) * 0.35, v: 0.08 + (i % 3) * 0.12,
    }));
    const kinds = ["kibble", "kibble", "bone", "paw", "heart", "star"];
    const cols = ["#ffd23f", "#ff5fa2", "#ff7a2f", "#fff3e3", "#b9a6ff", "#3ddc97"];
    this.parts = Array.from({ length: this.small ? 16 : 30 }, () => ({
      k: kinds[(R() * kinds.length) | 0], c: cols[(R() * cols.length) | 0],
      x: R() * w, y: R() * h * 0.85, bx: 0, by: 0, ox: 0, oy: 0,
      s: 8 + R() * 14, r: R() * 6.28, vr: (R() - 0.5) * 0.01, ph: R() * 6.28, depth: 0.4 + R() * 0.9,
    }));
    this.parts.forEach((p) => { p.bx = p.x; p.by = p.y; });
    this.stars = Array.from({ length: this.small ? 90 : 180 }, () => ({ x: R() * w, y: R() * h * 0.8, r: R() * 1.6 + 0.3, ph: R() * 6.28 }));
    this.shoot = null;
  }
  start() { if (this.running) return; this.running = true; const loop = () => { if (!this.running) return; this.t += 1 / 60; this.draw(); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  stop() { this.running = false; }

  cloud(x, y, s, a) {
    const g = this.x; g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath();
    [[0, 0, 40], [38, -18, 34], [74, -4, 38], [104, 10, 28], [-34, 10, 28], [36, 16, 36]].forEach(([dx, dy, r]) => {
      g.moveTo(x + dx * s + r * s, y + dy * s); g.arc(x + dx * s, y + dy * s, r * s, 0, 6.28);
    });
    g.fill();
  }
  shape(p) {
    const g = this.x, s = p.s; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c;
    if (p.k === "kibble") { g.beginPath(); g.ellipse(0, 0, s, s * 0.72, 0, 0, 6.28); g.fill(); g.fillStyle = "rgba(0,0,0,.12)"; g.beginPath(); g.ellipse(s * 0.2, s * 0.15, s * 0.5, s * 0.3, 0, 0, 6.28); g.fill(); }
    else if (p.k === "bone") { g.fillRect(-s, -s * 0.28, s * 2, s * 0.56); [[-s, -s * 0.3], [-s, s * 0.3], [s, -s * 0.3], [s, s * 0.3]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b, s * 0.38, 0, 6.28); g.fill(); }); }
    else if (p.k === "paw") { g.beginPath(); g.ellipse(0, s * 0.3, s * 0.55, s * 0.45, 0, 0, 6.28); g.fill(); [[-0.6, -0.25], [-0.22, -0.65], [0.22, -0.65], [0.6, -0.25]].forEach(([a, b]) => { g.beginPath(); g.ellipse(a * s, b * s, s * 0.2, s * 0.26, 0, 0, 6.28); g.fill(); }); }
    else if (p.k === "heart") { g.beginPath(); g.moveTo(0, s * 0.7); g.bezierCurveTo(-s * 1.2, -s * 0.1, -s * 0.5, -s, 0, -s * 0.35); g.bezierCurveTo(s * 0.5, -s, s * 1.2, -s * 0.1, 0, s * 0.7); g.fill(); }
    else { g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.4 : s; g.lineTo(Math.cos(i * 0.785) * r, Math.sin(i * 0.785) * r); } g.fill(); }
    g.restore();
  }
  draw() {
    const { x: g, w, h, p, t } = this;
    const night = this.mode === "night";
    const top = night ? "#0b0f2a" : mix("#3fa9ff", "#5b3fd8", p);
    const mid = night ? "#2b1d5c" : mix("#8fd6ff", "#ff5fa2", p);
    const bot = night ? "#5b3fd8" : mix("#d8f3ff", "#ffb84f", p);
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);

    if (night) {
      this.stars.forEach((s) => { g.fillStyle = `rgba(255,243,227,${0.35 + Math.sin(t * 2 + s.ph) * 0.35 + 0.3})`; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 6.28); g.fill(); });
      if (!this.shoot && Math.random() < 0.006) this.shoot = { x: Math.random() * w * 0.7 + w * 0.2, y: Math.random() * h * 0.3, life: 1 };
      if (this.shoot) {
        const s = this.shoot; s.x -= 9; s.y += 4; s.life -= 0.02;
        const lg = g.createLinearGradient(s.x, s.y, s.x + 120, s.y - 54); lg.addColorStop(0, `rgba(255,255,255,${s.life})`); lg.addColorStop(1, "rgba(255,255,255,0)");
        g.strokeStyle = lg; g.lineWidth = 2.5; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x + 120, s.y - 54); g.stroke();
        if (s.life <= 0) this.shoot = null;
      }
      return;
    }
    // sun
    const sunY = lerp(h * 0.24, h * 0.62, p), sunX = w * 0.74;
    const sg = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, h * 0.32);
    sg.addColorStop(0, `rgba(255,236,150,${0.9})`); sg.addColorStop(0.25, "rgba(255,210,63,.55)"); sg.addColorStop(1, "rgba(255,210,63,0)");
    g.fillStyle = sg; g.fillRect(0, 0, w, h);
    g.fillStyle = mix("#fff1a8", "#ffd23f", p); g.beginPath(); g.arc(sunX, sunY, Math.min(w, h) * 0.07, 0, 6.28); g.fill();

    this.clouds.forEach((c) => {
      c.x += c.v; if (c.x > w + 200) c.x = -260;
      const spread = p * (c.x < w / 2 ? -1 : 1) * w * 0.4 * (c.layer + 1) * 0.5;
      this.cloud(c.x + spread, c.y - this.scroll * (0.2 + c.layer * 0.25), c.s, 0.55 + c.layer * 0.15);
    });
    this.parts.forEach((q) => {
      const fx = q.bx + Math.sin(t * 0.8 + q.ph) * 14, fy = q.by + Math.cos(t * 0.9 + q.ph) * 12 - this.scroll * q.depth * 0.6;
      const dx = q.x - this.mouse.x, dy = q.y - this.mouse.y, d = Math.hypot(dx, dy);
      if (d < 130) { q.ox += (dx / d) * (130 - d) * 0.06; q.oy += (dy / d) * (130 - d) * 0.06; }
      q.ox *= 0.92; q.oy *= 0.92; q.x = fx + q.ox; q.y = fy + q.oy; q.r += q.vr;
      this.shape(q);
    });
  }
}

/* one-shot burst of kibble over a canvas (used when the bowl is full) */
export function burst(canvas, x, y) {
  const g = canvas.getContext("2d"), d = Math.min(devicePixelRatio || 1, 2);
  canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d; g.setTransform(d, 0, 0, d, 0, 0);
  const cols = ["#ffd23f", "#ff5fa2", "#c9803f", "#fff3e3", "#3ddc97", "#6ec6ff"];
  const ps = Array.from({ length: 90 }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 6 + Math.random() * 12;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 5 + Math.random() * 9, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: cols[(Math.random() * cols.length) | 0], life: 1 };
  });
  const step = () => {
    g.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    let alive = 0;
    ps.forEach((p) => {
      p.vy += 0.38; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= 0.008;
      if (p.life <= 0 || p.y > canvas.clientHeight + 40) return; alive++;
      g.save(); g.globalAlpha = Math.min(1, p.life * 2); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c;
      g.beginPath(); g.ellipse(0, 0, p.s, p.s * 0.7, 0, 0, 6.28); g.fill(); g.restore();
    });
    if (alive) requestAnimationFrame(step);
  };
  step();
}
