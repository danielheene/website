'use client'

import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from 'react'

import { type ContactFormState, submitContactForm } from '@/lib/actions/submitContactForm'
import { UmamiEvent } from '@/lib/umami/events'
import { track } from '@/lib/umami/track'

import {
  type ContactFormValues,
  EMPTY_CONTACT_FORM_VALUES,
  sentContactFormStore,
} from './contactFormSession'
import { ContactFormView } from './ContactFormView'

const initialState: ContactFormState = {
  status: 'idle',
}

/**
 * The contact form wired to `submitContactForm`. A sent message stays on screen, filled in and
 * locked under a success overlay, for the rest of the browser session.
 */
export const ContactForm = () => {
  const [state, formAction, isPending] = useActionState(submitContactForm, initialState)
  const [values, setValues] = useState<ContactFormValues>(EMPTY_CONTACT_FORM_VALUES)

  const sent = useSyncExternalStore(
    sentContactFormStore.subscribe,
    sentContactFormStore.getSnapshot,
    sentContactFormStore.getServerSnapshot,
  )

  // the values at the moment of sending: the answer arrives after the submit event
  const submittedValues = useRef<ContactFormValues>(EMPTY_CONTACT_FORM_VALUES)

  // every submission returns a new state object, so repeated errors count too
  useEffect(() => {
    if (state.status === 'idle') return

    if (state.status === 'success') sentContactFormStore.markSent(submittedValues.current)

    track(UmamiEvent.ContactForm, {
      status: state.status,
      ...(state.status === 'error' && { reason: state.fieldErrors ? 'validation' : 'server' }),
    })
  }, [state])

  const reset = () => {
    sentContactFormStore.clear()
    setValues(EMPTY_CONTACT_FORM_VALUES)
  }

  const isSent = sent !== null
  const showErrors = state.status === 'error' && !isSent

  return (
    <ContactFormView
      action={formAction}
      onSubmit={() => {
        submittedValues.current = values
      }}
      values={sent?.values ?? values}
      onValueChange={(field, value) => setValues((current) => ({ ...current, [field]: value }))}
      isPending={isPending}
      isSent={isSent}
      onReset={reset}
      fieldErrors={showErrors ? state.fieldErrors : undefined}
      errorMessage={showErrors && !state.fieldErrors ? state.message : undefined}
    />
  )
}
