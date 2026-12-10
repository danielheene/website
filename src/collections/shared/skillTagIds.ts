import { isNonNullObject } from '@/lib/isNonNullObject'

type SkillTagRelation = {
  value: string | { id: string }
}

/** The ids of a document's skill tags; a Local API save hands its hooks the tags populated. */
export const skillTagIds = (doc: { skillTags?: SkillTagRelation[] | null } | null | undefined) =>
  (doc?.skillTags ?? []).map(({ value }) => String(isNonNullObject(value) ? value.id : value))
