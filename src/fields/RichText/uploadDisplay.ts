/**
 * How an upload inside rich text is laid out. `block` takes its own row; `inline` floats, so the
 * following text wraps around it (to the left unless the node is aligned right). Both use `size`
 * as their width from the `sm` breakpoint up; on phones every upload is full width.
 */
export const UPLOAD_DISPLAY = {
  Block: 'block',
  Inline: 'inline',
} as const

export type UploadDisplay = (typeof UPLOAD_DISPLAY)[keyof typeof UPLOAD_DISPLAY]

/** The upload's width as a fraction of the text column. */
export const UPLOAD_SIZE = {
  Full: '1/1',
  TwoThirds: '2/3',
  Half: '1/2',
  Third: '1/3',
  Quarter: '1/4',
} as const

export type UploadSize = (typeof UPLOAD_SIZE)[keyof typeof UPLOAD_SIZE]

export type UploadDisplayFields = {
  display?: UploadDisplay | null
  size?: UploadSize | null
}
