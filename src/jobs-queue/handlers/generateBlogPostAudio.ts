import type { TaskHandler } from 'payload'

import { isString } from 'lodash-es'

import type { GeneratorFlag } from '@/fields/GeneratorFlags'
import { loadLatestDocument, latestWriteOptions } from '@/jobs-queue/lib/documentTaskHandler'
import { narrationHash, postNarrationText } from '@/lib/blog/narrationText'
import { generateSpeech } from '@/lib/elevenlabs/generateSpeech'
import { extractErrorMessage } from '@/lib/extractErrorMessage'
import { CollectionSlug } from '@/types/collections'
import { TaskSlug } from '@/types/jobs-queue'

/**
 * Narrates a post and points its `audio.file` at the new recording, replacing the current one.
 * The hook queues it when a published post's narrated text changed; the edit view's menu runs it
 * on request.
 */
const run: TaskHandler<TaskSlug['GenerateBlogPostAudio']> = async ({ input, req }) => {
  const { payload } = req

  const skip = (reason: string) => {
    payload.logger.info(`Skipped audio for blog post ${input.id}: ${reason}`)

    return { output: { generated: false } }
  }

  if (!process.env.ELEVENLABS_API_KEY) return skip('ELEVENLABS_API_KEY is not configured')

  const post = await loadLatestDocument(payload, CollectionSlug.BlogPosts, input.id)

  if (!post) return skip('it no longer exists')

  const text = postNarrationText(post)

  if (!text) return skip('it has no content text')

  const audio = await generateSpeech(text)

  const { id: fileId } = await payload.create({
    collection: CollectionSlug.MediaAudios,
    data: {
      generatorFlags: ['narration'] satisfies GeneratorFlag[],
    },
    file: {
      data: audio,
      name: `${post.slug || post.id}-narration.mp3`,
      mimetype: 'audio/mpeg',
      size: audio.byteLength,
    },
  })

  // loaded at depth 0, so a stored relation is its id
  const previous = post.audio?.file
  const previousId = isString(previous) ? previous : previous?.id

  await payload.update({
    ...latestWriteOptions(payload, TaskSlug.GenerateBlogPostAudio, CollectionSlug.BlogPosts, post),
    collection: CollectionSlug.BlogPosts,
    data: {
      audio: {
        file: fileId,
        sourceHash: narrationHash(text),
      },
    },
  })

  if (previousId && previousId !== fileId) {
    try {
      // the post's reference rows still list the old file until its sync job runs
      await payload.delete({
        collection: CollectionSlug.MediaAudios,
        id: previousId,
        context: { skipReferences: true },
      })
    } catch (error) {
      payload.logger.error(
        `Failed to delete the previous audio of blog post ${input.id}: ${extractErrorMessage(error)}`,
      )
    }
  }

  payload.logger.info(`Generated audio for blog post ${input.id}`)

  return { output: { generated: true } }
}

export const handler = run
