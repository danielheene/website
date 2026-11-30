export const OPENAI_SPEECH_MODEL = 'gpt-4o-mini-tts'

export const OPENAI_SPEECH_VOICE = 'cedar'

const SPEECH_ENDPOINT = 'https://api.openai.com/v1/audio/speech'

// The endpoint rejects input over 4096 characters; the margin keeps a split sentence whole.
export const MAX_SPEECH_CHUNK_LENGTH = 4000

// One request per chunk; a full chunk takes well under a minute to synthesize.
const TIMEOUT_MS = 120_000

const INSTRUCTIONS =
  'Read this blog article aloud in a calm, clear and conversational tone, like a host of a technical podcast. Pause briefly between paragraphs and after headings.'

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

const requestSpeech = async (apiKey: string, input: string): Promise<Buffer> => {
  const response = await fetch(SPEECH_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: OPENAI_SPEECH_MODEL,
      voice: OPENAI_SPEECH_VOICE,
      input,
      instructions: INSTRUCTIONS,
      response_format: 'mp3',
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })

  if (!response.ok) {
    throw new Error(
      `OpenAI speech request failed (HTTP ${response.status}): ${await response.text()}`,
    )
  }

  return Buffer.from(await response.arrayBuffer())
}

/**
 * Narrates text as one MP3. Longer text is synthesized chunk by chunk and the MP3 streams are
 * joined: MP3 is a sequence of self-contained frames, so the result plays as one file.
 */
export const generateSpeech = async (text: string): Promise<Buffer> => {
  const apiKey = process.env.OPENAI_API_KEY

  if (!apiKey) throw new Error('OPENAI_API_KEY is not configured.')

  const parts: Buffer[] = []

  for (const chunk of splitSpeechText(text)) {
    parts.push(await requestSpeech(apiKey, chunk))
  }

  return Buffer.concat(parts)
}
