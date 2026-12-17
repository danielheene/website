import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  ELEVENLABS_SPEECH_MODEL,
  ELEVENLABS_SPEECH_VOICE,
  generateSpeech,
  splitSpeechText,
} from './generateSpeech'

const speak = vi.hoisted(() => vi.fn())

vi.mock('ai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('ai')>()),
  generateSpeech: speak,
}))

const speech = (bytes: number[]) => ({ audio: { uint8Array: new Uint8Array(bytes) } })

describe('splitSpeechText', () => {
  it('keeps short text in one chunk', () => {
    expect(splitSpeechText('First paragraph.\nSecond paragraph.')).toEqual([
      'First paragraph.\nSecond paragraph.',
    ])
  })

  it('groups whole paragraphs up to the limit', () => {
    expect(splitSpeechText('aaaa\nbbbb\ncccc', 9)).toEqual(['aaaa\nbbbb', 'cccc'])
  })

  it('splits a long paragraph at sentence ends', () => {
    expect(splitSpeechText('One two. Three four. Five six.', 20)).toEqual([
      'One two.\nThree four.',
      'Five six.',
    ])
  })

  it('splits a sentence longer than the limit at word boundaries', () => {
    const chunks = splitSpeechText('alpha beta gamma delta epsilon', 12)

    expect(chunks).toEqual(['alpha beta', 'gamma delta', 'epsilon'])
    expect(chunks.every((chunk) => chunk.length <= 12)).toBe(true)
  })

  it('returns nothing for blank text', () => {
    expect(splitSpeechText(' \n\n ')).toEqual([])
  })
})

describe('generateSpeech', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    speak.mockReset()
  })

  it('throws without an API key', async () => {
    vi.stubEnv('ELEVENLABS_API_KEY', '')

    await expect(generateSpeech('Hello.')).rejects.toThrow('ELEVENLABS_API_KEY')
  })

  it('requests each chunk with its neighbours as context and joins the audio', async () => {
    vi.stubEnv('ELEVENLABS_API_KEY', 'test-key')
    speak.mockImplementation(async () => speech([1, 2]))

    const first = 'a'.repeat(6000)
    const second = 'b'.repeat(6000)
    const audio = await generateSpeech(`${first}\n${second}`)

    expect(speak).toHaveBeenCalledTimes(2)
    expect([...audio]).toEqual([1, 2, 1, 2])
    expect(speak).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        text: first,
        voice: ELEVENLABS_SPEECH_VOICE,
        language: 'en',
        providerOptions: { elevenlabs: { previousText: undefined, nextText: second } },
      }),
    )
    expect(speak).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        text: second,
        providerOptions: { elevenlabs: { previousText: first, nextText: undefined } },
      }),
    )

    const [{ model }] = speak.mock.calls[0] as [{ model: { modelId: string } }]

    expect(model.modelId).toBe(ELEVENLABS_SPEECH_MODEL)
  })

  it('throws when a request fails', async () => {
    vi.stubEnv('ELEVENLABS_API_KEY', 'test-key')
    speak.mockRejectedValue(new Error('Status code: 429'))

    await expect(generateSpeech('Hello.')).rejects.toThrow('429')
  })
})
