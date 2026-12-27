# Shared Project Instructions — Karuna Sweets / Cake Avenue

Both **Antigravity** and **Claude Code** work inside this repository (`D:\cake avenue`).

## Collaboration Rules
1. Always work inside `D:\cake avenue`. Never create a duplicate project folder.
2. Read existing files before editing; make minimal, targeted changes.
3. Maintain the existing website design (deep red, burgundy, gold, cream) and functionality across all three views (Landing, 3D Shop, Catalogue).
4. Do not delete existing features without permission.
5. Check existing files before creating new ones.
6. Explain which files you modify and test changes (`npm run build`) before finishing.
7. Keep the project structure clean (`src/data`, `src/landing`, `src/shop3d`, `src/state`, `src/ui`, `src/styles`, `public/assets`).

## Pending Real Assets from Owner
Place real media in `public/assets/` and update `src/data/shopConfig.js` and `src/data/products.js`:
- `public/assets/references/` — Two real shop photographs and reference video (used to tune `src/shop3d/buildShop.js`).
- `public/assets/logo/karuna-logo.png` — Original shop logo (set `LOGO_CONFIG.src` in `src/data/shopConfig.js`).
- `public/assets/products/` — Real product photographs.
- `public/assets/models/` — Optional GLTF/GLB 3D sweet models.

## Data Policy
- **Do not invent real prices or claims.** Products use `placeholder: true` and `price: null` ("Price TBD") until the owner supplies actual pricing and descriptions.
