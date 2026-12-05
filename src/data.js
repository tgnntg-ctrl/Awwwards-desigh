// Sample catalogue + promotions. Every name, price, code and figure is placeholder copy for the shop owner to replace.

export const CATS = [
  { id: "all", th: "ทั้งหมด", emoji: "✦" },
  { id: "sale", th: "ลดราคา", emoji: "%" },
  { id: "dog", th: "น้องหมา", emoji: "🐶" },
  { id: "cat", th: "น้องแมว", emoji: "🐱" },
  { id: "treat", th: "ขนม", emoji: "🍪" },
  { id: "care", th: "อาบน้ำ & ดูแล", emoji: "🫧" },
  { id: "toy", th: "ของเล่น", emoji: "🎾" },
  { id: "set", th: "เซ็ตคุ้ม", emoji: "🎁" },
];

/*
  promo fields
  off:   percent off every size
  flash: part of today's flash sale (shows countdown + stock bar), sold = % sold
  deal:  "b2g1" → every 3 in cart, the cheapest one is free
  badge: extra sticker ("ใหม่", "ขายดี")
*/
export const PRODUCTS = [
  {
    id: "rose-dog", pets: ["dog"], art: "pouch", cat: "dog", name: "Happy Kibble", th: "อาหารเม็ดสุนัขโต สูตรไก่และแซลมอน",
    c: "#ffb3cb", c2: "#ffe28a", off: 15, badge: "ขายดี",
    sizes: [{ s: "1.5 กก.", p: 690 }, { s: "3 กก.", p: 1190 }, { s: "7 กก.", p: 2490 }],
    flavors: ["ไก่ & แซลมอน", "เนื้อแกะ & ฟักทอง"],
    short: "เม็ดกรอบหอม ไม่มีธัญพืช โปรตีนจากไก่และแซลมอนเป็นส่วนผสมแรก",
    highlights: ["โปรตีนจากเนื้อสัตว์เป็นส่วนผสมแรก", "ไม่มีธัญพืช ไม่แต่งสี", "โอเมก้า 3 & 6 เพื่อขนเงา", "เม็ดขนาดพอดีคำ"],
    ingredients: ["เนื้อไก่", "แซลมอน", "มันเทศ", "ถั่วลันเตา", "น้ำมันปลา", "ฟักทอง", "บลูเบอร์รี่", "วิตามินและแร่ธาตุ"],
    nutrition: [["โปรตีน", 30], ["ไขมัน", 16], ["ไฟเบอร์", 4], ["ความชื้น", 10]],
    feed: [["2–5 กก.", "60–110 ก."], ["5–10 กก.", "110–180 ก."], ["10–20 กก.", "180–300 ก."], ["20–35 กก.", "300–450 ก."]],
  },
  {
    id: "butter-cat", pets: ["cat"], art: "pouch", cat: "cat", name: "Tuna Party", th: "อาหารเม็ดแมว สูตรทูน่าและไก่",
    c: "#ffe28a", c2: "#b4d9ff", off: 20, flash: true, sold: 72,
    sizes: [{ s: "1 กก.", p: 520 }, { s: "2.5 กก.", p: 1090 }],
    flavors: ["ทูน่า & ไก่", "แซลมอน & กุ้ง"],
    short: "หอมทูน่าจนน้องวิ่งมาหา เม็ดกรอบเบา ช่วยเรื่องก้อนขนและทางเดินปัสสาวะ",
    highlights: ["ทอรีนสำหรับหัวใจและสายตา", "ไฟเบอร์ช่วยเรื่องก้อนขน", "ควบคุมแร่ธาตุ", "ไม่ใส่สีสังเคราะห์"],
    ingredients: ["ทูน่า", "เนื้อไก่", "ข้าวกล้อง", "ไข่", "น้ำมันปลา", "แครนเบอร์รี่", "ทอรีน", "วิตามินและแร่ธาตุ"],
    nutrition: [["โปรตีน", 34], ["ไขมัน", 15], ["ไฟเบอร์", 3], ["ความชื้น", 9]],
    feed: [["2–3 กก.", "30–45 ก."], ["3–5 กก.", "45–65 ก."], ["5–7 กก.", "65–85 ก."]],
  },
  {
    id: "silk-coat", pets: ["dog","cat"], art: "bottle", cat: "care", name: "Bubble Bath", th: "แชมพูสูตรอ่อนโยน กลิ่นพีช",
    c: "#a9e5cb", c2: "#ffb3cb",
    sizes: [{ s: "250 มล.", p: 450 }, { s: "500 มล.", p: 790 }],
    flavors: ["พีช", "ไม่มีกลิ่น"],
    short: "ฟองนุ่ม ล้างออกง่าย ขนฟูหอมพีชไปทั้งวัน",
    highlights: ["pH เหมาะกับผิวสัตว์", "ข้าวโอ๊ตและว่านหางจระเข้", "ไม่มีพาราเบน", "ใช้ได้ทั้งน้องหมาและน้องแมว"],
    ingredients: ["น้ำ", "สารทำความสะอาดจากมะพร้าว", "สารสกัดข้าวโอ๊ต", "ว่านหางจระเข้", "กลีเซอรีน", "น้ำหอมกลิ่นพีช"],
    nutrition: null,
    feed: [["สุนัขเล็ก / แมว", "5–10 มล."], ["สุนัขกลาง", "10–20 มล."], ["สุนัขใหญ่", "20–35 มล."]],
    feedTitle: "ปริมาณที่ใช้ต่อครั้ง",
  },
  {
    id: "honey-bites", pets: ["dog"], art: "jar", cat: "treat", name: "Honey Cookies", th: "คุกกี้อบกรอบ ข้าวโอ๊ตและน้ำผึ้ง",
    c: "#ffcc99", c2: "#ffb3cb", off: 10,
    sizes: [{ s: "180 ก.", p: 259 }, { s: "400 ก.", p: 490 }],
    flavors: ["น้ำผึ้ง & โอ๊ต", "เนยถั่ว"],
    short: "คุกกี้อบทีละถาด กรอบนอกนุ่มใน หักแบ่งง่าย เหมาะเป็นรางวัลตอนฝึก",
    highlights: ["อบในเตาทีละล็อต", "ไม่มีน้ำตาลทรายเพิ่ม", "ชิ้นเล็กหักแบ่งง่าย", "โถฝาล็อกเก็บความกรอบ"],
    ingredients: ["ข้าวโอ๊ต", "แป้งสาลีโฮลวีท", "น้ำผึ้ง", "ไข่", "ฟักทอง", "อบเชยเล็กน้อย"],
    nutrition: [["โปรตีน", 14], ["ไขมัน", 8], ["ไฟเบอร์", 5], ["ความชื้น", 12]],
    feed: [["สุนัขเล็ก", "2–4 ชิ้น/วัน"], ["สุนัขกลาง", "4–6 ชิ้น/วัน"], ["สุนัขใหญ่", "6–10 ชิ้น/วัน"]],
    feedTitle: "ปริมาณที่แนะนำ",
  },
  {
    id: "petal-pate", pets: ["cat"], art: "tin", cat: "cat", name: "Fishy Pâté", th: "อาหารเปียกแมว แซลมอนบดละเอียด",
    c: "#b4d9ff", c2: "#ffe28a", deal: "b2g1",
    sizes: [{ s: "85 ก.", p: 59 }, { s: "แพ็ก 12", p: 649 }],
    flavors: ["แซลมอน", "ไก่ & ฟักทอง", "ทูน่า & กุ้ง"],
    short: "เนื้อปาเต้เนียนนุ่ม ให้ความชุ่มชื้น เสิร์ฟคู่กับอาหารเม็ดได้",
    highlights: ["ความชื้นสูง ช่วยเรื่องการดื่มน้ำ", "เนื้อปลาแท้", "ไม่มีสารกันเสีย", "ฝาดึงเปิดง่าย"],
    ingredients: ["แซลมอน", "น้ำซุปปลา", "ฟักทอง", "น้ำมันดอกทานตะวัน", "ทอรีน", "วิตามินอี"],
    nutrition: [["โปรตีน", 11], ["ไขมัน", 4], ["ไฟเบอร์", 1], ["ความชื้น", 80]],
    feed: [["2–3 กก.", "1–1.5 กระป๋อง/วัน"], ["3–5 กก.", "1.5–2 กระป๋อง/วัน"], ["5–7 กก.", "2–3 กระป๋อง/วัน"]],
  },
  {
    id: "cloud-bone", pets: ["dog"], art: "bone", cat: "toy", name: "Squeaky Bone", th: "ตุ๊กตากระดูกผ้านุ่ม มีเสียงบีบ",
    c: "#d7c6ff", c2: "#ffe28a", badge: "ใหม่",
    sizes: [{ s: "S", p: 290 }, { s: "M", p: 390 }, { s: "L", p: 490 }],
    flavors: ["ม่วงลาเวนเดอร์", "เหลืองกล้วย"],
    short: "ผ้านุ่มเย็บสองชั้น บีบแล้วมีเสียง น้องเห่าตอบทุกครั้ง",
    highlights: ["เย็บตะเข็บสองชั้น", "ไส้ใยไม่จับตัว", "ซักมือได้", "ควรเล่นภายใต้การดูแล"],
    ingredients: ["ผ้ากำมะหยี่โพลีเอสเตอร์", "ใยสังเคราะห์", "ตัวบีบเสียง"],
    nutrition: null,
    feed: [["S", "สุนัข 2–8 กก."], ["M", "สุนัข 8–20 กก."], ["L", "สุนัข 20 กก.ขึ้นไป"]],
    feedTitle: "ขนาดที่เหมาะสม",
  },
  {
    id: "lamb-pouch", pets: ["dog"], art: "pouch", cat: "dog", name: "Puppy Start", th: "อาหารลูกสุนัข สูตรเนื้อแกะ",
    c: "#d7c6ff", c2: "#a9e5cb",
    sizes: [{ s: "1.5 กก.", p: 720 }, { s: "3 กก.", p: 1290 }],
    flavors: ["เนื้อแกะ & ข้าว"],
    short: "เม็ดเล็กสำหรับลูกสุนัข มี DHA ช่วยพัฒนาการ ย่อยง่าย",
    highlights: ["DHA จากน้ำมันปลา", "แคลเซียมสำหรับกระดูก", "เม็ดเล็กเคี้ยวง่าย", "โปรไบโอติกส์"],
    ingredients: ["เนื้อแกะ", "ข้าว", "ไข่", "น้ำมันปลา", "บีทพัลพ์", "โปรไบโอติกส์", "วิตามินและแร่ธาตุ"],
    nutrition: [["โปรตีน", 29], ["ไขมัน", 18], ["ไฟเบอร์", 3], ["ความชื้น", 10]],
    feed: [["2–3 เดือน", "90–150 ก."], ["4–6 เดือน", "150–230 ก."], ["7–12 เดือน", "200–300 ก."]],
  },
  {
    id: "dream-ball", pets: ["cat"], art: "ball", cat: "toy", name: "Yarn Ball", th: "ลูกบอลไหมพรมสำหรับน้องแมว",
    c: "#ffb3cb", c2: "#a9e5cb", off: 25, flash: true, sold: 48,
    sizes: [{ s: "ชิ้นเดียว", p: 159 }, { s: "เซ็ต 3", p: 390 }],
    flavors: ["ชมพู", "เหลือง", "ผสม"],
    short: "ไหมพรมพันมือ มีกระดิ่งเล็กด้านใน กลิ้งได้ไม่ดังรบกวน",
    highlights: ["ไหมพรมคอตตอนพันมือ", "กระดิ่งเล็กปิดสนิท", "น้ำหนักเบา", "ควรเล่นภายใต้การดูแล"],
    ingredients: ["ไหมพรมคอตตอน", "แกนโฟม", "กระดิ่งโลหะ"],
    nutrition: null,
    feed: [["ชิ้นเดียว", "1 ลูก"], ["เซ็ต 3", "3 ลูก คละสี"]],
    feedTitle: "ในกล่องมีอะไร",
  },
  {
    id: "puppy-box", pets: ["dog"], art: "box", cat: "set", name: "Puppy Box", th: "เซ็ตลูกหมามาใหม่: อาหาร + คุกกี้ + ของเล่น",
    c: "#ffe28a", c2: "#ffb3cb", bundle: ["lamb-pouch", "honey-bites", "cloud-bone"], badge: "คุ้มสุด",
    sizes: [{ s: "เซ็ต", p: 1190 }],
    flavors: ["คละตามสต็อก"],
    short: "ทุกอย่างที่ลูกหมาบ้านใหม่ต้องมีในกล่องเดียว ถูกกว่าซื้อแยก",
    highlights: ["Puppy Start 1.5 กก.", "Honey Cookies 180 ก.", "Squeaky Bone ไซซ์ S", "ห่อกล่องของขวัญฟรี"],
    ingredients: ["Puppy Start 1.5 กก.", "Honey Cookies 180 ก.", "Squeaky Bone (S)"],
    nutrition: null,
    feed: [["Puppy Start", "฿720"], ["Honey Cookies", "฿259"], ["Squeaky Bone S", "฿290"], ["ซื้อแยกรวม", "฿1,269"]],
    feedTitle: "ในกล่องมีอะไร",
  },
  {
    id: "kitty-box", pets: ["cat"], art: "box", cat: "set", name: "Kitty Box", th: "เซ็ตแมวสายกิน: อาหารเม็ด + ปาเต้ + บอลไหมพรม",
    c: "#b4d9ff", c2: "#ffe28a", bundle: ["butter-cat", "petal-pate", "dream-ball"],
    sizes: [{ s: "เซ็ต", p: 990 }],
    flavors: ["คละตามสต็อก"],
    short: "เซ็ตเอาใจน้องแมว กินอิ่ม เล่นสนุก ในราคาเดียว",
    highlights: ["Tuna Party 1 กก.", "Fishy Pâté แพ็ก 6", "Yarn Ball 1 ลูก", "ห่อกล่องของขวัญฟรี"],
    ingredients: ["Tuna Party 1 กก.", "Fishy Pâté 6 กระป๋อง", "Yarn Ball 1 ลูก"],
    nutrition: null,
    feed: [["Tuna Party", "฿520"], ["Fishy Pâté ×6", "฿354"], ["Yarn Ball", "฿159"], ["ซื้อแยกรวม", "฿1,033"]],
    feedTitle: "ในกล่องมีอะไร",
  },
];
/* sample stock levels for the demo: replace with real inventory from the shop system */
const STOCK = { "lamb-pouch": 4, "honey-bites": 2, "kitty-box": 0 };
PRODUCTS.forEach((p) => { p.stock = STOCK[p.id] ?? 40; });
export const LOW_STOCK = 5;

export const COUPONS = [
  { code: "HELLOPET", th: "ลด ฿100 เมื่อช้อปครบ ฿500", type: "amt", v: 100, min: 500, c: "#ffe28a" },
  { code: "PAWLOVE10", th: "ลด 10% ทุกออเดอร์ (สูงสุด ฿300)", type: "pct", v: 10, max: 300, min: 0, c: "#ffb3cb" },
  { code: "FREESHIP", th: "ส่งฟรีทุกออเดอร์", type: "ship", v: 0, min: 0, c: "#a9e5cb" },
];
export const SHIP = { fee: 50, free: 990 };

export const byId = (id) => PRODUCTS.find((p) => p.id === id);
export const baht = (n) => "฿" + Math.round(n).toLocaleString("th-TH");
export const priceOf = (p, s = 0) => Math.round(p.sizes[s].p * (1 - (p.off || 0) / 100));
export const onSale = (p) => !!(p.off || p.deal || p.bundle);

/* cart math: sale prices → buy-2-get-1 → coupon → shipping */
export function totals(items, code) {
  let sub = 0, full = 0, deal = 0;
  for (const i of items) {
    const p = byId(i.id); if (!p) continue;
    sub += priceOf(p, i.s) * i.q; full += p.sizes[i.s].p * i.q;
  }
  // b2g1: group units of each b2g1 product, every 3rd (cheapest first) is free
  const units = [];
  items.forEach((i) => { const p = byId(i.id); if (p && p.deal === "b2g1") for (let k = 0; k < i.q; k++) units.push(priceOf(p, i.s)); });
  units.sort((a, b) => a - b);
  for (let k = 0; k < Math.floor(units.length / 3); k++) deal += units[k];
  const afterDeal = sub - deal;
  const cp = COUPONS.find((c) => c.code === code);
  let coupon = 0, note = "";
  if (cp) {
    if (afterDeal < cp.min) note = `ช้อปอีก ${baht(cp.min - afterDeal)} เพื่อใช้โค้ดนี้`;
    else if (cp.type === "amt") coupon = Math.min(cp.v, afterDeal);
    else if (cp.type === "pct") coupon = Math.min(cp.max, Math.round(afterDeal * cp.v / 100));
  }
  const goods = afterDeal - coupon;
  const freeShip = (cp && cp.type === "ship" && !note) || goods >= SHIP.free || !items.length;
  const ship = freeShip ? 0 : SHIP.fee;
  return { full, sub, saleSave: full - sub, deal, coupon, note, ship, total: goods + ship, toFree: Math.max(0, SHIP.free - goods), goods };
}

/* "shop by pet" finder: what kind of thing each product is */
export const kindOf = (p) => (p.cat === "dog" || p.cat === "cat" ? "food" : p.cat);

/* Sample branches: names, addresses, phones and hours are placeholders for the owner to replace. */
export const BRANCHES = [
  { id: "ari", name: "สาขาอารีย์", area: "กรุงเทพฯ", addr: "ซอยอารีย์ 1 ถนนพหลโยธิน (ที่อยู่ตัวอย่าง)", tel: "02-000-0001", open: [10, 20], days: "ทุกวัน", services: ["อาบน้ำ-ตัดขน", "รับของที่สาขา", "ที่จอดรถ"], c: "#ffb3cb", pin: [62, 40] },
  { id: "bangna", name: "สาขาบางนา", area: "กรุงเทพฯ", addr: "ถนนบางนา-ตราด กม.3 (ที่อยู่ตัวอย่าง)", tel: "02-000-0002", open: [10, 21], days: "ทุกวัน", services: ["รับของที่สาขา", "คลินิกฉีดวัคซีน", "ที่จอดรถ"], c: "#ffe28a", pin: [70, 64] },
  { id: "nimman", name: "สาขานิมมาน", area: "เชียงใหม่", addr: "ถนนนิมมานเหมินท์ ซอย 9 (ที่อยู่ตัวอย่าง)", tel: "053-000-003", open: [11, 20], days: "ปิดวันพุธ", closed: [3], services: ["อาบน้ำ-ตัดขน", "รับของที่สาขา"], c: "#a9e5cb", pin: [36, 30] },
];
export function branchOpen(b, d = new Date()) {
  if (b.closed && b.closed.includes(d.getDay())) return false;
  const h = d.getHours() + d.getMinutes() / 60;
  return h >= b.open[0] && h < b.open[1];
}
