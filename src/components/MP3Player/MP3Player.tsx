'use client'

import {
  type ComponentProps,
  createContext,
  type CSSProperties,
  type JSX,
  type KeyboardEvent,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { tv, cn } from 'tailwind-variants'

import { Button } from '@/components/Button'
import { Icon } from '@/components/Icon'

import {
  BAR_GAP_REM,
  BAR_WIDTH_REM,
  barMetrics,
  DEFAULT_BAR_COUNT,
  fitBarCount,
  fitPeaks,
  placeholderPeaks,
} from './waveform'

export const formatTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'

  const whole = Math.floor(seconds)
  const hours = Math.floor(whole / 3600)
  const minutes = Math.floor((whole % 3600) / 60)
  const secs = String(whole % 60).padStart(2, '0')

  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${secs}` : `${minutes}:${secs}`
}

export const mp3PlayerStyles = tv({
  slots: {
    root: 'flex w-full min-w-0 items-center gap-3 rounded-lg border border-border bg-card p-2.5 text-card-foreground',
    playIcon: [
      'absolute inset-0 m-auto size-4.5 scale-25 opacity-0 blur-[4px]',
      'transition-[opacity,scale,filter] duration-200 ease-out motion-reduce:transition-none',
      'data-[shown=true]:scale-100 data-[shown=true]:opacity-100 data-[shown=true]:blur-none',
    ],
    time: 'shrink-0 font-mono text-xs text-muted-foreground tabular-nums',
    waveform: [
      'relative flex h-10 min-w-0 items-center overflow-hidden',
      'rounded-xs has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
    ],
    bars: 'flex h-full items-center gap-(--gap)',
    bar: 'shrink-0 rounded-full',
    seek: 'absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default',
    speed: 'w-[65px] rounded-full px-0 tabular-nums corner-round',
  },
})

const styles = mp3PlayerStyles()

/*
 * Split in two so the per-frame time updates (TimeContext) only re-render the parts that show the
 * time; everything else changes rarely and lives in PlayerContext.
 */

type PlayerContextValue = {
  src: string
  peaks?: number[]
  duration: number
  paused: boolean
  waiting: boolean
  error: boolean
  playbackRate: number
  toggle: () => void
  seek: (seconds: number) => void
  setRate: (rate: number) => void
  setScrubTime: (seconds: number | null) => void
}

type TimeContextValue = {
  currentTime: number
  scrubTime: number | null
}

const PlayerContext = createContext<PlayerContextValue | null>(null)
const TimeContext = createContext<TimeContextValue | null>(null)

const usePlayer = (): PlayerContextValue => {
  const context = useContext(PlayerContext)

  if (!context) throw new Error('MP3Player parts must be used within <MP3Player>')

  return context
}

const useTime = (): TimeContextValue => {
  const context = useContext(TimeContext)

  if (!context) throw new Error('MP3Player parts must be used within <MP3Player>')

  return context
}

export type MP3PlayerProps = Omit<ComponentProps<'fieldset'>, 'title'> & {
  src: string
  /** Shown on the lock screen and in the OS media controls. */
  title?: string
  artist?: string
  artwork?: string
  /** Loudness per slice of the audio (0–1); without them the waveform is a stand-in shape. */
  peaks?: number[]
  autoPlay?: boolean
  loop?: boolean
}

// one playing element at a time across every mounted player
let current: HTMLAudioElement | null = null

const MEDIA_SESSION_ACTIONS = [
  'play',
  'pause',
  'seekto',
  'seekbackward',
  'seekforward',
] as const satisfies MediaSessionAction[]

export const MP3Player = ({
  src,
  title,
  artist,
  artwork,
  peaks,
  autoPlay,
  loop,
  className,
  children,
  ...props
}: MP3PlayerProps): JSX.Element => {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [duration, setDuration] = useState(0)
  const [paused, setPaused] = useState(true)
  const [waiting, setWaiting] = useState(false)
  const [error, setError] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [currentTime, setCurrentTime] = useState(0)
  const [scrubTime, setScrubTime] = useState<number | null>(null)

  const hasMediaSession =
    title !== undefined && typeof navigator !== 'undefined' && 'mediaSession' in navigator

  // reads the element rather than state, so the event that just changed a value can call it
  const updatePositionState = useCallback(() => {
    const audio = audioRef.current

    if (!hasMediaSession || !audio || !Number.isFinite(audio.duration) || !audio.duration) return

    try {
      navigator.mediaSession.setPositionState({
        duration: audio.duration,
        playbackRate: audio.playbackRate,
        position: Math.min(audio.currentTime, audio.duration),
      })
    } catch {
      // throws when a stale call passes a position beyond the duration
    }
  }, [hasMediaSession])

  const seek = useCallback(
    (seconds: number) => {
      const audio = audioRef.current

      if (!audio) return

      // the element's duration, not state: Media Session handlers keep this function from before
      // the metadata loaded
      const end = Number.isFinite(audio.duration) ? audio.duration : seconds
      const clamped = Math.min(Math.max(seconds, 0), end)

      audio.currentTime = clamped
      // set right away, or the waveform snaps back until `seeked` arrives
      setCurrentTime(clamped)
      updatePositionState()
    },
    [updatePositionState],
  )

  const toggle = useCallback(() => {
    const audio = audioRef.current

    if (!audio) return

    if (audio.paused) {
      // rejects when the source can't load or autoplay is blocked; the button stays on "play"
      audio.play().catch(() => {})
    } else {
      audio.pause()
    }
  }, [])

  const setRate = useCallback((rate: number) => {
    if (audioRef.current) audioRef.current.playbackRate = rate
  }, [])

  // `timeupdate` fires only ~4 times a second, which makes the waveform step
  useEffect(() => {
    if (paused) return

    let frame = 0

    const tick = () => {
      if (audioRef.current) setCurrentTime(audioRef.current.currentTime)

      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [paused])

  useEffect(() => {
    const audio = audioRef.current

    return () => {
      audio?.pause()

      if (!audio || current !== audio) return

      current = null

      if (!hasMediaSession) return

      navigator.mediaSession.metadata = null

      for (const action of MEDIA_SESSION_ACTIONS) {
        navigator.mediaSession.setActionHandler(action, null)
      }
    }
  }, [hasMediaSession])

  const handleDuration = () => {
    const mediaDuration = audioRef.current?.duration ?? Number.NaN

    setDuration(Number.isFinite(mediaDuration) ? mediaDuration : 0)
  }

  /**
   * The element starts loading before React attaches its listeners (server-rendered HTML, client
   * navigation), so `loadedmetadata` or `error` may already have fired by the time it mounts.
   */
  const attachAudio = useCallback((audio: HTMLAudioElement | null) => {
    audioRef.current = audio

    if (!audio) return

    if (audio.error) setError(true)

    if (audio.readyState >= HTMLMediaElement.HAVE_METADATA && Number.isFinite(audio.duration)) {
      setDuration(audio.duration)
    }
  }, [])

  const handlePlay = () => {
    const audio = audioRef.current

    setPaused(false)

    if (!audio) return

    if (current && current !== audio) current.pause()

    current = audio

    if (hasMediaSession) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: title ?? '',
        artist: artist ?? '',
        artwork: artwork ? [{ src: artwork }] : [],
      })
      navigator.mediaSession.setActionHandler('play', () => {
        audio.play().catch(() => {})
      })
      navigator.mediaSession.setActionHandler('pause', () => audio.pause())
      navigator.mediaSession.setActionHandler('seekto', ({ seekTime }) => {
        if (seekTime != null) seek(seekTime)
      })
      navigator.mediaSession.setActionHandler('seekbackward', ({ seekOffset }) =>
        seek(audio.currentTime - (seekOffset ?? 10)),
      )
      navigator.mediaSession.setActionHandler('seekforward', ({ seekOffset }) =>
        seek(audio.currentTime + (seekOffset ?? 10)),
      )
    }

    updatePositionState()
  }

  const handleTimeUpdate = () => {
    if (audioRef.current) setCurrentTime(audioRef.current.currentTime)
  }

  const playerContextValue = useMemo<PlayerContextValue>(
    () => ({
      src,
      peaks,
      duration,
      paused,
      waiting,
      error,
      playbackRate,
      toggle,
      seek,
      setRate,
      setScrubTime,
    }),
    [src, peaks, duration, paused, waiting, error, playbackRate, toggle, seek, setRate],
  )

  const timeContextValue = useMemo<TimeContextValue>(
    () => ({ currentTime, scrubTime }),
    [currentTime, scrubTime],
  )

  return (
    <PlayerContext.Provider value={playerContextValue}>
      <TimeContext.Provider value={timeContextValue}>
        <fieldset data-slot="mp3-player" className={styles.root({ className })} {...props}>
          {children ?? (
            <>
              <MP3PlayerPlay />
              <MP3PlayerWaveform className="flex-1" />
              <MP3PlayerTime remaining />
              <MP3PlayerSpeed />
            </>
          )}

          {/* oxlint-disable-next-line jsx-a11y/media-has-caption -- spoken audio without a caption file; the fieldset's label names it */}
          <audio
            ref={attachAudio}
            src={src}
            autoPlay={autoPlay}
            loop={loop}
            preload="metadata"
            hidden
            onLoadedMetadata={() => {
              handleDuration()
              updatePositionState()
            }}
            onDurationChange={handleDuration}
            onPlay={handlePlay}
            onPause={() => setPaused(true)}
            onEnded={() => setPaused(true)}
            onWaiting={() => setWaiting(true)}
            onPlaying={() => setWaiting(false)}
            onCanPlay={() => setWaiting(false)}
            onRateChange={() => {
              if (audioRef.current) setPlaybackRate(audioRef.current.playbackRate)

              updatePositionState()
            }}
            onLoadStart={() => setError(false)}
            onError={() => setError(true)}
            onTimeUpdate={handleTimeUpdate}
            onSeeked={handleTimeUpdate}
          />
        </fieldset>
      </TimeContext.Provider>
    </PlayerContext.Provider>
  )
}

export const MP3PlayerPlay = ({ className }: { className?: string }): JSX.Element => {
  const { paused, waiting, error, toggle } = usePlayer()
  const showLoader = waiting && !paused

  return (
    <Button
      type="button"
      size="icon"
      className={cn(['rounded-full border-none', className])}
      onClick={toggle}
      disabled={error}
      aria-label={error ? 'Audio unavailable' : paused ? 'Play' : 'Pause'}
    >
      <span className="relative block size-4.5">
        <Icon name="play" className={styles.playIcon()} data-shown={paused && !showLoader} />
        <Icon name="pause" className={styles.playIcon()} data-shown={!paused && !showLoader} />
        <Icon
          name="loading"
          className={styles.playIcon({ className: 'animate-spin' })}
          data-shown={showLoader}
        />
      </span>
    </Button>
  )
}

export type MP3PlayerTimeProps = ComponentProps<'span'> & {
  remaining?: boolean
  format?: (seconds: number) => string
}

export const MP3PlayerTime = ({
  remaining,
  format = formatTime,
  className,
  ...props
}: MP3PlayerTimeProps): JSX.Element => {
  const { duration } = usePlayer()
  const { currentTime, scrubTime } = useTime()
  const time = scrubTime ?? currentTime

  return (
    <span className={styles.time({ className })} {...props}>
      {remaining ? `-${format(Math.max(0, duration - time))}` : format(time)}
    </span>
  )
}

/** Fits the bar count to the waveform's width, with bar and gap sizes in whole px. */
const useFittedBars = () => {
  const [element, setElement] = useState<HTMLDivElement | null>(null)
  const [layout, setLayout] = useState<{ count: number; bar: number; gap: number } | null>(null)

  useEffect(() => {
    if (!element) return

    const measure = (width: number) => {
      const remPx = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
      const { bar, gap } = barMetrics(remPx)

      setLayout({ count: fitBarCount(width, bar, gap), bar, gap })
    }

    // measured once up front: the observer's first callback waits for a rendering step
    measure(element.clientWidth)

    const observer = new ResizeObserver(([entry]) => measure(entry.contentRect.width))

    observer.observe(element)

    return () => observer.disconnect()
  }, [element])

  return [layout, setElement] as const
}

// memoized, so the per-frame time updates re-render one clip value rather than every bar
const Bars = memo(function Bars({ peaks, className }: { peaks: number[]; className: string }) {
  return (
    <div className={styles.bars()}>
      {peaks.map((peak, index) => (
        <span
          key={index}
          className={styles.bar({ className })}
          style={{ height: `max(${peak * 100}%, var(--bar))`, width: 'var(--bar)' }}
        />
      ))}
    </div>
  )
})

const SEEK_KEYS = new Map([
  ['ArrowLeft', -5],
  ['ArrowDown', -5],
  ['ArrowRight', 5],
  ['ArrowUp', 5],
  ['PageDown', -15],
  ['PageUp', 15],
])

export type MP3PlayerWaveformProps = Omit<ComponentProps<'div'>, 'children'> & {
  peaks?: number[]
}

/** The seek control: a waveform that fills in as the audio plays. */
export const MP3PlayerWaveform = ({
  peaks: peaksProp,
  className,
  style,
  ...props
}: MP3PlayerWaveformProps): JSX.Element => {
  const { src, duration, error, peaks: contextPeaks, seek, setScrubTime, toggle } = usePlayer()
  const { currentTime, scrubTime } = useTime()
  const [layout, measureRef] = useFittedBars()
  // a ref, not state: the `change` right after `pointerdown` must already see it
  const draggingRef = useRef(false)

  const sourcePeaks = peaksProp ?? contextPeaks
  const count = layout?.count ?? DEFAULT_BAR_COUNT

  const peaks = useMemo(
    () =>
      sourcePeaks && sourcePeaks.length > 0
        ? fitPeaks(sourcePeaks, count)
        : placeholderPeaks(src, count),
    [sourcePeaks, src, count],
  )

  const time = scrubTime ?? currentTime
  const played = duration > 0 ? Math.min(100, (time / duration) * 100) : 0

  const commitScrub = () => {
    if (scrubTime != null) seek(scrubTime)

    setScrubTime(null)
    draggingRef.current = false
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // a range input ignores Space, which plays and pauses everywhere else in the player
    if (event.key === ' ') {
      event.preventDefault()
      toggle()

      return
    }

    // the slider's step is fine for smooth dragging, which would tie arrow keys to the same amount
    const delta = SEEK_KEYS.get(event.key)

    if (delta === undefined) return

    event.preventDefault()
    seek(time + delta)
  }

  return (
    // the outer element is measured; the inner one is exactly as wide as its bars, so the seek
    // range spans the waveform and nothing else
    <div ref={measureRef} className={styles.waveform({ className })} style={style} {...props}>
      <div
        className="relative h-full"
        // SAFETY: the keys are CSS custom properties, which CSSProperties does not list
        style={
          {
            '--bar': layout ? `${layout.bar}px` : `${BAR_WIDTH_REM}rem`,
            '--gap': layout ? `${layout.gap}px` : `${BAR_GAP_REM}rem`,
            '--played': `${played}%`,
          } as CSSProperties
        }
      >
        <Bars peaks={peaks} className="bg-foreground/20" />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ clipPath: 'inset(0 calc(100% - var(--played)) 0 0)' }}
        >
          <Bars peaks={peaks} className="bg-foreground" />
        </div>

        <input
          type="range"
          min={0}
          max={duration || 1}
          step={0.01}
          value={time}
          disabled={!duration || error}
          aria-label="Seek"
          aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
          className={styles.seek()}
          onPointerDown={() => {
            draggingRef.current = true
          }}
          onPointerUp={commitScrub}
          onPointerCancel={commitScrub}
          onKeyDown={handleKeyDown}
          onChange={(event) => {
            const value = Number(event.currentTarget.value)

            if (draggingRef.current) setScrubTime(value)
            else seek(value)
          }}
        />
      </div>
    </div>
  )
}

const RATES = [0.75, 1.0, 1.25, 1.5, 2.0]

export const MP3PlayerSpeed = ({ className }: { className?: string }): JSX.Element => {
  const { playbackRate, setRate } = usePlayer()

  const playbackRateDisplay = new Intl.NumberFormat('en', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 1,
  }).format(playbackRate)

  return (
    <Button
      type="button"
      variant="secondary"
      size="xs"
      // fixed width, so "1.25×" doesn't push the row around when it follows "1×"
      className={styles.speed({ className })}
      onClick={() => setRate(RATES[(RATES.indexOf(playbackRate) + 1) % RATES.length])}
      aria-label={`Playback speed ${playbackRateDisplay}×`}
    >
      {playbackRateDisplay}×
    </Button>
  )
}
