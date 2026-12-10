import type { CSSProperties, JSX, SVGProps } from 'react'

import { cn } from 'tailwind-variants'

/** Liniqo's palette slots, each read by the artwork as a `--hl-*` CSS variable with a default. */
export type LiniqoColors = {
  accent?: string
  accentTint?: string
  ink?: string
  graphite?: string
  mute?: string
  grid?: string
  surface0?: string
  surface1?: string
  surface2?: string
  surface3?: string
}

export type LiniqoIllustrationProps = Omit<SVGProps<SVGSVGElement>, 'children'> &
  LiniqoColors & {
    /** Accessible label. Pass `''` to hide the illustration from screen readers. */
    label?: string
    /** `draw`: lines draw themselves in. `float`: draws in, then floats. Off with reduced motion. */
    animation?: LiniqoAnimation
  }

export type LiniqoAnimation = 'none' | 'draw' | 'float'

/** The artwork's extent in Liniqo's 1000×1000 canvas: `[x, y, width, height]`. */
export type LiniqoBounds = [x: number, y: number, width: number, height: number]

// how far `float` lifts the figure, in canvas units; the viewBox grows by it at the top
const FLOAT_LIFT = 16

// Liniqo's own timing: the decor fades in at 0s, the parts follow from 0.233s, 0.16s apart
const FIRST_PART_DELAY = 0.233
const PART_DELAY_STEP = 0.16

const COLOR_VARIABLES = {
  accent: '--hl-accent',
  accentTint: '--hl-accent-tint',
  ink: '--hl-ink',
  graphite: '--hl-graphite',
  mute: '--hl-mute',
  grid: '--hl-grid',
  surface0: '--hl-surface-0',
  surface1: '--hl-surface-1',
  surface2: '--hl-surface-2',
  surface3: '--hl-surface-3',
} as const satisfies Record<keyof LiniqoColors, `--hl-${string}`>

const PALETTE: [slot: string, variable: string, fallback: string][] = [
  ['ink', '--hl-ink', '#5a5a64'],
  ['graphite', '--hl-graphite', '#8a8a94'],
  ['mute', '--hl-mute', '#b6b6be'],
  ['grid', '--hl-grid', '#d4d4da'],
  ['surface-3', '--hl-surface-3', '#dcdce1'],
  ['surface-2', '--hl-surface-2', '#e6e6ea'],
  ['surface-1', '--hl-surface-1', '#f2f2f4'],
  ['surface-0', '--hl-surface-0', '#ffffff'],
  ['accent', '--hl-accent', '#3a57ff'],
  ['accent-tint', '--hl-accent-tint', '#ebeeff'],
]

// scoped to the class so the artwork's short class names never style anything else on the page
const STYLE = PALETTE.map(
  ([slot, variable, fallback]) =>
    `.liniqo-illustration .f-${slot}{fill:var(${variable},${fallback})}` +
    `.liniqo-illustration .s-${slot}{stroke:var(${variable},${fallback})}`,
).join('')

const ANIMATION_STYLE =
  '@keyframes hl-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}' +
  '@keyframes hl-fade{from{opacity:0}to{opacity:var(--o,1)}}' +
  '@keyframes hl-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-' +
  FLOAT_LIFT +
  'px)}}' +
  '.liniqo-illustration .hl-d{stroke-dasharray:1;stroke-dashoffset:1;animation:hl-draw .6s ease-out var(--d) both,hl-fade .3s ease-out var(--d) both}' +
  '.liniqo-illustration .hl-a{animation:hl-fade .33s ease-out var(--d) both}' +
  '.liniqo-illustration .hl-float{animation:hl-float 2.8s ease-in-out 1.2s infinite}' +
  '@media (prefers-reduced-motion:reduce){' +
  '.liniqo-illustration .hl-d,.liniqo-illustration .hl-a{animation:none;stroke-dasharray:none;stroke-dashoffset:0}' +
  '.liniqo-illustration .hl-float{animation:none}}'

/**
 * Adds Liniqo's animation markup to the artwork: filled shapes and the decor fade in, bare lines
 * draw in (`pathLength="1"`), each with its own delay; `float` wraps the parts, not the decor.
 */
const animateArt = (art: string, animation: LiniqoAnimation): string => {
  if (animation === 'none') return art

  const paths = art.match(/<path [^>]*\/>/g) ?? []
  const open = art.slice(0, art.indexOf('<path'))
  let partIndex = 0
  let decor = ''
  let parts = ''

  for (const path of paths) {
    const isDecor = path.includes('data-role="decor"')
    const isFilled = /class="[^"]*\bf-/.test(path)
    const delay = isDecor ? 0 : FIRST_PART_DELAY + PART_DELAY_STEP * partIndex++

    const animated = path
      .replace(/class="([^"]*)"/, `class="$1 ${isDecor || isFilled ? 'hl-a' : 'hl-d'}"`)
      .replace(
        /\/>$/,
        `${isDecor || isFilled ? '' : ' pathLength="1"'} style="--d:${delay.toFixed(3)}s"/>`,
      )

    if (isDecor) {
      decor += animated
    } else {
      parts += animated
    }
  }

  const body = animation === 'float' ? `<g class="hl-float">${parts}</g>` : parts

  return `${open}${decor}${body}</g>`
}

/** Renders a Liniqo artwork (liniqo.com): the `<g>` content of its SVG, cropped to `bounds`. */
export const LiniqoIllustration = ({
  art,
  bounds: [x, y, width, height],
  label,
  animation = 'none',
  className,
  style,
  accent,
  accentTint,
  ink,
  graphite,
  mute,
  grid,
  surface0,
  surface1,
  surface2,
  surface3,
  ...props
}: LiniqoIllustrationProps & { art: string; bounds: LiniqoBounds }): JSX.Element => {
  const colors: LiniqoColors = {
    accent,
    accentTint,
    ink,
    graphite,
    mute,
    grid,
    surface0,
    surface1,
    surface2,
    surface3,
  }

  const colorStyle = Object.fromEntries(
    // SAFETY: COLOR_VARIABLES satisfies Record<keyof LiniqoColors, …>, so its keys are exactly those
    (Object.keys(COLOR_VARIABLES) as (keyof LiniqoColors)[])
      .filter((slot) => colors[slot])
      .map((slot) => [COLOR_VARIABLES[slot], colors[slot]]),
  )

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={
        animation === 'float'
          ? `${x} ${y - FLOAT_LIFT} ${width} ${height + FLOAT_LIFT}`
          : `${x} ${y} ${width} ${height}`
      }
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn('liniqo-illustration h-auto w-full', className)}
      // SAFETY: the keys are CSS custom properties, which CSSProperties does not list
      style={{ ...(colorStyle as CSSProperties), ...style }}
      {...props}
      // nosemgrep: react-dangerouslysetinnerhtml -- static Liniqo artwork constants from this repo, no user input
      dangerouslySetInnerHTML={{
        __html: `<style>${animation === 'none' ? STYLE : STYLE + ANIMATION_STYLE}</style>${animateArt(art, animation)}`,
      }}
    />
  )
}
