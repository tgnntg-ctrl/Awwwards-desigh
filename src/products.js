// SVG placeholder products. Swap each `svg` for an <img> of the real product photo later.
// All colours come from the brand palette so everything stays on-theme.

const F = `font-family="Anton, 'Noto Sans Thai', Impact, sans-serif"`;
const S = `font-family="'Inter Tight Variable', 'Noto Sans Thai', sans-serif"`;

export function bag({ body, label, ink = "#2b1630", name, sub, zig = "#fff7e6" }) {
  const lines = name.split(" ");
  return `
<svg viewBox="0 0 200 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${name}">
  <path d="M26 22 Q100 6 174 22 L186 238 Q100 262 14 238 Z" fill="${body}" stroke="#2b1630" stroke-width="4" stroke-linejoin="round"/>
  <path d="M26 22 L174 22 L172 38 L28 38 Z" fill="${zig}" stroke="#2b1630" stroke-width="4" stroke-linejoin="round"/>
  ${Array.from({ length: 12 }, (_, i) => `<path d="M${30 + i * 12} 24 v12" stroke="#2b1630" stroke-width="2" opacity=".35"/>`).join("")}
  <path d="M40 60 Q100 52 160 60" fill="none" stroke="${label}" stroke-width="3" opacity=".6" stroke-linecap="round"/>
  <rect x="30" y="84" width="140" height="112" rx="18" fill="${label}" stroke="#2b1630" stroke-width="3.5" transform="rotate(-3 100 140)"/>
  <g transform="rotate(-3 100 140)">
    <text x="100" y="${lines.length > 1 ? 122 : 134}" text-anchor="middle" font-size="${lines.length > 1 ? 40 : 46}" fill="${ink}" ${F}>${lines[0].toUpperCase()}</text>
    ${lines[1] ? `<text x="100" y="160" text-anchor="middle" font-size="40" fill="${ink}" ${F}>${lines[1].toUpperCase()}</text>` : ""}
    <text x="100" y="184" text-anchor="middle" font-size="11.5" font-weight="700" fill="${ink}" ${S} letter-spacing=".06em">${sub}</text>
  </g>
  <g fill="${label}" stroke="#2b1630" stroke-width="3" transform="translate(76 206) scale(.48)">
    <ellipse cx="50" cy="66" rx="22" ry="18"/>
    <ellipse cx="20" cy="42" rx="9" ry="12" transform="rotate(-20 20 42)"/>
    <ellipse cx="38" cy="26" rx="9" ry="13"/>
    <ellipse cx="62" cy="26" rx="9" ry="13"/>
    <ellipse cx="80" cy="42" rx="9" ry="12" transform="rotate(20 80 42)"/>
  </g>
  <path d="M44 52 q-6 90 -2 180" stroke="#fff" stroke-width="5" opacity=".28" fill="none" stroke-linecap="round"/>
</svg>`;
}

export function can({ body, label, ink = "#2b1630", name, sub }) {
  return `
<svg viewBox="0 0 200 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${name}">
  <path d="M28 44 V186 Q100 220 172 186 V44" fill="${body}" stroke="#2b1630" stroke-width="4"/>
  <ellipse cx="100" cy="44" rx="72" ry="22" fill="#e9dfe9" stroke="#2b1630" stroke-width="4"/>
  <ellipse cx="100" cy="44" rx="52" ry="14" fill="none" stroke="#2b1630" stroke-width="2.5" opacity=".4"/>
  <circle cx="100" cy="44" r="9" fill="none" stroke="#2b1630" stroke-width="3.5"/>
  <path d="M28 78 Q100 106 172 78 V152 Q100 180 28 152 Z" fill="${label}" stroke="#2b1630" stroke-width="3.5"/>
  <text x="100" y="125" text-anchor="middle" font-size="35" fill="${ink}" ${F}>${name.toUpperCase()}</text>
  <text x="100" y="146" text-anchor="middle" font-size="11" font-weight="700" fill="${ink}" ${S} letter-spacing=".06em">${sub}</text>
  <path d="M42 60 v120" stroke="#fff" stroke-width="5" opacity=".28" stroke-linecap="round"/>
</svg>`;
}

export function jar({ body, label, ink = "#2b1630", name, sub }) {
  return `
<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${name}">
  <rect x="38" y="14" width="124" height="38" rx="12" fill="${label}" stroke="#2b1630" stroke-width="4"/>
  <path d="M46 52 Q30 66 30 92 V200 Q30 226 56 226 H144 Q170 226 170 200 V92 Q170 66 154 52 Z" fill="#fff7e6" stroke="#2b1630" stroke-width="4"/>
  <path d="M33 150 H167 V200 Q167 223 144 223 H56 Q33 223 33 200 Z" fill="${body}" opacity=".95"/>
  ${[[60, 168], [92, 182], [126, 170], [76, 198], [112, 204], [146, 194]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 11 : 13}" fill="#ffbf00" stroke="#2b1630" stroke-width="2.5"/>`).join("")}
  <rect x="42" y="82" width="116" height="62" rx="12" fill="${label}" stroke="#2b1630" stroke-width="3.5"/>
  <text x="100" y="118" text-anchor="middle" font-size="32" fill="${ink}" ${F}>${name.toUpperCase()}</text>
  <text x="100" y="135" text-anchor="middle" font-size="10.5" font-weight="700" fill="${ink}" ${S} letter-spacing=".06em">${sub}</text>
  <path d="M44 70 q-8 60 -6 120" stroke="#fff" stroke-width="5" opacity=".6" fill="none" stroke-linecap="round"/>
</svg>`;
}

export function boneToy({ body }) {
  return `
<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Squeaky bone">
  <g transform="rotate(-18 110 70)">
    <path d="M52 38 a24 24 0 1 0 -4 44 a24 24 0 1 0 28 22 h68 a24 24 0 1 0 28 -22 a24 24 0 1 0 -4 -44 a24 24 0 1 0 -24 -2 h-68 a24 24 0 1 0 -24 2z" transform="translate(0 -4)" fill="${body}" stroke="#2b1630" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M86 56 h48" stroke="#fff" stroke-width="6" opacity=".45" stroke-linecap="round"/>
    <circle cx="110" cy="72" r="10" fill="#2b1630" opacity=".2"/>
  </g>
</svg>`;
}

export function ball({ body, stripe = "#fff7e6" }) {
  return `
<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bouncy ball">
  <circle cx="100" cy="100" r="82" fill="${body}" stroke="#2b1630" stroke-width="4.5"/>
  <path d="M30 70 Q100 30 170 70" fill="none" stroke="${stripe}" stroke-width="16" stroke-linecap="round"/>
  <path d="M22 118 Q100 80 178 118" fill="none" stroke="${stripe}" stroke-width="16" stroke-linecap="round"/>
  <path d="M40 150 Q100 126 160 150" fill="none" stroke="${stripe}" stroke-width="16" stroke-linecap="round"/>
  <ellipse cx="68" cy="56" rx="16" ry="9" fill="#fff" opacity=".55" transform="rotate(-30 68 56)"/>
</svg>`;
}

// ---- product list -------------------------------------------------------
export const PRODUCTS = [
  {
    name: "Woof Crunch", th: "อาหารเม็ดสุนัขโต สูตรไก่", price: "฿590", badge: "ขายดี", c1: "#ffd93d", c2: "#fff7e6",
    svg: bag({ body: "#ff4d8d", label: "#ffd93d", name: "WOOF CRUNCH", sub: "DOG FOOD · 3 KG" }),
  },
  {
    name: "Meow Feast", th: "อาหารแมว รสทูน่า", price: "฿420", badge: "ใหม่", c1: "#ffb3d1", c2: "#ffd93d",
    svg: bag({ body: "#ffd93d", label: "#ff4d8d", ink: "#fff7e6", name: "MEOW FEAST", sub: "CAT FOOD · 1.5 KG" }),
  },
  {
    name: "Tuna Splash", th: "อาหารเปียกแมว", price: "฿35", badge: "ถูกใจน้อง", c1: "#fff7e6", c2: "#ff8fb6",
    svg: can({ body: "#ffd93d", label: "#ff4d8d", ink: "#fff7e6", name: "Tuna", sub: "WET FOOD · 85 G" }),
  },
  {
    name: "Biscuit Bites", th: "ขนมกรอบ ไม่มีสารแต่งสี", price: "฿129", badge: "ขนม", c1: "#ff8fb6", c2: "#fff7e6",
    svg: jar({ body: "#ffd93d", label: "#ffd93d", name: "Biscuit", sub: "DOG TREATS · 250 G" }),
  },
  {
    name: "Hoppy Mix", th: "อาหารกระต่าย หญ้าทิโมธี", price: "฿260", badge: "กระต่าย & หนู", c1: "#ffe3ef", c2: "#ffd93d",
    svg: bag({ body: "#4a1d4f", label: "#ffb3d1", name: "HOPPY MIX", sub: "SMALL PET · 1 KG", zig: "#ffd93d" }),
  },
  {
    name: "Squeaky Bone", th: "ของเล่นกระดูกมีเสียง", price: "฿99", badge: "ของเล่น", c1: "#ffd93d", c2: "#ff8fb6",
    svg: boneToy({ body: "#ff4d8d" }),
  },
  {
    name: "Bouncy Ball", th: "ลูกบอลยางเด้ง ทนกัด", price: "฿69", badge: "ของเล่น", c1: "#ffb3d1", c2: "#fff7e6",
    svg: ball({ body: "#ffd93d", stripe: "#ff4d8d" }),
  },
];

export const HERO_ITEMS = [
  bag({ body: "#ffd93d", label: "#ff4d8d", ink: "#fff7e6", name: "MEOW FEAST", sub: "CAT FOOD · 1.5 KG" }),
  bag({ body: "#fff7e6", label: "#ffd93d", name: "WOOF CRUNCH", sub: "DOG FOOD · 3 KG", zig: "#ff4d8d" }),
  can({ body: "#ffd93d", label: "#4a1d4f", ink: "#ffd93d", name: "Tuna", sub: "WET FOOD · 85 G" }),
  jar({ body: "#ffd93d", label: "#fff7e6", name: "Biscuit", sub: "DOG TREATS · 250 G" }),
];
