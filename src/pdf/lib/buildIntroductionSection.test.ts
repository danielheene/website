import { beforeEach, describe, expect, it, vi } from 'vitest'

const fetchGlobalUserSettings = vi.fn()
const fetchPageBySlugRaw = vi.fn()

vi.mock('@/lib/fetchers', () => ({
  fetchGlobalUserSettings: (locale: string) => fetchGlobalUserSettings(locale),
}))

vi.mock('@/lib/fetchers/fetchPageBySlug', () => ({
  fetchPageBySlugRaw: (...args: unknown[]) => fetchPageBySlugRaw(...args),
}))

import { buildIntroductionSection } from './buildIntroductionSection'

const caption = {
  root: {
    type: 'root',
    children: [
      {
        type: 'paragraph',
        version: 1,
        children: [{ type: 'text', text: 'I build things.', format: 0, version: 1 }],
      },
    ],
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
  },
}

const pageWith = (sections: unknown[]) => ({ layout: 'sections', sections })

describe('buildIntroductionSection', () => {
  beforeEach(() => {
    fetchGlobalUserSettings.mockReset().mockResolvedValue({
      name: 'Daniel Heene',
      jobTitle: 'Developer',
    })
    fetchPageBySlugRaw.mockReset()
  })

  it('uses the About Me block of the published résumé page in the requested language', async () => {
    fetchPageBySlugRaw.mockResolvedValue(
      pageWith([
        { blockType: 'ResumeHeroBlock' },
        { blockType: 'ResumeAboutMeBlock', title: 'About me', caption },
      ]),
    )

    const section = await buildIntroductionSection('de')

    expect(fetchPageBySlugRaw).toHaveBeenCalledWith('resume', false, 'de')
    expect(section).toEqual({
      type: 'introductionSection',
      data: {
        headline: 'Daniel Heene, Developer',
        content: caption,
      },
    })
  })

  it('throws when the page has no About Me block', async () => {
    fetchPageBySlugRaw.mockResolvedValue(pageWith([{ blockType: 'ResumeHeroBlock' }]))

    await expect(buildIntroductionSection('en')).rejects.toThrow(/About Me block/)
  })

  it('throws when the About Me block has no text', async () => {
    fetchPageBySlugRaw.mockResolvedValue(
      pageWith([
        { blockType: 'ResumeAboutMeBlock', caption: { root: { ...caption.root, children: [] } } },
      ]),
    )

    await expect(buildIntroductionSection('en')).rejects.toThrow(/About Me block/)
  })

  it('throws when the résumé page is not published', async () => {
    fetchPageBySlugRaw.mockResolvedValue(null)

    await expect(buildIntroductionSection('en')).rejects.toThrow(/About Me block/)
  })
})
