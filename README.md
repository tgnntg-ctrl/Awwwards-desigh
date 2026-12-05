# AllAboutPet v4 (Playful)

A playful pet-shop site that mixes several styles together:
- Sticker / tape / polaroid collage (inspired by sweet-tape)
- Clean cards with hairline borders and soft shadows
- A product conveyor belt (Agrumea)
- A serpentine path that draws as you scroll (Delta)
- Bracketed menu items (PSP)
- A pinned scroll scene where ingredients pour into a bowl (burger-craving style)
- A footer like sweet-tape: arched-top paper, big links whose letters roll on hover, a giant wordmark set on an arc, and product balls you can drag and throw

The palette is soft pastel pink and yellow (the shop colours) plus mint, sky blue, lilac and peach, kept gentle on the eyes.

Backgrounds are static CSS: there is no WebGL and no animated canvas, so scrolling stays smooth on phones.

## Pages
- `#home`, the home page:
  1. Hero with 3 featured products that switch automatically (staged intro)
  2. Running promo band
  3. Service bar: free shipping, fast delivery, genuine products, 7-day returns, branch pick-up, chat hours
  4. 3 deal cards
  5. Categories
  6. Shop by pet: choose dog/cat + what you need, see matching products
  7. Big words: กิน / เล่น / หอม
  8. Bowl scene: each ingredient bursts into kibble of its own colour and shape, then it all swirls into the bag
  9. Flash sale with countdown
  10. Conveyor shelf (swipe/drag, every product)
  11. Bundle sets
  12. Ordering steps
  13. Branches (`#branches`): open-now status, hours, services, directions, call (sample data in `BRANCHES`, `src/data.js`)
  14. Pet gallery
  15. FAQ (`#faq`)
  16. Newsletter signup that gives a coupon code
- A floating help button on every page: chat, track order, find a branch, FAQ, call
- `#shop`, `#shop-dog`, `#shop-cat`, … for the shop:
  - Filter by category, including on sale and bundle sets
  - Search
  - Sort
  - Quick-add (+) button on every card
- `#promo`, the promotions page:
  - Flash sale
  - Collect coupons
  - Discounted items
  - Bundle sets
  - Terms
- `#product-<id>`, the product page:
  - 3-view gallery with zoom and swipe
  - Price with strikethrough and amount saved
  - Size and flavor
  - Free-shipping hint
  - Frequently bought together
  - Related products
  - Sticky buy bar on phones

- `#checkout`: checkout with address, delivery (standard or express) and payment (PromptPay QR, card, bank transfer, cash on delivery), field validation and an order summary
- `#order-<id>`: order result with a sample QR, status tracker and "simulate next status" buttons
- `#login`, `#signup`: password show/hide, strength meter, new members get the HELLOPET coupon
- `#account`, `#account-wish`, `#account-addr`: orders, wishlist (♥ on every product) and saved address

> **Demo mode:** accounts, orders and the wishlist live only in this browser's localStorage (`src/store.js`), passwords are stored as SHA-256 hashes, no money is charged, and the QR is a sample that cannot be paid. For the real shop, swap the functions in `src/store.js` for API calls.

## Customer extras (demo mode, no backend)
Everything below works in the browser and is stored in localStorage only. Sample content is labelled on screen.
- **Search**: header magnifier (or press `/`) opens live suggestions: matching products, categories, recent searches, popular words. Enter goes to `#shop?q=…`.
- **Recently viewed**: row on the home page and under each product (up to 8, can be cleared).
- **Reviews & ratings**: product pages show sample reviews tagged "ตัวอย่าง" plus a note that they are demo data. Only people who have ordered that product (in this browser) can write one. Replace `sampleReviews()` in `src/extras.js` with real reviews.
- **Stock**: sample levels in `STOCK` (`src/data.js`). At 5 or fewer a "เหลือ N ชิ้น" badge shows; at 0 add-to-cart is disabled and a back-in-stock email form appears (saved locally, no email sent).
- **Accounts**: sign up and log in with a phone number; email is optional. Any password is accepted; a meter only shows weak / medium / strong. Forgot password would use an SMS OTP when the real backend is connected.
- **Profile** (`#account`): a member card the customer can decorate (polaroid photo with tape, handwritten bio note, sticker links, coloured stat tickets, pet polaroids): photo (square-cropped and shrunk, stored locally), display name, bio, LINE / IG / Facebook chips, "into lately" and a favourite product, background colour, and pet highlights (photo or emoji, birth month gives age, notes). Share copies a profile card to the clipboard. Code in `src/profile.js`.
- **Compare** (`#compare`): up to 3 products, tray at the bottom, table of price, sizes, pets, stock, nutrition, ingredients.
- **About** (`#about`): sample story, values and team illustrations; edit the text before launch.
- **PDPA**: cookie banner (accept all / necessary only / settings), re-open from the footer. `#privacy` and `#terms` are templates: fill the (brackets) and have them reviewed. Marketing opt-in at signup is unticked by default.

## Promotions (all sample data in `src/data.js`)
- `off`: percent off every size of a product
- `flash: true`: part of the flash sale, which resets at midnight
- `deal: "b2g1"`: buy 2 get 1 free
- `bundle`: a bundle set
- `COUPONS`: HELLOPET (฿100 off orders over ฿500), PAWLOVE10 (10% off), FREESHIP (free shipping)
- `SHIP`: ฿50 shipping, free over ฿990

The cart applies sale prices first, then buy-2-get-1, then the coupon (one per order), then shipping.

## Run
```bash
npm install
npm run dev
npm run build   # dist/
```

## Deploying to Vercel
1. Push this repo to GitHub, then in Vercel choose **Add New → Project** and pick the repo.
2. Vercel detects Vite automatically: build command `npm run build`, output folder `dist`. `vercel.json` already sets this up.
3. Pages use `#hash` routes, so no extra rewrites are needed.

## Before opening for real (suggested)
- Backend for accounts, orders and stock, e.g. Supabase or Firebase, plus email login and LINE login
- Real payments: Omise, 2C2P or Stripe (PromptPay + cards), with a webhook that marks orders paid
- Admin pages for products, orders, coupons and stock
- Notify the shop and customers when an order is placed or ships (LINE OA / email), with tracking numbers
- Reviews: connect the demo review form to the backend so only verified buyers can post
- Stock: read real inventory and send the back-in-stock emails
- Membership points, food subscription (auto-reorder), pet profiles with age-based food suggestions
- PDPA: have a lawyer review `#privacy` / `#terms`, and only load analytics after consent (the banner already stores the choice)
- SEO: move from #hash to real paths, per-page meta and sitemap, analytics (GA4 / Meta Pixel)

## Files
| What | File |
|---|---|
| Products, prices, promotions, coupons | `src/data.js` |
| Page copy and layout | `src/views.js` |
| Product art, pets, ingredients (SVG) | `src/toon.js` |
| Colors and fonts | `:root` in `src/style.css` |
| Checkout, order, login/signup and account pages | `src/pages.js` |
| Demo data store (accounts, orders, wishlist, recent, compare, reviews, alerts, consent) | `src/store.js` |
| Search, reviews, stock, compare, about, privacy and terms views | `src/extras.js` |
| Animations, cart, footer physics, page switching | `src/main.js` |
