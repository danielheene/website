import { deepMerge, type TextField } from 'payload'

import { get, isString } from 'lodash-es'

import { generateSlugHook } from './hooks/generateSlug'
import { preserveProtectedSlug } from './hooks/preserveProtectedSlug'

type SlugFieldOverrides = Partial<
  Omit<TextField, 'name' | 'type' | 'index' | 'unique' | 'label' | 'required' | 'hooks'>
>

type SlugFieldProps = {
  fieldToUse?: string
  protectedField?: string
  overrides?: SlugFieldOverrides
}

export const SlugField = ({
  fieldToUse = 'title',
  protectedField = 'protected',
  overrides = {},
}: SlugFieldProps = {}): TextField => {
  return deepMerge<TextField, SlugFieldOverrides>(
    {
      name: 'slug',
      type: 'text',
      index: true,
      unique: true,

      label: 'Slug', // force label, as label is also used in list views
      required: true, // even when generated automatically, prevent nullable type
      // a protected document's slug is part of a route other code relies on, so it never changes
      // once set
      access: {
        update: ({ doc }) =>
          !(get(doc, protectedField) === true && isString(doc?.slug) && doc.slug !== ''),
      },
      hooks: {
        beforeValidate: [generateSlugHook(fieldToUse)],
        beforeChange: [preserveProtectedSlug(protectedField)],
      },
      admin: {
        placeholder: 'Slug',
        position: 'sidebar',
        components: {
          Field: {
            path: '@/fields/Slug/components/FieldComponent',
            clientProps: {
              fieldToUse,
              protectedField,
            },
          },
        },
      },
    },
    overrides,
  )
}
