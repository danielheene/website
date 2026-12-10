import { Badge } from '@/components/Badge'

import { SKILL_TYPE_BADGE_COLOR } from '../skillTypeBadgeColor'

type SkillTypeBadgeProps = {
  label: string
  value: string
}

export const SkillTypeBadge = ({ label, value }: SkillTypeBadgeProps) => {
  // SAFETY: an unknown value indexes to undefined and falls back to gray
  const color = SKILL_TYPE_BADGE_COLOR[value as keyof typeof SKILL_TYPE_BADGE_COLOR] ?? 'gray'

  return (
    <Badge color={color} size="sm">
      {label}
    </Badge>
  )
}
