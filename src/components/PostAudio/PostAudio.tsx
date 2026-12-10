import type { JSX } from 'react'

import { isString } from 'lodash-es'

import { MP3Player } from '@/components/MP3Player'
import type { MediaAudio } from '@/types/payload'

type AudioFile = string | MediaAudio | null | undefined

export interface PostAudioProps {
  src: string
  /** Measured by the `generateAudioPeaks` task; until then the player draws a stand-in shape. */
  peaks?: number[]
}

/** The audio version of a blog post as a player, with the AI disclosure below it. */
export const PostAudio = ({ src, peaks }: PostAudioProps): JSX.Element => (
  <div className="flex flex-col gap-2">
    <MP3Player src={src} peaks={peaks} aria-label="Listen to this post" />
    <p className="text-xs text-muted-foreground">AI-generated narration</p>
  </div>
)

/** The post sidebar's audio section; `null` until the post's `audio.file` is populated. */
export const postAudioSection = (file: AudioFile) => {
  if (isString(file) || !file?.url) return null

  return {
    title: 'Listen',
    children: <PostAudio src={file.url} peaks={file.peaks?.length ? file.peaks : undefined} />,
  }
}
