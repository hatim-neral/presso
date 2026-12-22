import { useEffect, useState, type RefObject } from 'react'
import { PACKS, rupees } from '../shop/catalog'

/**
 * A buy bar that follows the reader once they scroll past the hero.
 * It steps aside over the hero (which has its own buttons) and over the
 * priced closer (#order), so it never doubles up a visible buy button.
 */
export function StickyBuy({ heroRef }: { heroRef: RefObject<HTMLElement | null> }) {
  const [heroOn, setHeroOn] = useState(true)
  const [orderOn, setOrderOn] = useState(false)

  useEffect(() => {
    const hero = heroRef.current
    const order = document.getElementById('order')
    if (!hero || !order) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.target === hero) setHeroOn(e.isIntersecting)
          else setOrderOn(e.isIntersecting)
        }
      },
      { threshold: 0.15 },
    )
    io.observe(hero)
    io.observe(order)
    return () => io.disconnect()
  }, [heroRef])

  const shown = !heroOn && !orderOn

  return (
    <div className={`sticky-buy${shown ? ' is-shown' : ''}`} aria-hidden={!shown}>
      <img src={`${import.meta.env.BASE_URL}img/packshot-800.webp`} alt="" width={800} height={1253} />
      <p>
        <strong>PRESSO</strong>
        <span>
          From {rupees(PACKS.single.price)}
          <span className="sticky-buy-more">, free jigger on your first order</span>
        </span>
      </p>
      <a className="btn btn-red" href={`${import.meta.env.BASE_URL}checkout/`} tabIndex={shown ? 0 : -1}>
        Get a bottle
      </a>
    </div>
  )
}
