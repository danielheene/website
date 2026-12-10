import { deepMerge, GroupField } from 'payload'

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
  description?: string
  overrides?: SectionGroupFieldOverrides
}

export const SectionGroupField = ({
  label,
  fields,
  name,
  hideGutter = true,
  description = '',
  overrides = {},
}: SectionGroupFieldArgs): GroupField => {
  const fieldConfig = deepMerge<GroupField, Partial<GroupField>>(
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

  return name
    ? {
        ...fieldConfig,
        name,
      }
    : fieldConfig
}
