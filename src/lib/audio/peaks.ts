// enough for the widest player (one bar per ~8px); the player merges them down to fit
export const AUDIO_PEAK_COUNT = 256

export type PeakAccumulator = {
  /** Adds the mono samples of one decoded chunk that starts `startSeconds` into the audio. */
  add: (samples: Float32Array, startSeconds: number, sampleRate: number) => void
  /** Loudness per slice (0–1, the loudest slice is 1), rounded to three decimals. */
  result: () => number[]
}

/**
 * Splits `durationSeconds` of audio into `count` equal slices and measures the loudness (RMS) of
 * each, fed chunk by chunk so a long file never has to sit decoded in memory.
 */
export const createPeakAccumulator = (
  durationSeconds: number,
  count = AUDIO_PEAK_COUNT,
): PeakAccumulator => {
  const sumOfSquares = new Float64Array(count)
  const sampleCounts = new Uint32Array(count)

  const sliceOf = (seconds: number): number =>
    Math.min(count - 1, Math.max(0, Math.floor((seconds / durationSeconds) * count)))

  return {
    add: (samples, startSeconds, sampleRate) => {
      for (let index = 0; index < samples.length; index++) {
        const slice = sliceOf(startSeconds + index / sampleRate)

        sumOfSquares[slice] += samples[index] * samples[index]
        sampleCounts[slice] += 1
      }
    },
    result: () => {
      const rms = Array.from(sumOfSquares, (sum, slice) =>
        sampleCounts[slice] > 0 ? Math.sqrt(sum / sampleCounts[slice]) : 0,
      )

      const loudest = Math.max(...rms)

      if (loudest === 0) return rms.map(() => 0)

      return rms.map((value) => Math.round((value / loudest) * 1000) / 1000)
    },
  }
}

/** Averages the channel planes of one chunk into a single mono plane. */
export const mixDown = (planes: Float32Array[]): Float32Array => {
  if (planes.length === 1) return planes[0]

  const mono = new Float32Array(planes[0]?.length ?? 0)

  for (const plane of planes) {
    for (let index = 0; index < mono.length; index++) mono[index] += plane[index] / planes.length
  }

  return mono
}
