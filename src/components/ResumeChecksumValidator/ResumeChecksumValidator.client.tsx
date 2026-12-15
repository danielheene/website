'use client'

import { ChangeEvent, DragEvent, useCallback, useEffect, useId, useRef, useState } from 'react'
import Link from 'next/link'

import { sha256 } from 'hash-wasm'
import { cn } from 'tailwind-variants'

import { Banner } from '@/components/Banner'
import { Icon } from '@/components/Icon'
import { UmamiEvent } from '@/lib/umami/events'
import { track } from '@/lib/umami/track'
import { ResumeDocumentData } from '@/types/payload'

interface ChecksumSearchResult {
  doc: ResumeDocumentData
  newerVersions: number
}

interface ChecksumValidatorClientProps {
  searchChecksum: (checksum: string) => Promise<ChecksumSearchResult | null>
}

type FormState =
  | {
      state: 'INITIAL'
      result: null
    }
  | {
      state: 'LOADING'
      result: null
    }
  | {
      state: 'LOADED'
      result: ChecksumSearchResult | null
    }

type Input =
  | {
      type: 'FILE'
      value: File
    }
  | {
      type: 'HASH'
      value: string
    }

export const ResumeChecksumValidatorClient = ({ searchChecksum }: ChecksumValidatorClientProps) => {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  const [{ state, result }, setFormState] = useState<FormState>({
    state: 'INITIAL',
    result: null,
  })

  const [hoverActive, setHoverActive] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [inputLabel, setInputLabel] = useState<string | null>(null)

  const handleDragging = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setHoverActive(true)

    if (event.dataTransfer.items && event.dataTransfer.items.length > 0) {
      const [item] = Array.from(event.dataTransfer.items)

      if (item.kind === 'file' && item.type === 'application/pdf') {
        return setDragActive(true)
      }
    }

    return setDragActive(false)
  }, [])

  const handleDraggingEnd = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragActive(false)
    setHoverActive(false)
  }, [])

  const validateInput = useCallback(
    async (input: Input): Promise<void> => {
      if (input.type === 'FILE') {
        setInputLabel(input.value.name)
      }

      if (input.type === 'HASH') {
        setInputLabel(input.value)
      }

      setFormState({
        state: 'LOADING',
        result: null,
      })

      const hash = input.type === 'FILE' ? await sha256(await input.value.bytes()) : input.value

      const result = await searchChecksum(hash)

      setFormState({
        state: 'LOADED',
        result,
      })

      track(UmamiEvent.ResumeValidate, {
        checksum: hash,
        newerVersion: result?.newerVersions,
      })
    },
    [searchChecksum],
  )

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault()
      event.stopPropagation()

      const [file] = Array.from(event.dataTransfer.files).filter(
        ({ type }) => type === 'application/pdf',
      )

      if (file) {
        void validateInput({
          type: 'FILE',
          value: file,
        })
      }
    },
    [validateInput],
  )

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const [file] = Array.from(event.target.files ?? [])

      if (file) {
        void validateInput({
          type: 'FILE',
          value: file,
        })

        event.target.value = ''
      }
    },
    [validateInput],
  )

  const handlePaste = useCallback(
    (event: ClipboardEvent) => {
      const { clipboardData } = event

      if (clipboardData?.items && clipboardData.items.length > 0) {
        const [item] = Array.from(clipboardData.items)

        if (item.kind === 'file' && item.type === 'application/pdf') {
          const file = item.getAsFile()

          if (file) {
            void validateInput({
              type: 'FILE',
              value: file,
            })
          }
        }

        if (item.kind === 'string' && item.type === 'text/plain') {
          const [data] = clipboardData.getData('text/plain').match(/^[a-fA-F0-9]{64}$/) ?? []

          if (data) {
            void validateInput({
              type: 'HASH',
              value: data,
            })
          }
        }
      }
    },
    [validateInput],
  )

  useEffect(() => {
    window.addEventListener('paste', handlePaste)

    return () => {
      window.removeEventListener('paste', handlePaste)
    }
  }, [handlePaste])

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-32">
      {/* the drop zone; the label opens the file input for click users, the input takes focus */}
      <div
        className="self-start rounded-md has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring has-[input:focus-visible]:ring-offset-2 has-[input:focus-visible]:ring-offset-background"
        onPointerEnter={() => setHoverActive(true)}
        onPointerOver={() => setHoverActive(true)}
        onPointerLeave={() => setHoverActive(false)}
        onPointerOut={() => setHoverActive(false)}
        onDragStart={handleDragging}
        onDragEnter={handleDragging}
        onDragOver={handleDragging}
        onDragEnd={handleDraggingEnd}
        onDragLeave={handleDraggingEnd}
        onDrop={handleDrop}
      >
        <label
          htmlFor={id}
          className={cn([
            '[--dropzone-border-color:var(--color-border)]',
            '[--dropzone-text-color:var(--color-foreground)]',
            '[--dropzone-background-color:var(--color-transparent)]',
            hoverActive && [
              '[--dropzone-border-color:color-mix(in_oklch,var(--color-border),var(--color-foreground)_10%)]',
              '[--dropzone-text-color:var(--color-foreground)]',
              '[--dropzone-background-color:color-mix(in_oklch,var(--color-transparent),var(--color-foreground)_2%)]',
            ],
            dragActive && [
              '[--dropzone-border-color:var(--color-primary)]',
              '[--dropzone-text-color:var(--color-primary)]',
              '[--dropzone-background-color:color-mix(in_oklch,var(--color-transparent),var(--color-primary)_15%)]',
            ],
            'border-(--dropzone-border-color) bg-(--dropzone-background-color) text-(--dropzone-text-color)',
            'group relative flex cursor-pointer items-center rounded-md border-2 border-solid transition-colors',
            // a compact button below `md`, where nothing is dragged; a drop zone from `md` up
            'h-12 flex-row justify-start gap-3 px-4',
            'md:aspect-4-3 md:h-auto md:flex-col md:justify-center md:px-0 md:text-center',
          ])}
        >
          <Icon
            name={
              state === 'LOADING'
                ? 'material-symbols:progress-activity'
                : 'material-symbols:upload-file-outline'
            }
            className={cn([
              'shrink-0 text-xl text-muted-foreground transition-colors md:text-4xl',
              hoverActive && 'text-foreground',
              dragActive && 'text-primary',
              state === 'LOADING' && 'animate-spin',
            ])}
          />
          <div className="flex min-w-0 flex-col gap-1">
            <span className="truncate font-mono text-sm font-medium tracking-wide text-card-foreground uppercase">
              {state === 'LOADING' ? (
                'Checking checksum…'
              ) : (
                <>
                  <span className="md:hidden">Choose a resume PDF</span>
                  <span className="hidden md:inline">Drop a resume PDF here</span>
                </>
              )}
            </span>
            <span className="hidden text-xs text-muted-foreground md:block">
              {state === 'LOADING'
                ? inputLabel
                : 'or click to browse — the file itself never leaves your browser'}
            </span>
          </div>
        </label>
        <input
          id={id}
          type="file"
          accept="application/pdf"
          ref={inputRef}
          onChange={handleChange}
          // visually hidden, not `display: none`: it stays in the tab order
          className="sr-only"
        />
      </div>

      <div className="flex min-h-full flex-col gap-4 text-base text-foreground">
        <p>
          Every time a PDF file is generated, its SHA-256 checksum is also saved—think of it as a
          digital fingerprint. As soon as you drop a file into the drop zone or select it from the
          file selection menu, the system checks whether your file's fingerprint matches any of the
          known ones.
        </p>

        {state === 'LOADED' && result && result.newerVersions > 0 && (
          <Banner variant="warning">
            <span className="font-mono">{inputLabel}</span> is valid, but a newer version has since
            been generated.{' '}
            <Link href="/resume/latest" className="underline underline-offset-4">
              Get the latest version
            </Link>
            .
          </Banner>
        )}

        {state === 'LOADED' && result && result.newerVersions === 0 && (
          <Banner variant="success">
            <span className="font-mono">{inputLabel}</span> is valid and it's the latest available
            version.
          </Banner>
        )}

        {state === 'LOADED' && !result && (
          <Banner variant="error">
            <span className="font-mono">{inputLabel}</span> does not match any resume this site has
            generated. Treat it as untrusted.
          </Banner>
        )}

        <p className="mt-auto text-muted-foreground">
          <strong>Privacy Notice:</strong>
          <br />
          The SHA-256 checksum of the file you provide is generated directly in your browser. Only
          the checksum itself is then transmitted for verification. Neither the document itself is
          transmitted, nor does the checksum reveal any information about the document's content.
          For detailed information, please see the{' '}
          <Link href="/privacy-policy" className="underline underline-offset-4">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  )
}
