import type { TaskConfig } from 'payload'

import {
  documentTaskConcurrency,
  documentTaskInputSchema,
} from '@/jobs-queue/lib/documentTaskConfig'
import { handlerPath } from '@/jobs-queue/lib/handlerPath'
import { TaskSlug } from '@/types/jobs-queue'

/** Narrates a post with ElevenLabs text-to-speech; queued when a published post's text changes. */
export const generateBlogPostAudio: TaskConfig<TaskSlug['GenerateBlogPostAudio']> = {
  slug: TaskSlug.GenerateBlogPostAudio,
  label: 'Generate Blog Post Audio',
  retries: 2,
  concurrency: documentTaskConcurrency(TaskSlug.GenerateBlogPostAudio),
  inputSchema: documentTaskInputSchema(TaskSlug.GenerateBlogPostAudio),
  outputSchema: [
    {
      name: 'generated',
      type: 'checkbox',
    },
  ],
  handler: handlerPath('generateBlogPostAudio.ts'),
}
