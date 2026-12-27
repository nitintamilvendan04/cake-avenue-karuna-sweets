# Karuna Sweets / Cake Avenue — 3D Virtual Sweet Shop

Interactive 3D virtual showroom built with **HTML5, CSS3, JavaScript (ES Modules), Three.js, GSAP, ScrollTrigger, and Vite**.

## Current Status & Honesty Note
At build time, **no shop photographs, reference video, logo image, or real price list had been uploaded** into `D:\cake avenue`.  
To give you a complete, working foundation right away:
- The **3D shop interior** (`src/shop3d/buildShop.js`) faithfully reconstructs the elements you described: deep-red/burgundy/gold/cream theme, red wall-mounted display shelves, glass sweet display counters with stainless steel frames and sweet trays, packaged snacks & biscuits, bottled drinks & cakes inside a refrigerated display cabinet, glass shop entrance, ceiling lights, and rotating ceiling fans.
- **No real prices or unverified descriptions were invented** — every product uses `placeholder: true` and `price: null` (`Price TBD`).
- The **logo** on Page One uses a custom Karuna Sweets SVG emblem with interactive mouse-tracking, randomly blinking cartoon eyes — ready to swap with your real logo PNG/SVG.

## Run Locally
```bash
npm install
npm run dev      # Local development server (http://localhost:5173)
npm run build    # Production bundle in dist/
npm run preview  # Preview production build
```

## Plugging In Your Real Assets
1. **Two Shop Photos & Reference Video:** drop them in `public/assets/references/` so Antigravity or Claude Code can fine-tune dimensions and counter/shelf positions in `src/shop3d/buildShop.js` and `src/data/shopConfig.js`.
2. **Original Shop Logo:** save it to `public/assets/logo/karuna-logo.png` and set `LOGO_CONFIG.src = './assets/logo/karuna-logo.png'` in `src/data/shopConfig.js`. Adjust `LOGO_CONFIG.eyes.topPercent` to align the animated cartoon eyes.
3. **Real Product Photos:** save images in `public/assets/products/` and set `imageUrl` on matching items in `src/data/products.js`.
4. **Optional 3D GLTF/GLB Models:** save `.glb` files in `public/assets/models/` and set `glbUrl` on matching items in `src/data/products.js` — the 360° inspection modal automatically loads them.
5. **Real Prices & Descriptions:** edit `src/data/products.js` (replace `price: null` with numeric INR values like `240` and set `placeholder: false`). Cart subtotals and WhatsApp checkout messages automatically calculate numeric totals.
6. **WhatsApp Business Number:** set `SHOP_BRAND.whatsappNumber` (digits only with country code, e.g., `'9198XXXXXXXX'`) in `src/data/shopConfig.js`.

## Project Structure
```
src/
├── main.js               # App bootstrap, view routing, loading bar, GSAP/ScrollTrigger
├── data/
│   ├── shopConfig.js     # Brand, logo config, shop dimensions, collision bounds
│   └── products.js       # Counter sweets, red-shelf snacks, chiller drinks & cakes
├── state/
│   └── cartStore.js      # LocalStorage cart, TBD-safe totals, WhatsApp message builder
├── landing/
│   ├── logoEyes.js       # Mouse-tracking, blinking cartoon eyes & 3D tilt
│   └── heroScene.js      # Floating 3D sweets landing backdrop
├── shop3d/
│   ├── ShopEngine.js     # Lazy Three.js shop loop, raycaster hover/click, GSAP glide
│   ├── buildShop.js      # Full interior shop reconstruction
│   ├── controls.js       # First-person WASD/Arrows, look lock, drag look, mobile joystick
│   ├── sweetModels.js    # Procedural 3D Indian sweets + optional GLTFLoader hook
│   └── textures.js       # Procedural PBR CanvasTextures (tiles, signs, shelves, packs)
├── ui/
│   ├── productPanel.js   # Floating 360° preview inspection modal
│   ├── cartDrawer.js     # Slide-over cart + WhatsApp checkout
│   └── catalogueView.js  # Searchable, filterable Page Three catalogue
├── utils/
│   └── webgl.js          # WebGL & touch detection
└── styles/
    ├── tokens.css
    ├── landing.css
    ├── shop3d.css
    └── catalogue.css
```

## Features Included
- **Page One (Landing):** Deep red/burgundy/gold/cream aesthetic, floating 3D sweets, loading progress bar, cartoon eye-tracking + natural/random blinking logo, `ENTER THE SWEET SHOP` transition, ScrollTrigger feature cards.
- **Page Two (3D Virtual Shop):** First-person eye-level navigation (`WASD`/Arrows, drag look, Pointer Lock toggle, scroll/button zoom, reset camera, quick-jump zone bar, mobile virtual joystick & swipe look), WebGL fallback.
- **Interactive Counters, Red Shelves & Chiller:** Hover glow + tooltip, click-to-glide camera focus, floating 360° preview panel with weights, placeholder pricing, quantity, and Add to Cart.
- **Shopping Cart & WhatsApp Checkout:** Persistent `localStorage` cart, add/remove/quantity controls, automatic numeric/TBD-safe totals, WhatsApp order launcher (or clipboard copy until number is configured).
- **Page Three (Traditional Catalogue):** Live search, category filter chips, weight selectors, 360° preview modal, and direct Add to Cart.
