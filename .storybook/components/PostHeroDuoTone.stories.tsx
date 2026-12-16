import { expect } from 'storybook/test'

import { HeroMedia } from '@/components/HeroMedia'
import { PostHeroHeader } from '@/components/PostHero'

import beachLine from '../assets/hero-samples/beach-line.webp'
import bloggerDesk from '../assets/hero-samples/blogger-desk.webp'
import bondiBeach from '../assets/hero-samples/bondi-beach.webp'
import cityNight from '../assets/hero-samples/city-night.webp'
import clockBuilding from '../assets/hero-samples/clock-building.webp'
import cloudsSea from '../assets/hero-samples/clouds-sea.webp'
import codeScreen from '../assets/hero-samples/code-screen.webp'
import concreteBuilding from '../assets/hero-samples/concrete-building.webp'
import desertSky from '../assets/hero-samples/desert-sky.webp'
import deskSetup from '../assets/hero-samples/desk-setup.webp'
import foggyTrees from '../assets/hero-samples/foggy-trees.webp'
import forestRays from '../assets/hero-samples/forest-rays.webp'
import frozenLake from '../assets/hero-samples/frozen-lake.webp'
import laptopTable from '../assets/hero-samples/laptop-table.webp'
import mistyForest from '../assets/hero-samples/misty-forest.webp'
import sandDunes from '../assets/hero-samples/sand-dunes.webp'
import snowyPines from '../assets/hero-samples/snowy-pines.webp'
import snowyRiver from '../assets/hero-samples/snowy-river.webp'
import whiteCorridor from '../assets/hero-samples/white-corridor.webp'
import whiteStairs from '../assets/hero-samples/white-stairs.webp'
import preview from '../preview'

type Sample = { label: string; url: string }

/**
 * Twenty Unsplash photos (credits in `.storybook/assets/hero-samples/CREDITS.md`), ordered from the
 * brightest to the darkest, since bright pictures are where the duotone loses the text.
 */
const SAMPLES: Sample[] = [
  { label: 'Concrete building', url: concreteBuilding.src },
  { label: 'Blogger desk', url: bloggerDesk.src },
  { label: 'White stairs', url: whiteStairs.src },
  { label: 'White corridor', url: whiteCorridor.src },
  { label: 'Desk setup', url: deskSetup.src },
  { label: 'Snowy pines', url: snowyPines.src },
  { label: 'Frozen lake', url: frozenLake.src },
  { label: 'Laptop on a white table', url: laptopTable.src },
  { label: 'Desert under a clear sky', url: desertSky.src },
  { label: 'Sand dunes', url: sandDunes.src },
  { label: 'Clouds over the sea', url: cloudsSea.src },
  { label: 'Bondi Beach', url: bondiBeach.src },
  { label: 'Beach line', url: beachLine.src },
  { label: 'River in a snowy forest', url: snowyRiver.src },
  { label: 'Misty forest', url: mistyForest.src },
  { label: 'Forest with sun rays', url: forestRays.src },
  { label: 'Foggy trees', url: foggyTrees.src },
  { label: 'Clock tower', url: clockBuilding.src },
  { label: 'Code on a screen', url: codeScreen.src },
  { label: 'City skyline at night', url: cityNight.src },
]

const TITLES = [
  'Caching every route without losing your mind',
  'What the duotone does to a white sky',
  'Streaming and Suspense in production',
  'A content model that survives year three',
  'Why the seed data looks like the real thing',
  'Light pictures, white text, and other problems',
  'Shipping a résumé builder on a CMS',
  'The reference index nobody asked for',
  'Jobs, workers and the art of not blocking',
  'Notes on server actions and sessions',
]

const slidesFor = ({ label, url }: Sample, index: number) => [
  {
    id: `sample-${index}`,
    slideType: 'image',
    media: { relationTo: 'images', value: { id: `sample-${index}`, url, alt: label } },
  },
]

const HeroColumn = ({ theme }: { theme: 'light' | 'dark' }) => (
  <div className={theme === 'dark' ? 'dark bg-background text-foreground' : 'bg-background'}>
    <p className="sticky top-0 z-40 bg-background/80 px-4 py-2 font-mono text-sm backdrop-blur">
      {theme === 'dark' ? 'Dark mode' : 'Light mode'}
    </p>
    <div className="flex flex-col gap-1">
      {SAMPLES.map((sample, index) => (
        <div key={sample.label} className="relative">
          <HeroMedia
            slides={slidesFor(sample, index)}
            fallbackAlt={sample.label}
            className="min-h-[36rem]"
          >
            <PostHeroHeader
              title={TITLES[index % TITLES.length]}
              description="A short description under the title, to check body copy on the same background."
              topics={[
                { id: 'frontend', slug: 'frontend', title: 'Frontend' },
                { id: 'payload', slug: 'payload', title: 'Payload' },
              ]}
            />
          </HeroMedia>
          <span className="absolute top-2 left-2 z-40 rounded bg-black/70 px-2 py-0.5 font-mono text-xs text-white">
            {index + 1}. {sample.label}
          </span>
        </div>
      ))}
    </div>
  </div>
)

const meta = preview.meta({
  component: PostHeroHeader,
  parameters: {
    layout: 'fullscreen',
  },
})

/**
 * Tuning board for the duotone: the same twenty post heroes in light mode (left) and dark mode
 * (right), lightest backgrounds first. Keep the toolbar theme on light, since a dark page turns
 * the left column dark too.
 */
export const LightAndDark = meta.story({
  name: 'Light and dark',
  render: () => (
    <div className="grid w-full grid-cols-2 gap-1">
      <HeroColumn theme="light" />
      <HeroColumn theme="dark" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('heading', { level: 1 })).toHaveLength(SAMPLES.length * 2)
  },
})
