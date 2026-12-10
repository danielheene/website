import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'

import { difference, union } from 'lodash-es'

import { isUnpublishedDraftSave } from '@/collections/shared/isUnpublishedDraftSave'
import { skillTagIds } from '@/collections/shared/skillTagIds'
import { enqueueDocumentTaskById } from '@/lib/documentTasks/enqueueDocumentTask'
import { CollectionSlug } from '@/types/collections'
import { TaskSlug } from '@/types/jobs-queue'
import type { ResumeSkillData } from '@/types/payload'

const queueForTags = async (req: PayloadRequest, skillTagIds: string[]) => {
  for (const skillTagId of skillTagIds) {
    await enqueueDocumentTaskById({
      payload: req.payload,
      task: TaskSlug.CalculateSkillTag,
      collection: CollectionSlug.ResumeSkillTags,
      id: skillTagId,
      steps: ['type'],
    })
  }
}

/**
 * Re-resolves the type of every skill tag a skill change can affect (the `type` step of
 * `calculateSkillTag`).
 *
 * A changed skill type, publish state or trash state moves every tag the skill
 * had before or has now; otherwise only the tags added or removed need it.
 * Unpublished draft saves are skipped, as the task reads published skills only.
 */
export const enqueueCalculateSkillTagType: CollectionAfterChangeHook<ResumeSkillData> = async ({
  previousDoc,
  doc,
  req,
}) => {
  if (isUnpublishedDraftSave(doc, previousDoc)) return doc

  const everyTagAffected =
    previousDoc?.type !== doc.type ||
    previousDoc?._status !== doc._status ||
    Boolean(previousDoc?.deletedAt) !== Boolean(doc.deletedAt)

  const prevTags = skillTagIds(previousDoc)
  const nextTags = skillTagIds(doc)

  const changedTags = everyTagAffected
    ? union(prevTags, nextTags)
    : union(difference(prevTags, nextTags), difference(nextTags, prevTags))

  await queueForTags(req, changedTags)

  return doc
}

/**
 * A permanent delete (e.g. emptying the trash) never reaches `afterChange`, so
 * the tags the deleted skill carried are re-resolved from here.
 */
export const enqueueCalculateSkillTagTypeAfterDelete: CollectionAfterDeleteHook<
  ResumeSkillData
> = async ({ doc, req }) => {
  await queueForTags(req, skillTagIds(doc))

  return doc
}
