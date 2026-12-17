import { createElevenLabs, type ElevenLabsSpeechModelOptions } from '@ai-sdk/elevenlabs'
import { generateSpeech as generateAiSpeech } from 'ai'

export const ELEVENLABS_SPEECH_MODEL = 'eleven_v4'

// George, a pre-made narrative voice that every plan may use through the API
export const ELEVENLABS_SPEECH_VOICE = 'JBFqnCBsd6RMkjVDRZzb'

// Eleven v4 takes 100,000 characters a request, but a shorter chunk keeps each request well inside
// the timeout; neighbouring chunks are passed as context, so the joins sound continuous.
export const MAX_SPEECH_CHUNK_LENGTH = 10_000

const TIMEOUT_MS = 300_000

const splitAtWhitespace = (text: string, maxLength: number): string[] => {
  const pieces: string[] = []
  let rest = text

  while (rest.length > maxLength) {
    const cut = rest.lastIndexOf(' ', maxLength)
    const at = cut > 0 ? cut : maxLength

    pieces.push(rest.slice(0, at).trim())
    rest = rest.slice(at).trim()
  }

  if (rest) pieces.push(rest)

  return pieces
}

/**
 * Splits narration text into chunks the speech endpoint accepts: whole paragraphs where they fit,
 * whole sentences where a paragraph doesn't, words only for a sentence longer than a chunk.
 */
export const splitSpeechText = (
  text: string,
  maxLength: number = MAX_SPEECH_CHUNK_LENGTH,
): string[] => {
  const units = text
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .flatMap((paragraph) =>
      paragraph.length <= maxLength
        ? [paragraph]
        : paragraph
            .split(/(?<=[.!?])\s+/)
            .flatMap((sentence) => splitAtWhitespace(sentence, maxLength)),
    )

  const chunks: string[] = []
  let current = ''

  for (const unit of units) {
    const joined = current ? `${current}\n${unit}` : unit

    if (joined.length <= maxLength) {
      current = joined
    } else {
      chunks.push(current)
      current = unit
    }
  }

  if (current) chunks.push(current)

  return chunks
}

/**
 * Narrates text as one MP3. Longer text is synthesized chunk by chunk and the MP3 streams are
 * joined: MP3 is a sequence of self-contained frames, so the result plays as one file.
 */
export const generateSpeech = async (text: string): Promise<Buffer> => {
  const apiKey = process.env.ELEVENLABS_API_KEY

  if (!apiKey) throw new Error('ELEVENLABS_API_KEY is not configured.')

  const model = createElevenLabs({ apiKey }).speech(ELEVENLABS_SPEECH_MODEL)
  const chunks = splitSpeechText(text)
  const parts: Buffer[] = []

  for (const [index, chunk] of chunks.entries()) {
    const { audio } = await generateAiSpeech({
      model,
      text: chunk,
      voice: ELEVENLABS_SPEECH_VOICE,
      language: 'en',
      providerOptions: {
        elevenlabs: {
          previousText: chunks[index - 1],
          nextText: chunks[index + 1],
        } satisfies ElevenLabsSpeechModelOptions,
      },
      abortSignal: AbortSignal.timeout(TIMEOUT_MS),
      telemetry: { functionId: 'generateBlogPostSpeech' },
    })

    parts.push(Buffer.from(audio.uint8Array))
  }

  return Buffer.concat(parts)
}
