// Hand-built SVG art: characters, ingredients, bowl, hills, products.
// Everything is vector so it stays sharp on every screen size.

const INK = "#1b1530";

/* ---------------- characters ---------------- */
export const dog = (cls = "") => `
<svg class="char char--dog ${cls}" viewBox="0 0 220 230" aria-hidden="true">
  <g class="tail" style="transform-origin:158px 150px"><path d="M158 150 q44 -6 50 -54" stroke="#e8a15a" stroke-width="18" stroke-linecap="round" fill="none"/></g>
  <ellipse cx="112" cy="166" rx="58" ry="44" fill="#e8a15a"/>
  <ellipse cx="106" cy="178" rx="31" ry="25" fill="#ffe7c7"/>
  <rect x="72" y="180" width="22" height="40" rx="11" fill="#e8a15a"/><rect x="124" y="180" width="22" height="40" rx="11" fill="#e8a15a"/>
  <ellipse cx="83" cy="219" rx="15" ry="8" fill="#ffe7c7"/><ellipse cx="135" cy="219" rx="15" ry="8" fill="#ffe7c7"/>
  <path d="M80 136 q32 18 64 0" stroke="#ff5fa2" stroke-width="9" fill="none" stroke-linecap="round"/>
  <circle cx="112" cy="150" r="8" fill="#ffd23f" stroke="${INK}" stroke-width="2.5"/>
  <g class="head" style="transform-origin:100px 120px">
    <path class="ear ear--l" d="M58 58 q-30 10 -22 64 q18 6 32 -18z" fill="#8a4b2a"/>
    <path class="ear ear--r" d="M142 58 q30 10 22 64 q-18 6 -32 -18z" fill="#8a4b2a"/>
    <circle cx="100" cy="88" r="54" fill="#e8a15a"/>
    <circle cx="126" cy="70" r="16" fill="#c9803f" opacity=".55"/>
    <ellipse cx="100" cy="112" rx="32" ry="23" fill="#ffe7c7"/>
    <g class="eye" transform="translate(80 80)"><ellipse rx="9.5" ry="11" fill="#fff"/><circle class="pupil" r="5.5" fill="${INK}"/><circle class="glint" cx="2" cy="-3" r="1.8" fill="#fff"/></g>
    <g class="eye" transform="translate(122 80)"><ellipse rx="9.5" ry="11" fill="#fff"/><circle class="pupil" r="5.5" fill="${INK}"/><circle class="glint" cx="2" cy="-3" r="1.8" fill="#fff"/></g>
    <ellipse cx="100" cy="101" rx="11" ry="7.5" fill="${INK}"/>
    <path d="M100 108 v8 M100 116 q-9 8 -15 2 M100 116 q9 8 15 2" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path class="tongue" d="M93 121 q7 18 14 0z" fill="#ff5fa2"/>
    <circle cx="68" cy="106" r="7" fill="#ff8fbf" opacity=".6"/><circle cx="132" cy="106" r="7" fill="#ff8fbf" opacity=".6"/>
  </g>
</svg>`;

export const cat = (cls = "") => `
<svg class="char char--cat ${cls}" viewBox="0 0 220 230" aria-hidden="true">
  <g class="tail" style="transform-origin:150px 186px"><path d="M150 186 q52 6 48 -46 q-2 -22 -20 -24" stroke="#3b2a4a" stroke-width="15" stroke-linecap="round" fill="none"/></g>
  <ellipse cx="108" cy="170" rx="52" ry="44" fill="#3b2a4a"/>
  <ellipse cx="104" cy="182" rx="26" ry="24" fill="#5a4570"/>
  <ellipse cx="80" cy="214" rx="16" ry="9" fill="#5a4570"/><ellipse cx="130" cy="214" rx="16" ry="9" fill="#5a4570"/>
  <g class="head" style="transform-origin:100px 120px">
    <path d="M56 70 L60 22 L96 52z" fill="#3b2a4a"/><path d="M64 60 L66 34 L86 52z" fill="#ff8fbf"/>
    <path d="M144 70 L140 22 L104 52z" fill="#3b2a4a"/><path d="M136 60 L134 34 L114 52z" fill="#ff8fbf"/>
    <ellipse cx="100" cy="94" rx="54" ry="48" fill="#3b2a4a"/>
    <g class="eye" transform="translate(78 88)"><ellipse rx="12" ry="11" fill="#ffd23f"/><ellipse class="pupil" rx="3.6" ry="9" fill="${INK}"/><circle class="glint" cx="3" cy="-4" r="2" fill="#fff"/></g>
    <g class="eye" transform="translate(122 88)"><ellipse rx="12" ry="11" fill="#ffd23f"/><ellipse class="pupil" rx="3.6" ry="9" fill="${INK}"/><circle class="glint" cx="3" cy="-4" r="2" fill="#fff"/></g>
    <path d="M94 106 h12 l-6 7z" fill="#ff8fbf"/>
    <path d="M100 113 q-7 9 -14 3 M100 113 q7 9 14 3" stroke="#ffe7c7" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <g stroke="#ffe7c7" stroke-width="2" stroke-linecap="round" opacity=".8">
      <path d="M70 108 l-30 -4 M70 114 l-28 6"/><path d="M130 108 l30 -4 M130 114 l28 6"/>
    </g>
  </g>
</svg>`;

export const bunny = (cls = "") => `
<svg class="char char--bunny ${cls}" viewBox="0 0 220 240" aria-hidden="true">
  <g class="head" style="transform-origin:110px 130px">
    <g class="ear ear--l" style="transform-origin:86px 70px"><ellipse cx="84" cy="40" rx="16" ry="44" fill="#fff6ea"/><ellipse cx="84" cy="42" rx="8" ry="32" fill="#ff8fbf"/></g>
    <g class="ear ear--r" style="transform-origin:134px 70px"><ellipse cx="136" cy="40" rx="16" ry="44" fill="#fff6ea"/><ellipse cx="136" cy="42" rx="8" ry="32" fill="#ff8fbf"/></g>
    <ellipse cx="110" cy="112" rx="48" ry="44" fill="#fff6ea"/>
    <g class="eye" transform="translate(92 106)"><circle r="7" fill="${INK}"/><circle class="glint" cx="2" cy="-2" r="2" fill="#fff"/></g>
    <g class="eye" transform="translate(128 106)"><circle r="7" fill="${INK}"/><circle class="glint" cx="2" cy="-2" r="2" fill="#fff"/></g>
    <path d="M105 122 h10 l-5 5z" fill="#ff5fa2"/>
    <path d="M110 127 v5 M110 132 q-6 6 -10 1 M110 132 q6 6 10 1" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <rect x="105" y="133" width="10" height="8" rx="2" fill="#fff" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="80" cy="124" r="7" fill="#ff8fbf" opacity=".55"/><circle cx="140" cy="124" r="7" fill="#ff8fbf" opacity=".55"/>
  </g>
  <ellipse cx="110" cy="190" rx="50" ry="42" fill="#fff6ea"/>
  <ellipse cx="110" cy="198" rx="26" ry="24" fill="#ffe3d0"/>
  <ellipse cx="84" cy="228" rx="18" ry="9" fill="#fff6ea"/><ellipse cx="136" cy="228" rx="18" ry="9" fill="#fff6ea"/>
</svg>`;

export const ballToy = (cls = "") => `
<svg class="char char--ball ${cls}" viewBox="0 0 200 200" aria-hidden="true">
  <circle cx="100" cy="100" r="80" fill="#ff5fa2"/>
  <path d="M28 66 Q100 26 172 66" fill="none" stroke="#ffd23f" stroke-width="16" stroke-linecap="round"/>
  <path d="M20 114 Q100 76 180 114" fill="none" stroke="#fff3e3" stroke-width="16" stroke-linecap="round"/>
  <path d="M38 150 Q100 126 162 150" fill="none" stroke="#ffd23f" stroke-width="16" stroke-linecap="round"/>
  <ellipse cx="66" cy="54" rx="16" ry="9" fill="#fff" opacity=".5" transform="rotate(-30 66 54)"/>
</svg>`;

/* ---------------- ingredients ---------------- */
export const ING = {
  chicken: `<svg viewBox="0 0 200 200"><g transform="rotate(-30 100 100)">
    <rect x="92" y="110" width="18" height="62" rx="9" fill="#fff3e3"/>
    <circle cx="90" cy="176" r="12" fill="#fff3e3"/><circle cx="112" cy="176" r="12" fill="#fff3e3"/>
    <path d="M100 18 C150 18 160 80 130 112 C118 124 84 124 72 112 C42 80 50 18 100 18z" fill="#c8662b"/>
    <path d="M80 40 q10 -10 26 -8" stroke="#f0a060" stroke-width="8" stroke-linecap="round" fill="none"/></g></svg>`,
  salmon: `<svg viewBox="0 0 220 140"><path d="M20 70 Q70 10 150 40 L200 14 L190 70 L200 126 L150 100 Q70 130 20 70z" fill="#ff8a6a"/>
    <path d="M60 50 q10 20 0 40 M90 42 q12 28 0 56 M120 44 q10 26 0 52" stroke="#ffd0b8" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="44" cy="62" r="6" fill="#1b1530"/></svg>`,
  carrot: `<svg viewBox="0 0 200 200"><g transform="rotate(35 100 100)">
    <path d="M100 190 L70 60 Q100 40 130 60z" fill="#ff7a2f"/>
    <path d="M84 90 h16 M88 120 h14 M92 150 h10" stroke="#d45a14" stroke-width="5" stroke-linecap="round"/>
    <path d="M100 56 q-24 -30 -30 -48 M100 56 q0 -34 4 -50 M100 56 q20 -30 34 -42" stroke="#3ddc97" stroke-width="10" stroke-linecap="round" fill="none"/></g></svg>`,
  peas: `<svg viewBox="0 0 220 120"><path d="M14 60 Q110 -10 206 60 Q110 130 14 60z" fill="#3ddc97"/>
    <path d="M30 60 Q110 20 190 60" stroke="#21a86f" stroke-width="5" fill="none"/>
    ${[56, 88, 120, 152].map((x) => `<circle cx="${x + 6}" cy="62" r="15" fill="#8ff0b8"/><circle cx="${x + 1}" cy="56" r="4" fill="#fff" opacity=".7"/>`).join("")}</svg>`,
  pumpkin: `<svg viewBox="0 0 200 180"><path d="M100 30 q4 -20 18 -24" stroke="#21a86f" stroke-width="10" stroke-linecap="round" fill="none"/>
    <ellipse cx="60" cy="104" rx="46" ry="62" fill="#ffa53a"/><ellipse cx="140" cy="104" rx="46" ry="62" fill="#ffa53a"/>
    <ellipse cx="100" cy="104" rx="44" ry="68" fill="#ffb84f"/><path d="M100 40 v128" stroke="#e88a1f" stroke-width="4"/></svg>`,
};

/* ---------------- bowl (back & front, ingredients go between) ---------------- */
export const bowlBack = `<svg viewBox="0 0 440 120" class="bowl__back" aria-hidden="true">
  <ellipse cx="220" cy="60" rx="206" ry="46" fill="#2b2f66"/>
  <ellipse cx="220" cy="64" rx="182" ry="34" fill="#0b0f2a"/>
</svg>`;
export const bowlFront = `<svg viewBox="0 0 440 230" class="bowl__front" aria-hidden="true">
  <path d="M14 18 Q220 108 426 18 Q414 196 290 214 H150 Q26 196 14 18z" fill="#13183a"/>
  <path d="M14 18 Q220 108 426 18" fill="none" stroke="#3a3f80" stroke-width="10" stroke-linecap="round"/>
  <path d="M60 80 q18 84 90 112" stroke="#fff" stroke-width="10" opacity=".12" fill="none" stroke-linecap="round"/>
  <text x="220" y="150" text-anchor="middle" font-family="'Lilita One', sans-serif" font-size="40" fill="#ffd23f" letter-spacing="2">ALL ABOUT PET</text>
  <g fill="#ff5fa2" transform="translate(196 164) scale(.48)">
    <ellipse cx="50" cy="66" rx="22" ry="18"/><ellipse cx="20" cy="42" rx="9" ry="12"/><ellipse cx="38" cy="26" rx="9" ry="13"/><ellipse cx="62" cy="26" rx="9" ry="13"/><ellipse cx="80" cy="42" rx="9" ry="12"/>
  </g>
</svg>`;
export const kibbleMound = `<svg viewBox="0 0 440 140" class="bowl__mound" aria-hidden="true">
  ${Array.from({ length: 70 }, (_, i) => {
    const a = (i * 137.5) % 360, r = Math.sqrt(i / 70);
    const x = 220 + Math.cos(a) * r * 170, y = 120 - (1 - r) * 90 - Math.abs(Math.sin(a)) * 12;
    const c = ["#a8572a", "#c9803f", "#8a4520", "#e0a050"][i % 4];
    return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="15" ry="11" fill="${c}" transform="rotate(${(a % 60) - 30} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }).join("")}
</svg>`;

/* ---------------- landscape ---------------- */
export const hills = `
<svg class="hills" viewBox="0 0 1440 420" preserveAspectRatio="none" aria-hidden="true">
  <path class="hill hill--3" d="M0 210 C220 120 380 170 560 150 C760 128 900 60 1100 110 C1260 150 1360 120 1440 100 V420 H0z" fill="#9be7c4"/>
  <path class="hill hill--2" d="M0 280 C180 220 340 250 520 230 C700 210 860 150 1040 200 C1200 244 1320 210 1440 190 V420 H0z" fill="#3ddc97"/>
  <path class="hill hill--1" d="M0 340 C200 300 420 330 620 310 C820 290 1000 260 1200 300 C1320 324 1390 316 1440 306 V420 H0z" fill="#1fae74"/>
</svg>`;

/* ---------------- products ---------------- */
const F = `font-family="'Lilita One', 'Mitr', sans-serif"`;
const S = `font-family="'Anuphan', sans-serif"`;
export function bag({ body, label, ink = INK, name, sub, top = "#fff3e3" }) {
  const [a, b] = name.split(" ");
  return `<svg viewBox="0 0 200 270" role="img" aria-label="${name}">
  <path d="M26 22 Q100 6 174 22 L188 236 Q100 262 12 236 Z" fill="${body}"/>
  <path d="M26 22 L174 22 L172 40 L28 40 Z" fill="${top}"/>
  ${Array.from({ length: 12 }, (_, i) => `<path d="M${30 + i * 12} 24 v14" stroke="${INK}" stroke-width="2" opacity=".25"/>`).join("")}
  <rect x="30" y="80" width="140" height="118" rx="22" fill="${label}" transform="rotate(-3 100 140)"/>
  <g transform="rotate(-3 100 140)">
    <text x="100" y="${b ? 124 : 140}" text-anchor="middle" font-size="40" fill="${ink}" ${F}>${a}</text>
    ${b ? `<text x="100" y="162" text-anchor="middle" font-size="40" fill="${ink}" ${F}>${b}</text>` : ""}
    <text x="100" y="184" text-anchor="middle" font-size="12" font-weight="700" fill="${ink}" ${S} letter-spacing=".08em">${sub}</text>
  </g>
  <g fill="${label}" transform="translate(76 206) scale(.48)"><ellipse cx="50" cy="66" rx="22" ry="18"/><ellipse cx="20" cy="42" rx="9" ry="12"/><ellipse cx="38" cy="26" rx="9" ry="13"/><ellipse cx="62" cy="26" rx="9" ry="13"/><ellipse cx="80" cy="42" rx="9" ry="12"/></g>
  <path d="M44 54 q-6 90 -2 176" stroke="#fff" stroke-width="7" opacity=".22" fill="none" stroke-linecap="round"/>
</svg>`;
}
export function can({ body, label, ink = INK, name, sub }) {
  return `<svg viewBox="0 0 200 230" role="img" aria-label="${name}">
  <path d="M28 44 V186 Q100 220 172 186 V44" fill="${body}"/>
  <ellipse cx="100" cy="44" rx="72" ry="22" fill="#e6e3f3"/><ellipse cx="100" cy="44" rx="52" ry="14" fill="none" stroke="${INK}" stroke-width="2" opacity=".3"/>
  <path d="M28 78 Q100 106 172 78 V152 Q100 180 28 152 Z" fill="${label}"/>
  <text x="100" y="126" text-anchor="middle" font-size="36" fill="${ink}" ${F}>${name}</text>
  <text x="100" y="146" text-anchor="middle" font-size="11" font-weight="700" fill="${ink}" ${S} letter-spacing=".08em">${sub}</text>
  <path d="M42 60 v120" stroke="#fff" stroke-width="6" opacity=".25" stroke-linecap="round"/>
</svg>`;
}
export function jar({ body, label, ink = INK, name, sub }) {
  return `<svg viewBox="0 0 200 240" role="img" aria-label="${name}">
  <rect x="38" y="14" width="124" height="38" rx="14" fill="${label}"/>
  <path d="M46 52 Q30 66 30 92 V200 Q30 226 56 226 H144 Q170 226 170 200 V92 Q170 66 154 52 Z" fill="#fff8ef"/>
  <path d="M33 146 H167 V200 Q167 223 144 223 H56 Q33 223 33 200 Z" fill="${body}"/>
  ${[[60, 168], [92, 182], [126, 170], [76, 200], [112, 204], [146, 194]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 11 : 13}" fill="#c9803f"/>`).join("")}
  <rect x="42" y="80" width="116" height="62" rx="14" fill="${label}"/>
  <text x="100" y="116" text-anchor="middle" font-size="32" fill="${ink}" ${F}>${name}</text>
  <text x="100" y="133" text-anchor="middle" font-size="10.5" font-weight="700" fill="${ink}" ${S} letter-spacing=".08em">${sub}</text>
  <path d="M44 70 q-8 60 -6 120" stroke="#fff" stroke-width="6" opacity=".7" fill="none" stroke-linecap="round"/>
</svg>`;
}
export function bone({ body }) {
  return `<svg viewBox="0 0 220 140" role="img" aria-label="Squeaky bone"><g transform="rotate(-18 110 70)">
  <path d="M52 34 a24 24 0 1 0 -4 44 a24 24 0 1 0 28 22 h68 a24 24 0 1 0 28 -22 a24 24 0 1 0 -4 -44 a24 24 0 1 0 -24 -2 h-68 a24 24 0 1 0 -24 2z" fill="${body}"/>
  <path d="M86 52 h48" stroke="#fff" stroke-width="7" opacity=".45" stroke-linecap="round"/></g></svg>`;
}

export const PRODUCTS = [
  { name: "Woof Crunch", th: "อาหารเม็ดสุนัขโต สูตรไก่", price: "฿590", tag: "ขายดี", bg: "#6ec6ff", svg: bag({ body: "#ff7a2f", label: "#ffd23f", name: "WOOF CRUNCH", sub: "DOG FOOD · 3 KG" }) },
  { name: "Meow Feast", th: "อาหารแมว รสทูน่า", price: "฿420", tag: "ใหม่", bg: "#ff5fa2", svg: bag({ body: "#5b3fd8", label: "#ff8fbf", ink: "#fff", name: "MEOW FEAST", sub: "CAT FOOD · 1.5 KG", top: "#ffd23f" }) },
  { name: "Tuna Splash", th: "อาหารเปียกแมว", price: "฿35", tag: "ถูกใจน้อง", bg: "#3ddc97", svg: can({ body: "#13183a", label: "#ffd23f", name: "TUNA", sub: "WET FOOD · 85 G" }) },
  { name: "Biscuit Bites", th: "ขนมกรอบ ไม่ใส่สี", price: "฿129", tag: "ขนม", bg: "#ffd23f", svg: jar({ body: "#ffb84f", label: "#ff5fa2", ink: "#fff", name: "BISCUIT", sub: "DOG TREATS · 250 G" }) },
  { name: "Hoppy Mix", th: "อาหารกระต่าย หญ้าทิโมธี", price: "฿260", tag: "กระต่าย & หนู", bg: "#b9a6ff", svg: bag({ body: "#3ddc97", label: "#fff3e3", name: "HOPPY MIX", sub: "SMALL PET · 1 KG", top: "#ff5fa2" }) },
  { name: "Squeaky Bone", th: "ของเล่นกระดูกมีเสียง", price: "฿99", tag: "ของเล่น", bg: "#ff7a2f", svg: bone({ body: "#6ec6ff" }) },
];
