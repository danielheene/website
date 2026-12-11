'use client'

import { useCallback, useState } from 'react'
import { ConfirmationModal, toast, useFormFields } from '@payloadcms/ui'

import { formatDate } from 'date-fns'
import isNumber from 'lodash-es/isNumber'
import prettyMs from 'pretty-ms'
import { cn } from 'tailwind-variants'
import timestring from 'timestring'

import { enqueueScheduledGenerateResumeDocumentAction } from '@/lib/actions/enqueueGenerateResumeDocument'
import { extractErrorMessage } from '@/lib/extractErrorMessage'

import './EnqueueGenerateModal.styles.css'

export const ENQUEUE_GENERATE_MODAL_SLUG = 'enqueue-generate-resume-modal'

type Draft = {
  generateThrottle: string
  timeoutBetweenJobs: string
  maximumRetries: string
}

const formatDuration = (value: number | undefined): string =>
  value === undefined ? '0ms' : prettyMs(value)

/** `15m`, `4h 30m`, `90s` → milliseconds; `null` when the text isn't a duration. */
const parseDuration = (value: string): number | null => {
  try {
    return Math.round(timestring(value.trim() || '0ms', 'ms'))
  } catch {
    return null
  }
}

const parseRetries = (value: string): number | null => {
  const retries = Number(value)

  return Number.isInteger(retries) && retries >= 0 && retries <= 10 ? retries : null
}

type FieldProps = {
  id: string
  label: string
  value: string
  description: string
  invalid: boolean
  inputMode?: 'numeric'
  onChange: (value: string) => void
}

const Field = ({ id, label, value, description, invalid, inputMode, onChange }: FieldProps) => (
  <div className={cn('field-type', 'text', invalid && 'error')}>
    <label className="field-label" htmlFor={id}>
      {label}
    </label>
    <input
      className="form-input"
      id={id}
      inputMode={inputMode}
      type="text"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
    <div className="field-description">{description}</div>
  </div>
)

/**
 * Queues a generation scheduled like the hooks' run, with throttle, timeout and retries editable
 * for this run only. They start from the values in the form, so the saved settings stay as they are.
 */
export const EnqueueGenerateModal = () => {
  const generateThrottle = useFormFields(([fields]) => {
    const { value } = fields.generateThrottle ?? {}

    return isNumber(value) ? value : undefined
  })

  const timeoutBetweenJobs = useFormFields(([fields]) => {
    const { value } = fields.timeoutBetweenJobs ?? {}

    return isNumber(value) ? value : undefined
  })

  const maximumRetries = useFormFields(([fields]) => {
    const { value } = fields.maximumRetries ?? {}

    return isNumber(value) ? value : undefined
  })

  const [draft, setDraft] = useState<Draft | null>(null)

  // the form's values when the modal opens, not when the page loaded
  const current: Draft = draft ?? {
    generateThrottle: formatDuration(generateThrottle),
    timeoutBetweenJobs: formatDuration(timeoutBetweenJobs),
    maximumRetries: String(maximumRetries ?? 3),
  }

  const parsed = {
    generateThrottle: parseDuration(current.generateThrottle),
    timeoutBetweenJobs: parseDuration(current.timeoutBetweenJobs),
    maximumRetries: parseRetries(current.maximumRetries),
  }

  const update = (key: keyof Draft) => (value: string) =>
    setDraft({
      ...current,
      [key]: value,
    })

  const enqueue = useCallback(async () => {
    setDraft(null)

    if (
      parsed.generateThrottle === null ||
      parsed.timeoutBetweenJobs === null ||
      parsed.maximumRetries === null
    ) {
      toast.error('Enter durations like "15m" or "4h" and between 0 and 10 retries.')

      return
    }

    try {
      const { jobId, waitUntil } = await enqueueScheduledGenerateResumeDocumentAction({
        generateThrottle: parsed.generateThrottle,
        timeoutBetweenJobs: parsed.timeoutBetweenJobs,
        maximumRetries: parsed.maximumRetries,
      })

      toast.success('Resume generation queued', {
        description: `Job ${jobId} starts at ${formatDate(waitUntil, 'yyyy-MM-dd HH:mm')}. Progress and result are in Payload Jobs.`,
      })
    } catch (error) {
      toast.error(extractErrorMessage(error))
    }
  }, [parsed.generateThrottle, parsed.maximumRetries, parsed.timeoutBetweenJobs])

  return (
    <ConfirmationModal
      modalSlug={ENQUEUE_GENERATE_MODAL_SLUG}
      heading="Enqueue resume generation"
      body={
        <div className="enqueue-generate-modal">
          <p>
            Starts after the last run plus the timeout between jobs, then waits the throttle. The
            values apply to this run only.
          </p>
          <Field
            id="enqueue-generate-throttle"
            label="Generate Throttle"
            value={current.generateThrottle}
            description="Extra wait before the run, e.g. 15m."
            invalid={parsed.generateThrottle === null}
            onChange={update('generateThrottle')}
          />
          <Field
            id="enqueue-generate-timeout"
            label="Timeout Between Jobs"
            value={current.timeoutBetweenJobs}
            description="Minimum gap after the last run, e.g. 4h."
            invalid={parsed.timeoutBetweenJobs === null}
            onChange={update('timeoutBetweenJobs')}
          />
          <Field
            id="enqueue-generate-retries"
            label="Maximum Retries"
            value={current.maximumRetries}
            description="Attempts per step after a failure, 0 to 10."
            invalid={parsed.maximumRetries === null}
            inputMode="numeric"
            onChange={update('maximumRetries')}
          />
        </div>
      }
      confirmLabel="Enqueue"
      cancelLabel="Cancel"
      onCancel={() => setDraft(null)}
      onConfirm={enqueue}
    />
  )
}
