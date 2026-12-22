/**
 * Moving between pages: a click on a link to another PRESSO page fills the screen with coffee,
 * and the next page opens under it as it drains. An inline script in each page's <head> adds
 * `is-arriving` before the first paint, so the new page never flashes before the coffee covers it.
 */

const KEY = 'presso-pour'
const FILL_MS = 460

export function installPourNav() {
  const html = document.documentElement
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    sessionStorage.removeItem(KEY)
    html.classList.remove('is-arriving')
    return
  }

  const cover = document.createElement('div')
  cover.className = 'pour-cover'
  cover.setAttribute('aria-hidden', 'true')
  document.body.appendChild(cover)

  // arriving: start full, then drain
  if (html.classList.contains('is-arriving')) {
    sessionStorage.removeItem(KEY)
    cover.className = 'pour-cover is-full'
    html.classList.remove('is-arriving')
    requestAnimationFrame(() => requestAnimationFrame(() => (cover.className = 'pour-cover is-draining')))
  }

  let leaving = false
  document.addEventListener('click', (e) => {
    if (leaving || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = (e.target as Element | null)?.closest?.('a')
    if (!a || !a.href || a.hasAttribute('download') || (a.target && a.target !== '_self')) return
    const url = new URL(a.href, location.href)
    if (url.origin !== location.origin || url.pathname === location.pathname) return
    e.preventDefault()
    leaving = true
    sessionStorage.setItem(KEY, '1')
    cover.className = 'pour-cover is-filling'
    window.setTimeout(() => location.assign(url.href), FILL_MS)
  })

  // back/forward from the cache: the old page comes back still covered, so clear it
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return
    leaving = false
    sessionStorage.removeItem(KEY)
    cover.className = 'pour-cover'
  })
}
