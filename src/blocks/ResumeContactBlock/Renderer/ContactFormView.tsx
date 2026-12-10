import { type FormHTMLAttributes, type JSX, type ReactNode, useId } from 'react'

import { cn } from 'tailwind-variants'

import { Button } from '@/components/Button'
import { Icon } from '@/components/Icon'

import type { ContactFormValues } from './contactFormSession'

export type ContactFormFieldErrors = Partial<Record<keyof ContactFormValues, string>>

export interface ContactFormViewProps {
  values: ContactFormValues
  onValueChange: (field: keyof ContactFormValues, value: string) => void
  /** Sending: the fields and the button lock until the answer arrives. */
  isPending?: boolean
  /** Sent: the fields stay filled but locked, under the success overlay. */
  isSent?: boolean
  /** Starts over with an empty form. */
  onReset?: () => void
  fieldErrors?: ContactFormFieldErrors
  /** A server error not tied to a field. */
  errorMessage?: string
  action?: FormHTMLAttributes<HTMLFormElement>['action']
  onSubmit?: FormHTMLAttributes<HTMLFormElement>['onSubmit']
}

// underlined fields, the label sitting above the value inside the same row
const inputStyles = cn([
  'w-full rounded border-2 border-border bg-transparent p-2',
  'text-base placeholder:text-muted-foreground',
  'transition-colors outline-none',
  'focus-visible:border-primary aria-invalid:border-destructive',
  'disabled:cursor-not-allowed disabled:opacity-60',
])

/** The contact form's markup and states, free of the server action and the session storage. */
export const ContactFormView = ({
  values,
  onValueChange,
  isPending = false,
  isSent = false,
  onReset,
  fieldErrors,
  errorMessage,
  action,
  onSubmit,
}: ContactFormViewProps): JSX.Element => {
  const nameId = useId()
  const emailId = useId()
  const messageId = useId()
  const companyId = useId()
  const statusId = useId()

  const isLocked = isPending || isSent

  return (
    <div className="relative">
      <form
        action={action}
        onSubmit={onSubmit}
        noValidate
        aria-describedby={isSent ? statusId : undefined}
        className="grid grid-cols-2 gap-4 text-left"
      >
        <Field className="col-span-2 sm:col-span-1">
          <FieldLabel htmlFor={nameId}>Name*</FieldLabel>
          <input
            id={nameId}
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={200}
            value={values.name}
            onChange={(event) => onValueChange('name', event.target.value)}
            disabled={isLocked}
            aria-invalid={Boolean(fieldErrors?.name)}
            aria-describedby={fieldErrors?.name ? `${nameId}-error` : undefined}
            className={inputStyles}
          />
          <FieldError id={`${nameId}-error`}>{fieldErrors?.name}</FieldError>
        </Field>

        <Field className="col-span-2 sm:col-span-1">
          <FieldLabel htmlFor={emailId}>Email*</FieldLabel>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={320}
            value={values.email}
            onChange={(event) => onValueChange('email', event.target.value)}
            disabled={isLocked}
            aria-invalid={Boolean(fieldErrors?.email)}
            aria-describedby={fieldErrors?.email ? `${emailId}-error` : undefined}
            className={inputStyles}
          />
          <FieldError id={`${emailId}-error`}>{fieldErrors?.email}</FieldError>
        </Field>

        <Field className="col-span-2">
          <FieldLabel htmlFor={messageId}>Message*</FieldLabel>
          <textarea
            id={messageId}
            name="message"
            rows={6}
            required
            maxLength={5000}
            value={values.message}
            onChange={(event) => onValueChange('message', event.target.value)}
            disabled={isLocked}
            aria-invalid={Boolean(fieldErrors?.message)}
            aria-describedby={fieldErrors?.message ? `${messageId}-error` : undefined}
            className={cn(inputStyles, 'resize-y')}
          />
          <FieldError id={`${messageId}-error`}>{fieldErrors?.message}</FieldError>
        </Field>

        {/*
          Honeypot: hidden from sighted and keyboard users via CSS + tabIndex,
          and out of the accessibility tree via aria-hidden, but still present
          for naive bots that fill in every input they find. Any value here
          makes submitContactForm silently no-op.
        */}
        <div aria-hidden="true" className="absolute top-auto left-[-9999px] size-0 overflow-hidden">
          <label htmlFor={companyId}>Company</label>
          <input id={companyId} name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="col-span-2 mt-4 flex flex-col items-start gap-3">
          <Button
            type="submit"
            variant="default"
            size="lg"
            startIcon="mdi:subdirectory-arrow-right"
            disabled={isLocked}
          >
            {isPending ? 'Sending…' : 'Get in touch'}
          </Button>

          {errorMessage && !isSent && (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage}
            </p>
          )}
        </div>
      </form>

      {isSent && (
        // light enough that the sent values stay readable behind the card
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded bg-background/40 p-4">
          <div
            className={cn([
              'flex flex-col items-center gap-4 p-6 text-center',
              'rounded-lg border border-border bg-card text-card-foreground shadow-lg',
            ])}
          >
            <Icon name="mdi:check-circle-outline" className="size-10 text-primary" aria-hidden />
            <output id={statusId} className="flex flex-col gap-1">
              <span className="font-mono text-lg font-medium">Message sent</span>
              <span className="text-sm text-muted-foreground">
                Thanks for reaching out, I&apos;ll get back to you soon.
              </span>
            </output>
            {onReset && (
              <Button variant="outline" startIcon="mdi:reload" onClick={onReset}>
                Write another message
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

type FieldProps = {
  className?: string
  children: ReactNode
}

export const Field = ({ children, className }: FieldProps): JSX.Element => (
  <div className={cn(['group/field flex flex-col', className])}>{children}</div>
)

type FieldLabelProps = {
  children: ReactNode
  htmlFor: string
}

export const FieldLabel = ({ children, htmlFor }: FieldLabelProps): JSX.Element => (
  <label
    htmlFor={htmlFor}
    className={cn([
      'z-3 mr-auto mb-[-0.5lh] ml-2.5 px-1.5',
      'font-mono text-xs leading-none tracking-wide uppercase',
      'bg-background text-muted-foreground transition-colors group-focus-within:text-primary',
    ])}
  >
    {children}
  </label>
)

const FieldError = ({ id, children }: { id: string; children?: string }) =>
  children ? (
    <p id={id} className="text-sm text-destructive">
      {children}
    </p>
  ) : null
