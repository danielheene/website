import { ChildProcess, spawn } from 'node:child_process'
import process from 'node:process'

import { NextConfig } from 'next'
import { PHASE_DEVELOPMENT_SERVER, type PHASE_TYPE } from 'next/constants'
import { withPayload } from '@payloadcms/next/withPayload'

import bundleAnalyzer from '@next/bundle-analyzer'
import z from 'zod'

import { envSchema } from '@/types/environment'

import { name as packageName, version as packageVersion } from './package.json'

let server: ChildProcess | null = null

export default async function buildConfig(phase: PHASE_TYPE): Promise<NextConfig> {
  /* parse environment variables and normalize values */
  parseEnvironment()

  /* when next is called with DEV_TUNNEL=1, we need to set the server host and url */
  if (phase === PHASE_DEVELOPMENT_SERVER && process.env.DEV_TUNNEL === '1') {
    await initializeTunnel()
  }

  const nextConfig: NextConfig = {
    poweredByHeader: false,
    // uploaded to Rustrak by the deploy workflow, which deletes them before the image is built
    productionBrowserSourceMaps: true,
    reactStrictMode: true,
    cacheComponents: true,
    partialPrefetching: true,

    // The web image contains only .next/standalone (see scripts/assemble-images.mjs).
    output: 'standalone',

    experimental: {
      serverActions: {
        bodySizeLimit: '10mb',
      },
      optimizePackageImports: [
        // 'payload',
        '@payloadcms/next',
        '@payloadcms/translations',
        '@payloadcms/ui',
        'shiki',
        // 'svgo',
        'usehooks-ts',
      ],
    },

    env: {
      // the release Sentry events carry; the deploy workflow's source map upload uses the same value
      NEXT_PUBLIC_SENTRY_RELEASE: `${packageName}@${packageVersion}`,
    },

    /**
     *    Allowed Dev Origins
     */
    allowedDevOrigins: [
      'localhost:3000',
      '*.localhost:3000',
      'daniel.heene.nexus',
      '*.daniel.heene.nexus',
      'daniel.heene.local',
      '*.daniel.heene.local',
    ],

    /**
     *    Logging
     */
    logging: {
      fetches: {
        fullUrl: true,
        hmrRefreshes: true,
      },
      serverFunctions: true,
      incomingRequests: true,
      browserToTerminal: 'error',
    },

    serverExternalPackages: [
      // WASM decoder must not be inlined by Turbopack (invalid octal escapes
      // in the generated template string break the server chunk)
      'mediabunny',
      '@mediabunny/server',
      '@react-pdf/renderer',
      'svgo',
      'pdf-parse',
      'node-av',
      '@takumi-rs/core',
      '@napi-rs/canvas',
    ],

    turbopack: {
      resolveExtensions: [
        '.ts',
        '.tsx',
        '.js',
        '.jsx',
        '.mjs',
        '.cjs',
        '.mdx',
        '.wasm',
        '.json',
        '.css',
        '.scss',
        '.svg',
      ],
    },

    /**
     * Configuration object for Next.js image optimization settings.
     * Defines supported image formats, responsive breakpoints, and security policies for image handling.
     */
    images: {
      formats: ['image/webp', 'image/avif'],
      deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
      imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
      remotePatterns: [
        new URL('http://localhost:3000/**'),
        new URL('https://daniel.heene.io/**'),
        new URL('https://daniel.heene.dev/**'),
        new URL('https://daniel.heene.review/**'),
        new URL('https://daniel.heene.nexus/**'),
        new URL('https://daniel.heene.local/**'),
        new URL('https://fsn1.your-objectstorage.com/**'),
        new URL('https://nbg1.your-objectstorage.com/**'),
        new URL('https://hel1.your-objectstorage.com/**'),
        new URL('https://cdn.pixabay.com/**'),
        new URL('https://images.unsplash.com/**'),
      ],
      localPatterns: [
        {
          pathname: '**',
        },
      ],
      contentDispositionType: 'inline',
      contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
      dangerouslyAllowSVG: true,
    },

    async redirects() {
      return [
        {
          // shared résumé PDF links from before the documents collection became files
          source: '/api/documents/file/:filename*',
          destination: '/api/files/file/:filename*',
          permanent: true,
        },
      ]
    },

    async headers() {
      return [
        {
          source: '/(.*)',
          headers: [
            {
              key: 'X-DNS-Prefetch-Control',
              value: 'on',
            },
          ],
        },
        {
          source: '/:path*{/}?',
          headers: [
            {
              key: 'X-Accel-Buffering',
              value: 'no',
            },
          ],
        },
        {
          source: '/api/:path*',
          headers: [
            {
              key: 'Access-Control-Allow-Origin',
              value: process.env.SERVER_URL,
            },
            {
              key: 'Access-Control-Allow-Methods',
              value: 'GET, POST, PUT, DELETE, OPTIONS',
            },
            {
              key: 'Access-Control-Allow-Headers',
              value: 'Content-Type, Authorization',
            },
          ],
        },
      ]
    },

    rewrites: async () => ({
      beforeFiles: [
        {
          source: '/stats/:match*',
          destination: process.env.NEXT_PUBLIC_UMAMI_URL + '/:match*',
        },
      ],
      afterFiles: [],
      fallback: [],
    }),
  }

  const withBundleAnalyzer = bundleAnalyzer({
    enabled: process.env.ANALYZE === 'true',
    openAnalyzer: process.env.CI !== 'true',
  })

  return withPayload(withBundleAnalyzer(nextConfig), {
    devBundleServerPackages: false,
  })
}

/**
 * Parses environment variables and normalizes them.
 */
function parseEnvironment(): void {
  const parsedEnv = envSchema.safeParse(process.env)

  /* fail early when necessary env vars are missing */
  if (!parsedEnv.success) {
    console.error(`\n${z.prettifyError(parsedEnv.error)}\n`)
    process.exit(1)
  }

  /* overwrite process.env with parsedEnv.data to enable normalized values */
  Object.entries(parsedEnv.data).forEach(([key, value]) => {
    // Assigning undefined would store the string 'undefined'.
    if (value === undefined) {
      delete process.env[key]

      return
    }

    process.env[key] = value
  })
}

/**
 * Spawns a wrangler tunnel process and returns a promise that resolves to the
 * spawned process or null if the process fails to start.
 */
function createTunnel(token: string) {
  return new Promise<ChildProcess | null>((resolve) => {
    // No `shell: true`: the token is passed as its own argv entry rather than
    // concatenated into a command string, which also silences DEP0190.
    const childProcess = spawn('npx', ['wrangler', 'tunnel', 'run', '--token', token], {
      stdio: 'ignore',
    })

    /**
     *    Reap the tunnel with the dev server. Without this every `next dev`
     *    leaves a live `wrangler tunnel run` behind, and they accumulate
     *    silently across restarts.
     *
     *    Only `exit` is hooked: scripts/dev.mjs already forwards SIGINT/SIGTERM
     *    to this process and re-raises them, so adding handlers here would
     *    replace Node's default signal behaviour and let the wrapper's own
     *    exit-code handling be pre-empted by a hardcoded `process.exit(0)`.
     */
    process.once('exit', () => {
      if (!childProcess.killed) {
        childProcess.kill('SIGTERM')
      }
    })

    /**
     *    `spawn` fires for npx itself, so it only proves the launcher started —
     *    wrangler may still fail afterwards (missing binary, rejected token).
     *    An early exit is therefore treated as a failed tunnel, and whichever
     *    of the two settles first wins.
     */
    childProcess.once('spawn', () => {
      resolve(childProcess)
    })
    childProcess.once('error', () => {
      resolve(null)
    })
    childProcess.once('exit', (code) => {
      if (code !== 0) resolve(null)
    })
  })
}

async function initializeTunnel() {
  const tunnelVarsAvailable =
    !!process.env.CLOUDFLARE_TUNNEL_URL &&
    !!process.env.CLOUDFLARE_TUNNEL_HOST &&
    !!process.env.CLOUDFLARE_TUNNEL_TOKEN

  if (!tunnelVarsAvailable) {
    console.error(
      '\n[tunnel] --tunnel needs CLOUDFLARE_TUNNEL_URL, CLOUDFLARE_TUNNEL_HOST and CLOUDFLARE_TUNNEL_TOKEN\n',
    )
    process.exit(1)
  }

  if (tunnelVarsAvailable) {
    process.env.SERVER_HOST = process.env.CLOUDFLARE_TUNNEL_HOST ?? ''
    process.env.SERVER_URL = process.env.CLOUDFLARE_TUNNEL_URL ?? ''
    process.env.NEXT_PUBLIC_SERVER_HOST = process.env.CLOUDFLARE_TUNNEL_HOST ?? ''
    process.env.NEXT_PUBLIC_SERVER_URL = process.env.CLOUDFLARE_TUNNEL_URL ?? ''

    if (!server && !!process.env.CLOUDFLARE_TUNNEL_TOKEN) {
      server = await createTunnel(process.env.CLOUDFLARE_TUNNEL_TOKEN)

      if (!server) {
        console.error('\n[tunnel] failed to start `wrangler tunnel run` — is wrangler installed?\n')
        process.exit(1)
      }

      /**
       *    stderr, not stdout: Next captures stdout while the config loads, so a
       *    marker written there never reaches the parent.
       */
      process.stderr.write(`__DEV_TUNNEL_URL__${process.env.SERVER_URL}\n`)
    }
  }
}
