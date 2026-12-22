import type { ReactNode } from 'react'
import { INSTAGRAM } from '../shop/catalog'

/** marks text that still needs a real detail, so it is easy to find before launch */
export function Ph({ children }: { children: ReactNode }) {
  return <mark className="ph">{children}</mark>
}

/** header for the inner pages (the home page has its own, over the hero) */
export function PageHeader({ hideBuy = false }: { hideBuy?: boolean }) {
  return (
    <header className="page-header">
      <a href={`${import.meta.env.BASE_URL}`} className="page-logo">
        <img src={`${import.meta.env.BASE_URL}img/presso-wordmark.png`} alt="PRESSO home" width={2100} height={451} />
      </a>
      <nav aria-label="Main" className="page-nav">
        <a href={`${import.meta.env.BASE_URL}#how`}>How it works</a>
        <a href={`${import.meta.env.BASE_URL}faq/`}>FAQ</a>
        {!hideBuy && (
          <a className="btn btn-red btn-small" href={`${import.meta.env.BASE_URL}checkout/`}>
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
      <a href={`${import.meta.env.BASE_URL}`} className="footer-logo">
        <img src={`${import.meta.env.BASE_URL}img/presso-wordmark.png`} alt="PRESSO home" width={2100} height={451} />
      </a>
      <nav aria-label="Footer" className="footer-links">
        <a href={`${import.meta.env.BASE_URL}checkout/`}>Shop</a>
        <a href={`${import.meta.env.BASE_URL}faq/`}>FAQ</a>
        <a href={`${import.meta.env.BASE_URL}policies/#shipping`}>Shipping</a>
        <a href={`${import.meta.env.BASE_URL}policies/#refunds`}>Refunds</a>
        <a href={`${import.meta.env.BASE_URL}policies/#privacy`}>Privacy</a>
        <a href={`${import.meta.env.BASE_URL}policies/#terms`}>Terms</a>
        <a href={INSTAGRAM.url} rel="noopener">
          Instagram {INSTAGRAM.handle}
        </a>
      </nav>
      <p className="footer-note">&copy; 2026 PRESSO. Made by Hatim and Alanwar, from the hills of Chikmagalur.</p>
    </footer>
  )
}
