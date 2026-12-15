import type { ReactElement } from 'react'

import { render } from 'takumi-js'
import wasmModule, { init, Renderer } from 'takumi-js/wasm'

import { OG_FONTS } from '@/lib/og/cards'
import { OG_SIZE } from '@/lib/og/constants'

let rendererPromise: Promise<Renderer> | undefined

/** Takumi's WebAssembly renderer with the brand fonts, fetched from `public/` (a static dir). */
const getRenderer = (): Promise<Renderer> => {
  rendererPromise ??= (async () => {
    await init({ module_or_path: wasmModule })

    const renderer = new Renderer()

    for (const { name, path, weight } of OG_FONTS) {
      const response = await fetch(`/${path}`)

      await renderer.registerFont({ name, data: await response.arrayBuffer(), weight })
    }

    return renderer
  })()

  return rendererPromise
}

/** A same-origin asset URL made absolute: Takumi fetches images itself. */
export const absoluteUrl = (src: string) => new URL(src, window.location.href).href

/** Renders a card from `@/lib/og/cards` as the image route does, to an object URL of the PNG. */
export const renderCardToUrl = async (card: ReactElement): Promise<string> => {
  const png = await render(card, { ...OG_SIZE, format: 'png', renderer: await getRenderer() })

  return URL.createObjectURL(new Blob([png], { type: 'image/png' }))
}
