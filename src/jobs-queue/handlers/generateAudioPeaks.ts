import type { TaskHandler } from 'payload'

import { registerMediabunnyServer } from '@mediabunny/server'
import { ALL_FORMATS, AudioSampleSink, BufferSource, Input } from 'mediabunny'

import {
  fetchUploadOriginal,
  latestWriteOptions,
  loadLatestDocument,
} from '@/jobs-queue/lib/documentTaskHandler'
import { createPeakAccumulator, mixDown } from '@/lib/audio/peaks'
import { CollectionSlug } from '@/types/collections'
import { TaskSlug } from '@/types/jobs-queue'

registerMediabunnyServer()

/** Decodes the whole file chunk by chunk and measures its loudness per slice. */
const measurePeaks = async (data: Buffer): Promise<number[]> => {
  using input = new Input({
    formats: ALL_FORMATS,
    source: new BufferSource(data),
  })

  const track = await input.getPrimaryAudioTrack()

  if (!track) throw new Error('No audio track found in the file')

  const duration = await track.computeDuration()

  if (!(duration > 0)) throw new Error('The audio track has no duration')

  const peaks = createPeakAccumulator(duration)

  for await (const sample of new AudioSampleSink(track).samples()) {
    try {
      const planes = Array.from({ length: sample.numberOfChannels }, (_, planeIndex) => {
        const plane = new Float32Array(sample.numberOfFrames)

        sample.copyTo(plane, { planeIndex, format: 'f32-planar' })

        return plane
      })

      peaks.add(mixDown(planes), sample.timestamp, sample.sampleRate)
    } finally {
      sample.close()
    }
  }

  return peaks.result()
}

const run: TaskHandler<TaskSlug['GenerateAudioPeaks']> = async ({ input, req: { payload } }) => {
  const audio = await loadLatestDocument(payload, CollectionSlug.MediaAudios, input.id)

  if (!audio?.url) return { output: { updated: false } }

  const { data } = await fetchUploadOriginal(audio.url)
  const peaks = await measurePeaks(data)

  await payload.update({
    ...latestWriteOptions(payload, TaskSlug.GenerateAudioPeaks, CollectionSlug.MediaAudios, audio),
    collection: CollectionSlug.MediaAudios,
    data: {
      peaks,
    },
  })

  return { output: { updated: true } }
}

export const handler = run
