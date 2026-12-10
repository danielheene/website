import { deepMerge, type TextField } from 'payload'

import { isString } from 'lodash-es'

type TitleFieldOverrides = Partial<Omit<TextField, 'name' | 'type' | 'required' | 'validate'>>

type TitleFieldProps = {
  listViewThumbnailPath?: string
  /** Fewest characters a title may have, surrounding whitespace not counted. */
  minLength?: number
  overrides?: TitleFieldOverrides
}

export const TitleField = ({
  listViewThumbnailPath,
  minLength = 4,
  overrides = {},
}: TitleFieldProps = {}): TextField =>
  deepMerge<TextField, TitleFieldOverrides>(
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Title', // force label, as label is also used in list views
      validate: (value: string | null | undefined) =>
        isString(value) && value.trim().length >= minLength ? true : 'Document needs a Title',
      admin: {
        placeholder: 'Title',
        components: listViewThumbnailPath
          ? {
              Cell: {
                path: '@/fields/Title/CellWithThumbnail',
                serverProps: {
                  thumbnailPath: listViewThumbnailPath,
                },
              },
            }
          : {},
      },
    },
    overrides,
  )
