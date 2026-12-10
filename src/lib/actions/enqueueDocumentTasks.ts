'use server'

import config from '@payload-config'
import { getPayload } from 'payload'

import { z } from 'zod'

import { requireSession } from '@/lib/actions/requireSession'
import {
  type DocumentTask,
  documentTaskAppliesTo,
  isDocumentTask,
} from '@/lib/documentTasks/definitions'
import { enqueueDocumentTaskById } from '@/lib/documentTasks/enqueueDocumentTask'
import { isReferenceTracked } from '@/plugins/references/excludedCollections'
import { QueueSlug, TaskSlug } from '@/types/jobs-queue'

type TaskArgs = {
  task: string
  collection: string
  steps: string[]
}

const checkTask = (task: string, collection: string): DocumentTask => {
  if (!isDocumentTask(task) || !documentTaskAppliesTo(task, collection, isReferenceTracked)) {
    throw new Error(`"${task}" does not apply to "${collection}"`)
  }

  return task
}

/** Queues a document task for one document (the edit view's menu). */
export const enqueueDocumentTaskAction = async ({
  id,
  ...args
}: TaskArgs & {
  id: string
}): Promise<{
  jobId: string
}> => {
  await requireSession()

  const task = checkTask(args.task, args.collection)
  const payload = await getPayload({ config })

  const job = await enqueueDocumentTaskById({
    payload,
    task,
    collection: args.collection,
    id,
    steps: args.steps,
  })

  return { jobId: String(job.id) }
}

// a selection is whatever the list view shows checked; past this the editor should run on all
const MAX_SELECTED_IDS = 500

const collectionTasksInput = z.object({
  collection: z.string().min(1),
  tasks: z
    .array(z.object({ task: z.string(), steps: z.array(z.string()).default([]) }))
    .min(1, 'Pick at least one task.'),
  ids: z
    .array(z.string().min(1))
    .max(MAX_SELECTED_IDS, `Select at most ${MAX_SELECTED_IDS} documents, or none to run on all.`)
    .default([]),
})

/**
 * Queues one `regenerate` job per task, each queueing its document task for the selected
 * documents, or for every document of the collection when `ids` is empty (the list view's menu).
 */
export const enqueueCollectionTasksAction = async (
  args: z.input<typeof collectionTasksInput>,
): Promise<{
  jobIds: string[]
}> => {
  await requireSession()

  const parsed = collectionTasksInput.safeParse(args)

  if (!parsed.success) throw new Error(z.prettifyError(parsed.error))

  const { collection, ids } = parsed.data

  const tasks = parsed.data.tasks.map(({ task, steps }) => ({
    task: checkTask(task, collection),
    steps,
  }))

  const payload = await getPayload({ config })

  const jobIds: string[] = []

  for (const { task, steps } of tasks) {
    const job = await payload.jobs.queue({
      task: TaskSlug.Regenerate,
      queue: QueueSlug.Default,
      input: {
        task,
        collection,
        steps,
        ids,
      },
    })

    jobIds.push(String(job.id))
  }

  return { jobIds }
}

/** Queues `rebuildReferenceIndex` (the Document References list menu). */
export const enqueueRebuildReferenceIndexAction = async (): Promise<{
  jobId: string
}> => {
  await requireSession()

  const payload = await getPayload({ config })

  const job = await payload.jobs.queue({
    task: TaskSlug.RebuildReferenceIndex,
    queue: QueueSlug.Default,
    input: {},
  })

  return { jobId: String(job.id) }
}

/** Queues `syncSkillSorting` (the Skills list menu and the PDF Generator global). */
export const enqueueSyncSkillSortingAction = async (): Promise<{
  jobId: string
}> => {
  await requireSession()

  const payload = await getPayload({ config })

  const job = await payload.jobs.queue({
    task: TaskSlug.SyncSkillSorting,
    queue: QueueSlug.HookHandler,
    input: {},
  })

  return { jobId: String(job.id) }
}
