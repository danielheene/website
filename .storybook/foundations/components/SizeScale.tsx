import type { FunctionComponent } from 'react'

import { ResetWrapper } from 'storybook/internal/components'

type Step = [name: string, rem: string, px: string]

/** A size scale as bars drawn at their real width, capped at the docs column. */
export const SizeScale: FunctionComponent<{ prefix: string; steps: Step[] }> = ({
  prefix,
  steps,
}) => (
  <ResetWrapper>
    <ul className="sb-unstyled my-6 flex flex-col gap-2">
      {steps.map(([name, rem, px]) => (
        <li key={name} className="grid grid-cols-[8rem_1fr] items-center gap-4">
          <span className="font-mono text-xs text-foreground">
            <span className="font-bold">{name}</span>
            <span className="text-muted-foreground">
              {' '}
              {rem} · {px}
            </span>
          </span>
          <span
            title={`--${prefix}-${name}: ${rem}`}
            className="block h-4 max-w-full rounded-xs bg-primary"
            style={{ width: rem }}
          />
        </li>
      ))}
    </ul>
  </ResetWrapper>
)
