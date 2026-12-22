import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { INSTAGRAM, PACKS, rupees } from '../shop/catalog'

const B = import.meta.env.BASE_URL

/** marks text that still needs a real detail, so it is easy to find before launch */
export function Ph({ children }: { children: ReactNode }) {
  return <mark className="ph">{children}</mark>
}

export type PageId = 'home' | 'product' | 'about' | 'recipes' | 'contact'

/** the site's pages, in menu order. "Say hi" goes straight to Instagram. */
export const NAV: { id: PageId | 'hi'; label: string; href: string; external?: boolean }[] = [
  { id: 'product', label: 'Product', href: `${B}product/` },
  { id: 'about', label: 'About us', href: `${B}about/` },
  { id: 'recipes', label: 'Recipes', href: `${B}recipes/` },
  { id: 'contact', label: 'Contact', href: `${B}contact/` },
  { id: 'hi', label: 'Say hi', href: INSTAGRAM.url, external: true },
]

function NavLink({ item, current, className }: { item: (typeof NAV)[number]; current?: PageId; className?: string }) {
  return (
    <a
      className={className}
      href={item.href}
      aria-current={item.id === current ? 'page' : undefined}
      {...(item.external ? { target: '_blank', rel: 'noopener', 'aria-label': `${item.label} on Instagram (opens in a new tab)` } : {})}
    >
      {item.label}
    </a>
  )
}

/** the links in a row, for wide screens */
export function NavLinks({ current, className }: { current?: PageId; className?: string }) {
  return (
    <>
      {NAV.map((item) => (
        <NavLink key={item.id} item={item} current={current} className={className} />
      ))}
    </>
  )
}

/** "Menu" for narrow screens: opens the pages as a full-screen sheet */
export function MenuButton({ current, className = '' }: { current?: PageId; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const close = () => ref.current?.close()

  return (
    <>
      <button type="button" className={`menu-toggle ${className}`} aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        Menu
      </button>
      {mounted &&
        createPortal(
          <dialog
            ref={ref}
            className="menu-sheet"
            aria-label="Menu"
            onClick={(e) => {
              if (e.target === ref.current) close()
            }}
          >
            <div className="menu-sheet-top">
              <a href={B} className="menu-sheet-logo">
                <img src={`${B}img/presso-wordmark.png`} alt="PRESSO home" width={2100} height={451} />
              </a>
              <button type="button" className="menu-sheet-close" onClick={close}>
                Close
              </button>
            </div>
            <nav aria-label="Pages" className="menu-sheet-links">
              <NavLinks current={current} />
            </nav>
            <a className="btn btn-red menu-sheet-buy" href={`${B}checkout/`}>
              Get a bottle
            </a>
          </dialog>,
          document.body,
        )}
    </>
  )
}

/**
 * The header on every page. `overlay` lays it over a poured title (or the home cup) instead of above the page;
 * home leaves the logo out, because the logo is already poured in the cup.
 */
export function PageHeader({
  current,
  hideBuy = false,
  overlay = false,
  logo = true,
}: {
  current?: PageId
  hideBuy?: boolean
  overlay?: boolean
  logo?: boolean
}) {
  return (
    <header className={`site-header${overlay ? ' is-overlay' : ''}`}>
      {logo && (
        <a href={B} className="site-logo">
          <img src={`${B}img/presso-wordmark.png`} alt="PRESSO home" width={2100} height={451} />
        </a>
      )}
      <nav aria-label="Main" className="site-nav">
        <NavLinks current={current} className="nav-link" />
      </nav>
      <div className="site-actions">
        <MenuButton current={current} className="nav-menu" />
        {!hideBuy && (
          <a className="buy-pill" href={`${B}checkout/`}>
            Get a bottle <span>{rupees(PACKS.single.price)}</span>
          </a>
        )}
      </div>
    </header>
  )
}

/** how full the footer wordmark is: empty as it comes into view, full at the very bottom of the page */
function useFill() {
  const ref = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    const el = ref.current!
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const maxScroll = document.documentElement.scrollHeight - vh
      const topAtEnd = r.top - (maxScroll - window.scrollY)
      const span = vh - Math.min(topAtEnd, vh - r.height * 0.5)
      const f = span > 0 ? (vh - r.top) / span : 1
      el.style.setProperty('--fill', String(Math.max(0, Math.min(1, f)).toFixed(3)))
    }
    const queue = () => (raf ||= requestAnimationFrame(update))
    update()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [])
  return ref
}

export function SiteFooter() {
  const mark = useFill()
  return (
    <footer className="footer">
      <div className="footer-top">
        <p className="footer-line">Pour it. Mix it. Sip it.</p>
        <nav aria-label="Footer" className="footer-links">
          <a href={`${B}checkout/`}>Shop</a>
          <NavLinks />
          <a href={`${B}faq/`}>FAQ</a>
          <a href={`${B}policies/#shipping`}>Shipping</a>
          <a href={`${B}policies/#refunds`}>Refunds</a>
          <a href={`${B}policies/#privacy`}>Privacy</a>
          <a href={`${B}policies/#terms`}>Terms</a>
        </nav>
      </div>
      <a href={B} className="footer-mark" ref={mark} style={{ '--mark': `url(${B}img/presso-wordmark.png)` } as CSSProperties}>
        <img src={`${B}img/presso-wordmark.png`} alt="PRESSO home" width={2100} height={451} loading="lazy" />
        <span className="footer-liquid" aria-hidden="true">
          <span className="footer-liquid-body" />
        </span>
      </a>
      <p className="footer-note">&copy; 2026 PRESSO. Made by Hatim and Alanwar, from the hills of Chikmagalur.</p>
    </footer>
  )
}
