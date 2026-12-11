#!/usr/bin/env node

/**
 *    Assembles the exact files each Docker image contains into `out/<target>`.
 *    The Dockerfile only COPYs these directories: nothing is installed or built
 *    inside an image.
 *
 *    Usage: node scripts/assemble-images.mjs <web|worker|storybook>
 *
 *    web        needs `.next/standalone` (run `next build` compile + generate first)
 *    worker     needs network access to install production dependencies
 *    storybook  needs `dist/` (bun run build:storybook)
 */

import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, readlinkSync, rmSync } from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const target = process.argv[2]
const out = path.join(root, 'out', target ?? '')

const fail = (message) => {
  console.error(`[assemble-images] ${message}`)
  process.exit(1)
}

// Tests and stories are never executed in an image.
const NOT_SHIPPED = /\.(test|spec|stories)\.(ts|tsx|mdx)$/

/**
 * @param {string} from
 * @param {string} [to]
 */
const copy = (from, to = from) => {
  const source = path.join(root, from)

  if (!existsSync(source)) fail(`missing ${from}`)
  cpSync(source, path.join(out, to), {
    recursive: true,
    dereference: false,
    // Without this, cpSync rewrites relative links as absolute paths into the
    // source tree, which don't exist inside the image. Turbopack resolves its
    // hashed externals (`.next/node_modules/pino-<hash>`) through such links.
    verbatimSymlinks: true,
    filter: (file) => !NOT_SHIPPED.test(file),
  })
}

const run = (command, args, options = {}) => {
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    ...options,
  })

  if (result.status !== 0) fail(`${command} ${args.join(' ')} failed`)
}

const assemblers = {
  // `output: 'standalone'` traces the server's own dependencies; static assets
  // and public files are not part of the trace and are copied per the Next docs.
  web: () => {
    copy('.next/standalone', '.')
    copy('.next/static', '.next/static')

    if (existsSync(path.join(root, 'public'))) copy('public')
  },

  // Everything the Payload job runner needs to load the config, and nothing
  // for the web app (no .next, no app/, no admin UI build output).
  worker: () => {
    for (const entry of [
      'package.json',
      'bun.lock',
      'bunfig.toml',
      'patches',
      'tsconfig.json',
      'payload.config.ts',
      'scripts/start-worker.mjs',
      'scripts/health-server.ts',
      'src',
    ]) {
      copy(entry)
    }

    // the résumé PDF (`generateResumeFile`) registers its fonts from these files on disk
    copy('public/fonts')

    // --ignore-scripts: the root `prepare` script (lefthook) is a devDependency,
    // and every runtime dependency here ships prebuilt binaries.
    run('bun', ['install', '--production', '--frozen-lockfile', '--ignore-scripts'], {
      cwd: out,
    })
  },

  storybook: () => {
    copy('dist', '.')
  },
}

if (!Object.hasOwn(assemblers, target))
  fail(`unknown target "${target}" (expected web, worker or storybook)`)

rmSync(out, {
  recursive: true,
  force: true,
})

mkdirSync(out, {
  recursive: true,
})

assemblers[target]()

/**
 * An image only works if every link in it resolves inside the image: catch
 * absolute, escaping or dangling links here rather than at container boot.
 */
const assertSelfContainedLinks = () => {
  const problems = readdirSync(out, {
    recursive: true,
    withFileTypes: true,
  })
    .filter((entry) => entry.isSymbolicLink())
    .flatMap((entry) => {
      const link = path.join(entry.parentPath, entry.name)
      const destination = readlinkSync(link)
      const resolved = path.resolve(entry.parentPath, destination)
      const relativeLink = path.relative(out, link)

      if (path.isAbsolute(destination)) return [`${relativeLink} -> ${destination} (absolute)`]

      if (path.relative(out, resolved).startsWith('..'))
        return [`${relativeLink} -> ${destination} (outside out/${target})`]

      if (!existsSync(resolved)) return [`${relativeLink} -> ${destination} (missing)`]

      return []
    })

  if (problems.length > 0) fail(`broken links in out/${target}:\n  ${problems.join('\n  ')}`)
}

assertSelfContainedLinks()

console.info(`[assemble-images] out/${target} ready`)
