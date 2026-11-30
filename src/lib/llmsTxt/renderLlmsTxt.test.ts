import { describe, expect, it } from 'vitest'

import { type LlmsTxtInput, renderLlmsTxt } from './renderLlmsTxt'

const base: LlmsTxtInput = {
  siteName: 'Example Site',
  description: 'A personal\n website.',
  author: {
    name: 'Jane Doe',
    jobTitle: 'Frontend Engineer',
    homeLocation: 'Berlin',
    worksFor: {
      name: 'Acme',
      url: 'https://acme.test',
    },
    languages: [
      {
        language: 'de',
        proficiency: null,
      },
    ],
    profiles: [
      {
        name: 'GitHub',
        url: 'https://github.com/jane',
      },
      {
        name: 'Empty',
        url: '',
      },
    ],
    skills: ['React', ' TypeScript ', ''],
  },
  resumePageUrl: 'https://example.test/resume',
  latestResumeUrl: 'https://example.test/resume/latest',
  resumeValidateUrl: 'https://example.test/resume/validate',
  contactUrl: 'https://example.test/legal-notice',
  pages: [
    {
      title: 'About [me]',
      url: 'https://example.test/about',
      description: 'Who (really) I am',
    },
  ],
  posts: [],
  topics: [],
}

describe('renderLlmsTxt', () => {
  it('starts with the H1 and a single-line summary', () => {
    const lines = renderLlmsTxt(base).split('\n')

    expect(lines[0]).toBe('# Example Site')
    expect(lines[2]).toBe('> A personal website.')
  })

  it('describes the owner before the link lists', () => {
    const text = renderLlmsTxt(base)

    expect(text).toContain(
      'This is the personal website of Jane Doe, Frontend Engineer at Acme, based in Berlin.',
    )
    expect(text).toContain('Works with: React, TypeScript.')
    expect(text.indexOf('Jane Doe')).toBeLessThan(text.indexOf('## Pages'))
  })

  it('lists profiles with a URL only', () => {
    const text = renderLlmsTxt(base)

    expect(text).toContain('## Profiles\n\n- [GitHub](https://github.com/jane)\n')
    expect(text).not.toContain('[Empty]')
  })

  it('links every resume format and the contact page', () => {
    const text = renderLlmsTxt(base)

    expect(text).toContain('- [Resume](https://example.test/resume)')
    expect(text).toContain('- [Latest Resume](https://example.test/resume/latest)')
    expect(text).toContain('- [Resume Validator](https://example.test/resume/validate)')
    expect(text).toContain('## Contact')
  })

  it('escapes link text and descriptions', () => {
    expect(renderLlmsTxt(base)).toContain(
      '- [About me](https://example.test/about): Who \\(really\\) I am',
    )
  })

  it('skips empty sections and missing owner facts', () => {
    const text = renderLlmsTxt({
      ...base,
      author: {},
      resumePageUrl: undefined,
      contactUrl: undefined,
    })

    expect(text).not.toContain('## Blog Posts')
    expect(text).not.toContain('## Profiles')
    expect(text).not.toContain('## Contact')
    expect(text).not.toContain('This is the personal website')
    expect(text).not.toContain('- [Resume](')
    expect(text).toContain('issued by the site owner')
  })

  it('never includes private contact data', () => {
    const text = renderLlmsTxt({
      ...base,
      author: {
        ...base.author,
        // SAFETY: extra fields a caller might pass through by spreading the global
        ...({ email: 'jane@example.test', phoneNumber: '+49 123' } as object),
      },
    })

    expect(text).not.toContain('jane@example.test')
    expect(text).not.toContain('+49 123')
  })
})
