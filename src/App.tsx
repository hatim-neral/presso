import { useEffect, useRef, useState } from 'react'
import { createLatte, type Latte } from './hero/latte'
import { DRINKS_PER_BOTTLE } from './shop/catalog'
import { PageHeader, SiteFooter } from './site/Chrome'
import { Packs } from './site/sections'
import { StickyBuy } from './site/StickyBuy'

const B = import.meta.env.BASE_URL

/** the three pages worth opening from home, each behind one photo */
const DOORS = [
  {
    href: `${B}product/`,
    title: 'Product',
    line: `300 ml of 100% Arabica espresso concentrate. ${DRINKS_PER_BOTTLE} drinks.`,
    img: `${B}img/packshot-800.webp`,
    pos: '50% 58%',
  },
  {
    href: `${B}recipes/`,
    title: 'Recipes',
    line: 'Iced latte, espresso tonic, affogato and six more. One jigger each.',
    img: `${B}img/pour-800.webp`,
    pos: '50% 40%',
  },
  {
    href: `${B}about/`,
    title: 'About us',
    line: 'A college trip to Chikmagalur that went a bit too far.',
    img: `${B}img/hills-900.webp`,
    pos: '50% 50%',
  },
]

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const coarse = () => window.matchMedia('(pointer: coarse)').matches

export default function App() {
  const heroRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const latte = useRef<Latte | null>(null)
  const [fallback, setFallback] = useState(false)
  const [stirred, setStirred] = useState(false)
  const [touch] = useState(coarse)

  useEffect(() => {
    const l = createLatte(canvasRef.current!, `${B}img/presso-wordmark.png`, { reduced: reducedMotion() })
    if (!l) {
      setFallback(true)
      return
    }
    latte.current = l
    l.onFirstStir(() => setStirred(true))
    // only run the cup while it can be seen
    let onScreen = true
    const sync = () => l.setActive(onScreen && !document.hidden)
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      sync()
    })
    io.observe(heroRef.current!)
    document.addEventListener('visibilitychange', sync)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
      l.destroy()
      latte.current = null
    }
  }, [])

  // each big word fills with crema as it crosses the middle of the screen
  const indexRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-live', e.isIntersecting)), {
      rootMargin: '-42% 0px -42% 0px',
    })
    indexRef.current!.querySelectorAll('.index-row').forEach((r) => io.observe(r))
    return () => io.disconnect()
  }, [])

  return (
    <>
      <section ref={heroRef} className={`cup${fallback ? ' is-flat' : ''}`} aria-label="A cup of PRESSO to stir">
        <canvas ref={canvasRef} className="cup-canvas" aria-hidden="true" />
        {fallback && (
          <div className="cup-fallback">
            <img src={`${B}img/presso-wordmark.png`} alt="" width={2100} height={451} />
          </div>
        )}

        <PageHeader overlay logo={false} />

        <h1 className="visually-hidden">PRESSO, espresso concentrate from the hills of Chikmagalur</h1>

        {!fallback && (
          <p className={`cup-hint${stirred ? ' is-gone' : ''}`} aria-hidden="true">
            {touch ? 'Swipe the coffee, or tilt your phone' : 'Move through the coffee'}
          </p>
        )}

        <div className="cup-foot">
          <p className="cup-line">
            Espresso concentrate from the hills of Chikmagalur. Pour 10&nbsp;ml, top it up with milk, and it looks like this.
          </p>
          {!fallback && (
            <button type="button" className="cup-again" onClick={() => latte.current?.pourAgain()}>
              Pour again
            </button>
          )}
        </div>
      </section>
      <main>
        <nav ref={indexRef} className="index" aria-label="Explore PRESSO">
          {DOORS.map((d) => (
            <a key={d.href} className="index-row" href={d.href}>
              <span className="index-word">{d.title}</span>
              <span className="index-line">{d.line}</span>
              <span className="index-img">
                <img src={d.img} alt="" width={800} height={1000} loading="lazy" style={{ objectPosition: d.pos }} />
              </span>
            </a>
          ))}
        </nav>

        <Packs />
      </main>

      <SiteFooter />
      <StickyBuy heroRef={heroRef} />
    </>
  )
}
