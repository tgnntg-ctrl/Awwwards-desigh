# ALLABOUTPET v5: kinetic type, brutalist, 3D pouch

A standalone static version, separate from the Vite site in the repo root. Open `v5/index.html` through any static server (`python3 -m http.server` inside `v5/`). Nothing needs to be installed: Three.js 0.160 and Lenis 1.1.13 load from jsDelivr, and the fonts (Anton, Kanit 800, Anuphan) load from Google Fonts.

## Pages (hash routes)
- `#home`: intro with rainbow letters and a colour flood, then a 3D arc of five recipe pouches (drag, click, arrows, keys, autoplay) with a feathered colour reveal and a letter-rise title. Below that: a curved ribbon marquee, then a pinned story where the chosen pouch flips at every step and shows its nutrition back, then an ingredient storm. The pouch then lands in the bento grid, which holds a feeding calculator, a free-shipping meter tied to the cart, a trial pack, and dog/cat cells whose eyes follow the cursor.
- `#shop`, `#shop-dog`, `#shop-cat`, `#shop-treat`: filters, search, sort, an empty state, and 3D-rendered card thumbnails that flip to the back on hover. Quick add uses a fly-to-cart animation.
- `#p-<id>`: a turntable pouch with a drag handle and quarter-turn arrows, sizes, a quantity stepper and add to cart. Scroll poses: in "What's inside" the pouch moves right; in "Read the back" it stops and turns to show its nutrition label; then a feeding table and related products.
- On every page: a cart drawer (localStorage, free shipping from ฿990, demo checkout) and a sweet-tape-style footer with an arched top, rolling link letters, an arc wordmark and stickers you can throw.

Products, prices and labels are sample data (`js/data.js`). The pouch geometry and label art are drawn in code (`js/gl.js`), so there are no image files.
