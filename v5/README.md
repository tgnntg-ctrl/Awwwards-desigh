# ALLABOUTPET v5: kinetic type, brutalist, 3D pouch

A standalone static version, separate from the Vite site in the repo root. Open `v5/index.html` through any static server (`python3 -m http.server` inside `v5/`). Nothing needs to be installed: Three.js 0.160 and Lenis 1.1.13 load from jsDelivr, and the fonts (Anton, Kanit 800, Anuphan) load from Google Fonts.

## Pages (hash routes)
- `#home`: intro with rainbow letters and a colour flood, then a 3D arc of five recipe pouches (drag, click, arrows, keys, autoplay) with a feathered colour reveal and a letter-rise title. Below that: a curved ribbon marquee, then a pinned story where the chosen pouch flips at every step and shows its nutrition back, then an ingredient storm. The pouch then lands in the bento grid, which holds a feeding calculator, a free-shipping meter tied to the cart, a trial pack, and dog/cat cells whose eyes follow the cursor.
- `#shop`, `#shop-dog`, `#shop-cat`, `#shop-treat`: filters, search, sort, an empty state, and 3D-rendered card thumbnails that flip to the back on hover. Quick add uses a fly-to-cart animation.
- `#p-<id>`: a turntable pouch with a drag handle and quarter-turn arrows, sizes, a quantity stepper and add to cart. Scroll poses: in "What's inside" the pouch moves right; in "Read the back" it stops and turns to show its nutrition label; then a feeding table and related products.
- On every page: a bag button that opens the cart page (see below) and a sweet-tape-style footer with an arched top, rolling link letters, an arc wordmark and stickers you can throw.

Products, prices and labels are sample data (`js/data.js`). The pouch geometry and label art are drawn in code (`js/gl.js`), so there are no image files.

## Pearl-style effects (added)
- Loader: rainbow letters plus a spinning ring with real load progress, then a foam dissolve that bursts into bubbles (`js/fx.js` `foam`).
- Hero stickers: starburst, rotating ring badge, scribble and arrow that draw themselves, googly eyes that hop, floating icons, a stop-motion jiggle every 6 s and parallax that moves away from the cursor. Title letters turn into outlines near the cursor.
- "ฉีกซองเลย" (tear open): the pouch tips, its top strip flies off and gravy pours out as a gooey stream with kibble mixed in (`Pour`). It opens by itself 2.5 s after the entrance.
- A black tide edge rises into the story section.
- "DINNER O'CLOCK": letters rise as outlines and fill solid from the centre; they wobble and warp near the cursor.
- "PILE THE TREATS HIGHER": the words fill bottom-up behind a wavy edge, and treats rain from the cursor (on phones, from swipes and scrolling) and pile up with circle physics (`Pile`).
- Responsive tiers: 320, 360, 390, 430, 768 portrait, phone landscape (844×390) and short desktops.

## Sign up / log in (`#signup`, `#login`)
- Signup: full name, mobile number, email (optional), password (8+ characters). Login: mobile number + password.
- Fields are checked when you leave them and when you submit. Errors show at the field, plus a summary at the top with links.
- After signing up: a black circle floods out from the button, then rainbow WELCOME letters pop in, pet-food bits burst out, and the greeting types itself.
- **Front-end only:** accounts are kept in this browser's localStorage (password as a salted SHA-256 hash). Move this to a real backend before going live.

## Stores (`#stores`)
- Opens with a giant "ME" ("you are here"). As you scroll, a black line draws itself to branch 01 on the right, then curves left to 02, right to 03 and left to 04, and ends at "SEE YOU THERE".
- When the line reaches a branch, its card comes alive: a pin drops into the map, a walking route draws in, and the big branch number fills with colour.
- Each branch shows open/closed for the current time, address, services, a "Directions" button (Google Maps search) and a phone link.
- **Simulated:** branch details, phone numbers and the SVG maps are placeholders. Swap in real ones.

## Promotions (`#promos`)
- One pinned scroll story built on the SUNFIZZ outline, using our 3D bags:
  1. Brand carousel: drag/throw, arrows, keys or brand chips. The big brand title rolls in.
  2. The chosen brand's promos one by one. The title decodes from random letters, the bag spins and swaps product, and there's a copyable code.
  3. "SAVE MORE" type sharpens behind a spinning bag.
  4. Every bag lines up on dark cocoa.
- Below that is a plain list of all promos (coupon cards), filterable by brand. "ดูโปรทั้งหมดแบบรายการ" jumps straight there.
- Promos and codes are samples.

## Profile (`#profile`)
- Dark warm screen in a phone frame on desktop, full screen on phones. Glass buttons get a liquid-glass refraction filter on Chromium and fall back to blur elsewhere.
- Hero = the customer's own picture. JPG/PNG/WEBP are resized to 900px; GIF is kept animated up to 1.5 MB. Stored in this browser only.
- Shows name with laurels, pet line, achievements, stats (samples), favourite recipe with shuffle, pet details form, account and logout.

## Shop doors + basket (`js/door.js`)
- Walking into `#shop…` from any other page plays the shop front: sign, striped awning, two glass push doors with the real packs on the shelves behind them. Bell rings, doors swing inward (CSS 3D), lights come on, the camera walks through the doorway into the shop. Tap or press a key to skip; reduced motion skips it.
- On shop and product pages a basket sits on a small counter, bottom left. Added packs fly into it and drop in; the newest six peek over the rim, the counter shows count and total. Tap it to open the cart. Toasts move to the top while it is on screen.

## Cart, checkout, order (`#cart`, `#checkout`, `#order-<no>`)
- The bag button opens `#cart`: boxes on a green cutting mat in front of a pet-food warehouse (real CSS 3D racks, sacks and cartons with lit faces and floor shadows; about 100 faces, the render loop sleeps when the camera is still; the large flat surfaces (mat, floor, wall, rack backs, decks, shadows) are canvases painted once at a fixed low resolution, so phones don't run out of graphics memory and drop faces mid-slide; the warehouse is its own 3D context behind the table so the browser sorts fewer planes, and if frames run slow while sliding it drops the small shelf props for the session), built from CSS 3D divs (`js/boxes.js`, no WebGL). The untaped closed box is the unpaid cart; taped boxes with an address label are past orders (`aap-orders-<phone>` or `aap-orders-guest` in localStorage). Packs lie scattered and bubble wrap lines the four inner walls; each pack's spot comes from its own key, so pressing + drops just the new pack into the open box. An order that hasn't left the shop (not yet shipping or delivered) can be cancelled from its panel, after a confirm step: the label peels off, a box cutter slits the tape, the flaps open, the packs fly back up to the warehouse shelves and the empty box folds away; the order is removed from localStorage and a "cancelled" card confirms it (with the refund line for PromptPay). The cancel window is one hour after ordering, shown as a live countdown in the order panel.
- Drag, swipe, horizontal wheel or the arrow buttons slide along the table. Tap a box: the camera swings to a top view and the flaps fold open; a side panel (bottom sheet on phones) lists items with quantity steppers, or, for an order, its status and a "สั่งซ้ำ" button. Going back to the table, or leaving the page for anything but checkout, folds the cart box shut again (no tape).
- Checkout: recipient, delivery (home or pick-up at a branch), payment (PromptPay or cash on delivery / at the store). Codes from the promotions page apply. Errors show inline plus a summary that links to each field. On phones a sticky bar shows the total until the real pay button is on screen.
- Pay plays a 1.8 s packing scene: short flaps, long flaps, tape along the seam, address label, PAID. Then `#order-<no>` shows the taped box and the delivery details. Demo store: no money is taken.

- Sign out (account page and profile) opens a confirm sheet in the site style, then a short "SEE YOU!" card before signing out. The shop's sort control is a custom button + listbox (arrow keys, Enter, Esc) instead of the phone's native picker; a hidden `<select id="sort">` still holds the value.
- Menu account card: when signed in, the customer's profile photo (or their initial) flies in each time the menu opens as a small square (white edge, hard shadow in the page colour) and a flat tape strip pins it to the card.

## Back office (`#admin`, `#admin-<tab>`)
- **Entry:** tap the paw in the header logo 5 times quickly (taps < 0.9 s apart). A "STAFF ONLY" warp plays, then the staff login.
- **Test login:** username `admin`, PIN `246810`. The PIN is checked as a SHA-256 hash; 5 wrong tries lock for 30 s; the session lasts 8 h (sessionStorage `aap-admin`).
- **Front-end only:** there is no server, so this gate only hides the screens. It is not real security: anyone with the code can read the data in their own browser. A real shop needs server-side auth.
- Tabs: Dashboard, Orders, Products, Stock, Customers, Promotions, Excel report, Team. Each tab shows only if the signed-in person has the right.
- **Date filter** (`js/cal.js`): วันนี้ / 7 วัน / 30 วัน / เดือนนี้ in one row, plus "กำหนดเอง", which opens a calendar (2 months on desktop, a bottom sheet on phones, more presets, keyboard arrows). The line under it states the exact days and the period compared against.
- **Products:** add, edit or hide products: names, brand, pet/kind, sizes and prices, colour, stickers, nutrition, with a live pack preview. Changes are stored in `aap-catalog` and applied to the shop.
- **Stock + expiry:** stock is kept in lots (`aap-lots`), each with an expiry date. Sales take the lot that expires first. Goods-in records the quantity and expiry date; write-off removes damaged or expired stock. Every move is logged (`aap-moves`). There is an expiry list (expired / ≤ 30 days).
- **Delivery:** an order cannot move to "กำลังจัดส่ง" without a carrier and tracking number. Customers see the number (with a copy button) on their order box. 100×150 mm packing slips print one at a time or in bulk.
- **Promo codes** (`js/codes.js`, `aap-promos`): create, edit, schedule (start/end, weekdays), minimum spend or pieces, total limit, one use per phone number, switch off or delete (only if never used). Checkout enforces every rule; the promotions page lists only live codes. "Used" counts real orders only.
- **Team** (`js/staff.js`): staff accounts (`aap-staff`, PINs stored as SHA-256 hashes) with role presets (ผู้จัดการ, หน้าร้าน, คลัง, การตลาด, บัญชี) or custom view/edit rights per area. Read-only areas hide edit buttons, and every edit path also checks the right. The shop always keeps at least one active person who can manage staff, and you cannot switch yourself off. The **activity log** (`aap-audit`, last 3,000 entries) records sign-ins (including failed ones), order, product, stock, promo, staff and report actions, with date, type and person filters.
- Every chart has hover/tap tooltips and a "ตาราง" table view.
- Data = real orders in this browser (`aap-orders-*`, tagged "จริง") + generated sample orders (~120 days, toggle "แสดงข้อมูลตัวอย่าง", `aap-admin-demo`). Status changes to sample orders live in sessionStorage only.
- Excel: `js/xlsx.js` writes a real .xlsx (no library): up to 9 sheets with money/date formats, frozen header and filters.
- Files: `js/admin.js`, `js/ops.js` (order status, stock, lots, tracking), `js/codes.js` (promo rules), `js/staff.js` (staff + log), `js/cal.js` (date picker), `js/xlsx.js`. Admin CSS sits at the end of `app.css`; admin class names avoid storefront names (`.ast`, `.astk`, `.astep`, `.dl--up`).
- Line weights: `--line` (2px) for outer frames, `--line-in` (1.5px) for inner dividers (product grid, chips, menu rows, cart rows, steppers).

## Shop filter: paper store map (`js/shopmap.js`)
"แผนที่ตัวกรอง" on `#shop` picks a folded map up from the bottom-right corner and unfolds it (a dialog: Esc, ✕, backdrop or the result button close it; focus stays inside).
1. **มาซื้อให้ใคร**: dog / cat / both faces (ears wiggle, bark / meow). Sets the route (`#shop-dog`, `#shop-cat`, `#shop`).
2. **งบในกระเป๋า**: steps below the dearest starting price (฿200 / ฿500 / ฿1,000 / ฿2,000) plus ไม่จำกัด and กำหนดเอง (type any amount; it applies 0.4 s after the last key). Filters on starting price ≤ budget. A typed amount is counted out in notes (biggest first, up to 5) with the change as coins. The wallet fills with Thai notes (100 red, 500 purple, 1000 brown) and coins; no limit slides out a black card.
3. **เดินไปช่องไหน**: top-down floor plan with aisles A dry, B wet, C treats; tapping lights the aisle and drops a pin. Multi-select.
Brands are not on the map: the brand bar on the page already does that.
The map arrives folded (3×2 panels, printed cover) and opens panel by panel; the first unfold of a visit is slow, later ones quicker. The six panel copies are built two frames before anything moves, so the first frame does not hitch.
Every option shows how many products it would give; paw prints walk to "ไปดู N รายการ" when the count changes. Rush mode / reduced motion: no unfold, just a fade.

## Sound (`js/sfx.js`)

Every effect is synthesised with Web Audio: no audio files, and each sound starts in the same frame as its animation.
Browsers allow audio only after the first tap or key press, so the intro is silent. The speaker button in the header mutes everything (saved in `aap-sound`).

| Moment | Sound | Hook |
|---|---|---|
| Any tap on a button or link / mouse hover | woody tick / faint tick | global, `sfx.js` (opt out with `data-sfx="none"`) |
| Slider, switch, invalid field | pitched tick, double click, low buzz | global (`input`, `change`, `aria-invalid`) |
| Page change | panels rise (whoosh + low thud), panels leave (airy whoosh + marimba note) | `wipe()` in `main.js` |
| Menu | swish up + rising marimba / swish down | `openMenu()` |
| Shop doors | fade-in air, bell "กริ๊ง", hinge creak as the doors swing, thud at the stop, walk-in whoosh + two notes | `shopDoors()` in `door.js` |
| Add to cart | pouch crinkle on pick-up, wicker thunk when it lands in the basket | `addToCart()` |
| Qty + / − / remove / empty | pop up / pop down / crinkle / whoosh + thunk | `setQty`, `removeLine`, `clearCart` |
| Box flaps, tape, label | cardboard thump, tape rip, slap | `makeBox` (`g.flaps`, `g.tape`, `g.slap`) |
| Packing scene | scene opens (whoosh), a tick per step, flaps, tape rip, label slap, PAID stamp, cash register, rising marimba | `pack()` in `boxes.js` |
| Cancel an order | label peels, cutter blade ratchets out and drops in, slices along the tape, tape snaps, flaps open, each pack crinkles up and clinks onto the shelf, empty box folds, soft confirm chord | `cancelOrder()` in `boxes.js` |
| Cart scene | camera zoom whoosh, flaps open/close in time with the animation, packs thud into the basket, marimba step when swiping between boxes | `glide()`, `drop()`, `stepIf()` |
| Discount code at checkout | rising three notes / buzz | `#cApply` |
| Carousel / brand change | marimba note on a C-major pentatonic step | `home.js` `change()`, `promos.js` `onLive()` |
| Promo story step, swipe to shelf | short swoosh | `setStep()`, `#bxPeek` |
| Copy code | zip + two notes | `copyCode()` |
| Hero tear, kibble pour, treat pile, feeding bowl | paper rip, kibble ticks | `home.js`, `fx.js` |
| Footer stickers hitting the floor | boing, louder for harder throws | footer physics in `main.js` |
| Sign in / sign out | chime / two falling notes | `aap-auth` listener |

## Saved addresses (`js/addr.js`)

An address book per signed-in member (`aap-addr-<phone>`; guests share `aap-addr-guest` in that browser). Up to 8 entries `{ id, label, name, phone, addr, zip, def }`.
- Checkout fills the default address in on load. Saved addresses show as cards above the form; tapping one fills it in, and typing switches to "+ ที่อยู่ใหม่".
- "บันทึกที่อยู่นี้ไว้ใช้ครั้งหน้า" is ticked by default, with a label (บ้าน / ที่ทำงาน / อื่นๆ). On payment the address is saved, or matched to an existing one, and becomes the default.
- Profile → "ที่อยู่ของฉัน": add, edit, set default, and delete (tap twice to confirm).

## Smooth mode for weaker computers (`js/perf.js`)
`html.lite`. Turns on by itself when the machine has ≤4 CPU threads or <4 GB memory, or after the full map unfold is measured dropping frames (a third of frames slower than 25fps); the menu switch "โหมดลื่น" overrides it (remembered in `aap-lite`).
- Filter map unfolds with two layers (cover flips open, the real sheet widens panel by panel) instead of six 3D panel copies.
- WebGL and canvases draw at 1x pixels, WebGL antialias off; smooth-scroll emulation (Lenis) off; the shop heading's scroll stretch and looping map decorations stop.
- Measured with the CPU slowed 4x: about 17 ms per frame during the unfold (60fps), against about 21 ms with stutters for the full version.

## Rush mode + tap to skip

- **⚡ โหมดรีบ** (switch in the menu, saved in `aap-fast`): no intro, no shop door, pages change with a 160 ms fade (`quick()` in `main.js`), and packing/cancelling jump to the finished state.
- **Tap anywhere (or press a key) to skip** any scene: intro, page wipe, shop door, packing, cancel. Scenes register with `onSkip()` in `main.js`; a skip also cuts the scene's pending sounds (`hush()` in `sfx.js`).
- The shop door plays once per visit (`sessionStorage` `aap-door`); later trips to the shop use the normal wipe.
- Product page: **ซื้อเลย** adds the item and goes straight to checkout.

## วงล้อ 12.12 SPIN & WIN (`#spin`) + หลังร้าน + Supabase

- **หน้าวงล้อ** `#spin`: สำหรับพนักงานเท่านั้น ไม่มีในเมนูหน้าร้าน เข้าจากหลังร้าน → แท็บ 12.12 วงล้อ → "เปิดหน้าวงล้อ" (ถ้าไม่ได้เข้าสู่ระบบจะเห็นหน้า STAFF ONLY) ใช้ที่เคาน์เตอร์ วงล้อเป็นสีของเว็บ มีเส้นดำและเงาแข็ง และมีเคาน์เตอร์พนักงานอยู่ข้างๆ
  - **ทดลอง**: ใครก็หมุนได้ ไม่บันทึกอะไร
  - **บันทึกจริง**: ต้องเข้าสู่ระบบพนักงาน (หลังร้าน) ด้วยบัญชีที่มีสิทธิ์ "วงล้อ 12.12" ระบบตรวจเลขใบเสร็จและยอดขั้นต่ำก่อนหมุน และบันทึกผลก่อนวงล้อหยุด
  - ใบเสร็จ 1 ใบใช้ได้ 1 ครั้งต่อสาขา ระบบไม่สนช่องว่างและตัวพิมพ์เล็ก/ใหญ่
  - ถ้าได้กลุ่มของรางวัล ลูกค้าเลือกของเองได้ 1 ชิ้น ถ้ารีโหลดหน้า จะกลับมาที่หน้าเลือกของเดิม ไม่สุ่มใหม่
  - ผลสุ่มมาจาก `crypto.getRandomValues` วงล้อแค่หมุนไปหยุดที่ช่องนั้น
  - มีเสียงติ๊กทุกช่อง พิมพ์สลิปได้ และใช้กับโหมดรีบกับโหมดลื่นได้
- **หลังร้าน → แท็บ 12.12 วงล้อ**:
  - ดูประวัติการหมุนทุกสาขา และค้นหาได้
  - คิวแต้มรอยืนยัน: เพิ่มแต้มในระบบสมาชิกก่อน แล้วค่อยกดยืนยันในหน้านี้
  - แก้ของรางวัลและสต็อก เพิ่ม นำออก หรือนำกลับได้
  - ตั้งยอดขั้นต่ำและวันกิจกรรมได้
  - ทุกการแก้ไขมีบันทึกย้อนหลัง
  - ส่งออกเป็น CSV (คอลัมน์เดียวกับ V6) สำรองหรือนำเข้า JSON ของ V6 ได้
  - สิทธิ์: `spin` สำหรับหมุนบันทึกและยืนยันแต้ม ส่วน `spin.edit` สำหรับแก้ของ สต็อก และการเชื่อมต่อ
- ข้อมูลเริ่มต้นมาจาก `AAP_12-12 เริ่มกิจกรรม ข้อมูลสะอาด`: ขั้นต่ำ 1,212 บาท มี 4 สาขา

### เชื่อม Supabase (ให้ทุกสาขาใช้ข้อมูลชุดเดียวกันแบบสด)
1. Supabase → SQL Editor → วางไฟล์ `supabase/spin.sql` แล้วกด Run (รันซ้ำได้ปลอดภัย จะสร้างตาราง สิทธิ์ RLS ฟังก์ชัน และข้อมูลเริ่มต้นให้)
2. Authentication → Users → เพิ่มผู้ใช้ให้พนักงานหรือแต่ละเคาน์เตอร์
3. Project Settings → API → คัดลอก Project URL และ anon public key ไปใส่ใน `js/config.js` (ใช้ได้ทุกเครื่อง) หรือวางในหลังร้าน แท็บ 12.12 (ใช้ได้เฉพาะเบราว์เซอร์นั้น)
4. ถ้าเคยเก็บข้อมูลในเบราว์เซอร์มาก่อน ให้กด "ส่งข้อมูลในเครื่องขึ้น Supabase" ครั้งเดียว

ฐานข้อมูลมีกติกาบังคับเอง ไม่ต้องพึ่งหน้าเว็บ:
- ฟังก์ชัน `spin_award` ทำงานใน transaction เดียว
- ใบเสร็จซ้ำในสาขาเดียวกันจะถูกปฏิเสธ
- สต็อกติดลบไม่ได้
- ยอดต่ำกว่าขั้นต่ำจะถูกปฏิเสธ
- ผู้ใช้ที่ไม่ได้เข้าสู่ระบบอ่านหรือเขียนข้อมูลไม่ได้
- ลบประวัติการหมุนไม่ได้

## 12.12 Spin & Win wheel แบบเดิม (`/wheel`)
Stand-alone staff page for the 12.12 in-store event: `v5/wheel/index.html` (V6). Records and stock live in that browser's localStorage. `v5/wheel/AAP_12-12_reset.json` is a clean starting file (no spins, full stock) that can be loaded with the page's restore button.
