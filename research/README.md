# Awwwards research: แกะเว็บ Site of the Day (พ.ย. 2026)

วิธีที่ใช้แกะ: ดาวน์โหลด HTML และ JS bundle แล้ว grep หาลายเซ็นของไลบรารี จากนั้นเปิดเว็บใน headless Chromium
ที่ขนาด 1440×900 เลื่อนหน้าด้วย mouse wheel และ screenshot ไปเรื่อยๆ ระหว่างนั้นดัก `getContext()` เพื่อนับ WebGL
และอ่าน global ต่างๆ (`gsap`, `lenis`, `THREE` ฯลฯ) รวมถึงฟอนต์ที่ใช้จริง

> หมายเหตุ: awwwards.com บล็อกการเข้าจากเซิร์ฟเวอร์ cloud (connection reset / 403) ไม่ใช่เพราะเครือข่ายของเรา
> รายชื่อเว็บจึงหามาจากการค้นหาแทน

---

## 1. สรุปภาพรวม

| เว็บ | ประเภท | Framework | Motion | 3D/WebGL | สิ่งที่โดดเด่น |
|---|---|---|---|---|---|
| two26.studio | สตูดิโอดีไซน์ | Webflow | GSAP (SplitText, ScrollTrigger, DrawSVG, MotionPath, CustomEase, CustomBounce) + Lenis | ไม่มี | ตัวหนังสือโผล่ทีละตัว, เส้น SVG วาดตามการเลื่อน, marquee, เมนูเต็มจอ |
| sweet-tape.com | แบรนด์สินค้า (เทปกาว) | Next.js (Turbopack) | GSAP + ScrollTrigger + Observer + Lenis | Three.js (4 context), GLTFLoader, Matter.js | ธีม collage กระดาษ, ม้วนเทป 3D, ป้าย "PULL ME" ให้ลาก, เสียง UI ~10 ไฟล์ |
| agrumeafarm.it | แบรนด์อาหาร | Nuxt (Vue) + Prismic CMS | GSAP + Lenis (virtual scroll) | Three.js webgl2, custom shader | ขวดแยมลอยเป็นสายพานตามการเลื่อน, ขวดที่ขอบภาพเบลอ (depth of field), ตัวหนังสือโค้งหมุนบน blob |
| deltacafes.com | แบรนด์กาแฟ | Custom (CDN บน DigitalOcean) | scroll-driven | WebGL (12 context), วิดีโอ 12 ตัว | "Journey of Coffee": วิดีโอเต็มจอ + เส้นทาง SVG ขดลงพร้อมไอคอน line-art |
| preymaker.com | สตูดิโอ VFX | Next.js + Sanity CMS | transition เบาๆ | ไม่มี (วิดีโอ 19 ตัว) | วิดีโอขาวดำเต็มจอ, ใช้ typography น้อยแต่หรู (NewGrotesk) |
| extrafazant.nl | สตูดิโอแอนิเมชัน | Webflow | GSAP + ScrollTrigger + Lenis + **Barba.js** | ไม่มี | การ์ดผลงานซ้อนกันเป็นกองตอนเลื่อน, ผสมฟอนต์ sans + serif, page transition |
| productionportugal.com (PSP) | โปรดักชันเฮาส์ | Webflow | GSAP + ScrollTrigger + Lenis | canvas 1 ตัว (พื้นหลัง gradient) | พื้น gradient ชมพูเคลื่อนไหว, หัวข้อใหญ่มาก Neue Haas + serif ตัวเอียง "PARTNER", เมนูแบบ `[ WORK ]` |

---

## 2. Pattern ที่เจอซ้ำแทบทุกเว็บ (สูตร Awwwards ปี 2026)

1. **Lenis smooth scroll**: เจอ 6 จาก 7 เว็บ เป็นของบังคับ
2. **GSAP + ScrollTrigger**: เจอ 6 จาก 7 เว็บ ปลั๊กอิน GSAP ทุกตัวใช้ฟรีแล้ว (SplitText, DrawSVG, MorphSVG ฯลฯ)
3. **Text reveal**: แตกตัวหนังสือเป็นตัวอักษรหรือคำ (SplitText) แล้วให้โผล่ขึ้นมาจาก mask
   ใน HTML ของ sweet-tape กับ agrumea จะเห็นตัวอักษรถูกแยกเป็น `<span>` ทีละตัว
4. **ตัวหนังสือใหญ่มาก (display type)**: ใหญ่ราว 15–25vw และมักผสม sans หนาแน่นกับ serif ตัวเอียง
   (PSP: "PARTNER", Extrafazant: "RECENT *WERK*", Delta: "THE JOURNEY *OF* COFFEE")
5. **ฟอนต์เสียเงินจาก Typekit หรือ foundry**: Futura PT Condensed, Ivy Mode/Ivy Style, Neue Haas Grotesk, PP Eiko, Helvetica Now
   ถ้าจะใช้ของฟรีแทน: Anton / Bebas Neue / Oswald, Instrument Serif / Fraunces / Playfair, Inter Tight
6. **Marquee** (ข้อความวิ่ง) และ **SVG ที่วาดตัวเอง** (DrawSVG ผูกกับ scroll)
7. **WebGL ใช้กับ "ตัวสินค้า"** (ขวด, ม้วนเทป) แต่ไม่ใช้กับเลย์เอาต์ทั้งหน้า
   ทำด้วย Three.js หรือ OGL (เบากว่า) + shader เบลอ, sheen หรือ distortion
8. **Interaction แบบเล่นได้**: ลากของ (Matter.js physics / GSAP Draggable), cursor แบบ custom
   (`has-cursor`), เสียงตอน hover/click พร้อมปุ่มเปิดปิดเสียง
9. **Page transition**: Barba.js (Webflow) หรือ View Transitions ของ Next/Nuxt
10. **CMS**: Prismic, Sanity หรือ Webflow CMS วิดีโอฝากไว้ที่ Bunny CDN / Cloudfront

---

## 3. แกะลึกรายเว็บ

### sweet-tape.com
- **คอนเซปต์:** "Stick by you" ทำทั้งเว็บให้เหมือนโต๊ะทำงาน มีโพสต์อิท กระดาษคราฟต์ เทปใส คลิปหนีบกระดาษ และพื้นหลังกระดาษยับ
- **สี:** เขียวเข้ม `#013900` / `#034102`, เขียวนีออน `#B6FE00`, ส้ม `#FA8005`, เหลือง `#F7D000`, ฟ้า `#50CBFF`
- **ฟอนต์:** futura-pt-condensed (หัวข้อ), Inter Tight (เนื้อหา), "Nothing You Could Do" (ลายมือ)
- **ลำดับหน้า:** Hero collage → "WE'RE HERE TO STICK BY YOU" → คำใหญ่ CREATE / FIX / PROTECT แต่ละคำมีรูปสินค้าแปะด้วยเทป → "ROLL IT!" (ม้วนเทป 3D) → "LET'S MAKE IT STICK!"
- **เทคนิค:**
  - ตัวอักษร hero ร่วงหรือหายทีละตัว (SplitText + stagger) ดูได้จากภาพแรกที่ตัวอักษรหายไปบางส่วน
  - ม้วนเทปเป็นโมเดล 3D: Three.js + GLTFLoader + DRACOLoader
  - เมนู "PULL ME" ที่มุมขวาบนดึงลงมาได้ มีเสียง `menu-pull.mp3`
  - Matter.js ใช้ทำของที่ตกหรือลากได้ (Engine, Runner, Mouse, Constraint)
  - ease ที่ใช้บ่อย: `power3.out`, `power2.out`, `sine.inOut` ระยะเวลา .45–.85s

### agrumeafarm.it
- **คอนเซปต์:** แยมและเพสโต้ซิซิลี สีอุ่นๆ แบบพรีเมียม
- **สี:** พื้นครีม `#FDF3EB`, แดงไวน์ `#752F0B` / `#811939`, ส้ม `#E94E1B`
- **ฟอนต์:** ivymode (serif) + ivystyle-sans
- **Hero:** ขวด 5–6 ใบวิ่งเป็นสายพานแนวนอนตามการเลื่อน ขวดที่อยู่ขอบภาพจะเบลอ (DoF)
  ด้านหลังเป็น blob สีแดงไวน์ มีตัวหนังสือวิ่งรอบแนวโค้ง ("PRESERVES AND …") และหมุนไปพร้อมกัน
- **เทคนิค:** Three.js webgl2 มี shader uniform `uSheen`, `uEdge`, `uClarity`, `uSat`, `uPunch`
  น่าจะใช้ไล่แสงเงาบนแก้วและปรับความคมชัด ขวดแต่ละใบอาจเป็น plane ที่แปะ texture ภาพถ่ายไว้ ไม่ใช่โมเดล 3D เต็มรูป
  ส่วนการเลื่อนเป็น virtual scroll (ความสูงหน้า = 100vh) ให้ Lenis หรือ Observer อ่าน wheel แล้วไปขับ timeline
- ease แบบ custom ชื่อ `textveil` ใช้กับ text reveal

### deltacafes.com
- หัวข้อ condensed ใหญ่ "THE JOURNEY OF COFFEE" วางบนวิดีโอเต็มจอ
- เส้นประ SVG และเส้นทางโค้งแบบ serpentine เชื่อมแต่ละ stage (Roast, Tasting) ใช้ไอคอน line-art
- ฟอนต์: delta-season (custom), trade-gothic

### preymaker.com
- มินิมอลสุดๆ: วิดีโอ macro ขาวดำเต็มจอ ข้อความขาวขนาดกลาง และเมนูบางๆ
- จุดที่ควรเรียนรู้: บางครั้งความหรูมาจากการ "ไม่ทำเยอะ" คือมีคอนเทนต์ภาพดี + ฟอนต์ดี + จัดช่องว่างดี

### extrafazant.nl
- ฟอนต์ Helvetica Now + serif แบบ condensed
- กองการ์ดผลงานที่มีกรอบสีจัด (แดงหรือน้ำเงิน) ตอนเลื่อนการ์ดจะซ้อนกัน (pin + stack)
- Barba.js ทำ page transition, โลโก้เป็นลายมือ script

### productionportugal.com (PSP)
- พื้นหลัง gradient ชมพู magenta วาดบน canvas และเคลื่อนไหวช้าๆ
- หัวข้อจัดชิดขวา ตัวใหญ่มาก Neue Haas Grotesk Display แทรกคำ serif ตัวเอียง (PP Eiko Italic)
- เมนูใส่วงเล็บ `[ WORK ]` `[ DIRECTORS ]` แบบ brutalist มีภาพเล็กลอยมุมซ้ายบน

---

## 4. Stack ที่แนะนำสำหรับโปรเจกต์เรา

```
Vite (หรือ Astro ถ้าต้องการหลายหน้า)
├─ lenis              smooth scroll
├─ gsap               + ScrollTrigger, SplitText, DrawSVG, CustomEase, Flip, Observer
├─ three หรือ ogl      เฉพาะ hero หรือวัตถุ 3D
├─ matter-js          (ทางเลือก) ของที่ลากหรือตกได้
└─ howler             (ทางเลือก) เสียง UI
```

### Checklist เอฟเฟกต์ที่จะทำ
- [ ] Preloader + counter 0→100%
- [ ] Lenis + ScrollTrigger sync (`lenis.on('scroll', ScrollTrigger.update)`)
- [ ] Text reveal (SplitText lines/chars + mask)
- [ ] Display headline ผสม sans/serif
- [ ] Marquee ที่ความเร็วเปลี่ยนตาม scroll velocity
- [ ] SVG path วาดตาม scroll (DrawSVG)
- [ ] Pinned section + horizontal scroll หรือ card stack
- [ ] WebGL hero: วัตถุลอยหรือสายพาน + blur ที่ขอบ (แบบ Agrumea)
- [ ] Custom cursor + magnetic button
- [ ] เมนูเต็มจอ / เมนูดึงลง (แบบ PULL ME)
- [ ] Page transition
- [ ] Sound toggle (ทางเลือก)

> ข้อตกลง: ใช้เป็นแรงบันดาลใจด้านเทคนิคและโครงสร้างเท่านั้น
> ไม่ก๊อปโลโก้ ข้อความ รูป หรือ asset ของเว็บต้นฉบับ
