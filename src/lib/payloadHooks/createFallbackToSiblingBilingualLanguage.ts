import type { FieldHook } from 'payload'

import { isString } from 'lodash-es'

import type { BilingualLanguage } from '@/types/bilingualLanguage'

export const createFallbackToSiblingBilingualLanguage = (locale: BilingualLanguage): FieldHook => {
  return async ({ siblingData, value }) => {
    const siblingHasValue =
      locale in siblingData && isString(siblingData[locale]) && siblingData[locale].trim() !== ''

    const valueIsMissing = !value || value.trim() === ''

    if (valueIsMissing && siblingHasValue) return siblingData[locale]

    return value
  }
}
