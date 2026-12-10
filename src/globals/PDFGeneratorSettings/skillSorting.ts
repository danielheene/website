import { translate } from '@/lib/i18n'
import type { SkillSorting, SkillType, SkillTypeSortable } from '@/types/payload'
import { SKILL_TYPE } from '@/types/select-options'

export const skillSortingKeys: (keyof SkillSorting & string)[] = [
  'skillTypeSortable',
  // SAFETY: the values of SKILL_TYPE are the skill types
  ...(Object.values(SKILL_TYPE) as SkillType[]),
]

// SAFETY: each id is a SKILL_TYPE value with its translated label
export const skillTypeSortables = Object.values(SKILL_TYPE).map((skillType) => ({
  id: skillType,
  label: translate('en', `skill.type.${skillType}`),
})) as SkillTypeSortable[]
