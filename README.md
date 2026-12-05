# AllAboutPet: เว็บร้านอาหารสัตว์เลี้ยง (v2)

สไตล์ Awwwards แบบ storybook ทำด้วย **Vite + GSAP ScrollTrigger + Lenis + Canvas + WebGL** ภาพทั้งหมดวาดด้วยโค้ด (v1 ธีมชมพู-เหลืองอยู่ใน git history: commit `9be6233`)
ดูผลการแกะเว็บต้นแบบได้ที่ [`research/README.md`](research/README.md)

## วิธีรัน
```bash
npm install
npm run dev       # เปิด http://localhost:5173
npm run build     # สร้างไฟล์สำหรับขึ้นเว็บไว้ใน dist/
```
ขึ้นเว็บจริง: เชื่อม repo นี้กับ Vercel หรือ Netlify ตั้ง build command เป็น `npm run build` และ output เป็น `dist`

## ฉากต่างๆ
1. **ท้องฟ้า** (`src/sky.js`): canvas เมฆเคลื่อน ขนมลอยหลบเมาส์ ฟ้าเปลี่ยนเป็นแสงเย็นตามการเลื่อน หมา แมว กระต่ายกะพริบตาและมองตามเมาส์
2. **ประกอบชามอาหาร:** วัตถุดิบ 5 อย่างลอยลงชามทีละอย่าง พื้นหลังเปลี่ยนสี จบด้วยขนมระเบิดกระจาย
3. **ข้อความวิ่ง 2 แถว:** ความเร็วตามการเลื่อน
4. **สินค้า:** จอคอมเลื่อนแนวนอนแบบปักจอ มือถือปัดและมีปุ่ม ← →
5. **"แต่คือครอบครัว":** พื้นหลังสีไหลด้วย WebGL shader (`src/liquid.js`)
6. **หมวดหมู่:** การ์ดเอียง 3D ตามเมาส์
7. **คลิป:** reels ที่เป็นแอนิเมชัน CSS เล่นเองเมื่ออยู่บนจอ
8. **ท้องฟ้ากลางคืน:** ดาวระยิบ ดาวตก แมวหลับบนดวงจันทร์

## เปลี่ยนเป็นของจริง
| อยากเปลี่ยน | แก้ที่ |
|---|---|
| สินค้า ชื่อ ราคา | `src/art.js` → `PRODUCTS` (เปลี่ยน `svg:` เป็น `` `<img src="./img/xxx.png" alt="">` `` ได้เลย) |
| วัตถุดิบในชาม | `src/main.js` → `STEPS` |
| คลิป | `src/main.js` → `REELS` (เปลี่ยน `scene` เป็น `<video src="./videos/xxx.mp4" autoplay muted loop playsinline>`) |
| สี | `src/style.css` → `:root` (`--sky`, `--orange`, `--pink`, `--violet`, `--mint`, `--butter` …) |
| ข้อความ / ติดต่อ | `index.html` |

ฟอนต์: Lilita One + Mitr (หัวข้อ), Sriracha (ลายมือ), Anuphan (เนื้อหา) ทั้งหมดเป็นฟอนต์ฟรี
