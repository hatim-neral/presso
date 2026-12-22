import type { CSSProperties, ReactNode } from 'react'

/**
 * Handwritten bits: margin notes, arrows and signatures, as if we'd scribbled on the page.
 * Kalam (Indian Type Foundry, SIL OFL) in ballpoint blue on light sections, crema on dark ones.
 */
export function Note({
  children,
  tilt = -3,
  className = '',
  style,
  as: Tag = 'p',
}: {
  children: ReactNode
  tilt?: number
  className?: string
  style?: CSSProperties
  as?: 'p' | 'span' | 'figcaption'
}) {
  return (
    <Tag className={`note ${className}`} style={{ ...style, ['--tilt' as string]: `${tilt}deg` }}>
      {children}
    </Tag>
  )
}

/** a loose, hand-drawn arrow; draw it pointing right and rotate it into place with CSS */
export function Arrow({ className = '', style, flip = false }: { className?: string; style?: CSSProperties; flip?: boolean }) {
  return (
    <svg
      className={`arrow ${className}`}
      style={style}
      viewBox="0 0 120 60"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={flip ? 'M6 14 C 34 52, 78 54, 110 30' : 'M6 46 C 34 8, 78 6, 110 30'} />
      <path d={flip ? 'M92 22 L 111 30 L 100 47' : 'M92 38 L 111 30 L 100 13'} />
    </svg>
  )
}
