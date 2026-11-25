import type { FieldHook } from 'payload'

import type { BilingualLanguage } from '@/types/bilingualLanguage'

export const createFallbackToSiblingBilingualLanguage = (locale: BilingualLanguage): FieldHook => {
  return async ({ siblingData, value }) => {
    const siblingHasValue =
      locale in siblingData &&
      typeof siblingData[locale] === 'string' &&
      siblingData[locale].trim() !== ''

    const valueIsMissing = !value || value.trim() === ''

    if (valueIsMissing && siblingHasValue) return siblingData[locale]

    return value
  }
}
