import type { FieldHook } from 'payload'

import { isString } from 'lodash-es'

import { generateMetaTitle } from '@/lib/generateMetaTitle'

export const generateMetaTitleHook =
  (titlePath: string): FieldHook =>
  async ({ data, operation, value }) => {
    if (operation === 'create' || !isString(value) || value === '') {
      const fieldData: unknown = data?.[titlePath]

      if (isString(fieldData) && fieldData.length > 0) {
        return await generateMetaTitle(fieldData)
      }
    }

    return value
  }
