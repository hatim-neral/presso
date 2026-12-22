import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createLatte, type Latte, type Place } from '../hero/latte'

const DISPLAY = '"Bagel Fat One"'

/** the page title, drawn white on a canvas: the milk mask the cup pours */
async function titleMask(text: string) {
  await document.fonts.load(`400 240px ${DISPLAY}`)
  const size = 240
  const pad = 24
  const probe = document.createElement('canvas').getContext('2d')!
  probe.font = `400 ${size}px ${DISPLAY}`
  const m = probe.measureText(text)
  const ascent = m.actualBoundingBoxAscent
  const descent = m.actualBoundingBoxDescent
  const c = document.createElement('canvas')
  c.width = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight + pad * 2)
  c.height = Math.ceil(ascent + descent + pad * 2)
  const ctx = c.getContext('2d')!
  ctx.font = `400 ${size}px ${DISPLAY}`
  ctx.fillStyle = '#fff'
  ctx.fillText(text, pad + m.actualBoundingBoxLeft, pad + ascent)
  return c
}

/** titles sit a little lower than the home logo, under the header */
const placeTitle: Place = (w, h, aspect) => ({
  lw: Math.min(w * (w < 700 ? 0.84 : 0.66), h * 0.42 * aspect, 1100),
  cy: h * 0.53,
})

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Every inner page opens the way home does: its title poured in milk on espresso, ready to be stirred.
 * The real <h1> is there for screen readers and search; the canvas only draws it.
 */
export function PourTitle({ title, lede }: { title: string; lede?: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [flat, setFlat] = useState(false)

  useEffect(() => {
    let latte: Latte | null = null
    let io: IntersectionObserver | null = null
    let cancelled = false
    titleMask(title).then((mask) => {
      if (cancelled) return
      latte = createLatte(canvasRef.current!, mask, { reduced: reduced(), place: placeTitle })
      if (!latte) {
        setFlat(true)
        return
      }
      const l = latte
      io = new IntersectionObserver(([e]) => l.setActive(e.isIntersecting))
      io.observe(ref.current!)
    })
    return () => {
      cancelled = true
      io?.disconnect()
      latte?.destroy()
    }
  }, [title])

  return (
    <section ref={ref} className={`pour${flat ? ' is-flat' : ''}`} aria-labelledby="page-title">
      <canvas ref={canvasRef} className="pour-canvas" aria-hidden="true" />
      <h1 id="page-title" className={flat ? 'pour-flat-title' : 'visually-hidden'}>
        {title}
      </h1>
      {lede && <p className="pour-lede">{lede}</p>}
    </section>
  )
}
