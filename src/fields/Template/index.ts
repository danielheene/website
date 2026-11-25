import { deepMerge, TextField } from 'payload'

import type { BilingualLanguage } from '@/types/bilingualLanguage'

import {
  TemplateFieldAnnotation,
  TemplateFieldAnnotationFunction,
  TemplateFieldData,
  TemplateFieldDataFunction,
} from './types'

type TemplateFieldOverrides = Partial<Omit<TextField, 'name' | 'type'>>

type TemplateFieldProps = {
  name: string
  label?: string | false
  description?: string
  defaultValue?: string
  renderLocale?: BilingualLanguage[]
  data?: TemplateFieldData | TemplateFieldDataFunction
  anntotation?: TemplateFieldAnnotation | TemplateFieldAnnotationFunction
  overrides?: TemplateFieldOverrides
}

export const TemplateField = ({
  name,
  label = false,
  description,
  defaultValue,
  data,
  anntotation,
  overrides = {},
  renderLocale = ['en'],
}: TemplateFieldProps): TextField =>
  deepMerge<TextField, TemplateFieldOverrides>(
    {
      type: 'text',
      name,
      label,
      defaultValue,
      admin: {
        description,
        components: {
          Description: '@/components/AdminPanel/FieldDescriptionMultiline',
          Field: {
            path: '@/fields/Template/Components/FieldComponent',
            serverProps: {
              customAnnotation: anntotation,
              customData: data,
              renderLocale,
            },
          },
        },
      },
    },
    overrides,
  )
