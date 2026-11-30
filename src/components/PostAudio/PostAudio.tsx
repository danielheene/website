import type { JSX } from 'react'

import { isString } from 'lodash-es'

import { VoiceMessageBubble } from '@/components/VoiceMessageBubble'
import type { MediaAudio } from '@/types/payload'

type AudioFile = string | MediaAudio | null | undefined

const audioUrl = (file: AudioFile): string | null => (isString(file) ? null : (file?.url ?? null))

/** The audio version of a blog post as a voice message, with the AI disclosure below it. */
export const PostAudio = ({ src }: { src: string }): JSX.Element => (
  <div className="flex flex-col gap-2">
    <VoiceMessageBubble audioSrc={src} label="Listen to this post" />
    <p className="text-xs text-muted-foreground">AI-generated narration</p>
  </div>
)

/** The post sidebar's audio section; `null` until the post's `audio.file` is populated. */
export const postAudioSection = (file: AudioFile) => {
  const src = audioUrl(file)

  return src
    ? {
        title: 'Listen',
        children: <PostAudio src={src} />,
      }
    : null
}
