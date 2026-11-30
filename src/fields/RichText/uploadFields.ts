import type { Field } from 'payload'

import { UPLOAD_DISPLAY, UPLOAD_SIZE } from './uploadDisplay'

/** The fields every rich-text upload offers in its edit drawer; rendered by `RichText`. */
export const uploadDisplayFields: Field[] = [
  {
    type: 'row',
    fields: [
      {
        name: 'display',
        type: 'select',
        label: 'Display',
        defaultValue: UPLOAD_DISPLAY.Block,
        required: true,
        options: [
          { label: 'Block (own row)', value: UPLOAD_DISPLAY.Block },
          { label: 'Inline (text wraps around)', value: UPLOAD_DISPLAY.Inline },
        ],
        admin: {
          width: '50%',
          description: 'Inline media floats left, or right when the upload is aligned right.',
        },
      },
      {
        name: 'size',
        type: 'select',
        label: 'Size',
        defaultValue: UPLOAD_SIZE.Full,
        required: true,
        options: [
          { label: '1/1', value: UPLOAD_SIZE.Full },
          { label: '2/3', value: UPLOAD_SIZE.TwoThirds },
          { label: '1/2', value: UPLOAD_SIZE.Half },
          { label: '1/3', value: UPLOAD_SIZE.Third },
          { label: '1/4', value: UPLOAD_SIZE.Quarter },
        ],
        admin: {
          width: '50%',
          description: 'Width within the text column; phones always show full width.',
        },
      },
    ],
  },
]
