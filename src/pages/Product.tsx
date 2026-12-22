import { useRef } from 'react'
import { PageHeader, SiteFooter } from '../site/Chrome'
import { Bottle, HowItWorks, Maths, Packs } from '../site/sections'
import { StickyBuy } from '../site/StickyBuy'

/** the bottle, how to use it, what it saves you, and the packs */
export default function Product() {
  const top = useRef<HTMLElement>(null)
  return (
    <>
      <PageHeader current="product" />
      <main className="product-page">
        <Bottle h="h1" ref={top} />
        <HowItWorks />
        <Maths />
        <Packs />
      </main>
      <SiteFooter />
      <StickyBuy heroRef={top} />
    </>
  )
}
