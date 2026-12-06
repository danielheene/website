import { translate } from '@/lib/i18n'
import { SKILL_TYPE } from '@/types/select-options'

import { SKILL_TYPE_BADGE_COLOR } from '../skillTypeBadgeColor'

const HEADING = '.group-by-header__heading'

const badgeRule = (skillType: (typeof SKILL_TYPE)[keyof typeof SKILL_TYPE]): string => {
  const selector = `${HEADING}[data-group-id="${skillType}"]`
  const label = JSON.stringify(translate('en', `skill.type.${skillType}`))
  const color = SKILL_TYPE_BADGE_COLOR[skillType]

  return [
    `${selector} { font-size: 0; --badge-color: var(--color-${color}-600); }`,
    `${selector}::before { content: ${label}; }`,
  ].join('\n')
}

/**
 * Payload's group-by header only renders the raw select value as text (no component slot), so
 * this restyles it by its `data-group-id` into the same light Badge the `type` cell shows.
 */
export const GroupByHeaderBadges = () => {
  const selectors = Object.values(SKILL_TYPE)
    .map((skillType) => `${HEADING}[data-group-id="${skillType}"]::before`)
    .join(',\n')

  const css = [
    `${selectors} {`,
    '  display: inline-flex;',
    '  padding: 0.4em 0.5em;',
    '  border: 1px solid var(--badge-color);',
    '  border-radius: var(--radius-sm);',
    '  background: color-mix(in oklab, var(--badge-color) 15%, transparent);',
    '  color: color-mix(in oklab, var(--badge-color) 10%, contrast-color(var(--color-background)) 90%);',
    '  font-family: var(--font-mono);',
    '  font-size: 1rem;',
    '  font-weight: 400;',
    '  line-height: 1rem;',
    '  white-space: nowrap;',
    '}',
    ...Object.values(SKILL_TYPE).map(badgeRule),
  ].join('\n')

  return <style>{css}</style>
}
