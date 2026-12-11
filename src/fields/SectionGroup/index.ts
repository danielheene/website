import { deepMerge, GroupField } from 'payload'

import { cn } from 'tailwind-variants'
import { OmitDeep } from 'type-fest'

type SectionGroupFieldOverrides = Partial<
  OmitDeep<
    GroupField,
    | 'type'
    | 'label'
    | 'name'
    | 'fields'
    | 'admin.description'
    | 'admin.hideGutter'
    | 'admin.components.Description'
  >
>

type SectionGroupFieldArgs = {
  label: string
  fields: GroupField['fields']
  name?: string
  hideGutter?: boolean
  hideMargin?: boolean
  description?: string
  overrides?: SectionGroupFieldOverrides
}

export const SectionGroupField = ({
  label,
  fields,
  name,
  hideGutter = true,
  hideMargin = false,
  description = '',
  overrides = {},
}: SectionGroupFieldArgs): GroupField => {
  const merged = deepMerge<GroupField, Partial<GroupField>>(
    {
      type: 'group',
      label,
      fields,
      admin: {
        hideGutter,
        description,
        components: {
          Description: '@/components/AdminPanel/FieldDescriptionMultiline',
        },
      },
    },
    overrides,
  )

  // set after the merge: an override's className is added to the margin class, not swapped in
  const fieldConfig: GroupField = {
    ...merged,
    admin: {
      ...merged.admin,
      className: cn([!hideMargin && '[&]:py-4', overrides.admin?.className]),
    },
  }

  return name
    ? {
        ...fieldConfig,
        name,
      }
    : fieldConfig
}
