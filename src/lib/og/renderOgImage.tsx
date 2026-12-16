import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import type { ReactElement } from 'react'

import { Renderer } from 'takumi-js/node'
import { ImageResponse } from 'takumi-js/response'

import { OG_FONTS } from './cards'
import { OG_SIZE } from './constants'

let rendererPromise: Promise<Renderer> | undefined

/**
 * One renderer per process with the brand fonts registered once. The paths stay literal so
 * Next's output tracing ships the font files.
 */
const getRenderer = (): Promise<Renderer> => {
  rendererPromise ??= (async () => {
    const renderer = new Renderer()

    const [sans, mono, frama] = await Promise.all([
      readFile(join(process.cwd(), 'public/fonts/pp-supply-sans/pp-supply-sans-500.ttf')),
      readFile(join(process.cwd(), 'public/fonts/pp-supply-mono/pp-supply-mono-400.ttf')),
      readFile(join(process.cwd(), 'public/fonts/pp-frama/pp-frama-400-normal.ttf')),
    ])

    const [sansFont, monoFont, framaFont] = OG_FONTS

    await renderer.registerFont({ name: sansFont.name, data: sans, weight: sansFont.weight })
    await renderer.registerFont({ name: monoFont.name, data: mono, weight: monoFont.weight })
    await renderer.registerFont({ name: framaFont.name, data: frama, weight: framaFont.weight })

    return renderer
  })()

  return rendererPromise
}

/** Renders a card from `./cards` as the Open Graph JPEG. */
export const renderOgCard = async (card: ReactElement): Promise<ImageResponse> =>
  new ImageResponse(card, {
    ...OG_SIZE,
    format: 'jpeg',
    quality: 85,
    renderer: await getRenderer(),
  })
