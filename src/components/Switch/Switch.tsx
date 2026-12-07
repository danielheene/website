'use client'

import { HTMLAttributes, JSX, Ref, useState } from 'react'

import * as SwitchPrimitives from '@radix-ui/react-switch'
import { isFunction } from 'lodash-es'
import { ClassValue, cn } from 'tailwind-variants'

/**
 * A switch names itself through `aria-label` or `aria-labelledby`. Inside a control that already
 * is the switch (a button with `role="switch"`), render it `presentational`: a hidden indicator
 * that is not a control, so the button is announced and focused once.
 */
type SwitchLabelling =
  | { 'aria-label': string; 'aria-labelledby'?: never; presentational?: never }
  | { 'aria-labelledby': string; 'aria-label'?: never; presentational?: never }
  | { presentational: true; 'aria-label'?: never; 'aria-labelledby'?: never }

type SwitchProps = Omit<
  HTMLAttributes<HTMLElement>,
  'className' | 'aria-label' | 'aria-labelledby'
> &
  SwitchLabelling & {
    className?: ClassValue
    ref?: Ref<HTMLElement>
    checked?: boolean
    onCheckedChange?: (checked: boolean) => void
  }

export const Switch = ({
  className,
  ref,
  checked: checkedFromProps,
  onCheckedChange: onCheckedChangeFromProps,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  presentational,
  ...props
}: SwitchProps): JSX.Element => {
  const [localChecked, setLocalChecked] = useState(false)

  const checked = typeof checkedFromProps !== 'undefined' ? checkedFromProps : localChecked

  const setChecked = isFunction(onCheckedChangeFromProps)
    ? onCheckedChangeFromProps
    : setLocalChecked

  const state = checked ? 'checked' : 'unchecked'

  const trackClassName = cn([
    'peer inline-flex h-6 w-11 shrink-0 p-0',
    'cursor-pointer items-center rounded-full border-2 border-transparent transition-colors',
    'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none',
    'disabled:cursor-not-allowed disabled:opacity-50',
    'data-[state=checked]:bg-primary data-[state=unchecked]:bg-input',
    className,
  ])

  const thumbClassName = cn([
    'block size-5 rounded-full bg-background',
    'pointer-events-none shadow-lg ring-0',
    'transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0',
  ])

  // Radix makes its root a switch control even when hidden, so the indicator is plain markup
  if (presentational) {
    return (
      <span aria-hidden="true" className={trackClassName} data-state={state}>
        <span className={thumbClassName} data-state={state} />
      </span>
    )
  }

  return (
    <SwitchPrimitives.Root
      ref={ref as Ref<HTMLButtonElement>}
      className={trackClassName}
      checked={checked}
      onCheckedChange={setChecked}
      {...props}
      data-state={state}
      asChild
    >
      <span
        tabIndex={0}
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
      >
        <SwitchPrimitives.Thumb className={thumbClassName} data-state={state} asChild>
          <span />
        </SwitchPrimitives.Thumb>
      </span>
    </SwitchPrimitives.Root>
  )
}
