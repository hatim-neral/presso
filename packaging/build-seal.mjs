/*
 * PRESSO cap seal: a paper strip stuck down one side of the neck, over the cap and down the other.
 * Tearing it is how you know the bottle is fresh; the "opened on" box is for the 30-day rule.
 *
 *   npm run seal
 *
 * Outputs (packaging/out/): presso-seal-print.pdf / .svg (2 mm bleed, magenta CutContour) and presso-seal-proof.png.
 * Sizes are estimates from a photo: measure the cap and how far down the neck the strip should reach.
 */
import fs from 'node:fs'
import path from 'node:path'
import { C, CUT, CREASE, outDir, product, n3, text, logo, svgDoc, toPdf, toPng, closeBrowser } from './lib.mjs'

const capMm = 30 // cap diameter: the strip crosses its top
const dropMm = 28 // how far the strip runs down each side of the neck
const wMm = 18 // strip width
const bleed = 2
const len = dropMm * 2 + capMm
const r = 2.5

const sides = `<rect x="0" y="0" width="${len}" height="${wMm}" rx="${r}"/>`
const art =
  `<rect x="${-bleed}" y="${-bleed}" width="${len + 2 * bleed}" height="${wMm + 2 * bleed}" fill="${C.espresso}"/>` +
  // side one: reads bottom to top once stuck down
  text(4, wMm / 2 - 0.8, 'Sealed in', { size: 2.5, fill: C.crema }) +
  text(4, wMm / 2 + 3.2, 'Chikmagalur', { size: 3.3, weight: 700, fill: C.creamInk }) +
  // over the cap
  logo(dropMm + capMm / 2, wMm / 2, capMm - 6) +
  // side two: turned round so it also reads bottom to top
  `<g transform="rotate(180 ${n3(dropMm + capMm + dropMm / 2)} ${wMm / 2})">` +
  `<rect x="${n3(dropMm + capMm + 3)}" y="2.6" width="${n3(dropMm - 6)}" height="${n3(wMm - 5.2)}" rx="1" fill="${C.card}"/>` +
  text(dropMm + capMm + 5, 7.3, 'opened on', { size: 2.6, fill: C.pen, hand: true }) +
  `<path d="M${n3(dropMm + capMm + 5)} 11.4 L${n3(len - 5)} 11.4" stroke="${C.muted}" stroke-width="0.2"/>` +
  text(dropMm + capMm + 5, 14.2, 'use within 30 days', { size: 1.7, fill: C.ink }) +
  `</g>`

const folds = `<path d="M${dropMm} 0 L${dropMm} ${wMm} M${dropMm + capMm} 0 L${dropMm + capMm} ${wMm}" stroke="${CREASE}" stroke-width="0.2" stroke-dasharray="1 0.7"/>`
const m = 4
const W = len + 2 * m
const H = wMm + 2 * m + 6
const doc = (extra) =>
  svgDoc(
    W,
    H,
    `<defs><clipPath id="b"><rect x="${-bleed}" y="${-bleed}" width="${len + 2 * bleed}" height="${wMm + 2 * bleed}" rx="${r + bleed}"/></clipPath></defs>` +
      `<g clip-path="url(#b)">${art}</g><g id="CutContour" fill="none" stroke="${CUT}" stroke-width="0.25">${sides}</g>${extra}`,
    { x: -m, y: -m, title: 'PRESSO cap seal' },
  )
const caption = text(0, wMm + m + 3, `Cap seal ${len} x ${wMm} mm. Magenta: cut. ${product.instagram}`, { size: 1.8, fill: '#555' })
const printSvg = doc(caption)
const proofSvg = doc(folds + text(dropMm + capMm / 2, wMm + m + 3, 'dashed: edges of the cap', { size: 1.8, fill: CREASE, anchor: 'middle' }))

fs.writeFileSync(path.join(outDir, 'presso-seal-print.svg'), printSvg)
await toPdf(printSvg, W, H, path.join(outDir, 'presso-seal-print.pdf'))
await toPng(proofSvg, W, H, path.join(outDir, 'presso-seal-proof.png'), 14)
await closeBrowser()
console.log('seal built', { lengthMm: len, widthMm: wMm })
