import type { FunctionComponent } from 'react'

import { ResetWrapper } from 'storybook/internal/components'

// literal class names, so Tailwind generates every step
const STEPS = [
  ['xs', 'text-xs', '0.75rem', '1rem'],
  ['sm', 'text-sm', '0.875rem', '1.25rem'],
  ['base', 'text-base', '1rem', '1.5rem'],
  ['lg', 'text-lg', '1.125rem', '1.75rem'],
  ['xl', 'text-xl', '1.25rem', '1.75rem'],
  ['2xl', 'text-2xl', '1.5rem', '2rem'],
  ['3xl', 'text-3xl', '1.875rem', '2.25rem'],
  ['4xl', 'text-4xl', '2.25rem', '2.5rem'],
  ['5xl', 'text-5xl', '3rem', '1'],
  ['6xl', 'text-6xl', '3.75rem', '1'],
  ['7xl', 'text-7xl', '4.5rem', '1'],
  ['8xl', 'text-8xl', '6.1rem', '1'],
  ['9xl', 'text-9xl', '8rem', '1'],
] as const

/** Each step of the type scale with its size and line height. */
export const TextScale: FunctionComponent = () => (
  <ResetWrapper>
    <ul className="sb-unstyled my-6 flex flex-col gap-4 overflow-hidden">
      {STEPS.map(([name, className, size, lineHeight]) => (
        <li key={name} className="grid grid-cols-[9rem_1fr] items-baseline gap-4">
          <span className="font-mono text-xs text-muted-foreground">
            <span className="font-bold text-foreground">{name}</span> {size} / {lineHeight}
          </span>
          <span className={`${className} truncate font-sans text-foreground`}>Resume engine</span>
        </li>
      ))}
    </ul>
  </ResetWrapper>
)
