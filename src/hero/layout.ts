export const LOGO_ASPECT = 2100 / 451

/** Where the wordmark sits in the hero, in css px. Shared by the shader and the page copy. */
export function logoLayout(w: number, h: number) {
  const mobile = w < 700
  const logoW = mobile ? w * 0.88 : Math.min(w * 0.8, 1320, h * 0.3 * LOGO_ASPECT)
  const logoH = logoW / LOGO_ASPECT
  const cy = h * (mobile ? 0.4 : 0.43)
  return { logoW, logoH, cy }
}
