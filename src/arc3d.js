/*
  Home "arc": one WebGL canvas draws every product pack.
  hero  → the packs sit on a big arc, drag / click / → to change product, the new colour grows out as a circle
  inside → the picked pack flies into a pinned section and flips 180° at every step, then spins through its ingredients
  grab  → it lands exactly on its own card in the shop row
*/
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { byId, baht, priceOf, SHIP } from "./data.js";
import { productArt, INGS, kib } from "./toon.js";

export const ARC_IDS = ["rose-dog", "butter-cat", "honey-bites", "petal-pate", "lamb-pouch", "silk-coat"];
const PRODS = ARC_IDS.map(byId);
const N = PRODS.length;
const START = 0;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const eio = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const pad2 = (n) => String(n).padStart(2, "0");
const INK = "#2a1a2e";

/* cubic-bezier solver (x→y) */
function bez(x1, y1, x2, y2) {
  const A = (a, b) => 1 - 3 * b + 3 * a, B = (a, b) => 3 * b - 6 * a, C = (a) => 3 * a;
  const calc = (t, a, b) => ((A(a, b) * t + B(a, b)) * t + C(a)) * t;
  const slope = (t, a, b) => 3 * A(a, b) * t * t + 2 * B(a, b) * t + C(a);
  return (x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) { const s = slope(t, x1, x2); if (Math.abs(s) < 1e-6) break; t -= (calc(t, x1, x2) - x) / s; }
    t = clamp(t);
    return calc(t, y1, y2);
  };
}
const glide = bez(0.25, 0.75, 0.2, 1);
const sweep = bez(0.16, 1, 0.3, 1);

/* ---------------- copy ---------------- */
const STEPS = [
  { head: ["คัดของดี", "มาให้น้อง"], cap: ["ส่วนผสมจริง", "อ่านฉลากได้ทุกคำ"], ry: 0 },
  { head: ["พลิกดู", "ด้านหลัง"], cap: ["สารอาหารครบ", "บอกชัดทุกถุง"], ry: 180 },
  { head: ["แพ็กไว", "ส่งไว"], cap: ["สั่งวันนี้", "กทม. ถึงพรุ่งนี้"], ry: 360 },
  { head: null, cap: ["ของแท้ 100%", `ส่งฟรีครบ ${baht(SHIP.free)}`], ry: 720 },
];
const ICONS = [
  ["คัดของดี", `<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14z M5 19l7-7" />`],
  ["พลิกดูด้านหลัง", `<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" />`],
  ["แพ็กส่งไว", `<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z M3 7.5 12 12l9-4.5 M12 12v9" />`],
  ["สินค้าที่เลือก", `<path d="M12 20s-7-4.4-8.6-8.6C2.2 8.3 4 5 7.2 5c2 0 3.4 1.1 4.8 2.8C13.4 6.1 14.8 5 16.8 5 20 5 21.8 8.3 20.6 11.4 19 15.6 12 20 12 20z" />`],
];
const ING_KEY = { "เนื้อไก่": "chicken", "ไก่": "chicken", "แซลมอน": "salmon", "ทูน่า": "salmon", "ปลา": "salmon", "ฟักทอง": "pumpkin", "บลูเบอร์รี่": "blueberry", "แครอท": "carrot", "ข้าวโอ๊ต": "oat" };
const ingsFor = (p) => {
  const ks = [...new Set((p.ingredients || []).map((t) => Object.entries(ING_KEY).find(([w]) => t.includes(w))?.[1]).filter(Boolean))];
  return ks.length ? ks : ["chicken", "oat"];
};
const ingSvg = (k) => (INGS.find((x) => x.k === k) || INGS[0]).svg;

const priceLine = (p) => `${p.sizes.length > 1 ? "<small>เริ่ม</small> " : ""}<b>${baht(priceOf(p, 0))}</b>${priceOf(p, 0) < p.sizes[0].p ? ` <s>${baht(p.sizes[0].p)}</s>` : ""}`;

/* ---------------- markup ---------------- */
export const arcHome = () => {
  const p = PRODS[START];
  const BITS = [[0.12, 0.2, 120, -18, "salmon"], [0.86, 0.18, 96, 22, "blueberry"], [0.07, 0.74, 84, 12, "pumpkin"], [0.655, 0.13, 78, -10, "carrot"], [0.205, 0.885, 70, 30, "oat"]];
  return `<div class="wf" id="wf" style="--flav:${p.c}">
<section class="wf-hero" id="flavors" aria-label="สินค้าแนะนำ">
  <div class="wf-reveal" aria-hidden="true"></div>
  <div class="wf-rings" aria-hidden="true"></div>
  <div class="wf-bits" aria-hidden="true">${BITS.map(([x, y, s, r, k], i) => `<i style="--x:${x};--y:${y};--s:${s};--r:${r}deg;--i:${i}">${ingSvg(k)}</i>`).join("")}</div>
  <div class="wf-flat" aria-hidden="true">${productArt(p)}</div>
  <div class="wf-arc" id="wfArc" aria-hidden="true"></div>
  <p class="wf-kick"><span class="dotlive"></span>ร้านของน้อง ส่งทั่วไทย · ลากหรือกดเพื่อเลือก</p>
  <h1 class="wf-title" id="wfTitle" aria-live="polite"><span class="sr">${p.name}</span></h1>
  <div class="wf-meta" id="wfMeta">
    <p class="wf-th" id="wfTh">${p.th}</p>
    <div class="wf-buy"><span class="wf-price" id="wfPrice">${priceLine(p)}</span><button class="btn btn--ink btn--sm" id="wfAdd" data-add="${p.id}"><span>ใส่ตะกร้า</span></button><a class="wf-more" id="wfMore" href="#product-${p.id}">ดูรายละเอียด →</a></div>
  </div>
  <div class="wf-count" id="wfCount" aria-hidden="true">${pad2(START + 1)}</div>
  <button class="wf-next" id="wfNext" aria-label="สินค้าถัดไป"><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg></button>
  <button class="wf-auto" id="wfAuto" aria-pressed="true"><i><svg class="wf-pa" viewBox="0 0 24 24"><rect x="7" y="6" width="3.4" height="12" rx="1.4"/><rect x="13.6" y="6" width="3.4" height="12" rx="1.4"/></svg><svg class="wf-pl" viewBox="0 0 24 24"><path d="M8.5 6.2v11.6c0 .8.9 1.3 1.6.8l8.6-5.8c.6-.4.6-1.2 0-1.6L10.1 5.4c-.7-.5-1.6 0-1.6.8z"/></svg></i>เล่นอัตโนมัติ</button>
</section>

<section class="wf-in" id="inside" aria-label="ข้างในมีอะไร">
  <div class="wf-pin">
    <div class="wf-dark"></div>
    <div class="wf-frame wf-frame--back"><div class="wf-num" id="wfNum">01</div><div class="wf-bar" id="wfBar"><div class="wf-flat2">${productArt(p)}</div></div></div>
  </div>
</section>
<div class="wf-front" id="wfFront" aria-hidden="false">
  <div class="wf-frame">
    <h2 class="wf-head" id="wfHead">${STEPS[0].head.map((w) => `<span>${w}</span>`).join("")}</h2>
    <div class="wf-icons" role="group" aria-label="ขั้นตอน">${ICONS.map(([t, d], i) => `<button class="wf-ic${i ? "" : " on"}" data-step="${i}" aria-label="ขั้นที่ ${i + 1}: ${t}"><svg viewBox="0 0 24 24">${d}</svg></button>`).join("")}</div>
    <p class="wf-cap" id="wfCap">${STEPS[0].cap.join("<br>")}</p>
  </div>
  <div class="wf-storm" aria-hidden="true">${Array.from({ length: 20 }, () => "<i></i>").join("")}</div>
</div>

<section class="wf-grab" id="grab" aria-label="หยิบใส่ตะกร้า">
  <h2 class="wf-gh"><span><b>หยิบเลย</b></span><span><b>ใส่ตะกร้า</b></span></h2>
  <p class="wf-gcap">หกตัวท็อปของร้าน ราคาดี ส่งไว<br>เลือกให้น้องสักถุง (หรือทั้งหมดเลยก็ได้)</p>
  <div class="wf-cards" id="wfCards">${PRODS.map((q, i) => `
    <article class="wfc${i === START ? " live" : ""}" style="--c:${q.c}" data-i="${i}">
      <a class="wfc__link" href="#product-${q.id}" aria-label="ดู ${q.name}"></a>
      <h3 class="wfc__n">${q.name.replace(" ", "<br>")}</h3>
      <div class="wfc__pk">${productArt(q)}</div>
      <p class="wfc__p">${priceLine(q)}</p>
      <button class="wfc__add" data-add="${q.id}" aria-label="ใส่ ${q.name} ลงตะกร้า"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>
    </article>`).join("")}</div>
</section>
</div>`;
};

/* ---------------- WebGL singleton (kept across page changes) ---------------- */
const SC = 2.4; // svg raster scale
let GL = null;
const assets = new Map();

function makeGL() {
  if (GL !== null) return GL;
  const canvas = document.createElement("canvas");
  canvas.className = "wf-gl";
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); }
  catch (e) { GL = false; return GL; }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(-0.6, 0.9, 1.4); scene.add(key);
  const camera = new THREE.PerspectiveCamera(40, 1, 10, 4000);
  // soft contact shadow: an ellipse that ends exactly at the canvas edges
  const sc = document.createElement("canvas"); sc.width = 128; sc.height = 256;
  const sx = sc.getContext("2d"); sx.setTransform(1, 0, 0, 2, 0, 0);
  const gr = sx.createRadialGradient(64, 88, 4, 64, 88, 40); gr.addColorStop(0, "rgba(42,26,46,.55)"); gr.addColorStop(1, "rgba(42,26,46,0)");
  sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(sc); shadowTex.colorSpace = THREE.SRGBColorSpace;
  const shadowGeo = new THREE.PlaneGeometry(1, 1);
  GL = { canvas, renderer, scene, camera, shadowTex, shadowGeo, packs: [], ray: new THREE.Raycaster(), vw: 0, vh: 0 };
  for (let i = 0; i < 14; i++) GL.packs.push(makePack());
  return GL;
}

function makePack() {
  const { scene, shadowTex, shadowGeo } = GL;
  const opt = { transparent: true, alphaTest: 0.5, roughness: 0.45, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.32, envMapIntensity: 0.42 };
  const front = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshPhysicalMaterial(opt));
  const back = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshPhysicalMaterial(opt));
  const g = new THREE.Group(); g.add(front, back); g.rotation.order = "ZYX"; g.visible = false;
  const sh = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  sh.renderOrder = -1; sh.visible = false;
  scene.add(g, sh);
  return { g, front, back, sh, id: null, BH: 1.4 };
}

/* raster the shop's own svg pack art, crop it, and build a pillow that follows its silhouette */
async function buildAsset(p) {
  if (assets.has(p.id)) return assets.get(p.id);
  const job = (async () => {
    const W0 = Math.round(240 * SC), H0 = Math.round(320 * SC);
    const svg = productArt(p).replace(/<ellipse cx="120" cy="306"[^>]*\/>/, "").replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="${W0}" height="${H0}" `);
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    await img.decode();
    const c0 = document.createElement("canvas"); c0.width = W0; c0.height = H0;
    const x0 = c0.getContext("2d", { willReadFrequently: true }); x0.drawImage(img, 0, 0, W0, H0);
    const d = x0.getImageData(0, 0, W0, H0).data;
    let l = W0, r = 0, t = H0, b = 0;
    for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) if (d[(y * W0 + x) * 4 + 3] > 24) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
    const pad = Math.round(4 * SC);
    l = Math.max(0, l - pad); t = Math.max(0, t - pad); r = Math.min(W0 - 1, r + pad); b = Math.min(H0 - 1, b + pad);
    const cw = r - l + 1, ch = b - t + 1, BH = ch / cw;
    const front = document.createElement("canvas"); front.width = cw; front.height = ch;
    const fx = front.getContext("2d", { willReadFrequently: true }); fx.drawImage(c0, l, t, cw, ch, 0, 0, cw, ch);
    // alpha mask, low res
    const mw = 64, mh = Math.max(32, Math.round(64 * BH));
    const mc = document.createElement("canvas"); mc.width = mw; mc.height = mh;
    const mx = mc.getContext("2d", { willReadFrequently: true }); mx.drawImage(front, 0, 0, mw, mh);
    const md = mx.getImageData(0, 0, mw, mh).data, on = (cx, cy) => md[(cy * mw + cx) * 4 + 3] > 110;
    // the "body": rows that are at least 78% of the widest row
    const rows = []; let maxW = 0;
    for (let y = 0; y < mh; y++) { let a = -1, z = -1; for (let x = 0; x < mw; x++) if (on(x, y)) { if (a < 0) a = x; z = x; } rows.push([a, z]); if (a >= 0) maxW = Math.max(maxW, z - a); }
    const body = rows.map(([a, z], y) => (a >= 0 && z - a >= maxW * 0.78 ? y : -1)).filter((y) => y >= 0);
    const bt = body[0] ?? 0, bb = body[body.length - 1] ?? mh - 1;
    let bl = 0, br = mw - 1;
    body.forEach((y) => { bl = Math.max(bl, rows[y][0]); br = Math.min(br, rows[y][1]); });
    const region = { x: bl / mw, y: bt / mh, w: (br - bl) / mw, h: (bb - bt) / mh };
    const geo = pillow(on, rows, mw, mh, BH, p.art);
    const back = backCanvas(p, front, region);
    const tex = (cv) => { const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx; };
    return { id: p.id, BH, geoF: geo[0], geoB: geo[1], front: tex(front), back: tex(back), box: { x: l / SC, y: t / SC, w: cw / SC, h: ch / SC } };
  })();
  assets.set(p.id, job);
  return job;
}

function pillow(on, rows, mw, mh, BH, art) {
  const SX = 40, SY = Math.round(40 * BH);
  const cols = [];
  for (let x = 0; x < mw; x++) { let a = -1, z = -1; for (let y = 0; y < mh; y++) if (on(x, y)) { if (a < 0) a = y; z = y; } cols.push([a, z]); }
  const puff = art === "pouch" ? 0.11 : art === "bottle" || art === "tin" || art === "jar" ? 0.16 : 0.12;
  const make = (sign) => {
    const g = new THREE.PlaneGeometry(1, BH, SX, SY);
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i), v = uv.getY(i);
      const cx = Math.min(mw - 1, Math.round(u * (mw - 1))), cy = Math.min(mh - 1, Math.round((1 - v) * (mh - 1)));
      let z = 0.004;
      if (on(cx, cy)) {
        const [a, b] = rows[cy], [ta, tb] = cols[cx];
        const ex = b > a ? Math.abs((2 * (cx - a)) / (b - a) - 1) : 1;
        const ev = (Math.min(cy - ta, tb - cy) / mh) * BH;
        const across = Math.pow(Math.max(0, 1 - Math.pow(ex, 2.6)), 0.62);
        const along = Math.pow(clamp(ev / 0.14), 0.7);
        const wf = clamp(((b - a) / mw) * 1.25);
        z = 0.008 + puff * across * along * wf + (art === "pouch" ? 0.004 * Math.sin(23 * u + 31 * v) * across : 0);
      }
      pos.setZ(i, z * sign);
      if (sign < 0) uv.setX(i, 1 - u);
    }
    if (sign < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } }
    g.computeVertexNormals();
    return g;
  };
  return [make(1), make(-1)];
}

function wrapText(x, text, maxW) {
  const out = []; let line = "";
  for (const w of text.split(" ")) { const tr = line ? line + " " + w : w; if (x.measureText(tr).width > maxW && line) { out.push(line); line = w; } else line = tr; }
  if (line) out.push(line);
  return out;
}
function rr(x, X, Y, W, H, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); }

/* the back: same silhouette (mirrored), recipe colour, a white info panel */
function backCanvas(p, front, R) {
  const W = front.width, H = front.height;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  x.save(); x.translate(W, 0); x.scale(-1, 1); x.drawImage(front, 0, 0); x.restore();
  x.globalCompositeOperation = "source-atop";
  x.fillStyle = p.c; x.globalAlpha = 0.985; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
  const sh = x.createLinearGradient(0, 0, W, 0);
  [[0, "rgba(0,0,0,.10)"], [0.28, "rgba(255,255,255,.16)"], [0.5, "rgba(255,255,255,0)"], [0.8, "rgba(0,0,0,.04)"], [1, "rgba(0,0,0,.14)"]].forEach(([o, col]) => sh.addColorStop(o, col));
  x.fillStyle = sh; x.fillRect(0, 0, W, H);
  // mirrored region (the silhouette is mirrored, so is the body box)
  const rx = (1 - R.x - R.w) * W, ry = R.y * H, rw = R.w * W, rh = R.h * H;
  const m = rw * 0.08, X = rx + m, Y = ry + rh * 0.04, Wd = rw - 2 * m, Hd = rh * 0.92;
  const f = Math.min(Wd / 11, Hd / 15);
  x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = INK;
  let y = Y + f * 1.1;
  x.font = `800 ${f * 0.9}px "Bricolage Grotesque", sans-serif`; x.fillText("AllAboutPet", X + Wd / 2, y);
  y += f * 0.85;
  x.font = `500 ${f * 0.55}px Mitr, sans-serif`; x.fillText(`${p.name} · ${p.sizes[0].s}`, X + Wd / 2, y);
  y += f * 0.55;
  const rows = p.nutrition ? p.nutrition.map(([k, v]) => [k, (k === "ไขมัน" || k === "ไฟเบอร์" || k === "ความชื้น" ? "≤ " : "≥ ") + v + "%"]) : (p.highlights || []).slice(0, 4).map((h) => [h, ""]);
  const rowH = f * 0.78, ph = f * 1.55 + rows.length * rowH + f * 0.35;
  if (y + ph < Y + Hd) {
    x.fillStyle = "rgba(255,255,255,.93)"; rr(x, X, y, Wd, ph, f * 0.35); x.fill();
    x.fillStyle = INK; x.textAlign = "left";
    x.font = `600 ${f * 0.62}px Mitr, sans-serif`; x.fillText(p.nutrition ? "ข้อมูลโภชนาการ" : "จุดเด่น", X + f * 0.45, y + f * 0.85);
    x.fillRect(X + f * 0.45, y + f * 1.12, Wd - f * 0.9, Math.max(1, f * 0.05));
    rows.forEach(([k, v], i) => {
      const yy = y + f * 1.55 + i * rowH + rowH * 0.62;
      x.font = `${i < 2 && p.nutrition ? 500 : 400} ${f * (p.nutrition ? 0.5 : 0.42)}px Mitr, sans-serif`;
      x.textAlign = "left"; x.fillText(p.nutrition ? k : "✓ " + k, X + f * 0.45, yy, Wd - f * 0.9);
      if (v) { x.textAlign = "right"; x.fillText(v, X + Wd - f * 0.45, yy); }
      x.globalAlpha = 0.25; x.fillRect(X + f * 0.45, yy + rowH * 0.3, Wd - f * 0.9, Math.max(1, f * 0.03)); x.globalAlpha = 1;
    });
    y += ph + f * 0.7;
  }
  x.textAlign = "center"; x.fillStyle = INK;
  const ing = (p.ingredients || []).join(", ");
  if (ing && y + f * 1.6 < Y + Hd) {
    x.font = `600 ${f * 0.5}px Mitr, sans-serif`; x.fillText("ส่วนผสม", X + Wd / 2, y); y += f * 0.62;
    x.font = `400 ${f * 0.4}px Mitr, sans-serif`;
    for (const ln of wrapText(x, ing, Wd * 0.94)) { if (y + f * 1.5 > Y + Hd) break; x.fillText(ln, X + Wd / 2, y); y += f * 0.52; }
    y += f * 0.2;
  }
  // barcode
  if (y + f * 1.3 < Y + Hd + f * 0.2) {
    const bw = Math.min(Wd * 0.62, f * 6), bh = f * 1.1, bx = X + (Wd - bw) / 2;
    x.fillStyle = "#fff"; rr(x, bx - f * 0.25, y, bw + f * 0.5, bh + f * 0.15, f * 0.18); x.fill();
    x.fillStyle = INK; let s = [...p.id].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) >>> 0, cx = bx;
    while (cx < bx + bw) { s = (s * 1664525 + 1013904223) >>> 0; const w = (1 + (s % 3)) * f * 0.045; if ((s >> 7) & 1) x.fillRect(cx, y + f * 0.14, w, bh * 0.8); cx += w + f * 0.04; }
  }
  return c;
}

/* ---------------- arc layout ---------------- */
const SLOTS = [[0, 0, 430, 0, 0], [245, 24, 330, 4, 16], [452, 44, 312, 8, 26], [660, 80, 296, 12, 34], [860, 118, 280, 15, 40]];
const HS = 0.84;

/* ================= init (per render of the home page) ================= */
export function initArc(app, { gsap, ScrollTrigger, lenis }) {
  const root = app.querySelector("#wf"); if (!root) return { dispose() {}, enter() {} };
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const hero = $(".wf-hero"), arc = $("#wfArc"), inSec = $(".wf-in"), bar = $("#wfBar"), front = $("#wfFront"), grab = $(".wf-grab");
  const titleEl = $("#wfTitle"), countEl = $("#wfCount"), autoBtn = $("#wfAuto"), reveal = $(".wf-reveal");
  const cards = $$(".wfc"), storm = $$(".wf-storm i"), dark = $(".wf-dark"), numEl = $("#wfNum"), headEl = $("#wfHead"), capEl = $("#wfCap"), icons = $$(".wf-ic");
  const gl = makeGL();
  const cleanup = [];
  const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); cleanup.push(() => el.removeEventListener(ev, fn, o)); };
  let ready = false, entered = false, dead = false;
  if (gl) { root.prepend(gl.canvas); root.classList.add("gl"); } else root.classList.add("nogl");

  const S = {
    pos: START, target: START, tw: null, drag: null, vel: 0, lastT: 0, lastX: 0,
    last: performance.now(), auto: !reduce, rev: null, cur: START,
    flip: { a: 0, from: 0, to: 0, t0: 0, dur: 0 }, step: 0, tilt: [0, 0], phoneCentered: false, stormSet: -1,
  };
  autoBtn.setAttribute("aria-pressed", S.auto); autoBtn.classList.toggle("off", !S.auto);
  const rec = (j) => ((j % N) + N) % N;
  const phone = () => innerWidth < 820;

  /* ---------- title ---------- */
  const measure = document.createElement("canvas").getContext("2d");
  const wordW = (t) => { measure.font = `800 100px "Bricolage Grotesque", sans-serif`; return measure.measureText(t.toUpperCase()).width; };
  function titleSize(name) {
    const u = +getComputedStyle(hero).getPropertyValue("--u").replace("px", "") || 1;
    if (phone()) {
      return Math.min(clamp(innerWidth * 0.125, 40, 64), ((innerWidth - 36) * 100) / wordW(name));
    }
    return Math.min(96 * u, (760 * u * 100) / wordW(name));
  }
  const letters = (name, cls) => `<span class="wf-tl ${cls}" aria-hidden="true">${name.split(" ").map((w) => `<span class="wf-w">${[...w].map((ch) => `<span class="wf-l">${ch}</span>`).join("")}</span>`).join(" ")}</span>`;
  function setTitle(i, dir = 1, instant = false) {
    const p = PRODS[i];
    titleEl.style.fontSize = titleSize(p.name) + "px";
    titleEl.querySelector(".sr").textContent = p.name;
    const old = titleEl.querySelector(".wf-tl.cur");
    titleEl.insertAdjacentHTML("beforeend", letters(p.name, "cur"));
    const nu = titleEl.querySelector(".wf-tl.cur:last-child");
    if (old) {
      old.classList.remove("cur"); old.classList.add("old");
      if (instant || reduce) old.remove();
      else {
        [...old.querySelectorAll(".wf-l")].forEach((l, k) => l.animate([{ transform: "translateY(0)", opacity: 1 }, { transform: `translateY(${-110 * dir}%)`, opacity: 0 }], { duration: 300, delay: k * 11, easing: "cubic-bezier(.45,0,.75,.3)", fill: "forwards" }));
        setTimeout(() => old.remove(), 300 + old.querySelectorAll(".wf-l").length * 11 + 40);
      }
    }
    if (!instant && !reduce) [...nu.querySelectorAll(".wf-l")].forEach((l, k) => l.animate([{ transform: `translateY(${110 * dir}%)`, opacity: 0 }, { transform: "translateY(0)", opacity: 1 }], { duration: 620, delay: 120 + k * 22, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }));
  }
  function soft(el, swap, outMs = 220, inMs = 380, gap = 60) {
    if (reduce) { swap(); return; }
    el.animate([{ translate: "0 0", opacity: 1 }, { translate: "0 -10px", opacity: 0 }], { duration: outMs, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" });
    setTimeout(() => { swap(); el.animate([{ translate: "0 14px", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: inMs, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }); }, outMs + gap);
  }

  /* ---------- recipe change ---------- */
  function setRecipe(i, dir) {
    if (i === S.cur) return;
    S.cur = i; const p = PRODS[i];
    // feathered colour circle from behind the centre pack
    if (S.rev) finishReveal();
    reveal.style.setProperty("--rv", p.c);
    S.rev = { c: p.c, t0: performance.now(), dur: reduce ? 0 : 420 };
    setTitle(i, dir);
    soft(countEl, () => (countEl.textContent = pad2(i + 1)));
    soft($("#wfMeta"), () => { $("#wfTh").textContent = p.th; $("#wfPrice").innerHTML = priceLine(p); $("#wfAdd").dataset.add = p.id; $("#wfMore").href = `#product-${p.id}`; }, 200, 420, 40);
    $$(".wf-flat, .wf-flat2").forEach((el) => (el.innerHTML = productArt(p)));
    cards.forEach((c, k) => c.classList.toggle("live", k === i));
    if (S.step === 3) soft(headEl, () => (headEl.innerHTML = stepHead(3)), 240, 460, 40);
    S.stormSet = -1;
  }
  function finishReveal() {
    if (!S.rev) return;
    root.style.setProperty("--flav", S.rev.c);
    reveal.style.setProperty("--rv", "transparent");
    reveal.style.webkitMaskImage = reveal.style.maskImage = "";
    reveal.classList.remove("on");
    S.rev = null;
  }
  function goTo(t, fromDrag = false) {
    const from = S.pos, dist = Math.abs(t - from);
    const dir = t >= S.target ? 1 : -1;
    S.target = t;
    S.last = performance.now();
    const dur = reduce ? 0 : fromDrag ? Math.max(380, 650 * Math.min(1, dist + 0.35)) : 650 + 160 * Math.max(0, Math.abs(Math.round(dist)) - 1);
    S.tw = { from, to: t, t0: performance.now(), dur, fired: false, dir };
    if (!dur) { S.pos = t; S.tw = null; setRecipe(rec(t), dir); finishReveal(); }
  }

  /* ---------- controls ---------- */
  on($("#wfNext"), "click", () => goTo(Math.round(S.target) + 1));
  on(autoBtn, "click", () => { S.auto = !S.auto; autoBtn.setAttribute("aria-pressed", S.auto); autoBtn.classList.toggle("off", !S.auto); S.last = performance.now(); });
  on(window, "keydown", (e) => {
    if (e.target.closest("input, textarea, select, [contenteditable]")) return;
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const r = hero.getBoundingClientRect(), vis = (Math.min(innerHeight, r.bottom) - Math.max(0, r.top)) / r.height;
    if (vis < 0.5) return;
    goTo(Math.round(S.target) + (e.key === "ArrowRight" ? 1 : -1));
  });
  const slotPx = () => 245 * curU() * (phone() ? 1.02 : 1);
  on(arc, "pointerdown", (e) => {
    if (e.button !== 0) return;
    S.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, pos0: S.pos, on: false };
    S.lastX = e.clientX; S.lastT = performance.now(); S.vel = 0; S.last = performance.now();
  });
  on(arc, "pointermove", (e) => {
    const d = S.drag;
    if (!d) { if (e.pointerType === "mouse") arc.style.cursor = hit(e) ? "pointer" : "grab"; return; }
    if (d.id !== e.pointerId) return;
    const dx = e.clientX - d.x0;
    if (!d.on) {
      if (Math.abs(dx) <= 6) return;
      d.on = true; S.tw = null; try { arc.setPointerCapture(e.pointerId); } catch (_) {} document.body.classList.add("dragging");
      d.x0 = e.clientX; d.pos0 = S.pos;
    }
    const now = performance.now(), np = d.pos0 - (e.clientX - d.x0) / slotPx();
    const dt = Math.max(1, now - S.lastT), v = -(e.clientX - S.lastX) / slotPx() / dt;
    S.vel = lerp(S.vel, v, 0.4); S.lastX = e.clientX; S.lastT = now;
    S.pos = np; S.last = now;
  });
  const release = (e, cancel) => {
    const d = S.drag; if (!d || d.id !== e.pointerId) return;
    S.drag = null; document.body.classList.remove("dragging");
    if (!d.on) {
      if (cancel) return;
      const h = hit(e); if (h != null && h !== 0) goTo(Math.round(S.target) + h);
      return;
    }
    if (cancel && Math.abs(S.pos - Math.round(S.pos)) < 0.02) { S.pos = Math.round(S.pos); S.target = S.pos; setRecipe(rec(S.pos), 1); return; }
    const to = Math.round(S.pos + clamp(S.vel * 220, -2, 2));
    S.target = S.pos; goTo(to, true);
  };
  on(arc, "pointerup", (e) => release(e, false));
  on(arc, "pointercancel", (e) => release(e, true));
  function hit(e) {
    if (!gl || !ready) return null;
    const m = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    gl.ray.setFromCamera(m, gl.camera);
    const objs = gl.packs.filter((p) => p.g.visible && p.k != null).flatMap((p) => [p.front, p.back]);
    const h = gl.ray.intersectObjects(objs, false)[0];
    if (!h) return null;
    const pk = gl.packs.find((p) => p.front === h.object || p.back === h.object);
    return Math.round(pk.k);
  }

  /* ---------- inside: steps, flip, storm ---------- */
  const stepHead = (s) => (STEPS[s].head || PRODS[S.cur].name.split(" ")).map((w) => `<span${w.length > 9 ? ' class="sm"' : ""}>${w}</span>`).join("");
  function setStep(s) {
    if (s === S.step) return;
    const now = performance.now(), from = S.flip.a, to = STEPS[s].ry;
    const half = clamp(Math.abs(to - from) / 180, 0.4, 2);
    const dur = reduce ? 0 : 720 * half;
    S.flip = { a: from, from, to, t0: now, dur };
    S.step = s;
    icons.forEach((b, k) => { b.classList.toggle("on", k === s); b.setAttribute("aria-current", k === s ? "step" : "false"); });
    const at = reduce ? 0 : 0.38 * Math.min(dur, 720);
    setTimeout(() => {
      soft(headEl, () => (headEl.innerHTML = stepHead(s)), 240, 460, 40);
      soft(numEl, () => (numEl.textContent = pad2(s + 1)), 240, 460, 40);
      soft(capEl, () => (capEl.innerHTML = STEPS[s].cap.join("<br>")), 240, 460, 40);
    }, at);
  }
  icons.forEach((b, k) => on(b, "click", () => {
    const r = inSec.getBoundingClientRect(), top = scrollY + r.top, span = r.height - innerHeight;
    const y = top + span * (k * 0.19 + 0.095);
    lenis ? lenis.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  }));
  // storm pieces: fixed seeded paths, art refreshed per recipe
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pieces = storm.map((el, i) => ({ el, a: rnd() * Math.PI * 2, ph: i / 20 + rnd() * 0.03, spin: (rnd() < 0.5 ? -1 : 1) * 360 * (0.5 + rnd() * 0.5), sz: 0.7 + rnd() * 0.7, mine: rnd() < 0.7 }));
  function stormArt() {
    const ks = ingsFor(PRODS[S.cur]), all = ["chicken", "salmon", "pumpkin", "blueberry", "carrot", "oat"];
    pieces.forEach((pc, i) => {
      const k = pc.mine ? ks[i % ks.length] : all[(i * 5) % all.length];
      pc.el.innerHTML = i % 3 === 2 && k !== "oat" ? kib(k) : ingSvg(k);
    });
    S.stormSet = S.cur;
  }

  /* ---------- cards: tilt (fine pointers) ---------- */
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  cards.forEach((c) => {
    if (fine) {
      on(c, "pointermove", (e) => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = `translateY(-8px) rotateX(${-y * 12}deg) rotateY(${x * 12}deg)`; c.classList.add("tilt");
        if (c.classList.contains("live")) S.tilt = [x, y];
      });
      on(c, "pointerleave", () => { c.style.transform = ""; c.classList.remove("tilt"); if (c.classList.contains("live")) S.tilt = [0, 0]; });
    }
    on(c, "pointerdown", () => c.classList.add("press"));
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => on(c, ev, () => c.classList.remove("press")));
  });

  /* ---------- sizes ---------- */
  let U = 1;
  const curU = () => U;
  function layout() {
    const vw = innerWidth, vh = innerHeight, hh = hero.offsetHeight;
    U = phone() ? Math.min(vw / 560, hh / 980) : Math.min(vw / 1440, hh / 900);
    hero.style.setProperty("--u", U + "px");
    const k = phone() ? Math.min(vw / 390, vh / 780) : Math.min(vw / 1440, vh / 900);
    root.style.setProperty("--k", k);
    root.style.setProperty("--w", vw / 1440 + "px");
    titleEl.style.fontSize = titleSize(PRODS[S.cur].name) + "px";
    if (gl) {
      const D = clamp(1500 * Math.min(vw / 1440, vh / 900), 1000, 2200);
      gl.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, vw < 820 ? 1.75 : 2));
      gl.renderer.setSize(vw, vh, false);
      gl.canvas.style.width = vw + "px"; gl.canvas.style.height = vh + "px";
      gl.camera.fov = (2 * Math.atan(vh / 2 / D) * 180) / Math.PI; gl.camera.aspect = vw / vh;
      gl.camera.near = 10; gl.camera.far = 4 * D; gl.camera.position.set(0, 0, D); gl.camera.updateProjectionMatrix();
      gl.vw = vw; gl.vh = vh;
    }
  }
  layout();
  let lastW = innerWidth;
  on(window, "resize", () => { layout(); if (Math.abs(innerWidth - lastW) > 2) { lastW = innerWidth; } });

  /* ---------- placing packs ---------- */
  function arcState(k, j, cx, cy, now) {
    const a = Math.min(Math.abs(k), 4), i = Math.min(3, Math.floor(a)), f = Math.min(1, a - i), A = SLOTS[i], B = SLOTS[i + 1];
    const L = (n) => A[n] + (B[n] - A[n]) * f, sg = Math.sign(k);
    const asset = S.as[rec(j)];
    const ar = asset ? 1 / asset.BH : 0.68, fit = clamp(Math.sqrt(0.68 / ar), 0.78, 1);
    const s = { x: cx + sg * L(0) * U * (phone() ? 1.02 : 1), y: cy + L(1) * U, h: L(2) * U * HS * fit, rz: sg * L(3), ry: sg * L(4), rx: 0, z: -Math.abs(k) * 34 * U, op: 1 - clamp((Math.abs(k) - 3.3) / 0.6), shadow: 1 };
    if (!reduce) { const b = Math.sin((now / 4600) * Math.PI * 2 + 1.37 * j); s.y -= (0.5 * b + 0.5) * 9 * U; s.rz += 0.4 * b; }
    return s;
  }
  // a 240×320 art box (cards, inside box) → the pack's crop inside it
  function boxState(el, asset) {
    const r = el.getBoundingClientRect(), s = Math.min(r.width / 240, r.height / 320);
    const ox = r.left + (r.width - 240 * s) / 2, oy = r.top + (r.height - 320 * s) / 2, b = asset.box;
    return { x: ox + (b.x + b.w / 2) * s, y: oy + (b.y + b.h / 2) * s, h: b.h * s };
  }
  function place(pk, s, asset) {
    if (!s || !asset || s.op <= 0.01) { pk.g.visible = false; pk.sh.visible = false; return; }
    if (pk.id !== asset.id) {
      pk.front.geometry = asset.geoF; pk.back.geometry = asset.geoB;
      const fresh = !pk.front.material.map;
      pk.front.material.map = asset.front; pk.back.material.map = asset.back;
      if (fresh) { pk.front.material.needsUpdate = true; pk.back.material.needsUpdate = true; }
      pk.id = asset.id; pk.BH = asset.BH;
    }
    const { vw, vh } = gl, sc = s.h / asset.BH, D2R = Math.PI / 180;
    pk.g.visible = true;
    pk.g.position.set(s.x - vw / 2, vh / 2 - s.y, s.z || 0);
    pk.g.scale.set(sc * (s.sx || 1), sc * (s.sy || 1), sc);
    pk.g.rotation.set((s.rx || 0) * D2R, (s.ry || 0) * D2R, -(s.rz || 0) * D2R);
    pk.front.material.opacity = pk.back.material.opacity = clamp(s.op);
    const so = 0.5 * s.op * (s.shadow ?? 1);
    pk.sh.visible = so > 0.01;
    if (pk.sh.visible) {
      pk.sh.position.set(s.x - vw / 2, vh / 2 - s.y - 0.32 * s.h, (s.z || 0) - 0.32 * s.h);
      pk.sh.rotation.set(0, 0, -(s.rz || 0) * D2R);
      pk.sh.scale.set(1.25 * sc * Math.max(0.3, Math.abs(Math.cos((s.ry || 0) * D2R))), 1.04 * asset.BH * sc, 1);
      pk.sh.material.opacity = so;
    }
  }
  const mix = (A, B, t) => { const o = {}; for (const k of ["x", "y", "h", "rz", "ry", "rx", "z", "op", "shadow"]) o[k] = lerp(A[k] ?? 0, B[k] ?? 0, t); return o; };

  /* ---------- the frame loop ---------- */
  S.as = [];
  let visible = true, frontOn = false;
  function frame() {
    if (dead) return;
    const now = performance.now(), vw = innerWidth, vh = innerHeight;
    // slide tween
    if (S.tw) {
      const t = S.tw.dur ? clamp((now - S.tw.t0) / S.tw.dur) : 1, e = S.tw.sweep ? sweep(t) : glide(t);
      S.pos = lerp(S.tw.from, S.tw.to, e);
      if (!S.tw.fired && t >= 0.12 && !S.tw.sweep) { S.tw.fired = true; setRecipe(rec(S.tw.to), S.tw.dir); }
      if (t >= 1) { S.pos = S.tw.to; S.tw = null; }
    }
    const hr = hero.getBoundingClientRect();
    const cx = vw / 2, cy = hr.top + (phone() ? hr.height * (hr.height < 600 ? 0.34 : 0.4) : hr.height / 2 - 78 * U);
    // colour reveal
    if (S.rev) {
      const t = S.rev.dur ? clamp((now - S.rev.t0) / S.rev.dur) : 1;
      const lx = cx - hr.left, ly = cy - hr.top;
      const R = 1.45 * Math.hypot(Math.max(lx, hr.width - lx), Math.max(ly, hr.height - ly));
      const r = R * glide(t), f = Math.max(60, 0.35 * r);
      const m = `radial-gradient(circle at ${lx}px ${ly}px, #000 ${Math.max(0, r - f)}px, transparent ${r}px)`;
      reveal.style.webkitMaskImage = reveal.style.maskImage = m; reveal.classList.add("on");
      if (t >= 1) finishReveal();
    }
    // autoplay
    if (S.auto && entered && !S.drag && !S.tw && !document.hidden && now - S.last > 3200) {
      const vis = (Math.min(vh, hr.bottom) - Math.max(0, hr.top)) / hr.height;
      if (vis >= 0.6) goTo(Math.round(S.target) + 1); else S.last = now - 2000;
    }
    // inside section scroll
    const ir = inSec.getBoundingClientRect();
    const p = clamp(-ir.top / (ir.height - vh));
    setStep(Math.floor(Math.min(p, 0.759) / 0.19));
    const q = clamp((p - 0.76) / 0.24);
    if (S.flip.dur) { const t = clamp((now - S.flip.t0) / S.flip.dur); S.flip.a = lerp(S.flip.from, S.flip.to, -(Math.cos(Math.PI * t) - 1) / 2); if (t >= 1) S.flip.dur = 0; }
    else S.flip.a = S.flip.to;
    // fixed front layer that behaves like the sticky pin
    const inView = ir.top < vh && ir.bottom > 0;
    if (inView !== frontOn) { frontOn = inView; front.classList.toggle("on", inView); }
    if (inView) {
      const pinY = ir.top > 0 ? ir.top : ir.bottom < vh ? ir.bottom - vh : 0;
      front.style.transform = `translate3d(0,${pinY}px,0)`;
      const fade = 1 - clamp(4 * q);
      front.querySelector(".wf-frame").style.opacity = fade; numEl.style.opacity = fade;
      dark.style.opacity = clamp(3.5 * q) * 0.42;
      if (S.stormSet !== S.cur) stormArt();
      const Rr = 0.55 * Math.hypot(vw, vh), base = 0.085 * Math.min(vw, vh);
      pieces.forEach((pc) => {
        const s = clamp((q - 0.45 * pc.ph) / 0.55);
        if (reduce || q <= 0 || q >= 1 || s <= 0 || s >= 1) { pc.el.style.opacity = 0; return; }
        const rad = (0.06 + Math.pow(s, 1.5) * 0.95) * Rr, sz = (0.2 + 1.7 * s) * pc.sz;
        pc.el.style.width = pc.el.style.height = base + "px";
        pc.el.style.transform = `translate3d(${vw / 2 + Math.cos(pc.a) * rad - base / 2}px,${vh / 2 + Math.sin(pc.a) * rad * 0.8 - base / 2}px,0) rotate(${pc.spin * s}deg) scale(${sz})`;
        pc.el.style.opacity = Math.sin(Math.PI * s) * clamp(5 * q) * clamp(6 * (1 - q));
      });
    }
    // phones: centre the picked card once
    const gr = grab.getBoundingClientRect();
    const p3 = clamp((vh - gr.top) / (0.7 * vh));
    if (phone() && p3 > 0 && !S.phoneCentered) {
      S.phoneCentered = true;
      const strip = $("#wfCards"), c = cards[S.cur];
      strip.scrollTo({ left: c.offsetLeft - (strip.clientWidth - c.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
    }
    if (!gl || !ready) return;
    const need = hr.bottom > -20 || inView || (gr.top < vh && gr.bottom > 0);
    if (!need) { if (visible) { visible = false; gl.canvas.style.visibility = "hidden"; } return; }
    if (!visible) { visible = true; gl.canvas.style.visibility = ""; }
    const p1 = clamp(1 - ir.top / vh);
    const jT = Math.round(S.target);
    const fadeOthers = 1 - clamp(1.6 * p1);
    // the arc pool
    let n = 0;
    const base = Math.floor(S.pos);
    for (let j = base - 5; j <= base + 5; j++) {
      if (j === jT) continue;
      const pk = gl.packs[n++];
      const k = j - S.pos;
      const s = entered ? arcState(k, j, cx, cy, now) : null;
      if (s) s.op *= fadeOthers;
      pk.k = k; place(pk, s, S.as[rec(j)]);
    }
    for (; n < gl.packs.length - 1; n++) { gl.packs[n].k = null; place(gl.packs[n], null); }
    // the traveller
    const tr = gl.packs[gl.packs.length - 1], asset = S.as[rec(jT)];
    if (asset && entered) {
      let st = arcState(jT - S.pos, jT, cx, cy, now);
      tr.k = jT - S.pos;
      if (p1 > 0) {
        tr.k = null;
        const b = boxState(bar, asset), bob = reduce ? 0 : Math.sin((now / 2600) * Math.PI * 2) * 6;
        const B = { ...b, y: b.y + bob, rz: 14, ry: S.flip.a + (reduce ? 0 : 720 * q), rx: 0, z: 0, op: 1, shadow: 1 };
        st = mix(st, B, eio(p1));
        const p3c = clamp(p3);
        if (p3c > 0) {
          const c = boxState(cards[rec(jT)].querySelector(".wfc__pk"), asset);
          const whole = Math.round(B.ry / 360) * 360;
          const C = { ...c, rz: 0, ry: whole + S.tilt[0] * 14, rx: -S.tilt[1] * 14, z: 30, op: 1, shadow: 0.7 };
          st = mix(B, C, eio(p3c));
        }
      }
      place(tr, st, asset);
    } else place(tr, null);
    gl.renderer.render(gl.scene, gl.camera);
  }
  gsap.ticker.add(frame);
  cleanup.push(() => gsap.ticker.remove(frame));

  /* ---------- assets ---------- */
  const fontsReady = document.fonts ? Promise.all([document.fonts.load('800 40px "Bricolage Grotesque"'), document.fonts.load("500 20px Mitr"), document.fonts.load("600 20px Mitr"), document.fonts.load("400 20px Mitr")]).catch(() => {}) : Promise.resolve();
  if (gl) {
    fontsReady.then(() => Promise.all(PRODS.map(buildAsset))).then((list) => {
      if (dead) return;
      S.as = list; ready = true; root.classList.add("ready");
    }).catch((e) => { console.warn("3D packs off:", e); root.classList.remove("gl"); root.classList.add("nogl"); });
  }
  fontsReady.then(() => { if (!dead) titleEl.style.fontSize = titleSize(PRODS[S.cur].name) + "px"; });

  // starting title (letters)
  setTitle(S.cur, 1, true);

  // shop headline + cards reveal
  const st = ScrollTrigger.create({ trigger: grab, start: "top 82%", once: true, onEnter: () => grab.classList.add("in") });
  cleanup.push(() => st.kill());

  /* ---------- entrance ---------- */
  function enter(delay = 0) {
    if (entered) return;
    setTimeout(() => {
      if (dead) return;
      entered = true; root.classList.add("entered");
      if (reduce) { S.pos = START; return; }
      S.tw = { from: START - 2.6, to: START, t0: performance.now(), dur: 1700, fired: true, sweep: true, dir: 1 };
      S.pos = START - 2.6; S.last = performance.now();
    }, delay * 1000);
  }

  return {
    enter,
    dispose() {
      dead = true; cleanup.forEach((f) => f()); document.body.classList.remove("dragging");
      if (gl) { gl.canvas.remove(); gl.packs.forEach((p) => { p.g.visible = false; p.sh.visible = false; }); }
    },
  };
}
