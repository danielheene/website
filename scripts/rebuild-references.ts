/**
 *    Rebuilds the reference index from existing content, in this process.
 *
 *    Usage:
 *      bun run refs:rebuild
 *
 *    References are normally written by the `references` plugin on save, so
 *    this repairs the table. The Document References list menu queues the
 *    same rebuild as a job for the worker.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { rebuildReferenceIndex } from '@/lib/references/rebuildReferenceIndex'

const payload = await getPayload({
  config,
})

const { documents, references } = await rebuildReferenceIndex(payload)

payload.logger.info(`Rebuilt the reference index: ${documents} documents, ${references} references`)

process.exit(0)
