// Luxe vector art: product packaging (front / back / lifestyle), pet silhouettes, ingredients, monogram.
let uid = 0;
const id = (n) => `${n}${++uid}`;
const SERIF = `font-family="'Bodoni Moda','Trirong',serif"`;
const SANS = `font-family="'Anuphan',sans-serif"`;

const gold = (g) => `<linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dfa2"/><stop offset=".45" stop-color="#c9a24b"/><stop offset=".7" stop-color="#ead08a"/><stop offset="1" stop-color="#a87f2c"/></linearGradient>`;
const shade = (g, c) => `<linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="${c}" stop-opacity="1"/><stop offset=".22" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="${c}" stop-opacity="0"/><stop offset=".85" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>`;

export const monogram = (cls = "") => `<svg class="mono ${cls}" viewBox="0 0 120 120" aria-hidden="true">
  <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="1.6"/>
  <circle cx="60" cy="60" r="49" fill="none" stroke="currentColor" stroke-width=".8" stroke-dasharray="2 4"/>
  <text x="60" y="76" text-anchor="middle" font-size="50" font-style="italic" fill="currentColor" ${SERIF}>A</text>
  <path d="M32 86 q28 10 56 0" fill="none" stroke="currentColor" stroke-width="1.2"/>
</svg>`;

export const paw = (cls = "") => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor"><ellipse cx="50" cy="64" rx="19" ry="15"/><ellipse cx="23" cy="43" rx="8" ry="10.5"/><ellipse cx="39" cy="27" rx="8" ry="11"/><ellipse cx="61" cy="27" rx="8" ry="11"/><ellipse cx="77" cy="43" rx="8" ry="10.5"/></g></svg>`;

/* ---------- packaging ---------- */
function pouch(p, back) {
  const t = p.tone, g = id("g"), s = id("s"), f = id("f");
  const [a, ...rest] = p.name.split(" "); const b = rest.join(" ");
  return `<svg viewBox="0 0 240 320" role="img" aria-label="${p.name}">
  <defs>${gold(g)}${shade(s, t.b)}<linearGradient id="${f}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.a}"/><stop offset="1" stop-color="${t.b}"/></linearGradient></defs>
  <ellipse cx="120" cy="306" rx="96" ry="9" fill="#3a1f2b" opacity=".16"/>
  <path d="M34 34 H206 L214 290 Q120 312 26 290 Z" fill="url(#${f})"/>
  <path d="M34 34 H206 L214 290 Q120 312 26 290 Z" fill="url(#${s})"/>
  <path d="M30 16 H210 L208 40 H32 Z" fill="${t.b}"/>
  ${Array.from({ length: 7 }, (_, i) => `<path d="M34 ${20 + i * 3} H206" stroke="#fff" stroke-opacity=".25" stroke-width=".8"/>`).join("")}
  <circle cx="200" cy="28" r="3.2" fill="${t.a}"/>
  ${back ? `
  <rect x="50" y="62" width="140" height="196" rx="6" fill="${t.label}" opacity=".95"/>
  <text x="120" y="88" text-anchor="middle" font-size="13" fill="${t.ink}" ${SERIF} font-style="italic">Nutrition</text>
  ${(p.nutrition || [["—", 0]]).map(([k, v], i) => `<text x="62" y="${114 + i * 22}" font-size="10" fill="${t.ink}" ${SANS}>${k}</text><text x="178" y="${114 + i * 22}" text-anchor="end" font-size="10" fill="${t.ink}" ${SANS}>${v}%</text><path d="M62 ${120 + i * 22} H178" stroke="${t.ink}" stroke-opacity=".15"/>`).join("")}
  <text x="120" y="222" text-anchor="middle" font-size="8.5" fill="${t.ink}" opacity=".7" ${SANS}>${p.ingredients.slice(0, 4).join(" · ")}</text>
  <rect x="86" y="232" width="68" height="16" fill="none" stroke="${t.ink}" stroke-opacity=".4"/>
  ${Array.from({ length: 22 }, (_, i) => `<path d="M${89 + i * 3} 235 v10" stroke="${t.ink}" stroke-width="${i % 3 ? 1 : 2}"/>`).join("")}` : `
  <g color="url(#${g})"><circle cx="120" cy="96" r="30" fill="none" stroke="url(#${g})" stroke-width="1.6"/><circle cx="120" cy="96" r="25" fill="none" stroke="url(#${g})" stroke-width=".7" stroke-dasharray="1.5 3"/></g>
  <text x="120" y="111" text-anchor="middle" font-size="40" font-style="italic" fill="url(#${g})" ${SERIF}>A</text>
  <text x="120" y="148" text-anchor="middle" font-size="8.5" letter-spacing="3" fill="${t.ink}" ${SANS}>ALL ABOUT PET</text>
  <path d="M70 158 H170" stroke="url(#${g})" stroke-width="1"/>
  <text x="120" y="${b ? 188 : 200}" text-anchor="middle" font-size="27" fill="${t.ink}" ${SERIF}>${a}</text>
  ${b ? `<text x="120" y="216" text-anchor="middle" font-size="22" font-style="italic" fill="${t.ink}" ${SERIF}>${b}</text>` : ""}
  <path d="M70 232 H170" stroke="url(#${g})" stroke-width="1"/>
  <text x="120" y="254" text-anchor="middle" font-size="10" fill="${t.ink}" ${SANS}>${p.sizes[p.sizes.length > 1 ? 1 : 0].s}</text>`}
  <path d="M62 50 Q56 170 60 286" stroke="#fff" stroke-width="10" stroke-opacity=".18" fill="none" stroke-linecap="round"/>
</svg>`;
}

function bottle(p, back) {
  const t = p.tone, g = id("g"), s = id("s"), f = id("f");
  return `<svg viewBox="0 0 240 320" role="img" aria-label="${p.name}">
  <defs>${gold(g)}${shade(s, t.b)}<linearGradient id="${f}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.a}"/><stop offset="1" stop-color="${t.b}"/></linearGradient></defs>
  <ellipse cx="120" cy="308" rx="70" ry="8" fill="#3a1f2b" opacity=".16"/>
  <rect x="104" y="14" width="32" height="18" rx="3" fill="url(#${g})"/>
  <path d="M96 32 h48 v20 q0 8 8 12 q22 12 22 40 v176 q0 22 -22 22 h-64 q-22 0 -22 -22 v-176 q0 -28 22 -40 q8 -4 8 -12z" fill="url(#${f})"/>
  <path d="M96 32 h48 v20 q0 8 8 12 q22 12 22 40 v176 q0 22 -22 22 h-64 q-22 0 -22 -22 v-176 q0 -28 22 -40 q8 -4 8 -12z" fill="url(#${s})"/>
  <rect x="84" y="${back ? 110 : 120}" width="72" height="${back ? 150 : 130}" rx="4" fill="${t.label}"/>
  ${back ? `<text x="120" y="132" text-anchor="middle" font-size="11" font-style="italic" fill="${t.ink}" ${SERIF}>How to use</text>
    ${["Wet coat", "Lather gently", "Rinse well", "Towel dry"].map((s2, i) => `<text x="92" y="${156 + i * 22}" font-size="9" fill="${t.ink}" ${SANS}>0${i + 1}  ${s2}</text>`).join("")}` : `
  <text x="120" y="152" text-anchor="middle" font-size="22" font-style="italic" fill="url(#${g})" ${SERIF}>A</text>
  <text x="120" y="182" text-anchor="middle" font-size="17" fill="${t.ink}" ${SERIF}>Silk Coat</text>
  <text x="120" y="200" text-anchor="middle" font-size="12" font-style="italic" fill="${t.ink}" ${SERIF}>wash</text>
  <path d="M96 214 H144" stroke="url(#${g})"/>
  <text x="120" y="232" text-anchor="middle" font-size="8.5" fill="${t.ink}" ${SANS}>${p.sizes[0].s}</text>`}
  <path d="M82 80 q-6 100 0 200" stroke="#fff" stroke-width="8" stroke-opacity=".3" fill="none" stroke-linecap="round"/>
</svg>`;
}

function jar(p, back) {
  const t = p.tone, g = id("g");
  return `<svg viewBox="0 0 240 320" role="img" aria-label="${p.name}">
  <defs>${gold(g)}</defs>
  <ellipse cx="120" cy="306" rx="90" ry="9" fill="#3a1f2b" opacity=".16"/>
  <rect x="50" y="40" width="140" height="40" rx="10" fill="url(#${g})"/>
  <path d="M54 80 h132 q14 14 14 40 v150 q0 26 -26 26 h-108 q-26 0 -26 -26 v-150 q0 -26 14 -40z" fill="#fff" fill-opacity=".55" stroke="#fff" stroke-opacity=".8"/>
  ${Array.from({ length: 16 }, (_, i) => { const x = 64 + (i % 5) * 26 + (i % 2) * 6, y = 210 + Math.floor(i / 5) * 22; return `<rect x="${x}" y="${y}" width="22" height="16" rx="6" fill="${i % 3 ? t.b : "#d9a35a"}" transform="rotate(${(i * 23) % 40 - 20} ${x + 11} ${y + 8})"/>`; }).join("")}
  <rect x="62" y="112" width="116" height="${back ? 120 : 88}" rx="6" fill="${t.label}"/>
  ${back ? `<text x="120" y="134" text-anchor="middle" font-size="11" font-style="italic" fill="${t.ink}" ${SERIF}>Baked in small batches</text>
    ${p.ingredients.slice(0, 5).map((x, i) => `<text x="120" y="${156 + i * 15}" text-anchor="middle" font-size="9" fill="${t.ink}" ${SANS}>${x}</text>`).join("")}` : `
  <text x="120" y="140" text-anchor="middle" font-size="18" font-style="italic" fill="url(#${g})" ${SERIF}>A</text>
  <text x="120" y="166" text-anchor="middle" font-size="19" fill="${t.ink}" ${SERIF}>Honey Oat</text>
  <text x="120" y="186" text-anchor="middle" font-size="13" font-style="italic" fill="${t.ink}" ${SERIF}>bites</text>`}
  <path d="M60 100 q-6 90 0 180" stroke="#fff" stroke-width="9" stroke-opacity=".7" fill="none" stroke-linecap="round"/>
</svg>`;
}

function tin(p, back) {
  const t = p.tone, g = id("g"), s = id("s");
  return `<svg viewBox="0 0 240 320" role="img" aria-label="${p.name}">
  <defs>${gold(g)}${shade(s, t.b)}</defs>
  <ellipse cx="120" cy="262" rx="92" ry="12" fill="#3a1f2b" opacity=".16"/>
  <path d="M40 120 V236 Q120 268 200 236 V120" fill="${t.a}"/><path d="M40 120 V236 Q120 268 200 236 V120" fill="url(#${s})"/>
  <ellipse cx="120" cy="120" rx="80" ry="24" fill="url(#${g})"/><ellipse cx="120" cy="120" rx="66" ry="17" fill="none" stroke="#fff" stroke-opacity=".5"/>
  <path d="M120 112 q14 -2 18 6" stroke="#8a6a25" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M40 150 Q120 176 200 150 V214 Q120 240 40 214 Z" fill="${t.label}"/>
  ${back ? `<text x="120" y="190" text-anchor="middle" font-size="10" fill="${t.ink}" ${SANS}>${p.ingredients.slice(0, 3).join(" · ")}</text>` : `
  <text x="120" y="192" text-anchor="middle" font-size="22" fill="${t.ink}" ${SERIF}>Petal <tspan font-style="italic">pâté</tspan></text>
  <text x="120" y="210" text-anchor="middle" font-size="8.5" letter-spacing="2" fill="${t.ink}" ${SANS}>SALMON · 85 G</text>`}
  <path d="M52 132 v100" stroke="#fff" stroke-width="7" stroke-opacity=".3" stroke-linecap="round"/>
</svg>`;
}

function boneToy(p) {
  const t = p.tone, f = id("f");
  return `<svg viewBox="0 0 240 320" role="img" aria-label="${p.name}">
  <defs><radialGradient id="${f}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${t.a}"/><stop offset="1" stop-color="${t.b}"/></radialGradient></defs>
  <ellipse cx="120" cy="250" rx="96" ry="10" fill="#3a1f2b" opacity=".14"/>
  <g transform="rotate(-24 120 160)"><path d="M64 128 a28 28 0 1 0 -6 50 a28 28 0 1 0 32 26 h60 a28 28 0 1 0 32 -26 a28 28 0 1 0 -6 -50 a28 28 0 1 0 -26 -4 h-60 a28 28 0 1 0 -26 4z" fill="url(#${f})"/>
  <path d="M92 150 h56" stroke="#3a1f2b" stroke-opacity=".15" stroke-width="2" stroke-dasharray="4 4"/>
  <text x="120" y="178" text-anchor="middle" font-size="22" font-style="italic" fill="#c9a24b" ${SERIF}>A</text></g>
</svg>`;
}

function woolBall(p) {
  const t = p.tone, f = id("f");
  return `<svg viewBox="0 0 240 320" role="img" aria-label="${p.name}">
  <defs><radialGradient id="${f}" cx=".38" cy=".32" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="${t.a}"/><stop offset="1" stop-color="${t.b}"/></radialGradient></defs>
  <ellipse cx="120" cy="262" rx="80" ry="10" fill="#3a1f2b" opacity=".14"/>
  <circle cx="120" cy="170" r="84" fill="url(#${f})"/>
  ${Array.from({ length: 9 }, (_, i) => `<path d="M${50 + i * 4} ${110 + i * 14} Q120 ${70 + i * 22} ${190 - i * 3} ${120 + i * 12}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>`).join("")}
  ${Array.from({ length: 6 }, (_, i) => `<path d="M${70 + i * 18} 96 Q${60 + i * 22} 170 ${80 + i * 14} 246" fill="none" stroke="#3a1f2b" stroke-opacity=".08" stroke-width="2"/>`).join("")}
  <path d="M196 196 q30 20 14 56 q-10 22 10 40" fill="none" stroke="${t.b}" stroke-width="3" stroke-linecap="round"/>
</svg>`;
}

const ARTS = { pouch, bottle, jar, tin, bone: boneToy, ball: woolBall };

export function productArt(p, view = "front") {
  if (view === "life") {
    const pet = p.cat === "cat" || p.art === "ball" || p.art === "tin" ? catSil("#3a1f2b") : poodle("#3a1f2b");
    return `<div class="life"><div class="life__pet">${pet}</div><div class="life__prod">${ARTS[p.art](p, false)}</div></div>`;
  }
  return ARTS[p.art](p, view === "back");
}

/* ---------- pets ---------- */
export const poodle = (c = "#3a1f2b", acc = "#c9a24b") => `<svg class="pet pet--poodle" viewBox="0 0 220 260" aria-hidden="true"><g fill="${c}">
  <circle cx="148" cy="52" r="26"/><circle cx="128" cy="40" r="16"/><circle cx="168" cy="40" r="15"/>
  <ellipse cx="128" cy="76" rx="14" ry="24"/><ellipse cx="170" cy="76" rx="13" ry="22"/>
  <path d="M136 70 q22 2 26 22 l-4 26 h-30z"/><ellipse cx="176" cy="84" rx="18" ry="11"/>
  <ellipse cx="118" cy="150" rx="66" ry="36"/><circle cx="160" cy="132" r="30"/><circle cx="70" cy="140" r="28"/>
  <rect x="68" y="168" width="14" height="60" rx="7"/><rect x="146" y="168" width="14" height="60" rx="7"/><rect x="96" y="174" width="12" height="52" rx="6"/><rect x="128" y="174" width="12" height="52" rx="6"/>
  <circle cx="75" cy="232" r="13"/><circle cx="153" cy="232" r="13"/><circle cx="102" cy="230" r="11"/><circle cx="134" cy="230" r="11"/>
  <path d="M50 128 q-20 -16 -16 -46" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="34" cy="76" r="15"/>
  </g><path d="M134 108 q16 10 32 0" stroke="${acc}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="150" cy="116" r="5" fill="${acc}"/>
  <circle class="pet__eye" cx="162" cy="62" r="2.6" fill="#fbf6ee"/></svg>`;

export const catSil = (c = "#3a1f2b", acc = "#c9a24b") => `<svg class="pet pet--cat" viewBox="0 0 220 260" aria-hidden="true">
  <path d="M150 230 q56 -4 52 -52 q-3 -26 -26 -24" stroke="${c}" stroke-width="13" fill="none" stroke-linecap="round"/>
  <path fill="${c}" d="M84 18 L96 54 Q110 50 124 54 L136 18 L146 62 Q160 82 154 104 Q148 124 128 132 Q166 160 168 206 Q170 238 146 240 H74 Q50 238 52 206 Q54 160 92 132 Q72 124 66 104 Q60 82 74 62 Z"/>
  <ellipse class="pet__eye" cx="94" cy="88" rx="6" ry="4.4" fill="${acc}"/><ellipse class="pet__eye" cx="126" cy="88" rx="6" ry="4.4" fill="${acc}"/>
  <path d="M86 132 q24 12 48 0" stroke="${acc}" stroke-width="4.5" fill="none" stroke-linecap="round"/><circle cx="110" cy="140" r="4.5" fill="${acc}"/>
</svg>`;

/* ---------- ingredients ---------- */
export const INGS = [
  { k: "chicken", t: "ไก่เลี้ยงปล่อย", d: "โปรตีนคุณภาพ ส่วนผสมแรกของทุกสูตร", c: "#f6d6de",
    svg: `<svg viewBox="0 0 200 200"><g transform="rotate(-28 100 100)"><rect x="92" y="112" width="18" height="60" rx="9" fill="#fbf6ee"/><circle cx="90" cy="176" r="12" fill="#fbf6ee"/><circle cx="112" cy="176" r="12" fill="#fbf6ee"/><path d="M100 22 C150 22 160 82 130 114 C118 126 84 126 72 114 C42 82 50 22 100 22z" fill="#d98a5a"/><path d="M80 44 q10 -10 26 -8" stroke="#f0b388" stroke-width="7" stroke-linecap="round" fill="none"/></g></svg>` },
  { k: "salmon", t: "แซลมอนนอร์เวย์", d: "โอเมก้า 3 เพื่อขนนุ่มเงางาม", c: "#fbe7c6",
    svg: `<svg viewBox="0 0 200 200"><path d="M24 100 Q70 44 140 70 L184 46 L176 100 L184 154 L140 130 Q70 156 24 100z" fill="#f29a84"/><path d="M62 80 q10 20 0 40 M92 74 q12 26 0 52 M120 76 q10 24 0 48" stroke="#ffd7c6" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="46" cy="92" r="5" fill="#3a1f2b"/></svg>` },
  { k: "pumpkin", t: "ฟักทอง", d: "ไฟเบอร์อ่อนโยน ดูแลระบบย่อย", c: "#f7e3a1",
    svg: `<svg viewBox="0 0 200 200"><path d="M100 44 q4 -20 18 -24" stroke="#7d9a6a" stroke-width="8" stroke-linecap="round" fill="none"/><ellipse cx="66" cy="118" rx="42" ry="56" fill="#efa64a"/><ellipse cx="134" cy="118" rx="42" ry="56" fill="#efa64a"/><ellipse cx="100" cy="118" rx="40" ry="62" fill="#f6b860"/><path d="M100 58 v118" stroke="#d98d2c" stroke-width="3"/></svg>` },
  { k: "blueberry", t: "บลูเบอร์รี่", d: "สารต้านอนุมูลอิสระจากธรรมชาติ", c: "#e8dcef",
    svg: `<svg viewBox="0 0 200 200">${[[70, 90, 34], [126, 84, 30], [98, 134, 36], [146, 136, 24]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#5b5aa8"/><circle cx="${x - r * .3}" cy="${y - r * .35}" r="${r * .22}" fill="#fff" opacity=".35"/><path d="M${x - 6} ${y - r + 6} l6 6 l6 -6" stroke="#2f2e6a" stroke-width="3" fill="none"/>`).join("")}</svg>` },
  { k: "oat", t: "ข้าวโอ๊ต", d: "พลังงานยั่งยืน ย่อยง่าย", c: "#c9d6c1",
    svg: `<svg viewBox="0 0 200 200"><path d="M100 186 V40" stroke="#b59a5a" stroke-width="4"/>${Array.from({ length: 7 }, (_, i) => `<ellipse cx="${i % 2 ? 118 : 82}" cy="${52 + i * 18}" rx="12" ry="20" fill="#e2c98a" transform="rotate(${i % 2 ? 30 : -30} ${i % 2 ? 118 : 82} ${52 + i * 18})"/>`).join("")}</svg>` },
];
