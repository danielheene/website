import { Fragment } from 'react'

type LineBreaksProps = {
  text: string
}

/**
 * Plain text with its newlines as `<br>`: mail clients drop `white-space` styles, so a
 * multi-line message would otherwise run together. React escapes each line.
 */
export const LineBreaks = ({ text }: LineBreaksProps) =>
  text.split(/\r\n|\r|\n/).map((line, index) => (
    // the lines never reorder, so their position is a stable key
    <Fragment key={index}>
      {index > 0 && <br />}
      {line}
    </Fragment>
  ))
