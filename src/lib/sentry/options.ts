import type { NodeOptions } from '@sentry/node'

type SamplingContext = Parameters<NonNullable<NodeOptions['tracesSampler']>>[0]

/**
 * Shared Sentry SDK options for every runtime (browser, server, edge, job worker).
 *
 * Events go to the self-hosted Rustrak instance the DSN points at, which speaks
 * the Sentry envelope protocol. Without `NEXT_PUBLIC_SENTRY_DSN` no runtime calls
 * `Sentry.init`, so the SDK stays inert locally and in CI. The values are
 * `NEXT_PUBLIC_` because `instrumentation-client.ts` needs them in the browser
 * bundle; each environment runs its own build, so inlining them is safe.
 */

const rate = (value: string | undefined, fallback: number): number => {
  const parsed = Number.parseFloat(value ?? '')

  return Number.isFinite(parsed) && parsed >= 0 && parsed <= 1 ? parsed : fallback
}

// Polled constantly or held open; their traces carry no signal and would dominate the volume.
const UNTRACED_PATHS = ['/api/sse', '/api/health']

export const createSentryOptions = () =>
  ({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,

    // `<name>@<version>` from package.json, set in next.config.ts; the source map upload uses the same value
    release: process.env.NEXT_PUBLIC_SENTRY_RELEASE,

    enableLogs: true,
    debug: false,

    /**
     * A sampler rather than `tracesSampleRate`: with both set, the SDK ignores the
     * sampler, and the sampler is what drops the noisy endpoints. Everything else
     * samples fully outside production and at 10% in production, overridable with
     * `SENTRY_TRACES_SAMPLE_RATE`.
     */
    tracesSampler: ({
      name,
      attributes,
      inheritOrSampleWith,
    }: Pick<SamplingContext, 'name' | 'inheritOrSampleWith'> &
      Partial<Pick<SamplingContext, 'attributes'>>) => {
      // server transactions are named by method only ("GET"); the path arrives in the attributes
      const target = [
        name,
        String(attributes?.['http.target'] ?? ''),
        String(attributes?.['url.path'] ?? ''),
        String(attributes?.['http.route'] ?? ''),
      ].join(' ')

      if (UNTRACED_PATHS.some((path) => target.includes(path))) return 0

      return inheritOrSampleWith(
        rate(
          process.env.SENTRY_TRACES_SAMPLE_RATE,
          process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT === 'production' ? 0.1 : 1,
        ),
      )
    },
  }) as const

export const SENTRY_ENABLED = Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN)
export const sharedSentryOptions = createSentryOptions()
