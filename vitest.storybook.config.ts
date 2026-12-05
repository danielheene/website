import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig, type TestProjectInlineConfiguration } from 'vitest/config'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/** Every story renders, runs its `play` function and passes axe, once per theme. */
const storybookProject = (theme: 'light' | 'dark'): TestProjectInlineConfiguration => ({
  plugins: [storybookTest({ configDir: path.join(dirname, '.storybook') })],
  test: {
    name: `storybook:${theme}`,
    setupFiles: theme === 'dark' ? ['./.storybook/vitest.dark.setup.ts'] : [],
    // the shader stories render WebGL in software on CI runners, which can take longer than 15s
    testTimeout: 60_000,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
    },
  },
})

// apart from vitest.config.ts: sharing one run with these projects leaves `next/link` without an
// `href` in the unit tests
export default defineConfig({
  test: {
    projects: [storybookProject('light'), storybookProject('dark')],
  },
})
