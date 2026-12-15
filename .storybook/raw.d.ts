// Vite's `?raw` suffix imports a file's contents as a string (the Colors docs read `_colors.css`)
declare module '*?raw' {
  const content: string
  export default content
}

// set by .storybook/vitest.dark.setup.ts for the dark Storybook Vitest project
declare var STORYBOOK_DARK_MODE: boolean | undefined

// Vite imports a video as its URL (the rich-text stories' sample video)
declare module '*.mp4' {
  const url: string
  export default url
}
