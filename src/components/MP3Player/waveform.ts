// in rem, so the bars follow the root font size beyond 1920px; rounded to whole px when measured
export const BAR_WIDTH_REM = 0.1875
export const BAR_GAP_REM = 0.3125

// rendered until the waveform is measured, so server and first client render agree
export const DEFAULT_BAR_COUNT = 32

const MIN_BAR_COUNT = 8

// a silent stretch still shows as a dot rather than disappearing
const MIN_PEAK = 0.12

/** Bar width and gap in whole px, so every bar and every gap renders at the same size. */
export const barMetrics = (remPx: number) => ({
  bar: Math.max(2, Math.round(BAR_WIDTH_REM * remPx)),
  gap: Math.max(2, Math.round(BAR_GAP_REM * remPx)),
})

/** How many bars of `bar` px with `gap` px between them fit in `width` px. */
export const fitBarCount = (width: number, bar: number, gap: number): number =>
  Math.max(MIN_BAR_COUNT, Math.floor((width + gap) / (bar + gap)))

/**
 * Fits `peaks` (0–1) to `count` bars: merges neighbours down to `count`, keeping the loudest, or
 * repeats them when there are fewer peaks than bars.
 */
export const fitPeaks = (peaks: number[], count: number): number[] => {
  if (peaks.length === 0 || count <= 0) return []

  return Array.from({ length: count }, (_, index) => {
    const start = Math.floor((index * peaks.length) / count)
    const end = Math.max(Math.floor(((index + 1) * peaks.length) / count), start + 1)

    return Math.max(MIN_PEAK, Math.min(1, Math.max(...peaks.slice(start, end))))
  })
}

const hashString = (value: string): number => {
  let hash = 2166136261

  for (const char of value) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  }

  return hash >>> 0
}

// noise in [0, 1) from integer math only: `Math.sin` may differ in its last bits between Node and
// the browser, which the bar heights would turn into a hydration mismatch
const noise = (seed: number, index: number): number =>
  (hashString(`${seed}:${index}`) % 10_000) / 10_000

// the stand-in envelope's own float math, cut to a precision every engine agrees on
const roundPeak = (value: number): number => Math.round(value * 1000) / 1000

/**
 * A speech-like stand-in waveform for audio without measured peaks, seeded by `seed` (the audio
 * URL) so each file keeps its own shape. Bar `i` is the same whatever `count` is, so resizing only
 * adds or drops bars at the end.
 */
export const placeholderPeaks = (seed: string, count: number): number[] => {
  const hash = hashString(seed) % 1000

  return Array.from({ length: count }, (_, index) => {
    const envelope = 0.75 + 0.25 * Math.sin(index / 3.2 + hash)

    return roundPeak(Math.max(MIN_PEAK, (0.4 + 0.6 * noise(hash, index)) * envelope))
  })
}
