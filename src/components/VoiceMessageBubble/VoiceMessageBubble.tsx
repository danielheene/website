'use client'

import { type JSX, useEffect, useRef, useState } from 'react'

import { tv, type VariantProps } from 'tailwind-variants'

import { Button } from '@/components/Button'

// rendered until the waveform is measured, so server and first client render agree
const DEFAULT_BAR_COUNT = 30

const MIN_BAR_COUNT = 8

// in rem, so the pitch follows the root font size beyond 1920px: `w-0.5` plus the narrowest gap
const BAR_WIDTH_REM = 0.125
const MIN_BAR_GAP_REM = 0.25

export const voiceMessageBubbleStyles = tv({
  slots: {
    root: 'flex items-center gap-3 p-3',
    bar: 'w-0.5 shrink-0 grow-0 rounded transition-opacity duration-150',
    time: 'font-mono text-sm tabular-nums',
  },
  variants: {
    variant: {
      default: {
        root: 'border border-border bg-background text-foreground',
        bar: 'bg-foreground',
      },
      inverse: {
        root: 'bg-foreground text-background',
        bar: 'bg-background',
      },
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

export type VoiceMessageBubbleProps = {
  audioSrc: string
  /** Shown until the audio's metadata reports the real duration, in seconds. */
  duration?: number
  label?: string
  className?: string
} & VariantProps<typeof voiceMessageBubbleStyles>

// deterministic, so server and client render the same waveform
const barHeight = (index: number): number =>
  4 + Math.round(Math.abs(Math.sin(index * 12.9898) * 43758.5453) % 12)

/** How many bars fit in `width` px with at least the minimum gap between them. */
export const fitBarCount = (width: number, remPx: number): number => {
  const bar = BAR_WIDTH_REM * remPx
  const gap = MIN_BAR_GAP_REM * remPx

  return Math.max(MIN_BAR_COUNT, Math.floor((width + gap) / (bar + gap)))
}

const formatTime = (seconds: number): string => {
  const total = Math.max(0, Math.round(seconds))

  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export const VoiceMessageBubble = ({
  audioSrc,
  duration: initialDuration = 0,
  label = 'Voice message',
  variant,
  className,
}: VoiceMessageBubbleProps): JSX.Element => {
  const audioRef = useRef<HTMLAudioElement>(null)
  const waveformRef = useRef<HTMLDivElement>(null)
  const [barCount, setBarCount] = useState(DEFAULT_BAR_COUNT)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(initialDuration)

  const styles = voiceMessageBubbleStyles({ variant })
  const progress = duration > 0 ? currentTime / duration : 0

  useEffect(() => {
    const waveform = waveformRef.current

    if (!waveform) return

    const observer = new ResizeObserver(([entry]) => {
      const remPx = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16

      setBarCount(fitBarCount(entry.contentRect.width, remPx))
    })

    observer.observe(waveform)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const audio = audioRef.current

    return () => audio?.pause()
  }, [])

  const togglePlay = async () => {
    const audio = audioRef.current

    if (!audio) return

    if (!audio.paused) {
      audio.pause()

      return
    }

    try {
      await audio.play()
    } catch {
      // play() rejects when the source can't load or autoplay is blocked; the button stays on "play"
    }
  }

  const seek = (value: number) => {
    const audio = audioRef.current

    if (!audio || duration <= 0) return

    audio.currentTime = value
    setCurrentTime(value)
  }

  return (
    <fieldset className={styles.root({ className })} aria-label={label}>
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption -- voice messages have no caption file; the label names the recording */}
      <audio
        ref={audioRef}
        src={audioSrc}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          const { duration: mediaDuration } = event.currentTarget

          if (Number.isFinite(mediaDuration)) setDuration(mediaDuration)
        }}
      />

      <Button
        variant={variant === 'inverse' ? 'inverse' : 'outline'}
        size="icon-sm"
        startIcon={isPlaying ? 'pause' : 'play'}
        aria-label={isPlaying ? 'Pause' : 'Play'}
        className="rounded-full"
        onClick={togglePlay}
      />

      <div className="relative h-6 min-w-32 flex-1 px-0.5">
        {/* measured without the padding, which `contentRect` leaves out too */}
        <div ref={waveformRef} className="flex size-full items-center justify-between">
          {Array.from({ length: barCount }, (_, index) => (
            <span
              key={index}
              aria-hidden="true"
              className={styles.bar({ className: index / barCount < progress ? '' : 'opacity-30' })}
              style={{ height: `${barHeight(index)}px` }}
            />
          ))}
        </div>

        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={currentTime}
          disabled={duration <= 0}
          aria-label="Seek"
          aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
          className="absolute inset-0 size-full opacity-0 enabled:cursor-pointer"
          onChange={(event) => seek(Number(event.currentTarget.value))}
        />
      </div>

      <span className={styles.time()}>
        {formatTime(isPlaying || currentTime > 0 ? currentTime : duration)}
      </span>
    </fieldset>
  )
}
