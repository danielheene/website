import type { TopicFixture } from './types'

/** The blog topics; `description` becomes the topic's Content field. */
export const TOPICS: TopicFixture[] = [
  {
    title: 'Payload',
    slug: 'payload',
    featured: false,
    description:
      'Payload CMS in practice: collections, fields, hooks, access control, the jobs queue and plugins, mostly from building this site.',
  },
  {
    title: 'Next.js',
    slug: 'next-js',
    featured: true,
    description:
      'The App Router, Server Components, Cache Components, routing and rendering: what works, what breaks, and how to upgrade.',
  },
  {
    title: 'React',
    slug: 'react',
    featured: true,
    description:
      'Components, hooks, state management and the React Compiler: patterns for UIs that stay maintainable as they grow.',
  },
  {
    title: 'TypeScript',
    slug: 'typescript',
    featured: false,
    description:
      'Types that carry their weight: modeling domains, typing APIs end to end, and generics that help instead of hinder.',
  },
  {
    title: 'Tailwind',
    slug: 'tailwind',
    featured: false,
    description:
      'Tailwind CSS 4, design tokens and theming, and keeping utility classes readable in a growing codebase.',
  },
  {
    title: 'Design Systems',
    slug: 'design-systems',
    featured: false,
    description:
      'Component libraries, tokens and Storybook: building UI kits that teams actually reuse.',
  },
  {
    title: 'Accessibility',
    slug: 'accessibility',
    featured: false,
    description:
      'Building for everyone: semantic markup, keyboard and screen-reader support, and automated a11y checks.',
  },
  {
    title: 'Testing',
    slug: 'testing',
    featured: false,
    description:
      'Unit, component and end-to-end tests with Vitest, Testing Library and Playwright, and what is worth testing at all.',
  },
  {
    title: 'Architecture',
    slug: 'architecture',
    featured: false,
    description:
      'How the pieces fit: application structure, data flow, boundaries and the trade-offs behind them.',
  },
  {
    title: 'AI',
    slug: 'ai',
    featured: false,
    description:
      'Working with language models as a developer: coding agents, LLM features in real products, and where they fall short.',
  },
  {
    title: 'Infrastructure',
    slug: 'infrastructure',
    featured: true,
    description:
      'The ground everything runs on: servers, storage, databases, queues and monitoring, set up to last.',
  },
  {
    title: 'Docker',
    slug: 'docker',
    featured: false,
    description:
      'Containers from development to production: images, Compose setups and multi-stage builds.',
  },
  {
    title: 'Kubernetes',
    slug: 'kubernetes',
    featured: true,
    description:
      'Running workloads on Kubernetes: deployments, networking, storage and keeping a cluster manageable.',
  },
  {
    title: 'CI/CD',
    slug: 'ci-cd',
    featured: false,
    description:
      'Pipelines that build, test, release and deploy: GitHub Actions, semantic releases and automated checks.',
  },
  {
    title: 'Hosting',
    slug: 'hosting',
    featured: false,
    description:
      'Where and how to run things: self-hosting, PaaS tools like Dokploy, CDNs and domains.',
  },
  {
    title: 'Networking',
    slug: 'networking',
    featured: false,
    description:
      'DNS, proxies, tunnels, VPNs and the home lab: how traffic gets where it needs to go.',
  },
  {
    title: 'Open Source',
    slug: 'open-source',
    featured: false,
    description:
      'Open-source tools worth knowing, contributions upstream, and running your own instead of renting.',
  },
  {
    title: 'Projects',
    slug: 'projects',
    featured: true,
    description:
      'Things I built: what they do, how they work and what I learned along the way, this website included.',
  },
  {
    title: 'Services',
    slug: 'services',
    featured: true,
    description:
      'Self-hosted and third-party services I run or rely on, how they are set up and whether they are worth it.',
  },
]
