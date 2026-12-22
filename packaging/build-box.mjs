/*
 * PRESSO mailer box: a roll-end, tuck-front mailer (FEFCO 0427 style), like the usual
 * e-commerce "die cut paper box", sized from box.config.json.
 *
 *   npm run box
 *
 * Outputs (packaging/out/)
 *   presso-box-outside-print.pdf / .svg   outside artwork with 3 mm bleed, cut and crease lines on top
 *   presso-box-inside-print.pdf / .svg    optional second side: the note under the lid (seen from inside, so mirrored)
 *   presso-box-dieline.pdf / .svg         cut and crease lines only, with panel names and sizes
 *   presso-box-proof.png                  artwork + dieline + panel names, for checking
 *   presso-box-mockup.png                 the closed box in 3D
 *
 * How the panels read once folded: the lid and the front wall are drawn upside down on the
 * flat sheet, the side walls sideways, so everything is upright on the finished box.
 */
import fs from 'node:fs'
import path from 'node:path'
import { C, CUT, CREASE, here, outDir, product, n3, text, lines, logo, topo, placeholder, svgDoc, toPdf, toPng, htmlToPng, closeBrowser, wordmark, fontCss } from './lib.mjs'

const cfg = JSON.parse(fs.readFileSync(path.join(here, 'box.config.json'), 'utf8'))
const { length: L, width: W, depth: D } = cfg.inside
const t = cfg.boardMm
const B = cfg.bleedMm

// ---------- structure ----------
const hx = L / 2
const lidHx = hx + t // the lid spans the side walls
const tuckHx = hx - 2 * t // the tuck slides inside the front wall
const T = Math.round(Math.min(D * 0.7, 50)) // tuck depth
const yLid0 = T
const yLid1 = yLid0 + W + t
const yBack1 = yLid1 + D
const yBase1 = yBack1 + W
const yFront1 = yBase1 + D
const yRim1 = yFront1 + 2 * t
const yIn1 = yRim1 + D - 2 * t
const flapW = D - 3 * t // flaps tucked inside the double side walls
const earW = D - 3 * t
const tabD = 3 * t + 1.5 // locking tab depth
const tabL = 20
const fhx = hx - 2 * t - 0.5 // inner front wall fits between the inner side walls

const rect = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
]
const mirror = (pts) => pts.map(([x, y]) => [-x, y]).reverse()

function roundTop(x0, x1, y0, y1, r) {
  const pts = [[x0, y1]]
  const arc = (cx, cy, a0, a1) => {
    for (let k = 0; k <= 8; k++) {
      const a = a0 + ((a1 - a0) * k) / 8
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)])
    }
  }
  arc(x0 + r, y0 + r, Math.PI, 1.5 * Math.PI)
  arc(x1 - r, y0 + r, 1.5 * Math.PI, 2 * Math.PI)
  pts.push([x1, y1])
  return pts
}

/** inner side wall (left), with two locking tabs on its free edge */
function innerSideLeft() {
  const xi = -hx - D - 2 * t
  const xo = -hx - 2 * D
  const y0 = yBack1 + t
  const y1 = yBase1 - t
  const pts = [
    [xi, y0],
    [xi, y1],
    [xo, y1],
  ]
  for (const yc of [yBase1 - W * 0.27, yBack1 + W * 0.27]) {
    pts.push([xo, yc + tabL / 2], [xo - tabD, yc + tabL / 2 - 1.5], [xo - tabD, yc - tabL / 2 + 1.5], [xo, yc - tabL / 2])
  }
  pts.push([xo, y0])
  return pts
}

function innerFront() {
  const pts = [
    [-fhx, yRim1],
    [fhx, yRim1],
    [fhx, yIn1],
  ]
  for (const xc of [L / 4, -L / 4]) {
    pts.push([xc + tabL / 2, yIn1], [xc + tabL / 2 - 1.5, yIn1 + tabD], [xc - tabL / 2 + 1.5, yIn1 + tabD], [xc - tabL / 2, yIn1])
  }
  pts.push([-fhx, yIn1])
  return pts
}

const backFlapL = [
  [-hx, yLid1 + 2],
  [-hx, yBack1],
  [-hx - flapW, yBack1],
  [-hx - flapW, yLid1 + 2 + flapW * 0.5],
]
const frontFlapL = [
  [-hx, yBase1],
  [-hx, yFront1 - 2],
  [-hx - flapW, yFront1 - 2 - flapW * 0.5],
  [-hx - flapW, yBase1],
]
const earL = [
  [-lidHx, yLid0 + 3],
  [-lidHx, yLid1 - 3],
  [-lidHx - earW, yLid1 - 6],
  [-lidHx - earW, yLid0 + 3 + earW * 0.6],
]

/**
 * face: the printed rectangle of the panel; rot: how its art is turned on the flat sheet
 * so it reads upright on the box. bg: flood colour. hidden panels get the flood only.
 */
const panels = [
  { id: 'tuck', name: 'Tuck flap', pts: roundTop(-tuckHx, tuckHx, 0, T, Math.min(10, T / 3)), bg: C.espresso },
  { id: 'lid', name: 'Lid (top)', pts: rect(-lidHx, yLid0, lidHx, yLid1), bg: C.espresso, rot: 180, art: 'lid' },
  { id: 'earL', name: 'Dust flap', pts: earL, bg: C.espresso },
  { id: 'earR', name: 'Dust flap', pts: mirror(earL), bg: C.espresso },
  { id: 'back', name: 'Back wall', pts: rect(-hx, yLid1, hx, yBack1), bg: C.espresso, rot: 0, art: 'back' },
  { id: 'backFlapL', name: 'Flap', pts: backFlapL, bg: C.espresso },
  { id: 'backFlapR', name: 'Flap', pts: mirror(backFlapL), bg: C.espresso },
  { id: 'base', name: 'Base (underside)', pts: rect(-hx, yBack1, hx, yBase1), bg: C.kraft, rot: 0, art: 'base' },
  // flat sheet's left is the box's right side, seen from the front
  { id: 'sideL', name: 'Right side', pts: rect(-hx - D, yBack1, -hx, yBase1), bg: C.card, rot: -90, art: 'facts' },
  { id: 'rimL', name: 'Rim', pts: rect(-hx - D - 2 * t, yBack1 + t, -hx - D, yBase1 - t), bg: C.espresso },
  { id: 'innerL', name: 'Inside wall', pts: innerSideLeft(), face: rect(-hx - 2 * D, yBack1 + t, -hx - D - 2 * t, yBase1 - t), bg: C.card, rot: 90, art: 'innerA' },
  { id: 'sideR', name: 'Left side', pts: rect(hx, yBack1, hx + D, yBase1), bg: C.espresso, rot: 90, art: 'howto' },
  { id: 'rimR', name: 'Rim', pts: rect(hx + D, yBack1 + t, hx + D + 2 * t, yBase1 - t), bg: C.espresso },
  { id: 'innerR', name: 'Inside wall', pts: mirror(innerSideLeft()), face: rect(hx + D + 2 * t, yBack1 + t, hx + 2 * D, yBase1 - t), bg: C.card, rot: -90, art: 'innerB' },
  { id: 'front', name: 'Front wall', pts: rect(-hx, yBase1, hx, yFront1), bg: C.espresso, rot: 180, art: 'front' },
  { id: 'frontFlapL', name: 'Flap', pts: frontFlapL, bg: C.espresso },
  { id: 'frontFlapR', name: 'Flap', pts: mirror(frontFlapL), bg: C.espresso },
  { id: 'frontRim', name: 'Rim', pts: rect(-fhx, yFront1, fhx, yRim1), bg: C.espresso },
  { id: 'frontInner', name: 'Inside front', pts: innerFront(), face: rect(-fhx, yRim1, fhx, yIn1), bg: C.card, rot: 0, art: 'innerFront' },
]
const hinges = [
  ['tuck', 'lid'], ['lid', 'earL'], ['lid', 'earR'], ['lid', 'back'],
  ['back', 'backFlapL'], ['back', 'backFlapR'], ['back', 'base'],
  ['base', 'sideL'], ['sideL', 'rimL'], ['rimL', 'innerL'],
  ['base', 'sideR'], ['sideR', 'rimR'], ['rimR', 'innerR'],
  ['base', 'front'], ['front', 'frontFlapL'], ['front', 'frontFlapR'], ['front', 'frontRim'], ['frontRim', 'frontInner'],
]
const isHinge = (a, b) => hinges.some(([p, q]) => (p === a && q === b) || (p === b && q === a))

// slots in the base for the locking tabs
const slots = []
for (const yc of [yBack1 + W * 0.27, yBase1 - W * 0.27]) {
  slots.push(rect(-hx + t, yc - tabL / 2 - 0.5, -hx + 2 * t + 0.8, yc + tabL / 2 + 0.5))
  slots.push(rect(hx - 2 * t - 0.8, yc - tabL / 2 - 0.5, hx - t, yc + tabL / 2 + 0.5))
}
for (const xc of [-L / 4, L / 4]) slots.push(rect(xc - tabL / 2 - 0.5, yBase1 - 2 * t - 0.8, xc + tabL / 2 + 0.5, yBase1 - t))

// ---------- cut and crease lines from the panel outlines ----------
// an edge shared by two hinged panels is a crease; every other edge is cut
const EPS = 1e-6
const segsOf = (pts) => pts.map((a, k) => [a, pts[(k + 1) % pts.length]])
function lineKey([a, b]) {
  if (Math.abs(a[0] - b[0]) < EPS) return { axis: 'v', c: a[0], lo: Math.min(a[1], b[1]), hi: Math.max(a[1], b[1]) }
  if (Math.abs(a[1] - b[1]) < EPS) return { axis: 'h', c: a[1], lo: Math.min(a[0], b[0]), hi: Math.max(a[0], b[0]) }
  return null
}
const toSeg = (k, lo, hi) => (k.axis === 'v' ? [[k.c, lo], [k.c, hi]] : [[lo, k.c], [hi, k.c]])

const cutSegs = []
const creaseSegs = []
panels.forEach((p, i) => {
  for (const seg of segsOf(p.pts)) {
    const k = lineKey(seg)
    if (!k) {
      cutSegs.push(seg)
      continue
    }
    const covered = []
    panels.forEach((q, j) => {
      if (j === i) return
      for (const s2 of segsOf(q.pts)) {
        const k2 = lineKey(s2)
        if (!k2 || k2.axis !== k.axis || Math.abs(k2.c - k.c) > EPS) continue
        const lo = Math.max(k.lo, k2.lo)
        const hi = Math.min(k.hi, k2.hi)
        if (hi - lo > EPS) covered.push({ lo, hi, j, crease: isHinge(p.id, q.id) })
      }
    })
    covered.sort((a, b) => a.lo - b.lo)
    let at = k.lo
    for (const c of covered) {
      if (c.lo > at + EPS) cutSegs.push(toSeg(k, at, c.lo))
      if (i < c.j) (c.crease ? creaseSegs : cutSegs).push(toSeg(k, c.lo, c.hi))
      at = Math.max(at, c.hi)
    }
    if (k.hi > at + EPS) cutSegs.push(toSeg(k, at, k.hi))
  }
})
for (const s of slots) cutSegs.push(...segsOf(s))

/** join segments end to end into as few paths as possible */
function chain(segs) {
  const key = ([x, y]) => `${x.toFixed(4)},${y.toFixed(4)}`
  const left = segs.map((s) => [...s])
  const paths = []
  while (left.length) {
    const path = left.pop()
    let grown = true
    while (grown) {
      grown = false
      for (let k = 0; k < left.length; k++) {
        const [a, b] = left[k]
        const end = key(path[path.length - 1])
        const start = key(path[0])
        if (key(a) === end) path.push(b)
        else if (key(b) === end) path.push(a)
        else if (key(b) === start) path.unshift(a)
        else if (key(a) === start) path.unshift(b)
        else continue
        left.splice(k, 1)
        grown = true
        break
      }
    }
    paths.push(path)
  }
  return paths.map((pts) => 'M' + pts.map(([x, y]) => `${n3(x)} ${n3(y)}`).join(' L')).join(' ')
}
const cutD = chain(cutSegs)
const creaseD = creaseSegs.map(([a, b]) => `M${n3(a[0])} ${n3(a[1])} L${n3(b[0])} ${n3(b[1])}`).join(' ')

// sheet bounds
const all = panels.flatMap((p) => p.pts)
const minX = Math.min(...all.map((p) => p[0])) - B
const maxX = Math.max(...all.map((p) => p[0])) + B
const minY = Math.min(...all.map((p) => p[1])) - B
const maxY = Math.max(...all.map((p) => p[1])) + B
const M = 12 // page margin for notes
const page = { x: minX - M, y: minY - M, w: maxX - minX + 2 * M, h: maxY - minY + 2 * M + 8 }

// ---------- artwork, each drawn upright in its own w x h mm ----------
const facts = (w, h) => {
  const n = product.nutrition
  const pad = 5
  const colW = (w - pad * 3) / 2
  const xA = pad
  const xB = pad * 2 + colW
  let s = ''
  // column A: nutrition table
  let y = pad + 3
  s += text(xA, y, n.head[0], { size: 2.6, weight: 700 })
  y += 1.4
  s += `<rect x="${xA}" y="${n3(y)}" width="${n3(colW)}" height="0.45" fill="${C.ink}"/>`
  const cols = [xA + colW - 19, xA + colW - 9, xA + colW]
  y += 3
  ;[n.head[1], n.head[2], n.head[3]].forEach((hd, c) => (s += text(cols[c], y, hd, { size: 1.75, weight: 600, anchor: 'end' })))
  y += 1.2
  s += `<rect x="${xA}" y="${n3(y)}" width="${n3(colW)}" height="0.2" fill="${C.ink}"/>`
  for (const [name, a, b, rda] of n.rows) {
    y += 2.75
    const indent = name.startsWith('  ')
    s += text(xA + (indent ? 1.8 : 0), y, name.trim(), { size: 2.05, weight: indent ? 400 : 600 })
    ;[a, b, rda].forEach((v, c) => v && (s += text(cols[c], y, v, { size: 2.05, anchor: 'end' })))
    y += 0.9
    s += `<rect x="${xA}" y="${n3(y)}" width="${n3(colW)}" height="0.1" fill="${C.ink}" fill-opacity="0.5"/>`
  }
  y += 2.6
  s += text(xA, y, n.footnote, { size: 1.7, fill: C.muted })
  y += 2.2
  s += placeholder(xA, y, 26, h - pad - y, ['EAN-13', 'barcode'], 1.8)
  s += placeholder(xA + 28, y, colW - 28, h - pad - y, ['Batch / Mfg. /', 'Best before'], 1.8)
  // column B: the rest
  y = pad + 3
  const block = (head, arr, opts = {}) => {
    if (head) {
      s += text(xB, y, head, { size: 2.2, weight: 700 })
      y += 2.85
    }
    const [svg, y2] = lines(xB, y, arr, { size: 2.1, lead: 2.75, ...opts })
    s += svg
    y = y2 + 0.9
  }
  block('Ingredients', [...product.ingredients.slice(0, 1).map((l) => l + ' ' + product.ingredients[1]), product.allergens])
  block('Storage', product.storage)
  block(null, product.caffeine, { weight: 700, size: 1.95 })
  block(`MRP ₹${product.mrp}.00 (incl. of all taxes)`, [`Net Qty. ${product.netQty}. ${product.unitPrice}.`])
  block(product.maker[0], [...product.maker.slice(1), `FSSAI Lic. No. ${product.fssai}`, `${product.care[0]}: ${product.care[1]}`, product.origin])
  if (y > h - pad + 1) console.warn(`! right side panel: text runs ${n3(y - h + pad)} mm past the bottom`)
  return `<rect width="${w}" height="${h}" fill="${C.card}"/>` + s
}

const art = {
  lid: (w, h) =>
    `<rect width="${w}" height="${h}" fill="${C.espresso}"/>` +
    topo(w, h, { opacity: 0.34, width: 0.4, scale: 1.6 }) +
    `<rect x="${n3(w / 2 - 78)}" y="${n3(h * 0.4 - 21)}" width="156" height="42" fill="${C.espresso}" fill-opacity="0.72"/>` +
    logo(w / 2, h * 0.4, 124) +
    text(w / 2, h * 0.4 + 33, 'FROM THE HILLS OF CHIKMAGALUR, INDIA', { size: 4, weight: 500, fill: C.creamInk, anchor: 'middle', tracking: 0.35 }) +
    text(w / 2, h * 0.4 + 40, '13.4211° N, 75.7607° E', { size: 3.4, fill: C.creamInk, anchor: 'middle', tracking: 0.25 }) +
    text(14, h - 17, product.product, { size: 6.4, weight: 700, fill: C.creamInk }) +
    text(14, h - 10.5, `${product.bean}. One 300 ml bottle and a jigger inside.`, { size: 3.2, fill: C.crema }) +
    text(w - 16, h - 13, 'pour 10 ml, top it up, done.', { size: 5.6, fill: C.crema, anchor: 'end', hand: true, rotate: -3 }),

  front: (w, h) =>
    `<rect width="${w}" height="${h}" fill="${C.espresso}"/>` +
    topo(w, h, { opacity: 0.16, seedShift: 7 }) +
    text(16, h / 2 + 4.5, 'Pour it. Mix it. Sip it.', { size: 13, weight: 700, fill: C.creamInk, tracking: -0.3 }) +
    text(16, h / 2 + 15, `${product.instagram} on Instagram`, { size: 3.6, fill: C.crema }) +
    logo(w - 16, h / 2, 52, { anchor: 'end' }),

  back: (w, h) =>
    `<rect width="${w}" height="${h}" fill="${C.espresso}"/>` +
    topo(w, h, { opacity: 0.16, seedShift: 11 }) +
    text(16, h / 2 - 6, 'we went to Chikmagalur for a weekend,', { size: 7, fill: C.crema, hand: true, rotate: -1.5 }) +
    text(16, h / 2 + 4, 'and came back with a company.', { size: 7, fill: C.crema, hand: true, rotate: -1.5 }) +
    text(w - 16, h / 2 + 18, 'Hatim & Alanwar', { size: 6, weight: 700, fill: C.creamInk, hand: true, anchor: 'end', rotate: -4 }),

  howto: (w, h) => {
    const steps = [
      ['Shake', 'the bottle.'],
      ['Pour', '10 ml, or 20 ml if you like it strong.'],
      ['Top up', 'with milk, water or ice.'],
    ]
    let s = `<rect width="${w}" height="${h}" fill="${C.espresso}"/>` + topo(w, h, { opacity: 0.14, seedShift: 3 })
    s += text(9, 15, 'The whole manual', { size: 6.2, weight: 700, fill: C.creamInk, tracking: -0.15 })
    steps.forEach(([verb, rest], k) => {
      const y = 28 + k * 12
      s += `<circle cx="12.5" cy="${y - 1.5}" r="3.6" fill="${C.red}"/>` + text(12.5, y, String(k + 1), { size: 3.8, weight: 700, fill: C.creamInk, anchor: 'middle' })
      s += text(19.5, y, verb, { size: 4.1, weight: 700, fill: C.creamInk })
      s += text(19.5, y + 4.6, rest, { size: 3.1, fill: C.crema })
    })
    return s
  },

  facts,

  base: (w, h) => {
    let s = `<rect width="${w}" height="${h}" fill="${C.kraft}"/>`
    // a simple glass, drawn
    const gx = w / 2
    const gy = h / 2 - 22
    s += `<path d="M${gx - 7} ${gy - 10} L${gx + 7} ${gy - 10} L${gx + 5.5} ${gy + 10} L${gx - 5.5} ${gy + 10} Z" fill="none" stroke="${C.ink}" stroke-width="0.9" stroke-linejoin="round"/>`
    s += `<path d="M${gx - 6.3} ${gy - 1} L${gx + 6.3} ${gy - 1}" stroke="${C.ink}" stroke-width="0.6"/>`
    s += text(w / 2, h / 2 + 2, 'Glass inside. Please handle with care.', { size: 6, weight: 700, fill: C.ink, anchor: 'middle' })
    s += text(w / 2, h / 2 + 10, 'This box is paper. Flatten it and recycle it.', { size: 3.8, fill: C.muted, anchor: 'middle' })
    s += logo(w / 2, h - 24, 48, { color: 'black' })
    s += text(w / 2, h - 12, `Made in India. ${product.instagram}`, { size: 3.2, fill: C.muted, anchor: 'middle' })
    return s
  },

  innerA: (w, h) =>
    `<rect width="${w}" height="${h}" fill="${C.card}"/>` +
    text(w / 2, h / 2, '10 ml side: a normal cup.', { size: 7.4, weight: 700, fill: C.pen, hand: true, anchor: 'middle', rotate: -3 }),

  innerB: (w, h) =>
    `<rect width="${w}" height="${h}" fill="${C.card}"/>` +
    text(w / 2, h / 2, 'flip it, 20 ml: deadline days.', { size: 7.4, weight: 700, fill: C.pen, hand: true, anchor: 'middle', rotate: 2 }),

  innerFront: (w, h) =>
    `<rect width="${w}" height="${h}" fill="${C.card}"/>` +
    text(w / 2, h / 2, 'shake it before you pour.', { size: 7, weight: 700, fill: C.pen, hand: true, anchor: 'middle', rotate: -2 }),
}

const bbox = (pts) => {
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
}

/** art size (upright) and its placement on the flat sheet */
function placement(p) {
  const [x0, y0, x1, y1] = bbox(p.face ?? p.pts)
  const fw = x1 - x0
  const fh = y1 - y0
  switch (p.rot) {
    case 180:
      return { w: fw, h: fh, tf: `translate(${n3(x1)} ${n3(y1)}) rotate(180)` }
    case -90:
      return { w: fh, h: fw, tf: `translate(${n3(x0)} ${n3(y1)}) rotate(-90)` }
    case 90:
      return { w: fh, h: fw, tf: `translate(${n3(x1)} ${n3(y0)}) rotate(90)` }
    default:
      return { w: fw, h: fh, tf: `translate(${n3(x0)} ${n3(y0)})` }
  }
}

const poly = (pts) => 'M' + pts.map(([x, y]) => `${n3(x)} ${n3(y)}`).join(' L') + ' Z'

function outsideArt() {
  let s = ''
  let defs = ''
  // bleed: each panel's flood grown by 3 mm with a stroke of the same colour, so it follows
  // angled and rounded edges; dark first so light panels keep their own edges
  const order = [...panels].sort((a, b) => (a.bg === C.espresso ? 0 : 1) - (b.bg === C.espresso ? 0 : 1))
  for (const p of order) s += `<path d="${poly(p.pts)}" fill="${p.bg}" stroke="${p.bg}" stroke-width="${2 * B}" stroke-linejoin="round"/>`
  for (const p of panels) s += `<path d="${poly(p.pts)}" fill="${p.bg}"/>`
  for (const p of panels) {
    if (!p.art) continue
    const { w, h, tf } = placement(p)
    defs += `<clipPath id="clip-${p.id}"><rect width="${n3(w)}" height="${n3(h)}"/></clipPath>`
    s += `<g transform="${tf}"><g clip-path="url(#clip-${p.id})">${art[p.art](w, h)}</g></g>`
  }
  return { s, defs }
}

const dielineLayer = `<g id="dieline"><path id="CutContour" d="${cutD}" fill="none" stroke="${CUT}" stroke-width="0.3" stroke-linejoin="round"/>
<path id="Crease" d="${creaseD}" fill="none" stroke="${CREASE}" stroke-width="0.3" stroke-dasharray="2 1.2"/></g>`

const sheetW = n3(maxX - minX)
const sheetH = n3(maxY - minY)
const caption = `PRESSO mailer box. Inside ${L} x ${W} x ${D} mm, board ${t} mm. Flat sheet with bleed ${sheetW} x ${sheetH} mm. Magenta: cut. Cyan dashed: crease. Bleed ${B} mm.`
const captionSvg = text(page.x + M, page.y + page.h - 6, caption, { size: 3.2, fill: '#555' })

function labels({ dark }) {
  let s = ''
  for (const p of panels) {
    if (['Flap', 'Dust flap', 'Rim'].includes(p.name) && !dark) continue
    const [x0, y0, x1, y1] = bbox(p.face ?? p.pts)
    const cx = (x0 + x1) / 2
    const cy = (y0 + y1) / 2
    const narrow = x1 - x0 < 20
    if (p.name === 'Rim') continue
    s += `<g transform="translate(${n3(cx)} ${n3(cy)})${narrow ? ' rotate(-90)' : ''}">`
    s += dark
      ? `<rect x="-22" y="-4.4" width="44" height="7" rx="1.5" fill="#fff" fill-opacity="0.85"/>` + text(0, 0.9, p.name, { size: 3.4, weight: 700, fill: '#222', anchor: 'middle' })
      : text(0, 1, p.name, { size: 4, weight: 600, fill: '#888', anchor: 'middle' })
    s += '</g>'
  }
  return s
}

function dims() {
  const s = []
  const dim = (x1, y1, x2, y2, label, off) => {
    const vertical = Math.abs(x1 - x2) < EPS
    const [ax, ay, bx, by] = vertical ? [x1 + off, y1, x2 + off, y2] : [x1, y1 + off, x2, y2 + off]
    s.push(`<path d="M${n3(ax)} ${n3(ay)} L${n3(bx)} ${n3(by)}" stroke="#444" stroke-width="0.25" marker-start="url(#tick)" marker-end="url(#tick)"/>`)
    const mx = (ax + bx) / 2
    const my = (ay + by) / 2
    s.push(
      vertical
        ? `<g transform="translate(${n3(mx - 1.5)} ${n3(my)}) rotate(-90)">${text(0, 0, label, { size: 3.4, fill: '#444', anchor: 'middle' })}</g>`
        : text(mx, my - 1.5, label, { size: 3.4, fill: '#444', anchor: 'middle' }),
    )
  }
  dim(-hx, yBack1, hx, yBack1, `L ${L}`, 6)
  dim(hx, yBack1, hx, yBase1, `W ${W}`, -6)
  dim(-hx, yLid1, -hx, yBack1, `D ${D}`, 6)
  return s.join('')
}
const tickDef = `<marker id="tick" viewBox="-2 -2 4 4" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 -1.6 L0 1.6" stroke="#444" stroke-width="0.6"/></marker>`

// ---------- write files ----------
const { s: artBody, defs: artDefs } = outsideArt()
const view = { x: page.x, y: page.y, title: caption }

const printSvg = svgDoc(page.w, page.h, `<g id="artwork">${artBody}</g>\n${dielineLayer}\n${captionSvg}`, { ...view, defs: artDefs })
const proofSvg = svgDoc(page.w, page.h, `<g id="artwork">${artBody}</g>\n${dielineLayer}\n${labels({ dark: true })}\n${captionSvg}`, { ...view, defs: artDefs })
const dieSvg = svgDoc(page.w, page.h, `<rect x="${page.x}" y="${page.y}" width="${page.w}" height="${page.h}" fill="#fff"/>${dielineLayer}${labels({ dark: false })}${dims()}${captionSvg}`, {
  ...view,
  defs: tickDef,
})

// inside print: only the note under the lid. Seen from the inside the sheet is mirrored left to right,
// and the lid's art stands upright with its top at the tuck, because that's how it faces you when the box opens
const lid = panels.find((p) => p.id === 'lid')
const [lx0, ly0, lx1, ly1] = bbox(lid.pts)
const lw = lx1 - lx0
const lh = ly1 - ly0
const lidNote =
  text(lw / 2, lh * 0.3, 'hi.', { size: 12, weight: 700, fill: C.pen, hand: true, anchor: 'middle', rotate: -3 }) +
  text(lw / 2, lh * 0.5, 'shake it. pour 10 ml. top it up.', { size: 9, fill: C.pen, hand: true, anchor: 'middle', rotate: -2 }) +
  text(lw / 2, lh * 0.5 + 11, "that's the whole manual.", { size: 9, fill: C.pen, hand: true, anchor: 'middle', rotate: -2 }) +
  text(lw - 24, lh * 0.82, 'Hatim & Alanwar', { size: 7, weight: 700, fill: C.pen, hand: true, anchor: 'end', rotate: -4 }) +
  text(24, lh - 9, `show us what you make: ${product.instagram}`, { size: 4.2, fill: C.pen, hand: true })
const insideBody =
  `<g transform="scale(-1 1)"><g transform="translate(${n3(lx0)} ${n3(ly0)})">${lidNote}</g>${dielineLayer}</g>` +
  text(-page.x - page.w + M, page.y + page.h - 6, 'Optional second side: the note under the lid. Seen from the inside, so the dieline is mirrored. Unprinted board elsewhere.', { size: 3.2, fill: '#555' })
const insideSvg = svgDoc(page.w, page.h, insideBody, { x: -page.x - page.w, y: page.y, title: 'PRESSO mailer box, inside print' })

fs.writeFileSync(path.join(outDir, 'presso-box-outside-print.svg'), printSvg)
fs.writeFileSync(path.join(outDir, 'presso-box-inside-print.svg'), insideSvg)
fs.writeFileSync(path.join(outDir, 'presso-box-dieline.svg'), dieSvg)
await toPdf(printSvg, page.w, page.h, path.join(outDir, 'presso-box-outside-print.pdf'))
await toPdf(insideSvg, page.w, page.h, path.join(outDir, 'presso-box-inside-print.pdf'))
await toPdf(dieSvg, page.w, page.h, path.join(outDir, 'presso-box-dieline.pdf'))
await toPng(proofSvg, page.w, page.h, path.join(outDir, 'presso-box-proof.png'), 3)

// ---------- 3D mockup of the closed box ----------
const S = 3.3 // px per mm
const face = (id, cls) => {
  const p = panels.find((q) => q.id === id)
  const { w, h } = placement(p)
  return `<div class="face ${cls}" style="width:${w * S}px;height:${h * S}px"><svg viewBox="0 0 ${n3(w)} ${n3(h)}" width="${w * S}" height="${h * S}"><defs><clipPath id="m-${id}"><rect width="${n3(w)}" height="${n3(h)}"/></clipPath></defs><g clip-path="url(#m-${id})">${art[p.art](w, h)}</g></svg></div>`
}
const bx = L * S
const by = D * S
const bz = W * S
const mock = `<!doctype html><html><head><style>${fontCss}
html,body{margin:0;height:100%}
body{display:grid;place-items:center;background:radial-gradient(ellipse at 50% 40%,#fbf3e6,#e9dcc6)}
.stage{perspective:3200px;width:${bx}px;height:${by}px;position:relative;top:60px}
.box{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateX(-24deg) rotateY(32deg)}
.face{position:absolute;left:50%;top:50%;backface-visibility:hidden}
.face svg{display:block}
.top{transform:translate(-50%,-50%) rotateX(90deg) translateZ(${by / 2}px)}
.front{transform:translate(-50%,-50%) translateZ(${bz / 2}px)}
.left{transform:translate(-50%,-50%) rotateY(-90deg) translateZ(${bx / 2}px)}
.face::after{content:'';position:absolute;inset:0;pointer-events:none}
.top::after{background:linear-gradient(160deg,rgb(255 240 220 / 0.16),rgb(255 240 220 / 0.04));box-shadow:inset 0 -2px 0 rgb(255 236 210 / 0.22)}
.front::after{background:linear-gradient(180deg,rgb(0 0 0 / 0.22),rgb(0 0 0 / 0.06) 30%)}
.left::after{background:rgb(0 0 0 / 0.38)}
.shadow{position:absolute;left:50%;top:50%;width:${bx * 1.15}px;height:${bz * 0.9}px;transform:translate(-50%,-50%) rotateX(90deg) translateZ(${-by / 2 - 1}px);background:radial-gradient(closest-side,rgb(60 35 15 / 0.45),transparent);filter:blur(22px)}
</style></head><body><div class="stage"><div class="box"><div class="shadow"></div>${face('lid', 'top')}${face('front', 'front')}${face('sideR', 'left')}</div></div></body></html>`
await htmlToPng(mock, 1600, 1150, path.join(outDir, 'presso-box-mockup.png'), 2)
await closeBrowser()

console.log('box built', { insideMm: [L, W, D], sheetWithBleedMm: [sheetW, sheetH], panels: panels.length, slots: slots.length })
