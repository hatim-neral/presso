import { useCallback, useEffect, useRef, useState } from 'react'
import { Glass } from './glass/Glass'
import { HeroCanvas } from './hero/Hero'
import { logoLayout } from './hero/layout'
import { DRINKS_PER_BOTTLE } from './shop/catalog'
import { MenuButton, NavLinks, SiteFooter } from './site/Chrome'
import { Note } from './site/Hand'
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

function useLogoVars(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const set = () => {
      const { logoW, logoH, cy } = logoLayout(el.clientWidth, el.clientHeight)
      el.style.setProperty('--logo-w', `${logoW}px`)
      el.style.setProperty('--logo-h', `${logoH}px`)
      el.style.setProperty('--logo-cy', `${cy}px`)
    }
    set()
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
}

export default function App() {
  const heroRef = useRef<HTMLElement>(null)
  const [built, setBuilt] = useState(false)
  const [runId, setRunId] = useState(0)
  useLogoVars(heroRef)

  const onBuilt = useCallback(() => setBuilt(true), [])
  const pourAgain = () => {
    setBuilt(false)
    setRunId((n) => n + 1)
  }

  return (
    <>
      <header ref={heroRef} className={`hero${built ? ' is-built' : ''}`}>
        <HeroCanvas runId={runId} onBuilt={onBuilt} heroRef={heroRef} />

        <Glass as="nav" className="nav" aria-label="Main">
          <NavLinks className="nav-link" />
          <MenuButton className="nav-menu" />
          <a href={`${B}checkout/`} className="nav-buy">
            Get a bottle
          </a>
        </Glass>

        <h1 className="visually-hidden">PRESSO, espresso concentrate from the hills of Chikmagalur</h1>

        <div className="hero-copy">
          <p className="hero-line">Real espresso from Chikmagalur, already brewed. Pour 10&nbsp;ml, top it up, done.</p>
          <div className="hero-actions">
            <a className="btn btn-red" href={`${B}checkout/`}>
              Get a bottle
            </a>
            <a className="btn btn-quiet" href={`${B}recipes/#find`}>
              Find your coffee
            </a>
          </div>
          <Note className="hero-note" tilt={-2}>
            first order comes with the jigger, on us
          </Note>
        </div>

        <Glass as="button" type="button" className="pour-again" onClick={pourAgain} glass={{ tint: 0.12 }}>
          Pour again
        </Glass>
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
