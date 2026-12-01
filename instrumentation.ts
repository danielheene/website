import { EventEmitter } from 'node:events'

import * as Sentry from '@sentry/nextjs'

export const register = async () => {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    EventEmitter.defaultMaxListeners = 20
  }

  const { SENTRY_ENABLED, sharedSentryOptions } = await import('@/lib/sentry/options')

  if (!SENTRY_ENABLED) return

  if (process.env.NEXT_RUNTIME === 'nodejs') {
    Sentry.init({
      ...sharedSentryOptions,
      /**
       * The default integrations patch `require()` (redis, mongoose, pino via
       * `require-in-the-middle`); under Turbopack those patched requires point at
       * content-hashed module ids that don't resolve, crashing the server on boot.
       * Errors still arrive through `onRequestError` below.
       */
      defaultIntegrations: false,
      integrations: [Sentry.zodErrorsIntegration(), Sentry.vercelAIIntegration()],
    })
  }

  if (process.env.NEXT_RUNTIME === 'edge') {
    Sentry.init(sharedSentryOptions)
  }
}

// Reports errors thrown by Server Components, route handlers and the proxy.
export const onRequestError = Sentry.captureRequestError
