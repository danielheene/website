import type { FieldHook } from 'payload'

import { isString } from 'lodash-es'

import { generateMetaTitleCore } from '@/lib/generateMetaTitle.core'

export const generateMetaTitleHook =
  (titlePath: string): FieldHook =>
  async ({ data, operation, value }) => {
    if (operation === 'create' || !isString(value) || value === '') {
      const fieldData: unknown = data?.[titlePath]

      if (isString(fieldData) && fieldData.length > 0) {
        return await generateMetaTitleCore(fieldData)
      }
    }

    return value
  }
