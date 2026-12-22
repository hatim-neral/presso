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
      <a href="/" className="page-logo">
        <img src="/img/presso-wordmark.png" alt="PRESSO home" width={2100} height={451} />
      </a>
      <nav aria-label="Main" className="page-nav">
        <a href="/#how">How it works</a>
        <a href="/faq/">FAQ</a>
        {!hideBuy && (
          <a className="btn btn-red btn-small" href="/checkout/">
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
      <a href="/" className="footer-logo">
        <img src="/img/presso-wordmark.png" alt="PRESSO home" width={2100} height={451} />
      </a>
      <nav aria-label="Footer" className="footer-links">
        <a href="/checkout/">Shop</a>
        <a href="/faq/">FAQ</a>
        <a href="/policies/#shipping">Shipping</a>
        <a href="/policies/#refunds">Refunds</a>
        <a href="/policies/#privacy">Privacy</a>
        <a href="/policies/#terms">Terms</a>
        <a href={INSTAGRAM.url} rel="noopener">
          Instagram {INSTAGRAM.handle}
        </a>
      </nav>
      <p className="footer-note">&copy; 2026 PRESSO. Made by Hatim and Alanwar, from the hills of Chikmagalur.</p>
    </footer>
  )
}
