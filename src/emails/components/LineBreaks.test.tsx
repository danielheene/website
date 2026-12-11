import { render } from 'react-email'

import { describe, expect, it } from 'vitest'

import { LineBreaks } from './LineBreaks'

const html = (text: string) =>
  render(
    <p>
      <LineBreaks text={text} />
    </p>,
  )

describe('LineBreaks', () => {
  it('turns each newline into a <br>', async () => {
    expect(await html('one\ntwo\r\nthree\rfour')).toContain('<p>one<br/>two<br/>three<br/>four</p>')
  })

  it('keeps blank lines as consecutive breaks', async () => {
    expect(await html('one\n\ntwo')).toContain('<p>one<br/><br/>two</p>')
  })

  it('escapes the text around the breaks', async () => {
    expect(await html('<b>hi</b>\nthere')).toContain('<p>&lt;b&gt;hi&lt;/b&gt;<br/>there</p>')
  })
})
