# AllAboutPet v3 (Luxe)

A high-end pet-shop website. The palette is blush pink, butter yellow and gold, with sage, lilac and plum as supporting colors. It has 3 pages in one site:

- **Home (`#home`)**: a long-scroll page:
  1. Gold monogram loader
  2. Hero with an arch, floating gold dust and mouse parallax
  3. Running marquee
  4. Story text that lights up word by word
  5. Pinned collection that swaps through 3 products
  6. Horizontally scrolling ingredients
  7. 3 stacked cards
  8. Bestsellers
  9. Silk banner (WebGL)
  10. Pet gallery moving in parallax
  11. Newsletter signup
  12. Footer
- **Shop (`#shop`)**: filter by category, search, sort by price or name. Hovering a card shows the product with a pet.
- **Product page (`#product-<id>`)**:
  - 3-view gallery (front / back / with a pet), with hover zoom on desktop, swipe on phones
  - Choose size and flavor, and the price updates
  - Quantity stepper and add-to-cart
  - Ingredients, feeding table and nutrition bars
  - Related products
  - Sticky buy bar on phones
- **Gold line that follows the scroll** on every page, led by a paw charm that leaves paw prints along the way.
- **Cart** (saved in the browser), page transitions with a curtain, custom cursor and magnetic buttons.

## Run
```bash
npm install
npm run dev      # development
npm run build    # output in dist/
```

## Where to edit
| What | File |
|---|---|
| Products, prices, sizes, flavors, ingredients | `src/data.js` (all sample data) |
| Page copy | `src/views.js` |
| Product art, pets, ingredients (SVG) | `src/art.js` |
| Colors and fonts | `:root` at the top of `src/style.css` |
| Animations, gold line, cart, page switching | `src/main.js` |
| Silk background (shader) | `src/silk.js` |

Stack: Vite, GSAP (ScrollTrigger), Lenis, and the fonts Bodoni Moda, Trirong and Anuphan.
