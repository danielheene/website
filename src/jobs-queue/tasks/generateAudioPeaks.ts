import type { TaskConfig } from 'payload'

import {
  documentTaskConcurrency,
  documentTaskInputSchema,
} from '@/jobs-queue/lib/documentTaskConfig'
import { handlerPath } from '@/jobs-queue/lib/handlerPath'
import { TaskSlug } from '@/types/jobs-queue'

/** The loudness per slice of an audio upload, which the player draws as its waveform. */
export const generateAudioPeaks: TaskConfig<TaskSlug['GenerateAudioPeaks']> = {
  slug: TaskSlug.GenerateAudioPeaks,
  label: 'Generate Audio Peaks',
  retries: 2,
  concurrency: documentTaskConcurrency(TaskSlug.GenerateAudioPeaks),
  inputSchema: documentTaskInputSchema(TaskSlug.GenerateAudioPeaks),
  outputSchema: [
    {
      name: 'updated',
      type: 'checkbox',
    },
  ],
  handler: handlerPath('generateAudioPeaks.ts'),
}
