import { StrictMode, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/familjen-grotesk'
import '@fontsource/bagel-fat-one/400.css'
import '@fontsource/kalam/400.css'
import '@fontsource/kalam/700.css'
import '../index.css'
import '../pages/pages.css'
import { installPourNav } from './pourNav'

installPourNav()

/** shared entry for the inner pages (product, about, recipes, contact, checkout, FAQ, policies) */
export function mount(Page: ComponentType) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Page />
    </StrictMode>,
  )
}
