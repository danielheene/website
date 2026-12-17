import { afterEach, describe, expect, it, vi } from 'vitest'

import { generateSpeech, OPENAI_SPEECH_MODEL, splitSpeechText } from './generateSpeech'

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
    vi.unstubAllGlobals()
  })

  it('throws without an API key', async () => {
    vi.stubEnv('OPENAI_API_KEY', '')

    await expect(generateSpeech('Hello.')).rejects.toThrow('OPENAI_API_KEY')
  })

  it('requests each chunk and joins the audio', async () => {
    vi.stubEnv('OPENAI_API_KEY', 'sk-test')

    const fetchMock = vi.fn(async () => new Response(new Uint8Array([1, 2]), { status: 200 }))

    vi.stubGlobal('fetch', fetchMock)

    const audio = await generateSpeech(`${'a'.repeat(3000)}\n${'b'.repeat(3000)}`)

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect([...audio]).toEqual([1, 2, 1, 2])

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]

    expect(JSON.parse(String(init.body))).toMatchObject({
      model: OPENAI_SPEECH_MODEL,
      input: 'a'.repeat(3000),
    })
  })

  it('throws when the request fails', async () => {
    vi.stubEnv('OPENAI_API_KEY', 'sk-test')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('quota', { status: 429 })),
    )

    await expect(generateSpeech('Hello.')).rejects.toThrow('HTTP 429')
  })
})
