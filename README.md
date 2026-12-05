# AllAboutPet: เว็บร้านอาหารสัตว์เลี้ยง

ธีมชมพู-เหลือง สไตล์ Awwwards ทำด้วย **Vite + GSAP (ScrollTrigger, SplitText) + Lenis**
ดูผลการแกะเว็บต้นแบบได้ที่ [`research/README.md`](research/README.md)

## วิธีรัน
```bash
npm install
npm run dev       # เปิด http://localhost:5173
npm run build     # สร้างไฟล์สำหรับขึ้นเว็บไว้ใน dist/
```
ขึ้นเว็บจริง: เชื่อม repo นี้กับ Vercel หรือ Netlify ตั้ง build command เป็น `npm run build` และ output เป็น `dist`

## เอฟเฟกต์ที่มี
- Preloader นับ 0–100% แล้วม่านเลื่อนขึ้น
- Hero: ตัวหนังสือโผล่ทีละบรรทัด, สินค้าเด้งเข้าแบบ elastic, ลอยไปมา และขยับตามเมาส์ (parallax)
- Marquee ที่ความเร็วและทิศทางเปลี่ยนตามการเลื่อน
- About: คำค่อยๆ สว่างขึ้นตามการเลื่อน + ตัวเลขนับขึ้น
- สินค้า: ปักหน้าจอไว้แล้วเลื่อนแนวนอน พร้อมแถบความคืบหน้า
- หมวดหมู่, คลิป (การ์ดแนวตั้ง 9:14), รีวิว, footer ตัวหนังสือใหญ่
- Custom cursor (ขยายพร้อมข้อความ "ดู" / "เล่น"), เมนูเต็มจอสำหรับมือถือ, header ซ่อนตอนเลื่อนลง
- รองรับ `prefers-reduced-motion`

## เปลี่ยนเป็นของจริง
| อยากเปลี่ยน | แก้ที่ |
|---|---|
| สินค้า ชื่อ ราคา | `src/products.js` → `PRODUCTS` (เปลี่ยน `svg:` เป็น `` `<img src="/img/xxx.png" alt="">` `` ได้เลย ใช้ PNG พื้นหลังโปร่งใส) |
| ของลอยใน hero | `src/products.js` → `HERO_ITEMS` |
| คลิป | `index.html` ใส่ไฟล์ใน `public/videos/` แล้วตั้ง `data-src="/videos/xxx.mp4"` ที่ `<article class="clip">` |
| สี | `src/style.css` → `:root` (`--pink`, `--yellow`, `--cream`, `--ink` …) |
| ข้อความ / ติดต่อ | `index.html` |

ฟอนต์: Anton (อังกฤษ), Kanit (หัวข้อไทย), Fraunces (ตัวเอียง), Inter Tight + Noto Sans Thai (เนื้อหา) ทั้งหมดเป็นฟอนต์ฟรี
