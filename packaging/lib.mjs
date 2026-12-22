/* Shared bits for the packaging builds: palette, fonts, logo, contour art and PDF/PNG rendering. */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { contours } from 'd3-contour'
import { createNoise2D } from 'simplex-noise'
import puppeteer from 'puppeteer-core'

export const here = path.dirname(fileURLToPath(import.meta.url))
export const root = path.resolve(here, '..')
export const outDir = path.join(here, 'out')
fs.mkdirSync(outDir, { recursive: true })

export const product = JSON.parse(fs.readFileSync(path.join(here, 'product.json'), 'utf8'))
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

/** the label's palette, plus the site's red and ballpoint blue */
export const C = {
  espresso: '#231109',
  bark: '#2e170c',
  roast: '#6b3f22',
  caramel: '#b98d63',
  crema: '#ecc492',
  latte: '#ecdcc4',
  cream: '#f7eddd',
  creamInk: '#fbf0dc',
  card: '#fffaf3',
  kraft: '#efe2cc',
  ink: '#24120a',
  muted: '#7a5a44',
  red: '#d8261e',
  pen: '#2448a8',
  veg: '#3f9a35',
}

export const CUT = '#ec008c'
export const CREASE = '#00a3e0'

export const n3 = (x) => +x.toFixed(3)
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const dataUri = (file, mime) => `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`
export const wordmark = {
  cream: dataUri(path.join(root, 'brand/presso-wordmark-cream.png'), 'image/png'),
  black: dataUri(path.join(root, 'brand/presso-wordmark-black.png'), 'image/png'),
  ratio: 516 / 2400,
}

const grotesk = dataUri(
  path.join(root, 'node_modules/@fontsource-variable/familjen-grotesk/files/familjen-grotesk-latin-wght-normal.woff2'),
  'font/woff2',
)
const kalam400 = dataUri(path.join(root, 'node_modules/@fontsource/kalam/files/kalam-latin-400-normal.woff2'), 'font/woff2')
const kalam700 = dataUri(path.join(root, 'node_modules/@fontsource/kalam/files/kalam-latin-700-normal.woff2'), 'font/woff2')

export const fontCss = `@font-face{font-family:'Familjen Grotesk';src:url(${grotesk}) format('woff2');font-weight:400 700;}
@font-face{font-family:'Kalam';src:url(${kalam400}) format('woff2');font-weight:400;}
@font-face{font-family:'Kalam';src:url(${kalam700}) format('woff2');font-weight:700;}
text{font-family:'Familjen Grotesk',sans-serif;}
.hand{font-family:'Kalam',cursive;}`

/** one line of text; sizes are in mm */
export function text(x, y, str, { size = 3, weight = 400, fill = C.ink, anchor = 'start', tracking = 0, hand = false, rotate = 0, opacity = 1 } = {}) {
  const rot = rotate ? ` transform="rotate(${rotate} ${n3(x)} ${n3(y)})"` : ''
  return `<text x="${n3(x)}" y="${n3(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${tracking}"${
    hand ? ' class="hand"' : ''
  }${opacity < 1 ? ` fill-opacity="${opacity}"` : ''}${rot}>${esc(str)}</text>`
}

/** stacked lines, returns [svg, y after the last line] */
export function lines(x, y, arr, opts = {}) {
  const lead = opts.lead ?? (opts.size ?? 3) * 1.32
  let out = ''
  for (const s of arr) {
    out += text(x, y, s, opts)
    y += lead
  }
  return [out, y]
}

export function logo(x, y, width, { color = 'cream', anchor = 'middle' } = {}) {
  const h = width * wordmark.ratio
  const x0 = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x
  return `<image href="${wordmark[color]}" x="${n3(x0)}" y="${n3(y - h / 2)}" width="${n3(width)}" height="${n3(h)}"/>`
}

/** contour lines over a w x h mm rectangle, from the same noise and seed as the label */
export function topo(w, h, { stroke = C.creamInk, opacity = 0.32, width = 0.35, scale = 1, seedShift = 0 } = {}) {
  let s = 20260614 + seedShift
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
  const noise = createNoise2D(rand)
  const res = 1.1 // cells per mm
  const nx = Math.ceil(w * res) + 2
  const ny = Math.ceil(h * res) + 2
  const values = new Float64Array(nx * ny)
  const f = 1 / scale
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const x = i / res
      const y = j / res
      values[j * nx + i] =
        noise(x * 0.022 * f, y * 0.022 * f) * 0.62 +
        noise(x * 0.05 * f + 7, y * 0.05 * f - 3) * 0.28 +
        noise(x * 0.11 * f - 11, y * 0.11 * f + 5) * 0.1
    }
  }
  const thresholds = Array.from({ length: 17 }, (_, k) => -0.8 + k * 0.1)
  let d = ''
  for (const mp of contours().size([nx, ny]).thresholds(thresholds)(values)) {
    for (const poly of mp.coordinates) {
      for (const ring of poly) {
        if (ring.length < 6) continue
        ring.forEach(([x, y], k) => {
          d += `${k === 0 ? 'M' : 'L'}${n3(x / res - 1)} ${n3(y / res - 1)}`
        })
        d += 'Z'
      }
    }
  }
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-opacity="${opacity}" stroke-width="${width}" stroke-linejoin="round"/>`
}

/** a dashed placeholder box with a caption */
export function placeholder(x, y, w, h, caption, size = 2) {
  const rows = Array.isArray(caption) ? caption : [caption]
  const top = y + h / 2 - ((rows.length - 1) * size * 1.25) / 2 + size * 0.35
  return (
    `<rect x="${n3(x)}" y="${n3(y)}" width="${n3(w)}" height="${n3(h)}" fill="#fff" stroke="${C.muted}" stroke-width="0.25" stroke-dasharray="1 0.7"/>` +
    rows.map((r, k) => text(x + w / 2, top + k * size * 1.25, r, { size, fill: C.muted, anchor: 'middle' })).join('')
  )
}

/** the svg document around some art, w x h mm, with an optional viewBox origin */
export function svgDoc(w, h, body, { x = 0, y = 0, title = '', defs = '' } = {}) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${n3(w)}mm" height="${n3(h)}mm" viewBox="${n3(x)} ${n3(y)} ${n3(w)} ${n3(h)}">
<title>${esc(title)}</title>
<defs><style>${fontCss}</style>${defs}</defs>
${body}
</svg>`
}

let browser
async function page() {
  browser ??= await puppeteer.launch({ executablePath: CHROME, headless: 'new' })
  return browser.newPage()
}
export async function closeBrowser() {
  await browser?.close()
  browser = undefined
}

const wrapHtml = (svg, w, h, extraCss = '') =>
  `<!doctype html><html><head><style>@page{size:${n3(w)}mm ${n3(h)}mm;margin:0}html,body{margin:0;background:#fff}svg{display:block}${extraCss}</style></head><body>${svg.replace(
    /^<\?xml[^>]*>/,
    '',
  )}</body></html>`

/** svg (mm) to a one-page PDF of the same size */
export async function toPdf(svg, w, h, file) {
  const p = await page()
  await p.setContent(wrapHtml(svg, w, h), { waitUntil: 'load' })
  await p.evaluate(() => document.fonts.ready)
  await p.pdf({ path: file, width: `${n3(w)}mm`, height: `${n3(h)}mm`, printBackground: true })
  await p.close()
}

/** svg (mm) to a PNG at pxPerMm */
export async function toPng(svg, w, h, file, pxPerMm = 6) {
  const p = await page()
  await p.setViewport({ width: Math.ceil(w * 3.7795), height: Math.ceil(h * 3.7795), deviceScaleFactor: pxPerMm / 3.7795 })
  await p.setContent(wrapHtml(svg, w, h), { waitUntil: 'load' })
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({ path: file, fullPage: true })
  await p.close()
}

/** any html page to a PNG, for mockups */
export async function htmlToPng(html, width, height, file, scale = 2) {
  const p = await page()
  await p.setViewport({ width, height, deviceScaleFactor: scale })
  await p.setContent(html, { waitUntil: 'load' })
  await p.evaluate(() => document.fonts.ready)
  await new Promise((r) => setTimeout(r, 200))
  await p.screenshot({ path: file })
  await p.close()
}
