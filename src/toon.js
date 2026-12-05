// Playful vector art: fine ink outline, flat colour, cartoon faces.
const INK = "#2a1a2e";
const F = `font-family="'Bricolage Grotesque','Mitr',sans-serif"`;
const S = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
const s3 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;

/* ---------- tiny faces ---------- */
const dogFace = (x, y, r = 22, fur = "#fff6e9") => `<g transform="translate(${x} ${y})">
  <ellipse cx="${-r * .9}" cy="${-r * .1}" rx="${r * .42}" ry="${r * .7}" fill="#b07a54" ${s3} transform="rotate(18 ${-r * .9} 0)"/>
  <ellipse cx="${r * .9}" cy="${-r * .1}" rx="${r * .42}" ry="${r * .7}" fill="#b07a54" ${s3} transform="rotate(-18 ${r * .9} 0)"/>
  <circle r="${r}" fill="${fur}" ${s3}/>
  <circle cx="${-r * .36}" cy="${-r * .12}" r="${r * .12}" fill="${INK}"/><circle cx="${r * .36}" cy="${-r * .12}" r="${r * .12}" fill="${INK}"/>
  <ellipse cx="0" cy="${r * .22}" rx="${r * .2}" ry="${r * .14}" fill="${INK}"/>
  <path d="M${-r * .25} ${r * .45} q${r * .25} ${r * .25} ${r * .5} 0" fill="none" ${s3}/>
  <circle cx="${-r * .62}" cy="${r * .3}" r="${r * .14}" fill="#ffb3cb" opacity=".8"/><circle cx="${r * .62}" cy="${r * .3}" r="${r * .14}" fill="#ffb3cb" opacity=".8"/></g>`;
const catFace = (x, y, r = 22, fur = "#ffcc99") => `<g transform="translate(${x} ${y})">
  <path d="M${-r * .95} ${-r * .2} L${-r * .8} ${-r * 1.25} L${-r * .2} ${-r * .85}Z M${r * .95} ${-r * .2} L${r * .8} ${-r * 1.25} L${r * .2} ${-r * .85}Z" fill="${fur}" ${s3}/>
  <circle r="${r}" fill="${fur}" ${s3}/>
  <path d="M${-r * .5} ${-r * .15} q${r * .14} ${-r * .2} ${r * .28} 0 M${r * .22} ${-r * .15} q${r * .14} ${-r * .2} ${r * .28} 0" fill="none" ${s3}/>
  <path d="M${-r * .12} ${r * .15} h${r * .24} l${-r * .12} ${r * .14}z" fill="${INK}"/>
  <path d="M0 ${r * .3} q${-r * .15} ${r * .2} ${-r * .3} ${r * .05} M0 ${r * .3} q${r * .15} ${r * .2} ${r * .3} ${r * .05}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  <path d="M${-r * .55} ${r * .2} h${-r * .5} M${-r * .55} ${r * .35} l${-r * .45} ${r * .12} M${r * .55} ${r * .2} h${r * .5} M${r * .55} ${r * .35} l${r * .45} ${r * .12}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/></g>`;
const smile = (x, y, r = 20) => `<g transform="translate(${x} ${y})"><circle cx="${-r * .4}" cy="0" r="${r * .16}" fill="${INK}"/><circle cx="${r * .4}" cy="0" r="${r * .16}" fill="${INK}"/><path d="M${-r * .35} ${r * .35} q${r * .35} ${r * .35} ${r * .7} 0" fill="none" ${s3}/><circle cx="${-r * .8}" cy="${r * .35}" r="${r * .16}" fill="#ffb3cb" opacity=".85"/><circle cx="${r * .8}" cy="${r * .35}" r="${r * .16}" fill="#ffb3cb" opacity=".85"/></g>`;
const faceFor = (p, x, y, r) => p.cat === "dog" ? dogFace(x, y, r) : p.cat === "cat" ? catFace(x, y, r) : smile(x, y, r);
export const star = (x, y, r, c = "#ffe28a") => { let d = ""; for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; d += `${i ? "L" : "M"}${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)}`; } return `<path d="${d}Z" fill="${c}" ${s3}/>`; };

/* ---------- label: front name, or back info panel ---------- */
function label(p, back, x, y, w, h, r = 16) {
  const [a, ...rest] = p.name.split(" "); const b = rest.join(" ");
  if (!back) return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#fff" ${S}/>
    <text x="${x + w / 2}" y="${y + h * .44}" text-anchor="middle" font-size="${Math.min(30, w / (a.length * .64))}" font-weight="800" fill="${INK}" ${F}>${a}</text>
    <text x="${x + w / 2}" y="${y + h * .74}" text-anchor="middle" font-size="${Math.min(24, w / (Math.max(b.length, 4) * .55))}" font-weight="700" fill="${p.c === "#ffe28a" ? "#c4527a" : "#c4527a"}" ${F}>${b}</text>`;
  const rows = p.nutrition ? p.nutrition.map(([k, v]) => [k, v + "%"]) : p.highlights.slice(0, 4).map((t) => [t.slice(0, w > 110 ? 16 : 11), "✓"]);
  const rh = (h - 34) / rows.length;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#fff" ${S}/>
    <text x="${x + 12}" y="${y + 22}" font-size="12" font-weight="800" fill="${INK}" ${F}>${p.nutrition ? "คุณค่าทางโภชนาการ" : "จุดเด่น"}</text>
    ${rows.map(([k, v], i) => `<line x1="${x + 10}" x2="${x + w - 10}" y1="${y + 30 + i * rh}" y2="${y + 30 + i * rh}" stroke="${INK}" stroke-width="1.5" opacity=".25"/>
    <text x="${x + 12}" y="${y + 30 + i * rh + rh * .66}" font-size="${Math.min(12, rh * .5)}" fill="${INK}" ${F}>${k}</text>
    <text x="${x + w - 12}" y="${y + 30 + i * rh + rh * .66}" text-anchor="end" font-size="${Math.min(12, rh * .5)}" font-weight="800" fill="${INK}" ${F}>${v}</text>`).join("")}`;
}

/* ---------- packaging (viewBox 240 x 320) ---------- */
const shadow = `<ellipse cx="120" cy="306" rx="92" ry="10" fill="${INK}" opacity=".14"/>`;
function pouch(p, back) {
  return `${shadow}
  <path d="M40 40 H200 L210 292 Q120 306 30 292 Z" fill="${p.c}" ${S}/>
  <path d="M52 64 Q48 180 54 270" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".4" fill="none"/>
  <rect x="34" y="20" width="172" height="34" rx="8" fill="${p.c2}" ${S}/>
  <path d="M44 28 l8 8 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8" fill="none" stroke="${INK}" stroke-width="2" opacity=".35"/>
  ${back ? "" : faceFor(p, 120, 98, 26)}
  ${label(p, back, 58, back ? 74 : 140, 124, back ? 170 : 92)}
  ${back ? "" : `<text x="120" y="268" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}" ${F}>${p.sizes[0].s}</text>${star(186, 250, 12, "#fff")}`}`;
}
function bottle(p, back) {
  return `${shadow}
  <rect x="94" y="64" width="52" height="48" rx="8" fill="#fff" ${S}/>
  <rect x="82" y="26" width="76" height="44" rx="12" fill="${p.c2}" ${S}/>
  <path d="M158 40 h22 v12" fill="none" ${S}/>
  <rect x="58" y="104" width="124" height="194" rx="40" fill="${p.c}" ${S}/>
  <path d="M74 140 Q70 200 76 260" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".45" fill="none"/>
  ${back ? "" : smile(120, 140, 20)}
  ${label(p, back, 72, back ? 128 : 172, 96, back ? 140 : 84)}
  ${back ? "" : `<circle cx="196" cy="120" r="12" fill="#fff" ${s3} opacity=".9"/><circle cx="212" cy="94" r="7" fill="#fff" ${s3}/><circle cx="40" cy="150" r="9" fill="#fff" ${s3}/>`}`;
}
function jar(p, back) {
  const cookies = [[86, 236], [130, 250], [168, 228], [104, 272], [152, 278], [72, 270]];
  return `${shadow}
  <rect x="40" y="96" width="160" height="202" rx="38" fill="#fdf1e2" ${S}/>
  ${cookies.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="18" fill="#e9a35c" ${s3}/><circle cx="${x - 6}" cy="${y - 4}" r="2.6" fill="${INK}"/><circle cx="${x + 5}" cy="${y + 4}" r="2.6" fill="${INK}"/>`).join("")}
  <rect x="48" y="58" width="144" height="44" rx="12" fill="${p.c2}" ${S}/>
  <path d="M58 72 h124 M58 86 h124" stroke="${INK}" stroke-width="2" opacity=".3"/>
  <path d="M56 130 Q52 170 56 200" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7" fill="none"/>
  ${label(p, back, 64, 118, 112, back ? 120 : 86, 14)}
  ${back ? "" : `<g transform="translate(176 54) rotate(14)">${star(0, 0, 18, p.c)}</g>`}`;
}
function tin(p, back) {
  return `${shadow}
  <path d="M40 150 V270 A80 22 0 0 0 200 270 V150" fill="${p.c}" ${S}/>
  <ellipse cx="120" cy="150" rx="80" ry="22" fill="#e9e3ef" ${S}/>
  <ellipse cx="120" cy="150" rx="62" ry="14" fill="none" stroke="${INK}" stroke-width="2.5" opacity=".4"/>
  <path d="M96 146 q24 -22 48 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <path d="M58 176 Q55 220 58 262" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".45" fill="none"/>
  ${back ? label(p, true, 66, 176, 108, 96, 12) : `
  <rect x="66" y="184" width="108" height="66" rx="14" fill="#fff" ${S}/>
  <path d="M84 216 q22 -20 46 0 l14 -10 v20 l-14 -10 q-24 20 -46 0z" fill="#ff9c84" ${s3}/><circle cx="94" cy="212" r="2.6" fill="${INK}"/>
  <text x="120" y="244" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}" ${F}>${p.name}</text>
  ${catFace(120, 88, 30)}`}`;
}
function boneToy(p, back) {
  const bone = "M70 120 a34 34 0 1 1 30 -40 h40 a34 34 0 1 1 30 40 a34 34 0 1 1 -30 40 h-40 a34 34 0 1 1 -30 -40z";
  return `${shadow}<g transform="translate(0 70)">
  <path d="${bone}" fill="${p.c}" ${S}/>
  <path d="${bone}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="5 6" opacity=".45" transform="translate(120 120) scale(.86) translate(-120 -120)"/>
  ${back ? `<text x="120" y="116" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}" ${F}>ซักมือได้ · เย็บ 2 ชั้น</text><text x="120" y="136" text-anchor="middle" font-size="12" fill="${INK}" ${F}>S · M · L</text>` : smile(120, 116, 22)}
  </g>${back ? "" : `<text x="120" y="270" text-anchor="middle" font-size="18" font-weight="800" fill="${INK}" ${F}>squeak!</text>${star(196, 96, 13)}${star(44, 250, 9, "#ffb3cb")}`}`;
}
function woolBall(p, back) {
  return `${shadow}
  <path d="M200 236 q30 30 -8 54 q-30 18 -20 -6" fill="none" stroke="${p.c}" stroke-width="7" stroke-linecap="round"/>
  <circle cx="120" cy="190" r="92" fill="${p.c}" ${S}/>
  <g fill="none" stroke="${INK}" stroke-width="3" opacity=".5" stroke-linecap="round">
    <path d="M44 150 q76 -40 150 10"/><path d="M34 196 q86 -50 176 0"/><path d="M48 240 q76 -40 146 -6"/><path d="M90 104 q-30 90 10 174"/><path d="M150 104 q34 90 -6 172"/></g>
  ${back ? `<rect x="66" y="160" width="108" height="56" rx="14" fill="#fff" ${S}/><text x="120" y="184" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}" ${F}>คอตตอน 100%</text><text x="120" y="204" text-anchor="middle" font-size="12" fill="${INK}" ${F}>มีกระดิ่งข้างใน</text>` : smile(120, 186, 26)}
  ${back ? "" : `<circle cx="160" cy="96" r="12" fill="#ffe28a" ${s3}/><path d="M160 84 v-14" ${s3}/>`}`;
}
function giftBox(p, back) {
  const mini = (p.bundle || []).map((id, i) => `<rect x="${58 + i * 44}" y="${70 - (i % 2) * 18}" width="38" height="66" rx="8" fill="${["#ffb3cb", "#ffe28a", "#d7c6ff"][i]}" ${s3}/>`).join("");
  return `${shadow}${mini}
  <rect x="36" y="144" width="168" height="152" rx="12" fill="${p.c}" ${S}/>
  <rect x="26" y="114" width="188" height="44" rx="10" fill="${p.c}" ${S}/>
  <rect x="106" y="114" width="28" height="182" fill="${p.c2}" ${S}/>
  <path d="M120 112 q-50 -40 -40 -6 q6 16 40 6 q50 -40 40 -6 q-6 16 -40 6z" fill="${p.c2}" ${S}/>
  ${back ? `<rect x="50" y="176" width="48" height="100" rx="10" fill="#fff" ${s3}/><rect x="142" y="176" width="48" height="100" rx="10" fill="#fff" ${s3}/><text x="74" y="230" text-anchor="middle" font-size="22" font-weight="800" fill="${INK}" ${F}>3</text><text x="166" y="230" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}" ${F}>ชิ้น</text>`
    : `<rect x="46" y="192" width="54" height="64" rx="10" fill="#fff" ${s3}/><text x="73" y="220" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}" ${F}>${p.name.split(" ")[0]}</text><text x="73" y="240" text-anchor="middle" font-size="13" font-weight="700" fill="#c4527a" ${F}>BOX</text>
       ${p.cat === "set" && p.id.startsWith("kitty") ? catFace(168, 222, 20) : dogFace(168, 222, 20)}`}`;
}
const ARTS = { pouch, bottle, jar, tin, bone: boneToy, ball: woolBall, box: giftBox };

export function productArt(p, view = "front") {
  if (p.img) {
    const img = `<img class="pimg" src="${p.img}" alt="${p.name} กล่องสินค้า" loading="lazy" decoding="async" />`;
    if (view !== "life") return img;
    return `<div class="life life--img"><div class="life__pet">${p.pets[0] === "cat" ? cat() : dog()}</div><div class="life__prod">${img}</div></div>`;
  }
  if (view === "life") {
    const pet = p.cat === "cat" || p.art === "ball" || p.art === "tin" || p.id === "kitty-box" ? cat() : dog();
    return `<div class="life"><div class="life__pet">${pet}</div><div class="life__prod"><svg viewBox="0 0 240 320">${ARTS[p.art](p, false)}</svg></div></div>`;
  }
  return `<svg viewBox="0 0 240 320" role="img" aria-label="${p.name}">${ARTS[p.art](p, view === "back")}</svg>`;
}

/* ---------- characters (viewBox 240 x 240) ---------- */
export const dog = (fur = "#fff6e9", spot = "#b07a54", acc = "#ffb3cb") => `<svg class="pet pet--dog" viewBox="0 0 240 240" aria-hidden="true">
  <ellipse cx="120" cy="228" rx="78" ry="8" fill="${INK}" opacity=".12"/>
  <path class="pet__tail" d="M178 168 q40 -10 36 -50" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path class="pet__tail" d="M178 168 q40 -10 36 -50" fill="none" stroke="${fur}" stroke-width="8" stroke-linecap="round"/>
  <path d="M70 226 V170 q0 -40 50 -40 q50 0 50 40 V226 z" fill="${fur}" ${S}/>
  <path d="M96 226 v-34 M144 226 v-34" ${S}/>
  <ellipse cx="148" cy="176" rx="16" ry="12" fill="${spot}" opacity=".9"/>
  <path d="M86 140 q34 18 68 0" fill="none" stroke="${acc}" stroke-width="10" stroke-linecap="round"/><circle cx="120" cy="152" r="8" fill="#ffe28a" ${s3}/>
  <g class="pet__head">
  <ellipse cx="62" cy="88" rx="20" ry="36" fill="${spot}" ${S} transform="rotate(20 62 88)"/>
  <ellipse cx="178" cy="88" rx="20" ry="36" fill="${spot}" ${S} transform="rotate(-20 178 88)"/>
  <circle cx="120" cy="82" r="54" fill="${fur}" ${S}/>
  <ellipse cx="146" cy="64" rx="16" ry="14" fill="${spot}" opacity=".9"/>
  <circle class="pet__eye" cx="100" cy="80" r="7" fill="${INK}"/><circle class="pet__eye" cx="140" cy="80" r="7" fill="${INK}"/>
  <circle cx="102" cy="77" r="2.4" fill="#fff"/><circle cx="142" cy="77" r="2.4" fill="#fff"/>
  <ellipse cx="120" cy="100" rx="11" ry="8" fill="${INK}"/>
  <path d="M106 112 q14 14 28 0" fill="none" ${s3}/><path d="M114 116 q6 18 12 0z" fill="#ff7a8f" ${s3}/>
  <circle cx="84" cy="104" r="8" fill="#ffb3cb" opacity=".7"/><circle cx="156" cy="104" r="8" fill="#ffb3cb" opacity=".7"/></g></svg>`;
export const cat = (fur = "#ffcc99", stripe = "#e08a3c", acc = "#a9e5cb") => `<svg class="pet pet--cat" viewBox="0 0 240 240" aria-hidden="true">
  <ellipse cx="120" cy="228" rx="74" ry="8" fill="${INK}" opacity=".12"/>
  <path class="pet__tail" d="M168 214 q56 -6 40 -60 q-8 -22 -22 -10" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/><path class="pet__tail" d="M168 214 q56 -6 40 -60 q-8 -22 -22 -10" fill="none" stroke="${fur}" stroke-width="9" stroke-linecap="round"/>
  <path d="M74 226 q-10 -90 46 -94 q56 4 46 94z" fill="${fur}" ${S}/>
  <path d="M94 170 h18 M90 186 h22 M128 170 h18 M128 186 h22" stroke="${stripe}" stroke-width="6" stroke-linecap="round"/>
  <path d="M100 226 v-26 M140 226 v-26" ${s3}/>
  <path d="M88 142 q32 16 64 0" fill="none" stroke="${acc}" stroke-width="10" stroke-linecap="round"/><circle cx="120" cy="154" r="8" fill="#ffe28a" ${s3}/>
  <g class="pet__head">
  <path d="M70 70 L74 14 L110 44Z M170 70 L166 14 L130 44Z" fill="${fur}" ${S}/>
  <path d="M80 50 L82 28 L98 42Z M160 50 L158 28 L142 42Z" fill="#ffb3cb"/>
  <ellipse cx="120" cy="84" rx="58" ry="50" fill="${fur}" ${S}/>
  <path d="M110 40 v14 M120 38 v16 M130 40 v14" stroke="${stripe}" stroke-width="5" stroke-linecap="round"/>
  <ellipse class="pet__eye" cx="98" cy="82" rx="7" ry="9" fill="${INK}"/><ellipse class="pet__eye" cx="142" cy="82" rx="7" ry="9" fill="${INK}"/>
  <circle cx="100" cy="78" r="2.4" fill="#fff"/><circle cx="144" cy="78" r="2.4" fill="#fff"/>
  <path d="M114 98 h12 l-6 7z" fill="#ff7a8f" ${s3}/>
  <path d="M120 105 q-8 10 -16 4 M120 105 q8 10 16 4" fill="none" ${s3}/>
  <path d="M86 100 h-30 M86 108 l-28 8 M154 100 h30 M154 108 l28 8" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="84" cy="112" r="7" fill="#ffb3cb" opacity=".7"/><circle cx="156" cy="112" r="7" fill="#ffb3cb" opacity=".7"/></g></svg>`;

/* ---------- ingredients (viewBox 120 x 120) ---------- */
export const INGS = [
  { k: "chicken", t: "ไก่", d: "โปรตีนหลัก", c: "#ffe28a", svg: `<svg viewBox="0 0 120 120"><g transform="rotate(-30 60 60)"><rect x="54" y="70" width="14" height="36" rx="7" fill="#fff6e9" ${s3}/><circle cx="54" cy="108" r="8" fill="#fff6e9" ${s3}/><circle cx="68" cy="108" r="8" fill="#fff6e9" ${s3}/><path d="M60 12 C96 12 102 54 82 74 C72 84 48 84 38 74 C18 54 24 12 60 12z" fill="#d9844a" ${s3}/><path d="M44 34 q8 -10 18 -10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/></g></svg>` },
  { k: "salmon", t: "แซลมอน", d: "โอเมก้า 3", c: "#ffb3cb", svg: `<svg viewBox="0 0 120 120"><path d="M12 60 Q40 26 82 42 L108 26 L104 60 L108 94 L82 78 Q40 94 12 60z" fill="#ff9c84" ${s3}/><path d="M40 50 q6 10 0 20 M58 46 q8 14 0 28 M74 48 q6 12 0 24" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="26" cy="56" r="3.4" fill="${INK}"/></svg>` },
  { k: "pumpkin", t: "ฟักทอง", d: "ไฟเบอร์", c: "#a9e5cb", svg: `<svg viewBox="0 0 120 120"><path d="M60 28 q2 -12 12 -16" stroke="#5d8f4e" stroke-width="7" stroke-linecap="round" fill="none"/><ellipse cx="40" cy="70" rx="26" ry="34" fill="#ff9a3d" ${s3}/><ellipse cx="80" cy="70" rx="26" ry="34" fill="#ff9a3d" ${s3}/><ellipse cx="60" cy="70" rx="24" ry="38" fill="#ffad55" ${s3}/></svg>` },
  { k: "blueberry", t: "บลูเบอร์รี่", d: "ต้านอนุมูลอิสระ", c: "#d7c6ff", svg: `<svg viewBox="0 0 120 120">${[[42, 54, 22], [78, 50, 19], [60, 82, 23]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#5b5fd6" ${s3}/><path d="M${x - 5} ${y - r + 6} l5 5 l5 -5" fill="none" stroke="${INK}" stroke-width="2.4"/><circle cx="${x - r * .35}" cy="${y - r * .1}" r="${r * .18}" fill="#fff" opacity=".5"/>`).join("")}</svg>` },
  { k: "carrot", t: "แครอท", d: "วิตามินเอ", c: "#b4d9ff", svg: `<svg viewBox="0 0 120 120"><path d="M76 30 q10 -20 24 -18 M76 30 q20 -6 30 6 M76 30 q-2 -18 8 -26" stroke="#5d8f4e" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M80 32 Q96 46 84 58 L26 108 Q16 112 20 100 L66 38 Q74 26 80 32z" fill="#ff8a3d" ${s3}/><path d="M50 64 l10 6 M40 80 l9 5 M62 50 l8 5" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/></svg>` },
  { k: "oat", t: "ข้าวโอ๊ต", d: "ย่อยง่าย", c: "#ffcc99", svg: `<svg viewBox="0 0 120 120"><path d="M60 112 V20" stroke="#b58a3a" stroke-width="4"/>${Array.from({ length: 6 }, (_, i) => `<ellipse cx="${i % 2 ? 72 : 48}" cy="${28 + i * 14}" rx="9" ry="15" fill="#f1d38c" ${s3} transform="rotate(${i % 2 ? 30 : -30} ${i % 2 ? 72 : 48} ${28 + i * 14})"/>`).join("")}</svg>` },
];

/* ---------- bits ---------- */
export const bowl = (c = "#ffb3cb") => `<svg viewBox="0 0 320 170" aria-hidden="true"><ellipse cx="160" cy="158" rx="130" ry="10" fill="${INK}" opacity=".14"/>
  <path d="M14 40 H306 Q300 140 210 152 H110 Q20 140 14 40z" fill="${c}" ${S}/>
  <ellipse cx="160" cy="40" rx="146" ry="22" fill="#fff6e9" ${S}/>
  <path d="M40 74 Q46 110 80 126" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".5" fill="none"/>
  <text x="160" y="108" text-anchor="middle" font-size="26" font-weight="800" fill="${INK}" ${F}>YUM!</text></svg>`;
export const kibble = (c = "#c9803f") => `<svg viewBox="0 0 40 40"><path d="M20 4 C34 4 38 16 34 26 C30 36 10 36 6 26 C2 16 6 4 20 4z" fill="${c}" ${s3}/><circle cx="15" cy="16" r="2" fill="${INK}" opacity=".4"/><circle cx="25" cy="22" r="2" fill="${INK}" opacity=".4"/></svg>`;
export const paw = (cls = "") => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor"><ellipse cx="50" cy="64" rx="19" ry="15"/><ellipse cx="23" cy="43" rx="8" ry="10.5"/><ellipse cx="39" cy="27" rx="8" ry="11"/><ellipse cx="61" cy="27" rx="8" ry="11"/><ellipse cx="77" cy="43" rx="8" ry="10.5"/></g></svg>`;
export const squiggle = (c = INK) => `<svg viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true"><path d="M4 16 q12 -14 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/></svg>`;
export const sticker = (text, c = "#ffe28a", rot = -8) => `<svg class="stk" viewBox="0 0 120 120" style="--r:${rot}deg" aria-hidden="true">${star(60, 60, 56, c)}<text x="60" y="${text.length > 3 ? 67 : 70}" text-anchor="middle" font-size="${text.length > 4 ? 18 : text.length > 3 ? 23 : 30}" font-weight="800" fill="${INK}" ${F}>${text}</text></svg>`;
export const tape = (c = "#ffe28a", rot = -6) => `<i class="tape" style="--c:${c};--r:${rot}deg"></i>`;

/* ---------- kibble pieces: one shape + colour per ingredient ---------- */
export const KIB = {
  chicken: { c: "#e8b86a", shape: "bone" },
  salmon: { c: "#f4a08c", shape: "fish" },
  pumpkin: { c: "#f2a33f", shape: "flower" },
  blueberry: { c: "#9384dc", shape: "round" },
  carrot: { c: "#f08550", shape: "tri" },
};
export function kib(k) {
  const { c, shape } = KIB[k] || KIB.chicken;
  const st = `stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"`;
  const dots = `<g fill="${INK}" opacity=".28"><circle cx="15" cy="17" r="1.6"/><circle cx="24" cy="22" r="1.4"/><circle cx="19" cy="26" r="1.2"/></g>`;
  const shine = `<path d="M11 14 q3 -4 8 -5" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".7"/>`;
  const body = {
    round: `<circle cx="20" cy="20" r="15" fill="${c}" ${st}/><circle cx="20" cy="20" r="4.5" fill="${INK}" opacity=".22"/>`,
    tri: `<path d="M20 5 Q23 5 25 9 L35 28 Q36 33 31 34 L9 34 Q4 33 5 28 L15 9 Q17 5 20 5z" fill="${c}" ${st}/>`,
    bone: `<path d="M9 13 a5 5 0 1 1 7 -4 L24 9 a5 5 0 1 1 7 4 a5 5 0 1 1 -2 7 L29 27 a5 5 0 1 1 -7 4 L16 31 a5 5 0 1 1 -7 -4 a5 5 0 1 1 2 -7z" fill="${c}" ${st}/>`,
    fish: `<path d="M4 20 Q14 7 27 13 L36 7 L34 20 L36 33 L27 27 Q14 33 4 20z" fill="${c}" ${st}/><circle cx="12" cy="18" r="2" fill="${INK}"/>`,
    flower: `<path d="M20 4 Q25 4 25 11 Q31 7 34 12 Q37 17 30 20 Q37 23 34 28 Q31 33 25 29 Q25 36 20 36 Q15 36 15 29 Q9 33 6 28 Q3 23 10 20 Q3 17 6 12 Q9 7 15 11 Q15 4 20 4z" fill="${c}" ${st}/><circle cx="20" cy="20" r="4" fill="${INK}" opacity=".25"/>`,
  }[shape];
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${body}${shape === "fish" ? "" : dots}${shine}</svg>`;
}
