import { LOGO_INLINE } from '@/components/Logo/logoPaths'

// `--primary`, oklch(0.462 0.282 266.79): Takumi needs it as plain sRGB.
export const PRIMARY = '#1d27f2'

export const SANS = 'PP Supply Sans'
export const FRAMA = 'PP Frama'
export const MONO = 'PP Supply Mono'

/** The fonts a card uses, by their path under `public/`: Node reads them, Storybook fetches them. */
export const OG_FONTS = [
  { name: SANS, path: 'fonts/pp-supply-sans/pp-supply-sans-500.ttf', weight: 500 },
  { name: MONO, path: 'fonts/pp-supply-mono/pp-supply-mono-400.ttf', weight: 400 },
  { name: FRAMA, path: 'fonts/pp-frama/pp-frama-400-normal.ttf', weight: 400 },
] as const

export const LOGO_SRC = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO_INLINE.width} ${LOGO_INLINE.height}" fill="#fff"><path d="${LOGO_INLINE.bar}"/><path d="${LOGO_INLINE.mark}"/></svg>`,
)}`

export const LOGO_HEIGHT = 36

// Long titles step down so they still fit in three lines; beside an image the column is narrower.
export const titleSize = (title: string, narrow = false) => {
  const scale = narrow ? 0.85 : 1

  if (title.length <= 32) return Math.round(68 * scale)

  if (title.length <= 64) return Math.round(56 * scale)

  return Math.round(46 * scale)
}
