// oxlint-disable anti-slop/no-reflect-get -- the Proxy traps below forward to their target, which is what Reflect.get is for
import { AsyncLocalStorage } from 'node:async_hooks'

import { getPayload, type PayloadRequest } from 'payload'

import slugify from '@sindresorhus/slugify'
import { format } from 'date-fns'
import {
  camelCase,
  isFunction,
  isString,
  kebabCase,
  lowerCase,
  lowerFirst,
  snakeCase,
  startCase,
  toLower,
  toUpper,
  trim,
  trimEnd,
  trimStart,
  upperCase,
  upperFirst,
} from 'lodash-es'
import pupa from 'pupa'

import { extractErrorMessage } from '@/lib/extractErrorMessage'
import { fetchGlobalUserSettings, fetchSiteSettings } from '@/lib/fetchers'
import { nanoid } from '@/lib/nanoid'
import type { BilingualLanguage } from '@/types/bilingualLanguage'

export type RenderTemplateArgs = {
  template: string
  data?: Record<string, string>
  locale?: BilingualLanguage
}

export type RenderTemplateResult = {
  result: string
  error: null
}

export type RenderTemplateError = {
  error: string
  result: null
}

export type RenderTemplateCoreArgs = RenderTemplateArgs & {
  /**
   * When supplied, the request's own payload instance is reused and the
   * global settings are memoised on `req.context` for its lifetime. A page
   * rendering N links would otherwise cost 2N global reads.
   */
  req?: PayloadRequest
}

type TemplateGlobals = {
  site: Awaited<ReturnType<typeof fetchSiteSettings>>
  user: Awaited<ReturnType<typeof fetchGlobalUserSettings>>
}

const GLOBALS_CONTEXT_KEY = 'renderTemplateGlobals'

/**
 * Guards against a real infinite recursion, not just a slow path:
 * `loadTemplateGlobals` calls `fetchSiteSettings`, which reads the
 * `SiteSettings` global — and `SiteSettings.header` holds `LinkField`
 * entries of its own. Reading those runs `renderLinkLabel`'s `afterRead`
 * hook on each one, which calls back into `renderTemplateCore` to resolve
 * `{title}`, which calls `loadTemplateGlobals` again to get the same
 * `SiteSettings` — forever, because `fetchSiteSettings`/
 * `fetchGlobalUserSettings` take no `req` and so never share the
 * request-scoped in-flight cache above across these nested calls.
 *
 * The recursive call is a different, `req`-less invocation each time, which
 * the `req.context` cache cannot see, so the guard follows the async call
 * chain instead: a fetch started inside another globals fetch degrades to
 * empty globals rather than recursing. A process-wide flag would also catch
 * unrelated concurrent requests and render them with empty globals.
 */
const globalsFetchScope = new AsyncLocalStorage<true>()

/**
 * Filters are registered lowercase, but the admin help panel documents (and
 * editors therefore write) camelCase names such as `kebabCase`. pupa looks
 * filters up case-sensitively, so both spellings have to resolve.
 */
const TEMPLATE_FILTERS = {
  trim: trim,
  trimstart: trimStart,
  trimend: trimEnd,
  camelcase: camelCase,
  snakecase: snakeCase,
  kebabcase: kebabCase,
  startcase: startCase,
  uppercase: upperCase,
  upperfirst: upperFirst,
  lowercase: lowerCase,
  lowerfirst: lowerFirst,
  tolower: toLower,
  toupper: toUpper,
  slugify: slugify,
  pascalcase: (value: string) => upperFirst(camelCase(value)),
  MM: (value: string) => format(value, 'MM'),
  dd: (value: string) => format(value, 'dd'),
  yyyy: (value: string) => format(value, 'yyyy'),
} as const

type TemplateFilter = (typeof TEMPLATE_FILTERS)[keyof typeof TEMPLATE_FILTERS]

type PupaFilters = NonNullable<NonNullable<Parameters<typeof pupa>[2]>['filters']>

/**
 * Case-insensitive fallback index. Only consulted after an exact lookup misses,
 * so the date filters — registered as `MM`, `dd` and `yyyy` — keep resolving to
 * themselves instead of being folded into a lowercase key that does not exist.
 */
const TEMPLATE_FILTER_ALIASES = new Map<string, TemplateFilter>(
  Object.entries(TEMPLATE_FILTERS).map(([name, filter]) => [name.toLowerCase(), filter]),
)

/**
 * Globals to fall back to when a nested/recursive fetch is refused (see
 * `globalsFetchInFlight` above). Empty rather than throwing: a degraded
 * label beats an unrenderable one.
 */
// SAFETY: only the fields renderTemplateCore reads are needed; the rest of each global stays unset.
const EMPTY_TEMPLATE_GLOBALS: TemplateGlobals = {
  site: {
    siteName: '',
    siteURL: '',
    siteHost: '',
  },
  user: {
    firstName: '',
    lastName: '',
    name: '',
    jobTitle: '',
    birthDate: '',
    email: '',
    gender: '',
    pronouns: '',
  },
} as TemplateGlobals

const loadTemplateGlobals = async (
  locale: BilingualLanguage,
  req?: PayloadRequest,
): Promise<TemplateGlobals> => {
  const cacheKey = `${GLOBALS_CONTEXT_KEY}:${locale}`
  // SAFETY: this key is only ever written below, with this promise.
  const cached = req?.context?.[cacheKey] as Promise<TemplateGlobals> | undefined

  if (cached) return cached

  if (globalsFetchScope.getStore()) return EMPTY_TEMPLATE_GLOBALS

  const pending = globalsFetchScope.run(true, async () => {
    const [site, user] = await Promise.all([
      fetchSiteSettings(locale),
      fetchGlobalUserSettings(locale),
    ])

    return {
      site,
      user,
    }
  })

  if (req?.context) {
    req.context[cacheKey] = pending
    // A rejected fetch must not leave a permanently poisoned cache entry:
    // evict it so the next caller retries instead of re-throwing forever.
    pending.catch(() => {
      if (req.context?.[cacheKey] === pending) delete req.context[cacheKey]
    })
  }

  return pending
}

const isNanoIdProperty = (prop: unknown): prop is `nanoid${number}` =>
  typeof prop === 'string' && /^nanoid[0-9]*$/.test(prop)

const isLengthFilterProperty = (prop: unknown): prop is `len${number}` =>
  typeof prop === 'string' && /^len[0-9]+$/.test(prop)

const isTruncateFilterProperty = (prop: unknown): prop is `trunc${number}` =>
  typeof prop === 'string' && /^trunc[0-9]+$/.test(prop)

export const renderTemplateCore = async ({
  template,
  data = {},
  locale = 'en',
  req,
}: RenderTemplateCoreArgs): Promise<RenderTemplateError | RenderTemplateResult> => {
  /**
   * Lazy rather than a top-of-module `import config from '@payload-config'`:
   * this module is reached via `LinkField`'s field hook (see
   * `src/fields/Link/index.ts`), which is itself embedded in
   * `payload.config.ts`'s own module graph (RichText -> LinkFeature ->
   * LinkField). A static import here would make `payload.config.ts` import
   * itself mid-evaluation on every read of a link — most callers always
   * carry `req` (this fallback never runs for them), so paying the import
   * cost only when it is genuinely needed avoids the cycle entirely rather
   * than merely tolerating it.
   */
  const payload =
    req?.payload ??
    (await getPayload({
      config: (await import('@payload-config')).default,
    }))

  const {
    getAPIURL,
    getAdminURL,
    config: { serverURL },
  } = payload

  const {
    site: { siteName, siteURL, siteHost },
    user: { firstName, lastName, name, jobTitle, birthDate, email, gender, pronouns },
  } = await loadTemplateGlobals(locale, req)

  try {
    const result = pupa(
      template,

      new Proxy(
        {
          date: format(new Date(), 'yyyy-MM-dd'),
          locale,
          serverURL,
          siteName,
          siteURL,
          siteHost,
          adminURL: getAdminURL(),
          apiURL: getAPIURL(),

          firstName,
          lastName,
          name,
          jobTitle,
          birthDate,
          email,
          gender,
          pronouns,

          ...data,
        },
        {
          get(target, prop, receiver) {
            if (isNanoIdProperty(prop)) {
              const maxLength = parseInt(prop.replace('nanoid', ''), 10) || 7

              return data?.nanoid?.substring(0, maxLength) || nanoid(maxLength)
            }

            return Reflect.get(target, prop, receiver)
          },
        },
      ),

      {
        // SAFETY: pupa types filter input as unknown; every value it pipes through comes from string template data
        filters: new Proxy(TEMPLATE_FILTERS, {
          get(target, prop, receiver) {
            /**
             * Custom filter to slice a string to a specified length
             * e.g. { id | len10 } will slice the value of id to the first 10 characters
             */
            if (isLengthFilterProperty(prop)) {
              const maxLength = parseInt(prop.replace('len', ''), 10)

              return (value: string) => value.slice(0, maxLength)
            }

            /**
             * Custom filter to truncate a string to a specified length with ellipsis
             * e.g. { string | trunc10 } will truncate the value of string to the first 9 characters and append '…'
             */
            if (isTruncateFilterProperty(prop)) {
              const maxLength = parseInt(prop.replace('trunc', ''), 10)

              return (value: string): string => {
                if (value.length <= maxLength) return value

                let truncated = ''

                for (const word of value.split(' ')) {
                  const next = truncated ? `${truncated} ${word}` : word

                  if (next.length >= maxLength) break

                  truncated = next
                }

                return `${truncated || value.slice(0, maxLength - 1)}…`
              }
            }

            /**
             * Exact match first: `MM`, `dd` and `yyyy` are registered under those
             * exact keys and would not survive a blanket lowercase normalization.
             */
            const exactMatch: unknown = Reflect.get(target, prop, receiver)

            if (isFunction(exactMatch)) return exactMatch

            if (!isString(prop)) return undefined

            /**
             * Fallback so the camelCase names the admin help panel documents
             * (`kebabCase`, `upperFirst`, …) resolve to their lowercase filter.
             */
            const templateFilter = TEMPLATE_FILTER_ALIASES.get(prop.toLowerCase())

            if (isFunction(templateFilter)) return templateFilter

            return undefined
          },
          // pupa (>= 3.3.1) only calls a filter that is an own property of `filters`,
          // so every name `get` resolves has to be reported as one.
          getOwnPropertyDescriptor(target, prop) {
            const filter: unknown = this.get?.(target, prop, target)

            return isFunction(filter)
              ? { value: filter, writable: false, enumerable: true, configurable: true }
              : undefined
          },
        }) as PupaFilters,
      },
    )

    return {
      result: result,
      error: null,
    }
  } catch (error) {
    return {
      result: null,
      error: extractErrorMessage(error),
    }
  }
}
