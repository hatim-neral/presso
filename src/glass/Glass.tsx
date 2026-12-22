import { useEffect, useRef, type ElementType, type ReactNode, type ComponentPropsWithoutRef } from 'react'
import { LiquidGlass, glassRegistry, type GlassOptions } from './liquidGlass'

type Props<T extends ElementType> = {
  as?: T
  children?: ReactNode
  glass?: GlassOptions
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'children'>

/**
 * Phones and touch screens get a plain CSS surface instead of the WebGL glass: their GPUs
 * draw the shader with artefacts (a stray disc on the pill's end), and over the plain cream
 * of the phone hero there is nothing worth refracting anyway.
 */
const FLAT = '(max-width: 760px), (pointer: coarse)'

/** Wraps any element in a liquid-glass surface that refracts the live hero behind it. */
export function Glass<T extends ElementType = 'div'>({ as, children, glass, className, ...rest }: Props<T>) {
  const Tag = (as ?? 'div') as ElementType
  const ref = useRef<HTMLElement>(null)
  const opts = useRef(glass)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const mq = window.matchMedia(FLAT)
    let g: LiquidGlass | null = null
    const sync = () => {
      el.classList.toggle('glass-flat', mq.matches)
      if (mq.matches && g) {
        glassRegistry.glasses.delete(g)
        g.destroy()
        g = null
      } else if (!mq.matches && !g) {
        g = new LiquidGlass(el, opts.current)
        glassRegistry.glasses.add(g)
      }
    }
    sync()
    mq.addEventListener('change', sync)
    return () => {
      mq.removeEventListener('change', sync)
      if (g) {
        glassRegistry.glasses.delete(g)
        g.destroy()
      }
    }
  }, [])

  return (
    <Tag ref={ref} className={['glass', className].filter(Boolean).join(' ')} {...rest}>
      <span className="glass-content">{children}</span>
    </Tag>
  )
}
