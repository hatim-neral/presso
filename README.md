# PRESSO landing page

Vite + React. The home page opens on a cup seen from above: the PRESSO mark poured in milk on espresso, which visitors stir with the mouse or a finger. Every other page opens the same way, with its own title poured into the coffee. The site uses three product photos generated with Gemini (prompts in `brand/GEMINI-PROMPTS.md`, originals in `brand/shots/`, web crops in `public/img/`).

```
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

## How the hero works

`src/hero/latte.ts` is a small stable-fluids solver in plain WebGL2, with no libraries. On load it pours the wordmark (`public/img/presso-wordmark.png`, read as a mask) into the milk layer over 1.6 seconds, so the mark blooms from crema to white. Moving the mouse stirs the coffee, holding the button pours more milk, and a finger swipe stirs it while the page still scrolls. "Pour again" clears the cup and pours the mark again. After a few seconds without input, gentle currents keep the surface moving. The display shader draws the crema mottle, microfoam, a glossy sheen on the milk edges, and the shadow at the cup's rim. If WebGL2 or half-float render targets aren't available, the hero shows the plain wordmark on a brown gradient. With reduced motion turned on, the mark appears at once and there are no idle currents.

On a tall screen (a phone) `placeLogo` puts the coffee in a cup and saucer seen from above, drawn by the display shader (`inCup`); the cup's wall also holds the fluid in. After about two seconds without input the milk settles back into the mark (`HEAL`). On phones, tilting sloshes the milk downhill (`TILT`); iPhones ask for motion access the first time someone touches the coffee.

Tuning lives at the top of each step in `latte.ts`: curl (12) for swirliness, velocity dissipation (1.6) for how thick the coffee feels, and the force per input type.

The earlier hero (the gradient that gathers into the logo, `src/hero/Hero.tsx`) and the liquid-glass menu (`src/glass/`) are still in the repo but no longer used.

## Bottle label (sticker)

`label/` builds the print-ready sticker from the box design.

```
npm run label
```

It reads `label/label.config.json` and writes to `label/out/`:

- `presso-label-print.pdf` / `.svg`: the artwork with 2 mm bleed, plus the die line as a magenta path named `CutContour`
- `presso-label-proof.png`: the same, with the safe area shown as a blue dashed line
- `presso-label-flat.png`: the label unrolled to a rectangle, useful as a Gemini reference.

The bottle tapers, so the sticker is a curved ring segment rather than a rectangle. A rectangle would crease and sit crooked. The curve comes from three measurements in the config: the bottle's diameter where the bottom of the label sits, its diameter where the top sits, and the label's height. **The defaults are estimates from a photo. Measure the real bottle before printing.** Text marked `[like this]` is a placeholder for legal details. The back panels (ingredients, nutrition, storage, price, maker) read `packaging/product.json`, and the build warns if any panel's text runs past its bottom.

## Box and cap seal

```
npm run box     # mailer box
npm run seal    # cap seal sticker
npm run pack    # label, box and seal together
```

- `packaging/product.json` holds everything the law and the customer need to read: ingredients, nutrition, storage, caffeine warning, MRP, maker, FSSAI and customer care. The label, box and seal all read it. **The nutrition numbers are sample values. Replace them with your lab report before printing.**
- `packaging/box.config.json` sets the box's inside size. The default, 240 x 130 x 70 mm, fits one bottle lying down (about 220 x 58 mm, estimated from a photo) with the jigger beside it. Measure the real bottle and jigger first.
- The box is a roll-end, tuck-front mailer (FEFCO 0427 style). On the flat sheet the lid and front wall are drawn upside down and the sides sideways, so everything reads upright once folded. The allowances for board thickness are approximate: send `presso-box-dieline.pdf` to your box maker and let them adjust it for their board.
- Outputs in `packaging/out/`:
  - `presso-box-outside-print.pdf/.svg`: the artwork with 3 mm bleed, plus cut lines (magenta, `CutContour`) and crease lines (cyan dashed, `Crease`)
  - `presso-box-inside-print.pdf/.svg`: an optional second side with the handwritten note under the lid
  - `presso-box-dieline.pdf/.svg`: lines only, with panel names and sizes
  - `presso-box-proof.png`, for checking
  - `presso-box-mockup.png`: the closed box in 3D
  - `presso-seal-print.pdf/.svg`: the strip over the cap, with an "opened on" box for the 30-day rule
  - `presso-seal-proof.png`
- The PDFs come from Chrome, so the cut and crease lines are ordinary coloured paths, not spot colours. Most printers accept that. Some will ask you to move them to a spot-colour layer, which is a quick job in Illustrator.

## Credits and licences

- [react-three-fiber](https://github.com/pmndrs/react-three-fiber), MIT
- [shadergradient](https://github.com/ruucm/shadergradient), MIT
- [liquid-glass-js](https://github.com/dashersw/liquid-glass-js) by Armagan Amcalar, MIT. Its refraction shader is adapted in `src/glass/liquidGlass.ts`.
- [liquid-logo](https://github.com/paper-design/liquid-logo) by Paper, PolyForm Shield 1.0.0. Its Poisson bevel method and stripe shader are adapted in the bake step and in `src/hero/logoShader.ts`. PolyForm Shield allows any use except building a product that competes with Paper's; a coffee brand's website doesn't compete.
- Familjen Grotesk, SIL Open Font License, via Fontsource

## Look

- Dark espresso throughout, tokens at the top of `src/index.css`: `--bg` #120805, `--ink` #f3e8d6 (milk), `--crema` #d9a467 for details, `--red` only on buy buttons. The café receipt and the stepper inside it stay on paper.
- Type: Bagel Fat One (SIL OFL, `@fontsource/bagel-fat-one`) for display, matching the wordmark; Familjen Grotesk for text; Kalam only where the founders speak.
- Page titles: `src/site/PourTitle.tsx` draws the title onto a canvas and pours it with the same fluid as the home hero. Screen readers get a real `h1`; without WebGL2 it shows as plain type.
- Recipes are drawn to scale in `src/site/DrinkGlass.tsx` from the layers in `src/home/drinks.ts` (ml per layer, vessel, ice, orange), so changing a recipe changes the glass.

- Moving between pages, the screen fills with coffee and drains onto the next page (`src/site/pourNav.ts`, plus a one-line script in each HTML `<head>` so the new page doesn't flash first). Off with reduced motion.
- The footer wordmark starts as an empty outline and fills with red, wave and all, as you reach the bottom of the page (`useFill` in `src/site/Chrome.tsx`). The big words on the home page fill with crema on hover, or as they cross the middle of a phone screen.
- Recipe glasses pour themselves when they scroll into view; tapping one pours it again.

## Pages

- `/` home (hero, one photo link per page, the packs), `/product/`, `/about/`, `/recipes/`, `/contact/`, `/checkout/`, `/faq/`, `/policies/`. Each has its own HTML file, listed in `vite.config.ts`, so only the home page loads the WebGL hero.
- The menu (Product, About us, Recipes, Contact, Say hi) is `NAV` in `src/site/Chrome.tsx`; "Say hi" opens Instagram. Below 960 px wide it folds into a Menu button. The big sections live in `src/site/sections.tsx`, shared by the pages.
- Contact has no server: its form opens the visitor's email app addressed to `EMAIL` in `src/shop/catalog.ts` (a placeholder until you set the real inbox).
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
