import { describe, expect, it } from 'vitest'

import { narrationHash, postNarrationText } from './narrationText'

const text = (value: string, format = 0) => ({ type: 'text', text: value, format })

const paragraph = (...children: object[]) => ({ type: 'paragraph', children })

const content = (...children: object[]) => ({ root: { type: 'root', children } })

describe('postNarrationText', () => {
  it('reads the title, then one line per paragraph', () => {
    expect(
      postNarrationText({
        title: 'Hello World',
        content: content(paragraph(text('First.')), paragraph(text('Second one.'))),
      }),
    ).toBe('Hello World.\nFirst.\nSecond one.')
  })

  it('joins formatted text runs and links inside a paragraph', () => {
    expect(
      postNarrationText({
        title: 'T',
        content: content(
          paragraph(
            text('Use '),
            text('bold', 1),
            text(' and a '),
            { type: 'link', children: [text('link')] },
            text('.'),
          ),
        ),
      }),
    ).toBe('T.\nUse bold and a link.')
  })

  it('ends headings and list items with a full stop', () => {
    expect(
      postNarrationText({
        title: 'T',
        content: content(
          { type: 'heading', tag: 'h2', children: [text('Setup')] },
          {
            type: 'list',
            children: [
              { type: 'listitem', children: [text('one')] },
              { type: 'listitem', children: [text('two?')] },
            ],
          },
        ),
      }),
    ).toBe('T.\nSetup.\none.\ntwo?')
  })

  it('leaves out code, blocks and uploads', () => {
    expect(
      postNarrationText({
        title: 'T',
        content: content(
          paragraph(text('Kept.')),
          { type: 'block', fields: { code: 'const a = 1' } },
          { type: 'upload', value: 'media-id' },
          { type: 'code', children: [text('npm install')] },
        ),
      }),
    ).toBe('T.\nKept.')
  })

  it('returns nothing for a post without content text', () => {
    expect(postNarrationText({ title: 'T', content: content(paragraph()) })).toBe('')
    expect(postNarrationText({ title: 'T', content: null })).toBe('')
  })
})

describe('narrationHash', () => {
  it('changes with the text', () => {
    expect(narrationHash('a')).toBe(narrationHash('a'))
    expect(narrationHash('a')).not.toBe(narrationHash('b'))
  })
})
