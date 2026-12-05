# AllAboutPet v4 (Playful)

A playful pet-shop site that mixes several styles together:
- Sticker / tape / polaroid collage (inspired by sweet-tape)
- Neo-brutalist cards with thick outlines and hard shadows
- A product conveyor belt (Agrumea)
- A serpentine path that draws as you scroll (Delta)
- Bracketed menu items (PSP)
- A pinned scroll scene where ingredients pour into a bowl (burger-craving style)
- A footer like sweet-tape: arched-top paper, big links whose letters roll on hover, a giant wordmark set on an arc, and product balls you can drag and throw

The palette is pink and yellow (the shop colours) plus mint, sky blue, lilac and tangerine.

Backgrounds are static CSS: there is no WebGL and no animated canvas, so scrolling stays smooth on phones.

## Pages
- `#home`, the home page:
  1. Hero with 3 featured products that switch automatically
  2. Running promo band
  3. 3 deal cards
  4. Categories
  5. Big words: กิน / เล่น / หอม
  6. Bowl-filling scene
  7. Flash sale with countdown
  8. Conveyor shelf
  9. Bundle sets
  10. Ordering steps
  11. Pet gallery
  12. FAQ
  13. Newsletter signup that gives a coupon code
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

## Files
| What | File |
|---|---|
| Products, prices, promotions, coupons | `src/data.js` |
| Page copy and layout | `src/views.js` |
| Product art, pets, ingredients (SVG) | `src/toon.js` |
| Colors and fonts | `:root` in `src/style.css` |
| Animations, cart, footer physics, page switching | `src/main.js` |
