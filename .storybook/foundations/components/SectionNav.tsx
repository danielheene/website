import type { FunctionComponent } from 'react'

import { ResetWrapper } from 'storybook/internal/components'

import { Icon } from '@/components/Icon'

export interface Section {
  title: string
  description: string
  /** An Iconify name or a house alias, see Foundations/Icons. */
  icon: string
  /** The Storybook path of the section's first entry, e.g. `/docs/foundations-colors--docs`. */
  path: string
}

/**
 * The Introduction's entry points: one card per top-level section. A docs page renders in the
 * preview iframe, so each link opens its path in the manager window (`target="_top"`).
 */
export const SectionNav: FunctionComponent<{ sections: Section[] }> = ({ sections }) => (
  <ResetWrapper>
    <nav aria-label="Storybook sections" className="sb-unstyled my-8">
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map(({ title, description, icon, path }) => (
          <li key={path}>
            <a
              href={`/?path=${path}`}
              target="_top"
              className="group flex h-full flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground no-underline transition-colors hover:border-primary focus-visible:border-primary"
            >
              <span className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-md bg-primary text-xl text-primary-foreground">
                  <Icon name={icon} aria-hidden="true" />
                </span>
                <span className="font-mono text-lg font-semibold text-foreground">{title}</span>
                <Icon
                  name="arrow-right"
                  aria-hidden="true"
                  className="ml-auto text-xl text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
                />
              </span>
              <span className="text-sm text-muted-foreground">{description}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  </ResetWrapper>
)
