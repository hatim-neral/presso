import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { INSTAGRAM } from '../shop/catalog'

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

/** header for the inner pages (the home page has its own, over the hero) */
export function PageHeader({ current, hideBuy = false }: { current?: PageId; hideBuy?: boolean }) {
  return (
    <header className="page-header">
      <a href={B} className="page-logo">
        <img src={`${B}img/presso-wordmark.png`} alt="PRESSO home" width={2100} height={451} />
      </a>
      <nav aria-label="Main" className="page-nav">
        <NavLinks current={current} className="nav-link" />
        <MenuButton current={current} className="page-menu" />
        {!hideBuy && (
          <a className="btn btn-red btn-small" href={`${B}checkout/`}>
            Get a bottle
          </a>
        )}
      </nav>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <a href={B} className="footer-logo">
        <img src={`${B}img/presso-wordmark.png`} alt="PRESSO home" width={2100} height={451} />
      </a>
      <nav aria-label="Footer" className="footer-links">
        <a href={`${B}checkout/`}>Shop</a>
        <NavLinks />
        <a href={`${B}faq/`}>FAQ</a>
        <a href={`${B}policies/#shipping`}>Shipping</a>
        <a href={`${B}policies/#refunds`}>Refunds</a>
        <a href={`${B}policies/#privacy`}>Privacy</a>
        <a href={`${B}policies/#terms`}>Terms</a>
      </nav>
      <p className="footer-note">&copy; 2026 PRESSO. Made by Hatim and Alanwar, from the hills of Chikmagalur.</p>
    </footer>
  )
}
