import { useEffect, useRef, useState } from 'react'
import { createLatte, type Latte } from './hero/latte'
import { PACKS, DRINKS_PER_BOTTLE, rupees } from './shop/catalog'
import { MenuButton, NavLinks, SiteFooter } from './site/Chrome'
import { Packs } from './site/sections'
import { StickyBuy } from './site/StickyBuy'

const B = import.meta.env.BASE_URL

/** the three pages worth opening from home, each behind one photo */
const DOORS = [
  {
    href: `${B}product/`,
    title: 'The bottle',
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

  return (
    <>
      <header ref={heroRef} className={`cup${fallback ? ' is-flat' : ''}`}>
        <canvas ref={canvasRef} className="cup-canvas" aria-hidden="true" />
        {fallback && (
          <div className="cup-fallback">
            <img src={`${B}img/presso-wordmark.png`} alt="" width={2100} height={451} />
          </div>
        )}

        <nav className="cup-nav" aria-label="Main">
          <div className="cup-links">
            <NavLinks className="nav-link" />
            <MenuButton className="nav-menu" />
          </div>
          <a className="cup-buy" href={`${B}checkout/`}>
            Get a bottle <span>{rupees(PACKS.single.price)}</span>
          </a>
        </nav>

        <h1 className="visually-hidden">PRESSO, espresso concentrate from the hills of Chikmagalur</h1>

        {!fallback && (
          <p className={`cup-hint${stirred ? ' is-gone' : ''}`} aria-hidden="true">
            {touch ? 'Swipe through the coffee' : 'Move through the coffee'}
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
      </header>
      <main>
        <section className="doors" aria-labelledby="doors-title">
          <h2 id="doors-title" className="visually-hidden">
            Find your way around
          </h2>
          <ul className="doors-list">
            {DOORS.map((d) => (
              <li key={d.href}>
                <a className="door" href={d.href}>
                  <span className="door-img">
                    <img src={d.img} alt="" width={800} height={1000} loading="lazy" style={{ objectPosition: d.pos }} />
                  </span>
                  <span className="door-title">{d.title}</span>
                  <span className="door-line">{d.line}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <Packs />
      </main>

      <SiteFooter />
      <StickyBuy heroRef={heroRef} />
    </>
  )
}
