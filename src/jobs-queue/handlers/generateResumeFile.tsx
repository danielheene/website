import { renderToBuffer } from '@react-pdf/renderer'
import type { TaskHandler } from 'payload'

import { ResumeDocument } from '@/pdf'
import { DocumentData } from '@/pdf/types'
import { CollectionSlug } from '@/types/collections'
import { TaskSlug } from '@/types/jobs-queue'

const run: TaskHandler<TaskSlug['GenerateResumeFile']> = async ({ input, req: { payload } }) => {
  const { filename, createdAt, resumeDocumentData } = input

  payload.logger.info(`Rendering resume PDF: ${filename}`)

  // The rendered buffer stays local to this task — it is never passed
  // through a task's input/output, which would persist it as JSON.
  // SAFETY: the task's JSON input carries the DocumentData its enqueuer built
  const documentData = resumeDocumentData as DocumentData

  const arrayBufferLike = await renderToBuffer(<ResumeDocument {...documentData} />)

  const fileSizeBytes = Buffer.byteLength(arrayBufferLike)

  payload.logger.info(`Uploading resume file: ${filename}`)

  const { id, checksum } = await payload.create({
    collection: CollectionSlug.MediaFiles,
    data: {
      createdAt,
      generatorFlags: ['resume-asset', 'thumbnail', 'document'],
    },
    file: {
      data: Buffer.from(arrayBufferLike),
      name: `${filename}.pdf`,
      mimetype: 'application/pdf',
      size: fileSizeBytes,
    },
    context: {
      skipGenerateDocumentThumbnails: true,
    },
  })

  if (!checksum) {
    throw new Error(`Uploaded resume file ${filename} has no checksum`)
  }

  payload.logger.info(`Uploaded resume file: ${filename}`)

  return {
    output: {
      resumeFileId: id,
      resumeFileChecksum: checksum,
    },
  }
}

export const handler = run
