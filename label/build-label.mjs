/*
 * PRESSO bottle sticker, built from the box design.
 *
 * The bottle is a tapered cone, so a flat rectangle would crease when wrapped.
 * A wrap label for a cone unrolls into a ring segment ("smile" shape). Everything here is
 * laid out in that curved space: text runs along arcs, panels are ring sectors, so on the
 * bottle every line reads straight and level.
 *
 *   npm run label        (reads label.config.json, writes label/out/*)
 *
 * Outputs
 *   presso-label-print.pdf / .svg  artwork with bleed + "CutContour" die line (magenta)
 *   presso-label-proof.png         same, with the safe area dashed, for checking
 *   presso-label-flat.png          the label unrolled to a rectangle
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { contours } from 'd3-contour'
import { createNoise2D } from 'simplex-noise'
import puppeteer from 'puppeteer-core'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const cfg = JSON.parse(fs.readFileSync(path.join(here, 'label.config.json'), 'utf8'))
const outDir = path.join(here, 'out')
fs.mkdirSync(outDir, { recursive: true })

const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

// ---------- geometry ----------
const { diameterAtLabelBottomMm: D1, diameterAtLabelTopMm: D2, labelHeightMm: H, wrapFraction: wrap } = cfg.bottle
const r1 = D1 / 2
const r2 = D2 / 2
const L = Math.hypot(H, r1 - r2) // slant height of the label
const sinA = Math.max((r1 - r2) / L, 1e-4) // ~cylinder if no taper
const R1 = r1 / sinA // radius of the bottom edge once unrolled
const R2 = R1 - L // radius of the top edge
const THETA = wrap * 2 * Math.PI * sinA // angle the label spans once unrolled
const Rmid = (R1 + R2) / 2
const W = THETA * Rmid // label width at mid height (mm)
const b = cfg.print.bleedMm
const safe = cfg.print.safeMm

// design space: u = mm across (at mid height, 0 = front centre), v = mm up from the bottom edge
const th = (u) => (u / W) * THETA
const P = (u, v) => {
  const R = R1 - v
  const t = th(u)
  return [R * Math.sin(t), R * Math.cos(t)]
}
const n3 = (x) => +x.toFixed(3)
const pt = ([x, y]) => `${n3(x)} ${n3(y)}`
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function sector(u0, u1, v0, v1) {
  const Ra = R1 - v0
  const Rb = R1 - v1
  return `M${pt(P(u0, v0))} A${n3(Ra)} ${n3(Ra)} 0 0 0 ${pt(P(u1, v0))} L${pt(P(u1, v1))} A${n3(Rb)} ${n3(Rb)} 0 0 1 ${pt(P(u0, v1))} Z`
}

const defs = []
let ids = 0

/** text set along the arc at height v, so it reads level on the bottle */
function arcText(str, u, v, { size, weight = 400, fill, anchor = 'middle', tracking = 0 }) {
  const id = `t${ids++}`
  const R = R1 - v
  const span = 300 / R
  const tc = th(u)
  const [t0, t1] = anchor === 'middle' ? [tc - span / 2, tc + span / 2] : anchor === 'start' ? [tc, tc + span] : [tc - span, tc]
  const a = [R * Math.sin(t0), R * Math.cos(t0)]
  const c = [R * Math.sin(t1), R * Math.cos(t1)]
  defs.push(`<path id="${id}" d="M${pt(a)} A${n3(R)} ${n3(R)} 0 0 0 ${pt(c)}"/>`)
  const offset = anchor === 'middle' ? '50%' : anchor === 'start' ? '0%' : '100%'
  return `<text font-size="${size}" font-weight="${weight}" fill="${fill}" letter-spacing="${tracking}" text-anchor="${anchor}"><textPath href="#${id}" startOffset="${offset}">${esc(str)}</textPath></text>`
}

/** a local, upright frame at (u, v): x across, y down the bottle */
const frame = (u, v) => {
  const [x, y] = P(u, v)
  return `translate(${n3(x)} ${n3(y)}) rotate(${n3((-th(u) * 180) / Math.PI)})`
}

const dataUri = (file, mime) => `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`
const wordmarkCream = dataUri(path.join(root, 'brand/presso-wordmark-cream.png'), 'image/png')
const fontFile = path.join(root, 'node_modules/@fontsource-variable/familjen-grotesk/files/familjen-grotesk-latin-wght-normal.woff2')
const font = dataUri(fontFile, 'font/woff2')

// ---------- palette (from the box) ----------
const C = {
  espresso: '#231109',
  bark: '#2e170c',
  roast: '#6b3f22',
  caramel: '#b98d63',
  latte: '#ecdcc4',
  cream: '#f7eddd',
  creamInk: '#fbf0dc',
  card: '#fffaf3',
  ink: '#24120a',
  muted: '#7a5a44',
  dot: '#7a4a2a',
  dotEmpty: '#d9d4cf',
  veg: '#3f9a35',
}

// ---------- background + topography ----------
const Rmax = R1 + b
const off = (v) => n3((R1 - v) / Rmax)
defs.push(`<radialGradient id="bg" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${n3(Rmax)}">
  <stop offset="${off(L + b)}" stop-color="${C.espresso}"/>
  <stop offset="${off(L * 0.74)}" stop-color="${C.bark}"/>
  <stop offset="${off(L * 0.5)}" stop-color="${C.roast}"/>
  <stop offset="${off(L * 0.3)}" stop-color="${C.caramel}"/>
  <stop offset="${off(L * 0.12)}" stop-color="${C.latte}"/>
  <stop offset="1" stop-color="${C.cream}"/>
</radialGradient>`)
defs.push(`<radialGradient id="topoFade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${n3(Rmax)}">
  <stop offset="0" stop-color="#fff" stop-opacity="1"/>
  <stop offset="${off(L * 0.6)}" stop-color="#fff" stop-opacity="1"/>
  <stop offset="${off(L * 0.4)}" stop-color="#fff" stop-opacity="0"/>
  <stop offset="1" stop-color="#fff" stop-opacity="0"/>
</radialGradient>`)
defs.push(`<mask id="topoMask" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="4000" height="4000"><rect x="-2000" y="-2000" width="4000" height="4000" fill="url(#topoFade)"/></mask>`)

function topography() {
  // deterministic noise so the art is the same on every build
  let s = 20260614
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
  const noise = createNoise2D(rand)
  const res = 1.4 // cells per mm
  const uPad = (b * Rmid) / R2 + 2
  const u0 = -W / 2 - uPad
  const vTop = L + b + 2
  const vBot = L * 0.3
  const nx = Math.ceil((W + 2 * uPad) * res)
  const ny = Math.ceil((vTop - vBot) * res)
  const values = new Float64Array(nx * ny)
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const x = i / res
      const y = j / res
      values[j * nx + i] =
        noise(x * 0.022, y * 0.022) * 0.62 + noise(x * 0.05 + 7, y * 0.05 - 3) * 0.28 + noise(x * 0.11 - 11, y * 0.11 + 5) * 0.1
    }
  }
  const thresholds = Array.from({ length: 17 }, (_, k) => -0.8 + k * 0.1)
  const polys = contours().size([nx, ny]).thresholds(thresholds)(values)
  let d = ''
  for (const mp of polys) {
    for (const poly of mp.coordinates) {
      for (const ring of poly) {
        if (ring.length < 6) continue
        ring.forEach(([x, y], k) => {
          const u = u0 + x / res
          const v = vTop - y / res
          d += (k === 0 ? 'M' : 'L') + pt(P(u, v))
        })
        d += 'Z'
      }
    }
  }
  return `<path d="${d}" fill="none" stroke="${C.creamInk}" stroke-opacity="0.42" stroke-width="0.32" stroke-linejoin="round" mask="url(#topoMask)"/>`
}

// ---------- panels ----------
const half = W / 2
const frontHalf = 22
const cardV0 = L * 0.06
const cardV1 = L * 0.6

function roastDots(u, v, level) {
  let g = ''
  for (let k = 0; k < 5; k++) {
    const r = 1.35
    const fillFull = level >= k + 1
    const fillHalf = !fillFull && level > k
    g += `<g transform="${frame(u + k * 3.6 + r, v)}"><circle r="${r}" fill="${fillFull ? C.dot : C.dotEmpty}"/>${
      fillHalf ? `<path d="M0 ${-r} A${r} ${r} 0 0 0 0 ${r} Z" fill="${C.dot}"/>` : ''
    }</g>`
  }
  return g
}

function front() {
  const f = cfg.front
  const plateV0 = L * 0.62
  const plateV1 = L * 0.84
  const wmW = 37
  const wmH = (wmW * 516) / 2400
  return [
    `<path d="${sector(-frontHalf, frontHalf, plateV0, plateV1)}" fill="${C.espresso}" fill-opacity="0.72"/>`,
    `<image href="${wordmarkCream}" transform="${frame(0, (plateV0 + plateV1) / 2)}" x="${-wmW / 2}" y="${-wmH / 2}" width="${wmW}" height="${n3(wmH)}"/>`,
    arcText(f.origin, 0, L * 0.555, { size: 2.25, fill: C.creamInk, tracking: 0.18, weight: 500 }),
    arcText(f.coordinates, 0, L * 0.51, { size: 2.1, fill: C.creamInk, tracking: 0.12 }),
    arcText(f.product, 0, L * 0.27, { size: 4.6, weight: 700, fill: C.ink, tracking: -0.05 }),
    arcText(f.bean, 0, L * 0.215, { size: 2.7, fill: C.ink }),
    arcText(f.tagline, 0, L * 0.135, { size: 2.9, weight: 600, fill: C.ink }),
    arcText(f.net, 0, safe + 1.6, { size: 2.3, fill: C.muted }),
    `<g transform="${frame(-frontHalf + 4, safe + 3.4)}"><rect x="-2.2" y="-2.2" width="4.4" height="4.4" fill="#fff" stroke="${C.veg}" stroke-width="0.45"/><circle r="1.15" fill="${C.veg}"/></g>`,
  ].join('\n')
}

function infoCard() {
  const i = cfg.info
  const u0 = frontHalf + 3
  const u1 = half - safe
  const x = u0 + 2.6
  let v = cardV1 - 5.4
  const out = [`<path d="${sector(u0, u1, cardV0, cardV1)}" fill="${C.card}"/>`]
  out.push(arcText(i.title, x, v, { size: 3.0, weight: 700, fill: C.ink, anchor: 'start', tracking: -0.04 }))
  v -= 3.9
  out.push(arcText(i.subtitle, x, v, { size: 2.6, fill: C.ink, anchor: 'start' }))
  v -= 7
  out.push(arcText(i.roast, x, v, { size: 2.5, fill: C.ink, anchor: 'start' }))
  v -= 4.2
  out.push(roastDots(x, v + 1, i.roastLevel))
  v -= 6.6
  out.push(arcText(i.notesLabel, x, v, { size: 2.2, fill: C.muted, anchor: 'start' }))
  for (const n of i.notes) {
    v -= 3.6
    out.push(arcText(n, x, v, { size: 2.5, fill: C.ink, anchor: 'start' }))
  }
  v -= 6.4
  for (const line of i.howTo) {
    out.push(arcText(line, x, v, { size: 2.05, fill: C.muted, anchor: 'start' }))
    v -= 2.9
  }
  return out.join('\n')
}

function legalCard() {
  const u1 = -frontHalf - 3
  const u0 = -half + safe
  const x = u0 + 2.6
  const top = L * 0.68
  const size = 1.85
  const lead = 2.45
  let v = top - 4.2
  const out = [`<path d="${sector(u0, u1, cardV0, top)}" fill="${C.card}"/>`]
  for (const [head, ...rest] of cfg.legal.lines) {
    out.push(arcText(head, x, v, { size, weight: rest.length ? 700 : 400, fill: C.ink, anchor: 'start' }))
    v -= lead
    for (const line of rest) {
      out.push(arcText(line, x, v, { size, fill: C.ink, anchor: 'start' }))
      v -= lead
    }
    v -= 0.7
  }
  // barcode space at the foot of the panel
  const bcH = 8
  const bcV = cardV0 + 2.4 + bcH / 2
  if (v + lead - 0.7 - 1.2 < bcV + bcH / 2) {
    console.warn('! legal text runs into the barcode area: shorten the legal lines or make the label taller')
  }
  out.push(
    `<g transform="${frame(x + 11, bcV)}"><rect x="-11" y="${-bcH / 2}" width="22" height="${bcH}" fill="#fff" stroke="${C.muted}" stroke-width="0.25" stroke-dasharray="0.8 0.6"/><text y="0.7" font-size="1.8" text-anchor="middle" fill="${C.muted}">EAN-13 barcode</text></g>`,
  )
  return out.join('\n')
}

// ---------- outlines ----------
const uBleed = (b * Rmid) / R2
const cutPath = sector(-half, half, 0, L)
const bleedPath = sector(-half - uBleed, half + uBleed, -b, L + b)
const uSafe = (safe * Rmid) / R2
const safePath = sector(-half + uSafe, half - uSafe, safe, L - safe)

// page bounds: sample the bleed outline
let minX = Infinity,
  minY = Infinity,
  maxX = -Infinity,
  maxY = -Infinity
for (let k = 0; k <= 200; k++) {
  const u = -half - uBleed + ((W + 2 * uBleed) * k) / 200
  for (const v of [-b, L + b]) {
    const [x, y] = P(u, v)
    minX = Math.min(minX, x)
    maxX = Math.max(maxX, x)
    minY = Math.min(minY, y)
    maxY = Math.max(maxY, y)
  }
}
const margin = 4
minX -= margin
minY -= margin
maxX += margin
maxY += margin
const pageW = maxX - minX
const pageH = maxY - minY

const art = [
  `<path d="${bleedPath}" fill="url(#bg)"/>`,
  topography(),
  front(),
  infoCard(),
  legalCard(),
].join('\n')

function svg({ cut, guides }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${n3(pageW)}mm" height="${n3(pageH)}mm" viewBox="${n3(minX)} ${n3(minY)} ${n3(pageW)} ${n3(pageH)}">
<title>PRESSO bottle label (${D1} to ${D2} mm, ${H} mm tall, ${Math.round(wrap * 100)}% wrap)</title>
<defs>
<style>@font-face{font-family:'Familjen Grotesk';src:url(${font}) format('woff2');font-weight:400 700;}
text{font-family:'Familjen Grotesk',sans-serif;}</style>
<clipPath id="bleedClip"><path d="${bleedPath}"/></clipPath>
${defs.join('\n')}
</defs>
<g id="artwork" clip-path="url(#bleedClip)">
${art}
</g>
${cut ? `<path id="CutContour" d="${cutPath}" fill="none" stroke="#ec008c" stroke-width="0.25"/>` : ''}
${
  guides
    ? `<path d="${safePath}" fill="none" stroke="#00a3e0" stroke-width="0.2" stroke-dasharray="1 0.8"/>
<text x="${n3(minX + 2)}" y="${n3(maxY - 1.5)}" font-size="2" fill="#555">Magenta = cut line. Blue dashed = keep text inside. Bleed ${b} mm. Unrolled radii ${n3(R1)} / ${n3(R2)} mm.</text>`
    : ''
}
</svg>`
}

const printSvg = svg({ cut: true, guides: false })
const proofSvg = svg({ cut: true, guides: true })
const artSvg = svg({ cut: false, guides: false })
fs.writeFileSync(path.join(outDir, 'presso-label-print.svg'), printSvg)

// ---------- render: PDF, proof PNG, unrolled texture ----------
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' })
const page = await browser.newPage()
const html = (s) =>
  `<!doctype html><html><head><style>@page{size:${n3(pageW)}mm ${n3(pageH)}mm;margin:0}html,body{margin:0;background:#fff}svg{display:block}</style></head><body>${s.replace(/^<\?xml[^>]*>/, '')}</body></html>`

await page.setContent(html(printSvg), { waitUntil: 'load' })
await page.evaluate(() => document.fonts.ready)
await page.pdf({ path: path.join(outDir, 'presso-label-print.pdf'), width: `${n3(pageW)}mm`, height: `${n3(pageH)}mm`, printBackground: true })

const pxPerMm = 8
await page.setViewport({ width: Math.ceil(pageW * 3.7795), height: Math.ceil(pageH * 3.7795), deviceScaleFactor: pxPerMm / 3.7795 })
await page.setContent(html(proofSvg), { waitUntil: 'load' })
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: path.join(outDir, 'presso-label-proof.png'), fullPage: true })

// unroll the art back to a rectangle: u across (0..1 of the wrap), v up the bottle
const texW = 2048
const texH = Math.round((texW * L) / W)
const dataUrl = await page.evaluate(
  async ({ svgText, minX, minY, pageW, pageH, R1, W, THETA, L, texW, texH, scale }) => {
    const img = new Image()
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgText)))
    await img.decode()
    const src = document.createElement('canvas')
    src.width = Math.ceil(pageW * scale)
    src.height = Math.ceil(pageH * scale)
    const sctx = src.getContext('2d')
    sctx.drawImage(img, 0, 0, src.width, src.height)
    const sd = sctx.getImageData(0, 0, src.width, src.height).data
    const out = document.createElement('canvas')
    out.width = texW
    out.height = texH
    const octx = out.getContext('2d')
    const od = octx.createImageData(texW, texH)
    for (let j = 0; j < texH; j++) {
      const v = (1 - j / (texH - 1)) * L
      const R = R1 - v
      for (let i = 0; i < texW; i++) {
        const u = (i / (texW - 1) - 0.5) * W
        const t = (u / W) * THETA
        const x = (R * Math.sin(t) - minX) * scale
        const y = (R * Math.cos(t) - minY) * scale
        const xi = Math.min(src.width - 1, Math.max(0, Math.round(x)))
        const yi = Math.min(src.height - 1, Math.max(0, Math.round(y)))
        const s = (yi * src.width + xi) * 4
        const o = (j * texW + i) * 4
        od.data[o] = sd[s]
        od.data[o + 1] = sd[s + 1]
        od.data[o + 2] = sd[s + 2]
        od.data[o + 3] = 255
      }
    }
    octx.putImageData(od, 0, 0)
    return out.toDataURL('image/png')
  },
  { svgText: artSvg, minX, minY, pageW, pageH, R1, W, THETA, L, texW, texH, scale: 14 },
)
const flat = Buffer.from(dataUrl.split(',')[1], 'base64')
fs.writeFileSync(path.join(outDir, 'presso-label-flat.png'), flat)
await browser.close()

const geometry = {
  slantHeightMm: n3(L),
  outerRadiusMm: n3(R1),
  innerRadiusMm: n3(R2),
  arcAngleDeg: n3((THETA * 180) / Math.PI),
  widthAtMidHeightMm: n3(W),
  sheetMm: [n3(pageW), n3(pageH)],
}
fs.writeFileSync(path.join(outDir, 'geometry.json'), JSON.stringify(geometry, null, 2))
console.log('label built', geometry)
