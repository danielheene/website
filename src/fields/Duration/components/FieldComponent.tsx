'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { NumberFieldClientComponent, NumberFieldClientProps } from 'payload'
import { getTranslation } from '@payloadcms/translations'
import {
  FieldDescription,
  FieldError,
  FieldLabel,
  fieldBaseClass,
  RenderCustomComponent,
  toast,
  useField,
  useTranslation,
} from '@payloadcms/ui'
import { useThrottledValue } from '@payloadcms/ui/hooks/useThrottledValue'
import { mergeFieldStyles } from '@payloadcms/ui/shared'

import { isString } from 'lodash-es'
import isNumber from 'lodash-es/isNumber'
import prettyMs from 'pretty-ms'
import { cn } from 'tailwind-variants'
import timestring from 'timestring'

import { extractErrorMessage } from '@/lib/extractErrorMessage'

export const FieldComponent: NumberFieldClientComponent = ({
  field,
  path,
}: NumberFieldClientProps) => {
  const { label, admin } = field
  const description = admin?.description
  // SAFETY: the number field's admin union widens placeholder to `{}`; every member declares this shape
  const placeholderFromProps = admin?.placeholder as Record<string, string> | string | undefined
  const readOnly = admin?.readOnly
  const className = admin?.className

  const inputRef = useRef<HTMLInputElement>(null)
  const [localValue, setLocalValue] = useState<string>('')
  const throttledLocalValue: unknown = useThrottledValue(localValue, 1000)

  const { i18n } = useTranslation()

  const {
    value: fieldValue,
    formProcessing,
    formInitializing,
    setValue: setFieldValue,
    showError,
    errorMessage,
    customComponents: {
      Description: DescriptionComponent,
      Label: LabelComponent,
      Error: ErrorComponent,
    } = {},
  } = useField<number>({
    path,
  })

  useEffect(() => {
    if (!isString(throttledLocalValue) || !throttledLocalValue) return

    try {
      setFieldValue(timestring(throttledLocalValue, 'ms'))
    } catch (error) {
      const message = extractErrorMessage(error)
      toast.error(`Invalid duration format: ${message}`)
    }
  }, [setFieldValue, throttledLocalValue])

  const styles = useMemo(() => mergeFieldStyles(field), [field])

  // until something is typed, the input shows the saved duration
  const inputValue = localValue || (isNumber(fieldValue) ? prettyMs(fieldValue) : '')

  const placeholder = placeholderFromProps
    ? String(getTranslation(placeholderFromProps, i18n))
    : undefined

  return (
    <div
      className={cn(
        fieldBaseClass,
        'text',
        'duration',
        className,
        showError && 'error',
        readOnly && 'read-only',
      )}
      style={styles}
    >
      <header className={`${fieldBaseClass}__header`}>
        <RenderCustomComponent
          CustomComponent={LabelComponent}
          Fallback={<FieldLabel label={label} path={path} />}
        />
        <RenderCustomComponent
          CustomComponent={DescriptionComponent}
          Fallback={<FieldDescription description={description} path={path} />}
        />
      </header>
      <div className={`${fieldBaseClass}__wrap`}>
        <RenderCustomComponent
          CustomComponent={ErrorComponent}
          Fallback={<FieldError path={path} showError={showError} message={errorMessage} />}
        />
        <input
          className="form-input"
          disabled={readOnly || formProcessing || formInitializing}
          id={`field-${path?.replace(/\./g, '__')}`}
          name={path}
          onChange={(event) => {
            if (!formProcessing && !formInitializing && !readOnly) setLocalValue(event.target.value)
          }}
          placeholder={placeholder}
          ref={inputRef}
          type="text"
          value={inputValue}
        />
      </div>
    </div>
  )
}

export default FieldComponent
