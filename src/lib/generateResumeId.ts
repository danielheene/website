import config from '@payload-config'
import { getPayload } from 'payload'

import { customAlphabet } from 'nanoid'

import { CollectionSlug } from '@/types/collections'

/*
 * 5-letter A-Z alphabet: short enough to type url by hand from a printed resume
 * needs ~488 IDs for 1% collision risk (https://zelark.github.io/nano-id-cc/)
 */
const nanoid = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ', 5)

/**
 * Generate a resume ID that is unique in the database
 * Retries until `ResumeDocuments` has no doc with that slug.
 */
export const generateResumeId = async (): Promise<string> => {
  const payload = await getPayload({
    config,
  })

  const nextId = nanoid()

  const { totalDocs } = await payload.count({
    collection: CollectionSlug.ResumeDocuments,
    where: {
      slug: {
        equals: nextId,
      },
    },
  })

  return totalDocs === 0 ? nextId : generateResumeId()
}
