import path from 'node:path'
import * as process from 'node:process'
import { fileURLToPath } from 'node:url'

import { buildConfig, defaultLoggerOptions } from 'payload'
import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { redisKVAdapter } from '@payloadcms/kv-redis'
import { sentryPlugin } from '@payloadcms/plugin-sentry'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'

import * as Sentry from '@sentry/nextjs'
import { captureException as captureExceptionFromNode } from '@sentry/node'
import sharp from 'sharp'

import { BLOCKS } from '@/blocks'
import { COLLECTIONS } from '@/collections'
import { GENERATOR_FLAGS } from '@/fields/GeneratorFlags'
import { GLOBALS } from '@/globals'
import { scopeJobsList } from '@/jobs-queue/lib/jobsListFilter'
import { TASKS } from '@/jobs-queue/tasks'
import { WORKFLOWS } from '@/jobs-queue/workflows'
import { authenticated } from '@/lib/access/authenticated'
import { SENTRY_ENABLED, sharedSentryOptions } from '@/lib/sentry/options'
import { reportJobErrors } from '@/lib/sentry/reportJobErrors'
import { useSendAdapter } from '@/lib/useSendAdapter'
import { documentTasksPlugin } from '@/plugins/documentTasks'
import { redirectsPlugin } from '@/plugins/redirects'
import { referencesPlugin } from '@/plugins/references'
import { AdminGroup, type AdminNavCustom } from '@/types/admin-panel'
import { CollectionSlug } from '@/types/collections'
import { QueueSlug } from '@/types/jobs-queue'
import { SKILL_TYPE } from '@/types/select-options'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/**
 * Outside Next's bundler (the job worker, the Payload CLI) `@sentry/nextjs`
 * resolves to a CJS build whose `export * from '@sentry/node'` leaves
 * `captureException` undefined; `@sentry/node`'s resolves everywhere.
 */
const SentryForPlugin = {
  ...Sentry,
  captureException: captureExceptionFromNode,
}

// `instrumentation.ts` only runs inside Next; the job worker loads this config through tsx.
if (SENTRY_ENABLED && !process.env.NEXT_RUNTIME) {
  Sentry.init(sharedSentryOptions)
}

export const config = buildConfig({
  admin: {
    autoRefresh: true,
    components: {
      graphics: {
        Icon: '@/components/AdminPanel#Icon',
        Logo: '@/components/AdminPanel#Logo',
      },
      Nav: '@/components/AdminPanel#Nav',
      providers: ['@/components/AdminPanel#TooltipProvider'],
    },
    dashboard: {
      widgets: [
        {
          slug: 'status-banners-widget',
          label: 'Status Banners',
          Component: '@/widgets/StatusBannersWidget#StatusBannersWidget',
          minWidth: 'full',
          maxWidth: 'full',
        },
        {
          slug: 'scheduled-jobs-widget',
          label: 'Scheduled Jobs',
          Component: '@/widgets/ScheduledJobsWidget#ScheduledJobsWidget',
          minWidth: 'full',
          maxWidth: 'full',
        },
        {
          slug: 'umami-widget',
          label: 'Umami',
          Component: '@/widgets/UmamiWidget#UmamiWidget',
          minWidth: 'full',
          maxWidth: 'full',
        },
      ],
      defaultLayout: [
        {
          widgetSlug: 'status-banners-widget',
          width: 'full',
        },
        {
          widgetSlug: 'scheduled-jobs-widget',
          width: 'full',
        },
        {
          widgetSlug: 'umami-widget',
          width: 'full',
        },
      ],
    },
    dateFormat: 'yyyy-MM-dd HH:mm',
    importMap: {
      baseDir: path.resolve(dirname),
    },

    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },

    meta: {
      icons: [
        {
          rel: 'icon',
          url: '/favicon.ico',
          sizes: '16x16 32x32 48x48',
          type: 'image/x-icon',
        },
        {
          rel: 'icon',
          url: '/favicon.svg',
          type: 'image/svg+xml',
        },
      ],
    },
    suppressHydrationWarning: true,
    timezones: {
      supportedTimezones: [
        {
          label: 'Europe/Berlin',
          value: 'Europe/Berlin',
        },
      ],
      defaultTimezone: 'Europe/Berlin',
    },
    user: CollectionSlug.Users,
  },
  bin: [],
  blocks: BLOCKS,
  csrf: [process.env.SERVER_URL],
  cors: {
    origins: [process.env.SERVER_URL],
    headers: [],
  },
  defaultDepth: 2,
  editor: lexicalEditor(),
  db: mongooseAdapter({
    url: process.env.DATABASE_URL,
  }),
  collections: COLLECTIONS,
  debug: process.env.NODE_ENV !== 'production',
  // oxlint-disable-next-line react/rules-of-hooks -- useSend is a mailing service, not a React hook
  email: useSendAdapter({
    apiKey: process.env.USESEND_API_KEY,
    useSendUrl: process.env.USESEND_URL,
    defaultFromAddress: process.env.USESEND_DEFAULT_FROM_ADDRESS,
    defaultFromName: process.env.USESEND_DEFAULT_FROM_NAME,
  }),
  endpoints: [],
  folders: {
    browseByFolder: false,
  },
  globals: GLOBALS,
  graphQL: {
    disable: true,
    disablePlaygroundInProduction: true,
  },
  jobs: {
    enableConcurrencyControl: true,
    tasks: TASKS,
    workflows: WORKFLOWS,
    shouldAutoRun: async () => {
      return process.env.PAYLOAD_JOBS_ENABLE_APP_WORKERS === 'true'
    },
    deleteJobOnComplete: false,
    autoRun: [
      {
        cron: '* * * * *',
        queue: QueueSlug.Default,
        limit: 10,
      },
      {
        cron: '* * * * *',
        queue: QueueSlug.HookHandler,
        limit: 10,
      },
      {
        cron: '* * * * *',
        queue: QueueSlug.ResumeGeneration,
        limit: 10,
      },
      {
        cron: '* * * * *',
        queue: QueueSlug.Heartbeat,
        limit: 10,
      },
    ],
    jobsCollectionOverrides: ({ defaultJobsCollection }) => ({
      ...defaultJobsCollection,
      slug: CollectionSlug.PayloadJobs,
      custom: {
        ...defaultJobsCollection.custom,
        navIcon:
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M12 14L1 8l11-6l11 6zm0 4L1.575 12.325l2.1-1.15L12 15.725l8.325-4.55l2.1 1.15zm0 4L1.575 16.325l2.1-1.15L12 19.725l8.325-4.55l2.1 1.15z"/></svg>',
      } satisfies AdminNavCustom,
      access: {
        read: authenticated,
        update: authenticated,
        create: authenticated,
        delete: authenticated,
      },
      admin: {
        ...defaultJobsCollection.admin,
        hidden: false,
        group: AdminGroup.Settings,
        baseFilter: scopeJobsList,
        components: {
          ...defaultJobsCollection.admin?.components,
          Description: '@/components/AdminPanel/JobsQueueTabs#JobsQueueTabs',
        },
      },
    }),
  },
  // Payload's default pretty output, plus failed job attempts reported to Sentry
  logger: {
    options: {
      hooks: {
        logMethod: reportJobErrors,
      },
    },
    destination: defaultLoggerOptions,
  },
  kv: redisKVAdapter({
    redisURL: process.env.REDIS_URL,
  }),

  localization: false,
  plugins: [
    referencesPlugin(),
    documentTasksPlugin(),
    redirectsPlugin(),
    /**
     * Reports errors raised inside Payload (hooks, access control, the jobs queue,
     * admin requests), which `onRequestError` doesn't see. Registered even without
     * a DSN: disabling it drops the `AdminErrorBoundary` provider from the
     * generated import map, which would then differ between the environment that
     * generated it and production. Without a DSN the SDK no-ops.
     */
    sentryPlugin({
      enabled: true,
      Sentry: SentryForPlugin,
      options: {
        // 500s are captured by default; 401/403/404 are normal traffic
        captureErrors: SENTRY_ENABLED ? [400, 409, 500] : [],
        context: ({ defaultContext, req }) => ({
          ...defaultContext,
          tags: {
            ...defaultContext.tags,
            source: 'payload',
          },
          user: req?.user
            ? {
                id: String(req.user.id),
                email: req.user.email,
              }
            : defaultContext.user,
        }),
      },
    }),
    s3Storage({
      enabled: true,
      collections: {
        [CollectionSlug.MediaImages]: {
          prefix: CollectionSlug.MediaImages,
        },
        [CollectionSlug.MediaVideos]: {
          prefix: CollectionSlug.MediaVideos,
        },
        [CollectionSlug.MediaFiles]: {
          prefix: CollectionSlug.MediaFiles,
        },
        [CollectionSlug.MediaAudios]: {
          prefix: CollectionSlug.MediaAudios,
        },
      },
      useCompositePrefixes: true,
      clientUploads: true,
      disableLocalStorage: true,
      bucket: process.env.S3_BUCKET,
      config: {
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY,
          secretAccessKey: process.env.S3_SECRET_KEY,
        },
        forcePathStyle: true,
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION,
      },
    }),
  ],
  serverURL: process.env.SERVER_URL,
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  telemetry: false,
  typescript: {
    outputFile: path.resolve(dirname, 'src/types/payload.ts'),
    schema: [
      ({ jsonSchema }) => ({
        ...jsonSchema,
        definitions: {
          ...jsonSchema.definitions,
          GeneratorFlag: {
            title: 'GeneratorFlag',
            type: 'string',
            enum: [...GENERATOR_FLAGS],
          },
          GeneratorFlags: {
            title: 'GeneratorFlags',
            type: 'array',
            items: {
              $ref: '#/definitions/GeneratorFlag',
            },
            additionalItems: false,
          },
          SkillType: {
            title: 'SkillType',
            type: 'string',
            enum: Object.values(SKILL_TYPE),
          },
          SkillTypeSortable: {
            title: 'SkillTypeSortable',
            type: 'object',
            properties: {
              id: {
                $ref: '#/definitions/SkillType',
              },
              label: {
                type: 'string',
              },
            },
            additionalProperties: false,
            required: ['id', 'label'],
          },
          SkillEntrySortable: {
            title: 'SkillEntrySortable',
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              label: {
                type: 'string',
              },
              caption: {
                type: 'string',
              },
            },
            additionalProperties: false,
            required: ['id', 'label'],
          },
        },
      }),
    ],
  },
})

export default config
