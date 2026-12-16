import { expect } from 'storybook/test'

import { ResumeAboutMeBlockView } from '@/blocks/ResumeAboutMeBlock/Renderer/View'
import { ResumeCustomersBlockView } from '@/blocks/ResumeCustomersBlock/Renderer/View'
import { ResumeDownloadsBlockView } from '@/blocks/ResumeDownloadsBlock/Renderer/View'
import { ResumeExperienceBlockView } from '@/blocks/ResumeExperienceBlock/Renderer/View'
import { ResumeProjectsBlockView } from '@/blocks/ResumeProjectsBlock/Renderer/View'

import preview from '../preview'
import {
  CAPTION,
  CUSTOMER_LOGOS,
  mediaImage,
  RESUME_PAGE_IMAGE,
  resumeFile,
  richText,
  SAMPLE_IMAGES,
  SKILL_TAGS,
  skillTagRelations,
} from './fixtures'

const TIMESTAMP = '2026-11-02T09:30:00.000Z'

/**
 * The résumé page's sections, each as its view with fixture data. Their fetchers (`Fetcher.tsx`)
 * load the same data from Payload and the user settings.
 */
const meta = preview.meta({
  title: 'Resume Sections',
  parameters: {
    layout: 'fullscreen',
  },
})

/** The portrait beside the title and the caption. */
export const AboutMe = meta.story({
  name: 'About me',
  render: () => (
    <ResumeAboutMeBlockView
      blockType="ResumeAboutMeBlock"
      anchorId="about-me"
      title="About me"
      caption={CAPTION}
      portrait={{
        relationTo: 'images',
        value: mediaImage('portrait', SAMPLE_IMAGES.forestRays, 'Sun rays in a forest'),
      }}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'About me' })).toBeInTheDocument()
    await expect(canvas.getByRole('img', { name: 'Sun rays in a forest' })).toBeInTheDocument()
  },
})

/** The jobs as cards with their tasks and skill tags, beside the sticky skill chart. */
export const Experience = meta.story({
  render: () => (
    <ResumeExperienceBlockView
      blockType="ResumeExperienceBlock"
      anchorId="experience"
      title="Experience"
      caption={richText('Twelve years of building the web, most of them on content-heavy sites.')}
      skillTags={SKILL_TAGS}
      jobs={[
        {
          id: 'job-2',
          employer: 'Circle Labs',
          title: 'Senior Frontend Engineer',
          startDate: '2022-04-01T00:00:00.000Z',
          tasks: [
            { id: 't1', task: richText('Moved the marketing site to Next.js and a headless CMS.') },
            { id: 't2', task: richText('Built the design system and its Storybook.') },
          ],
          skillTags: skillTagRelations('TypeScript', 'React', 'Next.js'),
          createdAt: TIMESTAMP,
          updatedAt: TIMESTAMP,
        },
        {
          id: 'job-1',
          employer: 'Wave Media',
          title: 'Web Developer',
          startDate: '2016-09-01T00:00:00.000Z',
          endDate: '2022-03-31T00:00:00.000Z',
          tasks: [{ id: 't3', task: richText('Ran the PHP platform behind thirty client sites.') }],
          skillTags: skillTagRelations('PHP', 'JavaScript', 'Docker'),
          createdAt: TIMESTAMP,
          updatedAt: TIMESTAMP,
        },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Senior Frontend Engineer')).toBeInTheDocument()
    await expect(canvas.getByText('Wave Media')).toBeInTheDocument()
  },
})

/** Projects alternate their image left and right. */
export const Projects = meta.story({
  render: () => (
    <ResumeProjectsBlockView
      blockType="ResumeProjectsBlock"
      anchorId="projects"
      title="Projects"
      caption={richText('A few projects I am proud of.')}
      projects={[
        {
          id: 'p1',
          scope: 'Personal',
          title: 'daniel.heene.io',
          description: richText('This site: a blog, a résumé and the PDF engine behind it.'),
          images: [
            {
              relationTo: 'images',
              value: mediaImage('p1', SAMPLE_IMAGES.laptopTable, 'A laptop on a table'),
            },
          ],
          createdAt: TIMESTAMP,
          updatedAt: TIMESTAMP,
        },
        {
          id: 'p2',
          scope: 'Client work',
          title: 'A newsroom CMS',
          description: richText('Editorial tooling for a team of forty, on Payload and Next.js.'),
          images: [
            {
              relationTo: 'images',
              value: mediaImage('p2', SAMPLE_IMAGES.whiteCorridor, 'A white corridor'),
            },
          ],
          createdAt: TIMESTAMP,
          updatedAt: TIMESTAMP,
        },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('daniel.heene.io')).toBeInTheDocument()
    await expect(canvas.getByText('A newsroom CMS')).toBeInTheDocument()
  },
})

/** A diagonal marquee of customer logos behind the caption; the names are listed for readers. */
export const Customers = meta.story({
  render: () => (
    <ResumeCustomersBlockView
      blockType="ResumeCustomersBlock"
      anchorId="customers"
      title="Customers"
      caption={richText('Teams I have worked with, as an employee or a freelancer.')}
      logos={CUSTOMER_LOGOS}
      rows={[0, 1, 2, 3, 4].map((row) => [
        ...CUSTOMER_LOGOS.slice(row % CUSTOMER_LOGOS.length),
        ...CUSTOMER_LOGOS.slice(0, row % CUSTOMER_LOGOS.length),
      ])}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Customers' })).toBeInTheDocument()
    await expect(canvas.getByText('Circle Labs')).toBeInTheDocument()
  },
})

/** The latest PDFs in both languages, beside a stack of the résumé's pages. */
export const Downloads = meta.story({
  render: () => (
    <ResumeDownloadsBlockView
      blockType="ResumeDownloadsBlock"
      anchorId="downloads"
      title="Downloads"
      caption={richText('The latest résumé as a PDF, in English and German.')}
      document_en={resumeFile('en')}
      document_de={resumeFile('de')}
      thumbnails_en={[RESUME_PAGE_IMAGE, RESUME_PAGE_IMAGE, RESUME_PAGE_IMAGE]}
      thumbnails_de={[RESUME_PAGE_IMAGE]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('link').length).toBeGreaterThanOrEqual(2)
  },
})
