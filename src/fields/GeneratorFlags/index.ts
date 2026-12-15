import { TextField } from 'payload'

/**
 * Markers describing how an asset came to exist — set by the jobs queue when it
 * generates thumbnails and resume documents, and used to filter those out of
 * the admin list views (see `scripts/seed-query-presets.ts`).
 *
 * `seeded-dummy` is set by seed scripts (see `scripts/seed-pages.ts` and its
 * siblings) on fixture documents, so they can be found and removed without
 * touching real content.
 *
 * `unsplash-import` and `pixabay-import` mark a document created via the
 * in-admin Unsplash or Pixabay search, so imported stock media can be audited
 * later — but unlike the other flags they do *not* mean "generated" for
 * scoping purposes: a stock import is conceptually a normal upload (the user picked it, same
 * as a hand-uploaded file), so it belongs in the default "Uploaded" media
 * list rather than being grouped with auto-generated thumbnails/documents.
 * See `GENERATED_ASSET_FLAGS`.
 *
 * Flags are stored as plain names. An earlier version accepted `+flag`/`-flag`
 * operators so a caller could add or remove one without reading the document
 * first, but every writer only ever creates documents with a fixed set, and the
 * prefixes made the field's type dishonest: Payload generates one type per
 * field for both reads and writes, so a field written as `+thumbnail` but read
 * back as `thumbnail` cannot be described accurately. Callers that genuinely
 * need to merge can spread the existing array.
 */

export const GENERATOR_FLAGS = [
  'resume-asset',
  'thumbnail',
  'document',
  'audio-thumbnail',
  'narration',
  'video-thumbnail',
  'document-thumbnail',
  'unsplash-import',
  'pixabay-import',
  'seeded-dummy',
] as const

export type GeneratorFlag = (typeof GENERATOR_FLAGS)[number]

/**
 * The subset of `GENERATOR_FLAGS` that means "this asset was machine-
 * generated" for `scopeMediaAssets`' "Uploaded" vs. "Generated" split —
 * everything except the stock imports (see their doc comment above).
 */
const STOCK_IMPORT_FLAGS: ReadonlySet<GeneratorFlag> = new Set([
  'unsplash-import',
  'pixabay-import',
])

export const GENERATED_ASSET_FLAGS = GENERATOR_FLAGS.filter((flag) => !STOCK_IMPORT_FLAGS.has(flag))

type GeneratorFlags = Pick<
  NonNullable<TextField['admin']>,
  'disableGroupBy' | 'disableBulkEdit' | 'disableListFilter' | 'disableListColumn'
>

export const GeneratorFlagsField = ({
  disableGroupBy,
  disableBulkEdit,
  disableListFilter,
  disableListColumn,
}: GeneratorFlags = {}): TextField => ({
  name: 'generatorFlags',
  type: 'text',
  hasMany: true,
  admin: {
    hidden: true,
    disableGroupBy,
    disableBulkEdit,
    disableListFilter,
    disableListColumn,
  },
  hooks: {
    afterRead: [({ value }) => value ?? []],
  },
  defaultValue: [],
  typescriptSchema: [
    () => ({
      type: 'array',
      items: {
        $ref: '#/definitions/GeneratorFlag',
      },
      additionalItems: false,
      default: [],
    }),
  ],
})
