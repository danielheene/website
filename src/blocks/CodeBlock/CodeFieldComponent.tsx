'use client'

import { useEffect, useMemo, useRef } from 'react'
import { CodeFieldClientComponent } from 'payload'
import { CodeField, useFormFields } from '@payloadcms/ui'

import type * as MonacoApi from 'monaco-editor'
import type { editor } from 'monaco-editor'

import type { SupportedLanguage } from '@/lib/shiki'

import { toMonacoLanguage } from './monacoLanguage'

/**
 * Sync Monaco's language to the sibling `language` select field
 *
 * Payload's `code` field only takes a static `admin.language`, fixed at
 * mount. Reads the sibling field live via `useFormFields` and calls
 * `monaco.editor.setModelLanguage` on change, since `admin.language` only
 * resolves `defaultLanguage`, which doesn't react to later updates.
 */
export const CodeFieldComponent: CodeFieldClientComponent = (props) => {
  const { field, path, onMount } = props

  const languagePath = path.replace(/\.code$/, '.language')

  // SAFETY: the sibling language field is a select over SUPPORTED_LANGUAGES
  const siblingLanguage = useFormFields(([fields]) => fields?.[languagePath]?.value) as
    | SupportedLanguage
    | undefined

  const monacoLanguage = siblingLanguage ? toMonacoLanguage(siblingLanguage) : undefined

  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null)
  const monacoRef = useRef<typeof MonacoApi | null>(null)

  useEffect(() => {
    const currentEditor = editorRef.current
    const monaco = monacoRef.current
    const model = currentEditor?.getModel()

    if (!model || !monaco || !monacoLanguage) {
      return
    }

    monaco.editor.setModelLanguage(model, monacoLanguage)
  }, [monacoLanguage])

  const fieldWithResolvedLanguage = useMemo(
    () => ({
      ...field,
      admin: {
        ...field.admin,
        language: monacoLanguage ?? field.admin?.language,
      },
    }),
    [field, monacoLanguage],
  )

  return (
    <CodeField
      {...props}
      field={fieldWithResolvedLanguage}
      onMount={(mountedEditor, monaco) => {
        editorRef.current = mountedEditor
        // SAFETY: @monaco-editor/react hands over the monaco-editor namespace; its own `Monaco` type
        // points at a subpath monaco-editor no longer exports, so it resolves to any
        monacoRef.current = monaco as typeof MonacoApi
        onMount?.(mountedEditor, monaco)
      }}
    />
  )
}
