# PRESSO landing page

Vite + React + react-three-fiber. The hero opens on a moving espresso gradient that gathers into the PRESSO wordmark. Below it the page runs problem → solution → the bottle → drinks → closer, using three product photos generated with Gemini (prompts in `brand/GEMINI-PROMPTS.md`, originals in `brand/shots/`, web crops in `public/img/`).

```
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

Dev-only: add `?p=0.5` to the URL to freeze the hero build at any point from 0 to 1, which is handy for reviewing stills.

## How the hero works

1. **shadergradient** (`@shadergradient/react`) renders the coffee gradient into an offscreen buffer, through a react-three-fiber portal (`src/hero/Hero.tsx`).
2. A full-screen shader (`src/hero/logoShader.ts`) reads that buffer together with a baked field of the logo (`public/img/logo-field.png`). Cream closes in from the edges along the logo's distance field. The gradient pools into the letters with a crema rim. Then PRESSO red floods each letter from its rim inwards, and liquid-logo's stripe sheen leaves glints moving across the mark. Hovering with a mouse lets the espresso show through the letters again.
3. **liquid-glass-js** (`src/glass/liquidGlass.ts`) draws the nav and the "Pour again" button. The original takes one html2canvas snapshot of the page, which can't see WebGL. This port samples a live, downscaled copy of the hero each frame instead.

The page skips straight to the finished mark when the visitor has reduced motion turned on. Without WebGL it shows the plain wordmark image.

`brand/` holds the source logo and bottle image. To rebuild the field from a new logo: `python brand/bake_logo_field.py brand/presso-logo-source.png public/img` (needs numpy, scipy and Pillow).

## Bottle label (sticker)

`label/` builds the print-ready sticker from the box design.

```
npm run label
```

It reads `label/label.config.json` and writes to `label/out/`:

- `presso-label-print.pdf` / `.svg`: the artwork with 2 mm bleed, plus the die line as a magenta path named `CutContour`
- `presso-label-proof.png`: the same, with the safe area shown as a blue dashed line
- `presso-label-flat.png`: the label unrolled to a rectangle, useful as a Gemini reference.

The bottle tapers, so the sticker is a curved ring segment rather than a rectangle. A rectangle would crease and sit crooked. The curve comes from three measurements in the config: the bottle's diameter where the bottom of the label sits, its diameter where the top sits, and the label's height. **The defaults are estimates from a photo. Measure the real bottle before printing.** Text marked `[like this]` on the back panel is a placeholder for legal details. The build warns if the back-panel text runs into the barcode space.

## Credits and licences

- [react-three-fiber](https://github.com/pmndrs/react-three-fiber), MIT
- [shadergradient](https://github.com/ruucm/shadergradient), MIT
- [liquid-glass-js](https://github.com/dashersw/liquid-glass-js) by Armagan Amcalar, MIT. Its refraction shader is adapted in `src/glass/liquidGlass.ts`.
- [liquid-logo](https://github.com/paper-design/liquid-logo) by Paper, PolyForm Shield 1.0.0. Its Poisson bevel method and stripe shader are adapted in the bake step and in `src/hero/logoShader.ts`. PolyForm Shield allows any use except building a product that competes with Paper's; a coffee brand's website doesn't compete.
- Familjen Grotesk, SIL Open Font License, via Fontsource

## Pages

- `/` home, `/checkout/`, `/faq/`, `/policies/`. Each has its own HTML file, listed in `vite.config.ts`, so only the home page loads the WebGL hero.
- Prices, the jigger add-on, shipping, shelf life and the Instagram handle live in `src/shop/catalog.ts`.
- Text still waiting on real details is wrapped in `<Ph>` and shows highlighted in yellow. Search for `<Ph>` to find every one.
- Checkout validates the form but takes no payment yet. Connect a payment provider in `onSubmit` in `src/pages/Checkout.tsx`.

## Origin photos

Both from Wikimedia Commons and credited under the photos on the home page, as their licences require. Originals are in `brand/origin/`.

- Hills: "Shade coffee plantation landscape Chikmagalur", Anand Osuri, CC BY-SA 4.0.
- Cherries: "Chikmagalur Coffee Estate", Ashwin Kumar, CC BY-SA 2.0.

## Handwriting and contour texture

- Handwritten notes use Kalam by the Indian Type Foundry (SIL Open Font License), from `@fontsource/kalam`. The `<Note>` and `<Arrow>` components are in `src/site/Hand.tsx`.
- `node brand/build-topo.mjs` rebuilds `public/img/topo-roast.svg` and `topo-cream.svg` from the same noise and seed as the label's contour lines.
- The founders' story on the home page is a dramatised brand story written at the founders' request. The estate owner is deliberately left unnamed.

## Subscription, café calculator and link previews

- Subscription discount and delivery frequencies: `SUBSCRIBE_DISCOUNT` and `FREQUENCIES` in `src/shop/catalog.ts`. The 10% discount is a placeholder.
- The café calculator is `src/home/CafeMaths.tsx`. It starts at `CAFE_CUP` (₹280) and five coffees a week.
- Link preview: `public/og.png`, designed in `brand/og/og.html`. Rebuild it with `node brand/og/build-og.mjs` after changing the price, because the ₹599 sticker is part of the image. The preview tags use `VITE_SITE_URL` from `.env`. Set it to the real domain before going live.

## Publishing (GitHub Pages)

The site is live at https://hatim-neral.github.io/presso/. To publish changes, commit them and run:

```sh
npm run deploy
```

This builds the site with base `/presso/` (every in-site link and image uses `import.meta.env.BASE_URL`, so the same code works locally at `/`) and pushes the `dist` folder to the `gh-pages` branch, which GitHub Pages serves. If the site later moves to its own domain, set `VITE_BASE=/` and `VITE_SITE_URL` to that domain in `scripts/deploy-pages.sh`.
