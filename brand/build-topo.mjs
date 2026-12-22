// Contour-line texture for the website, made the same way as the label's topography
// (same noise, same seed), so the site and the bottle share one pattern.
// Usage: node brand/build-topo.mjs  ->  public/img/topo-roast.svg, public/img/topo-cream.svg
import fs from 'node:fs'
import { contours } from 'd3-contour'
import { createNoise2D } from 'simplex-noise'

let s = 20260614
const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
const noise = createNoise2D(rand)

const W = 1600, H = 1000, step = 10 // px per grid cell
const nx = W / step + 1, ny = H / step + 1
const values = new Float64Array(nx * ny)
for (let j = 0; j < ny; j++)
  for (let i = 0; i < nx; i++) {
    const x = (i * step) / 4.2, y = (j * step) / 4.2 // same feature size as the label, in "mm"
    values[j * nx + i] =
      noise(x * 0.022, y * 0.022) * 0.62 + noise(x * 0.05 + 7, y * 0.05 - 3) * 0.28 + noise(x * 0.11 - 11, y * 0.11 + 5) * 0.1
  }
const thresholds = Array.from({ length: 17 }, (_, k) => -0.8 + k * 0.1)
let d = ''
for (const mp of contours().size([nx, ny]).thresholds(thresholds)(values))
  for (const poly of mp.coordinates)
    for (const ring of poly) {
      if (ring.length < 5) continue
      ring.forEach(([x, y], k) => (d += (k ? 'L' : 'M') + Math.round(x * step) + ' ' + Math.round(y * step)))
      d += 'Z'
    }

for (const [name, colour] of [['roast', '#7a3d1c'], ['cream', '#ecc492']])
  fs.writeFileSync(
    `public/img/topo-${name}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><path d="${d}" fill="none" stroke="${colour}" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  )
console.log('topo paths:', d.length, 'chars')
