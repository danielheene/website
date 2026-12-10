'use client'

import React, { useCallback, useState } from 'react'
import type { TextFieldClientProps } from 'payload'

import './TextFieldWithLockAndGenerate.styles.css'

import { FieldLabel, TextInput, useField } from '@payloadcms/ui'

import { cn } from 'tailwind-variants'

import { Icon } from '@/components/Icon'

// an empty result leaves the value as it is
export type TextFieldGenerateFunction = () => string | undefined | Promise<string | undefined>

export type TextFieldWithLockAndGenerateProps = (
  | {
      hasLock?: boolean
      hasGenerate?: true
      generateFunction: TextFieldGenerateFunction
    }
  | {
      hasLock?: boolean
      hasGenerate?: false
      generateFunction?: never
    }
) &
  TextFieldClientProps

export const TextFieldWithLockAndGenerate: React.FC<TextFieldWithLockAndGenerateProps> = ({
  field,
  hasGenerate,
  hasLock,
  path,
  readOnly,
  generateFunction,
  inputRef,
}) => {
  const { label, name, admin: { placeholder } = {} } = field

  const { value, setValue } = useField<string>({
    path,
  })

  const [isLocked, setIsLocked] = useState<boolean>(
    !!hasLock && readOnly !== true && Boolean(value),
  )

  const handleUnlockClick = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
  }, [])

  const handleUnlockDoubleClick = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    setIsLocked((lockedState) => !lockedState)
  }, [])

  const handleGenerateClick = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      event.preventDefault()

      if (!generateFunction) return

      void Promise.resolve(generateFunction()).then((nextValue) => {
        if (nextValue && nextValue !== value) setValue(nextValue)
      })
    },
    [setValue, value, generateFunction],
  )

  // the id Payload's TextInput gives its <input>
  const inputId = `field-${(path || name).replace(/\./g, '__')}`

  return (
    <div className="field-type text-field-with-lock-and-generate">
      <div className="label-wrapper">
        <FieldLabel label={label} path={path} htmlFor={inputId} />
      </div>
      <div className="input-wrapper">
        {hasLock && !readOnly && (
          <button
            type="button"
            className="input-button input-button--lock"
            onClick={handleUnlockClick}
            onDoubleClick={handleUnlockDoubleClick}
          >
            {isLocked ? (
              <Icon name="radix-icons:lock-closed" />
            ) : (
              <Icon name="radix-icons:lock-open-2" />
            )}
          </button>
        )}
        <TextInput
          className={cn(
            'input-field',
            hasLock && 'input-field--has-lock',
            hasGenerate && 'input-field--has-generate',
          )}
          value={value}
          onChange={setValue}
          placeholder={placeholder}
          path={path || name}
          readOnly={Boolean(readOnly || isLocked)}
          inputRef={inputRef}
        />
        {hasGenerate && !readOnly && (
          <button
            type="button"
            className="input-button input-button--generate"
            disabled={isLocked}
            onClick={handleGenerateClick}
          >
            <Icon name="radix-icons:reload" />
          </button>
        )}
      </div>
    </div>
  )
}
