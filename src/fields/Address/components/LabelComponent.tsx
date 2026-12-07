'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { GroupFieldLabelClientComponent } from 'payload'
import { usePreferences } from '@payloadcms/ui'

import { isString } from 'lodash-es'

import {
  eventName,
  generateFieldId,
  generatePreferenceKey,
} from '@/fields/Address/components/_shared'
import { LanguageToggle } from '@/fields/Address/components/LanguageToggle'
import type { BilingualLanguage } from '@/types/bilingualLanguage'

export const LabelComponent: GroupFieldLabelClientComponent = ({ field, path }) => {
  const fieldId = generateFieldId(path ?? '')
  const preferenceKey = generatePreferenceKey(path ?? '')

  /* Ref for accessing the field root element */
  const rootRef = useRef<HTMLElement>(null)
  /* Ref for accessing the container that contains the field elements */
  const renderFieldsRef = useRef<HTMLDivElement>(null)

  const { setPreference, getPreference } = usePreferences()
  const [locale, setLocale] = useState<BilingualLanguage>()

  /**
   * bind references on the initial render
   */
  useEffect(() => {
    if (!rootRef.current) {
      rootRef.current = document.getElementById(fieldId)
    }

    if (!renderFieldsRef.current) {
      renderFieldsRef.current = document.querySelector(`#${fieldId} .render-fields`)
    }
  }, [fieldId])

  /**
   * dispatches event with locale detail on the root node to trigger re-render with the selected locale
   */
  useEffect(() => {
    if (!rootRef.current) return

    if (!renderFieldsRef.current) return

    /* lock sizes while re-rendering to avoid massive layout shifts */
    const { width, height } = renderFieldsRef.current.getBoundingClientRect()
    renderFieldsRef.current.style.width = `${width}px`
    renderFieldsRef.current.style.height = `${height}px`

    rootRef.current.dispatchEvent(
      new CustomEvent(eventName, {
        detail: {
          locale,
        },
      }),
    )

    /* release size lock after a short delay to enable default behavior */
    window.setTimeout(() => {
      if (!renderFieldsRef.current) return

      renderFieldsRef.current.style.width = ''
      renderFieldsRef.current.style.height = ''
    }, 1000)
  }, [locale])

  /**
   * save the current selected locale to preferences to allow consistency
   */
  const updateLocale = useCallback(
    (locale: BilingualLanguage) => {
      setLocale(locale)
      void setPreference(preferenceKey, locale)
    },
    [preferenceKey, setPreference],
  )

  /**
   * load locale from preferences on initial render
   */
  useEffect(() => {
    void getPreference<BilingualLanguage>(preferenceKey).then((storedLocale) =>
      setLocale(storedLocale ?? 'en'),
    )
  }, [getPreference, preferenceKey])

  return (
    <div className="flex w-full items-center justify-between gap-8">
      <h3 className={'m-0 flex items-end font-mono text-xl font-medium'}>
        <span className="mr-2">{isString(field?.label) ? field.label : null}</span>
        {locale && (
          <span className="mb-1 text-sm opacity-60">
            -{' '}
            {new Intl.DisplayNames(['en'], {
              type: 'language',
            }).of(locale)}
          </span>
        )}
      </h3>
      <LanguageToggle currentLanguage={locale} setLanguage={updateLocale} />
    </div>
  )
}

export default LabelComponent
