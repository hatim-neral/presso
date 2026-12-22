import { useRef } from 'react'
import { PageHeader, SiteFooter } from '../site/Chrome'
import { PourTitle } from '../site/PourTitle'
import { Bottle, HowItWorks, Maths, Packs } from '../site/sections'
import { StickyBuy } from '../site/StickyBuy'

/** the bottle, how to use it, what it saves you, and the packs */
export default function Product() {
  const top = useRef<HTMLElement>(null)
  return (
    <>
      <PageHeader current="product" overlay />
      <main>
        <PourTitle title="The bottle" lede="Espresso concentrate, brewed from 100% Arabica grown in the hills of Chikmagalur." />
        <Bottle ref={top} />
        <HowItWorks />
        <Maths />
        <Packs />
      </main>
      <SiteFooter />
      <StickyBuy heroRef={top} />
    </>
  )
}
