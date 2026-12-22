import { useEffect, useRef, type ElementType, type ReactNode, type ComponentPropsWithoutRef } from 'react'
import { LiquidGlass, glassRegistry, type GlassOptions } from './liquidGlass'

type Props<T extends ElementType> = {
  as?: T
  children?: ReactNode
  glass?: GlassOptions
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'children'>

/** Wraps any element in a liquid-glass surface that refracts the live hero behind it. */
export function Glass<T extends ElementType = 'div'>({ as, children, glass, className, ...rest }: Props<T>) {
  const Tag = (as ?? 'div') as ElementType
  const ref = useRef<HTMLElement>(null)
  const opts = useRef(glass)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const g = new LiquidGlass(el, opts.current)
    glassRegistry.glasses.add(g)
    return () => {
      glassRegistry.glasses.delete(g)
      g.destroy()
    }
  }, [])

  return (
    <Tag ref={ref} className={['glass', className].filter(Boolean).join(' ')} {...rest}>
      <span className="glass-content">{children}</span>
    </Tag>
  )
}
