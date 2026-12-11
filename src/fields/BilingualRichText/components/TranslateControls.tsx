'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { UIFieldClientComponent, UIFieldClientProps } from 'payload'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import {
  ConfirmationModal,
  fieldBaseClass,
  toast,
  useDocumentInfo,
  useField,
  useForm,
  useModal,
} from '@payloadcms/ui'

import { set } from 'lodash-es'
import { cn } from 'tailwind-variants'

import { Button } from '@/components/Button'
import { useServerSentEvents } from '@/components/hooks/use-server-sent-events'
import { Icon } from '@/components/Icon'
import { enqueueBilingualTranslation } from '@/lib/actions/enqueueBilingualTranslation'
import { extractErrorMessage } from '@/lib/extractErrorMessage'
import { isEmptyValue } from '@/lib/lexical/isEmptyValue'
import type { AutoTranslateBilingualFieldProgress } from '@/lib/sse/channels'
import { bilingualTranslateChannel } from '@/lib/sse/channels'
import {
  BilingualLanguageLabel,
  BilingualLanguageMap,
  type BilingualLanguage,
} from '@/types/bilingualLanguage'

/** Swaps the last path segment for `name`, e.g. `task.controls` -> `task.en`. */
const siblingPath = (path: string, name: string): string => {
  const segments = path.split('.')
  segments[segments.length - 1] = name

  return segments.join('.')
}

/** Drops the last path segment, e.g. `task.controls` -> `task` — the path of
 * the BilingualRichTextField group itself, which is what the background job
 * needs to locate `en`/`de` inside the saved document. */
const groupPath = (path: string): string => {
  const segments = path.split('.')
  segments.pop()

  return segments.join('.')
}

type SkippedReason = Extract<
  AutoTranslateBilingualFieldProgress,
  {
    status: 'skipped'
  }
>['reason']

const SKIP_TOAST_MESSAGE: Record<SkippedReason, string> = {
  'no-doc-id': 'Save the document before translating.',
  'target-already-populated': 'That field was already filled in — nothing to do.',
  'empty-translation':
    'Translation returned an empty result — the source content may not contain translatable text.',
}

type TranslateControlsProps = {
  layout?: 'row' | 'column'
} & UIFieldClientProps

export const TranslateControls: UIFieldClientComponent = ({
  path,
  layout,
}: TranslateControlsProps) => {
  const { value: enValue } = useField<SerializedEditorState>({
    path: siblingPath(path, 'en'),
  })

  const { value: deValue } = useField<SerializedEditorState>({
    path: siblingPath(path, 'de'),
  })

  const { id: docId, collectionSlug, lastUpdateTime } = useDocumentInfo()
  const { openModal } = useModal()
  const { getData, reset } = useForm()

  const [isTranslatingToDe, setIsTranslatingToDe] = useState(false)
  const [isTranslatingToEn, setIsTranslatingToEn] = useState(false)
  const [jobIdToDe, setJobIdToDe] = useState<string | null>(null)
  const [jobIdToEn, setJobIdToEn] = useState<string | null>(null)

  /** Queues the background translation and immediately triggers it to run,
   * then starts tracking its job id so the SSE effects below pick it up. */
  const runTranslate = useCallback(
    async (
      source: BilingualLanguage,
      target: BilingualLanguage,
      sourceValue: SerializedEditorState | undefined,
      setIsTranslating: (value: boolean) => void,
      setJobId: (value: string | null) => void,
    ) => {
      if (!sourceValue || isEmptyValue(sourceValue)) return

      setIsTranslating(true)
      const title = `Translating ${BilingualLanguageLabel[source]} to ${BilingualLanguageLabel[target]}`

      try {
        const { jobId } = await enqueueBilingualTranslation({
          collectionSlug: collectionSlug ?? '',
          docId: docId === undefined || docId === null ? undefined : String(docId),
          path: groupPath(path),
          sourceLanguage: source,
          targetLanguage: target,
          sourceValue,
        })

        setJobId(jobId)
        toast.loading(title, {
          id: jobId,
          description: 'Queued…',
        })
      } catch (error) {
        setIsTranslating(false)
        toast.error(extractErrorMessage(error))
      }
    },
    [collectionSlug, docId, path],
  )

  const translate = useCallback(
    (
      source: BilingualLanguage,
      target: BilingualLanguage,
      sourceValue: SerializedEditorState | undefined,
      targetValue: SerializedEditorState | undefined,
      setIsTranslating: (value: boolean) => void,
      setJobId: (value: string | null) => void,
      confirmModalSlug: string,
    ) => {
      if (!sourceValue || isEmptyValue(sourceValue)) return

      if (!isEmptyValue(targetValue)) {
        openModal(confirmModalSlug)

        return
      }

      void runTranslate(source, target, sourceValue, setIsTranslating, setJobId)
    },
    [openModal, runTranslate],
  )

  /**
   * Writes the translated value into the target field and re-syncs the
   * mounted Lexical editor with it.
   *
   * `useField`'s `setValue` alone is not enough here: `RichTextField` only
   * re-initializes its Lexical editor instance when `initialValue` changes
   * (see `@payloadcms/richtext-lexical`'s `Field.js`), and `setValue` only
   * ever changes the live `value`, not `initialValue` — so a plain
   * `setValue` call would update Payload's form state invisibly while the
   * on-screen editor kept showing its old (empty) content. `reset(data)`
   * round-trips through `getFormState` and dispatches `REPLACE_STATE`,
   * which *does* land as a fresh `initialValue`, so the editor actually
   * re-renders with the new content.
   */
  const applyTranslation = useCallback(
    async (targetFieldPath: string, translated: SerializedEditorState) => {
      const nextData = set(
        {
          ...getData(),
        },
        targetFieldPath,
        translated,
      )

      await reset(nextData)
    },
    [getData, reset],
  )

  /** Builds the SSE `onMessage` handler for one direction: keeps the toast
   * (matched by job id) live as progress comes in, applies the result on
   * success, and releases the translating/job-id state on every outcome. */
  const handleProgress = useCallback(
    (
      target: BilingualLanguage,
      targetFieldPath: string,
      setIsTranslating: (value: boolean) => void,
      setJobId: (value: string | null) => void,
      jobId: string,
    ) =>
      (data: AutoTranslateBilingualFieldProgress) => {
        switch (data.status) {
          case 'progress':
            toast.loading(`Translating to ${BilingualLanguageLabel[target]}`, {
              id: jobId,
              description: data.message,
            })

            return
          case 'success':
            void applyTranslation(targetFieldPath, data.translated)
            toast.success(`Translated to ${BilingualLanguageLabel[target]}`, {
              id: jobId,
            })
            setIsTranslating(false)
            setJobId(null)

            return
          case 'skipped':
            toast.error(SKIP_TOAST_MESSAGE[data.reason], {
              id: jobId,
            })
            setIsTranslating(false)
            setJobId(null)

            return
          case 'error':
            toast.error(data.message, {
              id: jobId,
            })
            setIsTranslating(false)
            setJobId(null)
        }
      },
    [applyTranslation],
  )

  /**
   * `lastUpdateTime` changes exactly when a save completes. If that save
   * left one side populated and the other still empty, translate it right
   * away — the same `runTranslate` a manual button click uses — instead of
   * only finding out on the next page load that `enqueueAutoTranslate` (the
   * group field's own `afterChange` hook, which stays in place as a
   * fallback for saves made outside this component, e.g. the API or a
   * migration) backfilled it server-side. Both paths queue the same task
   * under the same concurrency key (see `autoTranslateBilingualField.ts`),
   * so if the hook's job is still in flight when this fires, this one
   * supersedes it rather than the two racing independently.
   */
  const lastCheckedUpdateTime = useRef<number | null>(null)

  useEffect(() => {
    if (lastUpdateTime === lastCheckedUpdateTime.current) return
    lastCheckedUpdateTime.current = lastUpdateTime

    if (isEmptyValue(enValue) && !isEmptyValue(deValue) && !isTranslatingToEn && !jobIdToEn) {
      void runTranslate(
        BilingualLanguageMap.German,
        BilingualLanguageMap.English,
        deValue,
        setIsTranslatingToEn,
        setJobIdToEn,
      )
    }

    if (isEmptyValue(deValue) && !isEmptyValue(enValue) && !isTranslatingToDe && !jobIdToDe) {
      void runTranslate(
        BilingualLanguageMap.English,
        BilingualLanguageMap.German,
        enValue,
        setIsTranslatingToDe,
        setJobIdToDe,
      )
    }
  }, [
    lastUpdateTime,
    deValue,
    enValue,
    isTranslatingToDe,
    isTranslatingToEn,
    jobIdToDe,
    jobIdToEn,
    runTranslate,
  ])

  useServerSentEvents<AutoTranslateBilingualFieldProgress>({
    channel: jobIdToDe ? bilingualTranslateChannel(jobIdToDe) : '',
    enabled: Boolean(jobIdToDe),
    onMessage: jobIdToDe
      ? handleProgress(
          BilingualLanguageMap.German,
          siblingPath(path, 'de'),
          setIsTranslatingToDe,
          setJobIdToDe,
          jobIdToDe,
        )
      : undefined,
  })

  useServerSentEvents<AutoTranslateBilingualFieldProgress>({
    channel: jobIdToEn ? bilingualTranslateChannel(jobIdToEn) : '',
    enabled: Boolean(jobIdToEn),
    onMessage: jobIdToEn
      ? handleProgress(
          BilingualLanguageMap.English,
          siblingPath(path, 'en'),
          setIsTranslatingToEn,
          setJobIdToEn,
          jobIdToEn,
        )
      : undefined,
  })

  const confirmEnToDeSlug = `${path}-confirm-en-de`
  const confirmDeToEnSlug = `${path}-confirm-de-en`

  return (
    <div
      className={cn([
        fieldBaseClass,
        'bilingual-rich-text-translate-controls',
        'flex flex-row items-center justify-center gap-1.5 py-[25px]',
        layout === 'row' && 'md:flex-col md:pb-0',
      ])}
    >
      <Button
        type="button"
        size="icon-sm"
        variant="secondary"
        className="shrink grow basis-1/2"
        aria-label={`Translate ${BilingualLanguageLabel[BilingualLanguageMap.English]} to ${BilingualLanguageLabel[BilingualLanguageMap.German]}`}
        disabled={isEmptyValue(enValue) || isTranslatingToDe}
        onClick={() =>
          translate(
            BilingualLanguageMap.English,
            BilingualLanguageMap.German,
            enValue,
            deValue,
            setIsTranslatingToDe,
            setJobIdToDe,
            confirmEnToDeSlug,
          )
        }
      >
        <Icon name="material-symbols:arrow-right-alt-rounded" />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="secondary"
        className="shrink grow basis-1/2"
        aria-label={`Translate ${BilingualLanguageLabel[BilingualLanguageMap.German]} to ${BilingualLanguageLabel[BilingualLanguageMap.English]}`}
        disabled={isEmptyValue(deValue) || isTranslatingToEn}
        onClick={() =>
          translate(
            BilingualLanguageMap.German,
            BilingualLanguageMap.English,
            deValue,
            enValue,
            setIsTranslatingToEn,
            setJobIdToEn,
            confirmDeToEnSlug,
          )
        }
      >
        <Icon name="material-symbols:arrow-left-alt-rounded" />
      </Button>

      <ConfirmationModal
        modalSlug={confirmEnToDeSlug}
        heading={`Replace ${BilingualLanguageLabel[BilingualLanguageMap.German]} content?`}
        body={`Replace the ${BilingualLanguageLabel[BilingualLanguageMap.German]} content with a translation from ${BilingualLanguageLabel[BilingualLanguageMap.English]}?`}
        confirmLabel="Replace"
        cancelLabel="Cancel"
        onConfirm={() =>
          runTranslate(
            BilingualLanguageMap.English,
            BilingualLanguageMap.German,
            enValue,
            setIsTranslatingToDe,
            setJobIdToDe,
          )
        }
      />
      <ConfirmationModal
        modalSlug={confirmDeToEnSlug}
        heading={`Replace ${BilingualLanguageLabel[BilingualLanguageMap.English]} content?`}
        body={`Replace the ${BilingualLanguageLabel[BilingualLanguageMap.English]} content with a translation from ${BilingualLanguageLabel[BilingualLanguageMap.German]}?`}
        confirmLabel="Replace"
        cancelLabel="Cancel"
        onConfirm={() =>
          runTranslate(
            BilingualLanguageMap.German,
            BilingualLanguageMap.English,
            deValue,
            setIsTranslatingToEn,
            setJobIdToEn,
          )
        }
      />
    </div>
  )
}

export default TranslateControls
