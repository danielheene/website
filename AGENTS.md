# AGENTS.md

Guidance for AI coding agents (and human contributors) working in this repository. Read this
before making changes — it documents the stack, conventions, known issues, and guardrails that
are not always obvious from the code alone.

## Project Overview

Personal website + blog + resume builder for [daniel.heene.io](https://daniel.heene.io), built on:

- **Next.js 16** (App Router, React 19) — `app/` contains both the public frontend
  (`app/(frontend)`) and the Payload admin panel (`app/(payload)`).
- **Payload CMS 3.x** — configured in `payload.config.ts`, content modeled in `src/collections/`,
  `src/globals/`, `src/blocks/`, `src/fields/`.
- **MongoDB** (via `@payloadcms/db-mongodb`) as the primary database.
- **Redis** — used as Payload's own KV store (`@payloadcms/kv-redis`, no TTL support — see
  `src/lib/redirects/redirectCache.ts` for the caching pattern to use instead when you need
  expiry) and via `src/lib/RedisHandler.ts`, a thin wrapper around the `redis` package that
  provides app-level `get`/`set`/`invalidate` (with real TTL) plus the pub/sub layer that powers
  Server-Sent Events (`app/(frontend)/api/sse/route.ts`).
- **S3-compatible storage** (`@payloadcms/storage-s3`, RustFS locally via Docker) for media.
- **Tailwind CSS 4** for styling, **Storybook** for component development.
- **Oxlint** + **Oxfmt** (the Oxc toolchain) for linting/formatting (not ESLint/Prettier/Biome).
- **Bun** as the package manager and script runner; Node.js still runs Next, Payload, the scripts
  and the tests.

See `README.md` for setup/run instructions; this file focuses on conventions and pitfalls.

## Build, Lint, and Test Commands

```bash
bun install              # install deps (Bun only — see packageManager in package.json)
bun run dev              # Next.js dev server via scripts/dev.mjs (--tunnel opens the Cloudflare Tunnel)
bun run dev:app          # plain `next dev`, without the tunnel wrapper
bun run dev:storybook    # Storybook on :6006 (not started by `bun run dev`)
bun run generate         # regenerate Next route types, Payload types + import map
bun run build            # production build (`next build`, Turbopack)
bun run typecheck        # tsc --noEmit
bun run lint             # oxlint + oxfmt --check (does NOT auto-fix)
bun run lint:fix         # oxlint --fix + oxfmt (auto-fixes what it can)
bun run test             # unit tests (Vitest)
bun run test:stories     # every story rendered, played and axe-checked in light and dark (Vitest browser)
bun run packages:lint    # syncpack: package.json format and version consistency
bun run test:e2e         # Playwright E2E (needs docker compose up -d)
bun run migrate          # run pending Payload migrations (src/migrations/)
bun run start:worker     # job worker: Payload jobs:run + health server (scripts/start-worker.mjs)
```

Environment variables come from **Doppler**, but no script wraps `doppler run`. `bun run load-env`
writes the active Doppler config to `.env.local`, which Next loads on its own, so every script
works unwrapped. Re-run it after changing anything in Doppler or switching configs — nothing
detects drift automatically, and `bun run load-env --check` reports it without writing. On the
deployment server Dokploy supplies the environment directly.

Always run `bun run generate` after adding/renaming a collection, global, field, or block — many
files import generated types from `src/types/payload.ts` and `@/types/collections`.

`bun run lint` reports no warnings: every enabled rule, including the vendored `anti-slop/*`
rules (`tools/oxlint/anti-slop/`) and `tailwindcss/*`, is an error. Fix a finding rather than
disabling it; where a disable is right, write `// oxlint-disable-next-line <rule> -- <reason>`
with a real reason. A type assertion (`as`) needs a `// SAFETY: <invariant>` comment above its
statement (`anti-slop/require-safety-comment-for-type-assertion`); prefer narrowing or
`satisfies`, which need none. Untyped input (`response.json()`, lodash `get`, WebGL calls,
Payload hook data) is narrowed where it enters, or `typescript/no-unsafe-assignment` fails.
The type-aware rules need Next's gitignored `next-env.d.ts` and `.next/types`: on a fresh clone
run `bun run generate:next-types` before linting, or image imports and route props resolve to
error types and fail that rule.

`syncpack.config.mjs` sets how far `bun run packages:update` moves each dependency: the package
families (Payload, Sentry, Storybook, Vitest, Playwright, React) and dev dependencies up to the
latest minor version, production dependencies only to the latest patch. `@react-pdf/*`, peer
dependencies and overrides are never updated (the `pdfjs-dist` override must match its patch, see
Known Issues). Families are no longer pinned to one shared version, and syncpack only compares one
dependency across packages, so in this single-package repo nothing catches `react` and `react-dom`
(or two Payload packages) drifting apart: update a family's packages together.
`scripts/e2e-docker.sh` derives its image tag from the installed `@playwright/test`.

Always spell scripts `bun run <script>`: bare `bun test` and `bun build` run Bun's own test runner
and bundler, not the package scripts.

Commits go through Lefthook (`lefthook.yml`): `pre-commit` runs `oxfmt` then `oxlint --fix` on
staged files (re-staging the fixes) and, when `package.json` is staged, `syncpack format` + `fix`
followed by `bun install` (re-staging `bun.lock`); `commit-msg` enforces Conventional
Commits. Use the existing types (`feat`, `fix`, `chore`, `refactor`, `docs`,
`test`, `build`, `ci`, `perf`, `style`, `revert`); scopes are unrestricted.

## Code Style (enforced by `oxfmt.config.ts` / `oxlint.config.ts` / `.editorconfig`)

- 2-space indentation, LF line endings, 100-char line width.
- Single quotes for JS/TS, double quotes in JSX attributes.
- **No semicolons** (`semi: false`, ASI style) — do not add trailing semicolons.
- Trailing commas everywhere (`trailingComma: "all"`).
- Import order is sorted by oxfmt's `sortImports`, in this group order:
  1. Node/Bun builtins
  2. `react*` / `next*` / `payload*` / `@payloadcms/**`
  3. other npm packages
  4. `@/**` path-alias imports
  5. relative imports
  6. style imports
  Run `bun run lint:fix` (or your editor's Oxc integration) instead of manually sorting imports.
- `tsconfig.json` has `"strict": true`. Payload's generated types mark most fields
  `| null | undefined`: handle the empty case (a default, an early return, a thrown error in a
  job handler) rather than casting it away.
- Oxlint runs type-aware (`options.typeAware`, via `oxlint-tsgolint`), so rules such as
  `typescript/no-floating-promises` and `typescript/restrict-template-expressions` are errors:
  mark a fire-and-forget promise with `void`, and pass errors through `extractErrorMessage()`
  before putting them in a string.
- `import type` vs. value imports is **not** enforced (`typescript/consistent-type-imports` is off) — either style is
  accepted, but prefer `import type` for type-only imports for clarity when touching a file.

### Conventions to follow (not currently enforced by tooling — please don't add new inconsistencies)

- **Enum-like access**: in values, prefer dot notation (`CollectionSlug.Pages`) over bracket
  notation (`CollectionSlug['Pages']`); don't add more of the bracket form. In type positions
  bracket notation is the only form (`GlobalSlug['PDFGeneratorSettings']` as a type).
- **Exports**: prefer named exports (`export const X = ...`) over default exports for components;
  this is the dominant pattern in `src/components/`.
- **Barrel files**: existing `index.ts`/`index.tsx` files use either `export * from './X'` or
  `export { X } from './X'` — match whichever pattern already exists in the folder you're editing.
- **Hooks vs. utils naming**: everything lives under `src/lib/` now (see Architecture Notes), but
  the two hook flavors stay visually distinct — React hooks in `src/lib/hooks/` are camelCase named
  after the hook (`useIsMobile.ts`), Payload lifecycle hooks in `src/lib/payloadHooks/` are
  camelCase named after what they do (`generateChecksum.ts`). Plain utils use camelCase
  (`generateSlug.ts`). `src/components/hooks/` is an older second home for React hooks (one of
  them kebab-case, `use-server-sent-events.ts`); put new hooks in `src/lib/hooks/`.
- **Fields**: folder name has no suffix (`src/fields/Slug/`), but the exported factory function
  has an `XField` suffix (`SlugField`, `TitleField`). Keep this pattern for new fields.
- **Globals**: naming is currently inconsistent (`SiteSettings`, `SettingsGlobalUser`,
  `PDFGeneratorSettings`). When adding a new global, prefer the `XSettings` suffix pattern.
- Avoid leftover `console.log` debug statements and large commented-out code blocks (see Known
  Issues for the one left).
- Avoid `any`; if you must use it, add an `// oxlint-disable-next-line typescript/no-explicit-any -- <reason>` comment with a real
  justification (see
  `src/lib/resolveRelation.ts` for a good example), not a placeholder like `<TODO>`.
- **Comment style**: a single non-obvious fact anchored to one specific line stays a plain `//`
  right above that line — don't promote it to JSDoc just because it's explanatory. Reserve a
  leading `/** ... */` block for when the explanation genuinely spans multiple lines or applies to
  the whole function/conditional block, not a single statement. Either way, keep it short and
  precise: state the fact (the why/constraint/mechanism) and stop — no restating what the code
  already says, no narrative padding.

## Architecture Notes

- **Access control** (`src/lib/access/`): small, composable `Access` functions (`anyone`,
  `authenticated`, `authenticatedOrPublished`, `forbidden`). There is **no role/permission system**
  — `authenticated` only checks "is any Payload user logged in". Treat every Payload user as
  fully trusted (single-admin trust model) unless you introduce roles explicitly.
  Read access follows the drafts setting: every schema with `versions.drafts` uses
  `authenticatedOrPublished`, and nothing without drafts may (there is no `_status` to filter on).
  `src/lib/access/schemaAccess.test.ts` enforces this. Local-API reads default to
  `overrideAccess: true`, so fetchers that skip access must filter `_status: 'published'` themselves.
- **`src/lib/` layout**: domain subfolders group related code — `access/` (Payload `Access`
  functions), `hooks/` (React hooks), `payloadHooks/` (Payload collection/global lifecycle hooks —
  distinct from `hooks/`, don't conflate the two), `anthropic/` and `mapbox/` (external API
  clients, same shape as `unsplash/`, as is `elevenlabs/`), plus `actions/`, `fetchers/`, `date/`,
  `i18n/`, `jsonLd/`, `audio/`, `blog/`, `documentTasks/`, `lexical/`, `llmsTxt/`, `og/`,
  `redirects/`, `references/`, `revalidation/`, `routeIndex/`, `seed/`, `sentry/`, `shiki/`,
  `sse/`, `umami/`, `unsplash/`, `pixabay/`. A new external API client or hook goes in the matching subfolder; a
  handful of genuinely standalone utilities stay flat at the top of `src/lib/`.
- **Collections/Blocks/Fields/Globals** are factory-function based — most fields (e.g.
  `TitleField()`, `SlugField()`) accept an `overrides` object rather than being edited in place.
  Reuse existing field factories instead of inlining raw Payload field configs when one exists.
- **Redis** (`src/lib/RedisHandler.ts`) exposes `get`/`set`/`invalidate` (cache) and
  `publish`/`subscribe` (pub/sub, used by the SSE route). Keys/channels are plain strings — no
  namespacing helper exists yet; be consistent with existing key formats when adding new ones.
- **Revalidation**: Payload hooks invalidate Next.js cache tags after content changes — pages,
  posts and topics through `revalidateContentHooks(collection)` (`afterChange` + `afterDelete`,
  `src/lib/payloadHooks/revalidateContentHooks.ts`; it skips saves of a document that neither is
  nor was published, so draft autosaves clear nothing), the settings globals through
  `revalidateGlobal(slug)`. Follow this pattern for any new collection that's rendered on the
  frontend; the `revalidateDocument` task reads the same mapping from `cacheEntriesFor`
  (`src/lib/revalidation/cacheEntries.ts`).
  Go through `revalidateCache` (`src/lib/revalidation/`), never `next/cache` directly: hooks also
  fire in the jobs worker, where Next's revalidation APIs throw, and `revalidateCache` then falls
  back to the app's `POST /api/revalidate` (bearer token derived from `PAYLOAD_SECRET`).
  Invalidation is collection-wide on purpose (`pages`, `posts`, `topics`, not `pages:<slug>`):
  cached documents embed populated relations (link titles, topics, media url/alt/credits), so a
  per-document tag would miss the documents that show the changed one. The tag groups live in
  `src/lib/revalidation/tags.ts`: a page, post or topic clears all `CONTENT_TAGS` (menus
  included), any résumé collection all `RESUME_TAGS` (`revalidateResumeDataHooks`), media every
  tag that embeds media (`MEDIA_USAGE_TAGS`), and the references plugin `document-references`
  after syncing. Résumé documents clear their own slug and `latest`. Hooks honor
  `context.skipRevalidate`.
- **Draft mode**: Next skips `'use cache'` entirely in draft mode (no read, no write), so cached
  fetchers need no separate path to stay fresh; to show drafts, they read `isDraftMode()`
  (`src/lib/isDraftMode.ts`, `false` outside a request) inside the cached function and query
  `draft: true` without the published filter. The fetchers taking an explicit `draft` argument
  (pages, posts, menus, résumé documents) do the same through their callers.
- **Navigation menus** (`NavMenus`, `src/collections/NavMenus/`): link lists found by slug
  (`constants.ts`). The header renders `header-navigation` (a burger menu below `md`), the footer
  the `footer-navigation-col*` menus as columns (ordered by slug) and `meta-navigation` as its
  legal links, which the emails list too. Each part loads its own data behind its own Suspense
  boundary and reads the draft menu in draft mode; menus cache under the `nav-menus` tag, cleared
  by their own hooks and by page changes (entries link pages by their populated slug).
- **Page layouts**: a page is either `richText` (the `richText` field, rendered like a blog
  post by `ArticleLayout`: content column + sidebar with table of contents and `links`) or
  `sections` (the `sections` blocks, rendered by `RenderBlocks`). The block lists per context
  live in `src/blocks/slugs.ts`; the résumé blocks (`PAGE_RESUME_BLOCK_SLUGS`) are offered only on
  the `resume` page, which alone gets the section navigation (`src/collections/Pages/constants.ts`).
  A page's rich text also offers the legal blocks, on every page: Lexical's `BlocksFeature` cannot
  offer blocks per document.
- **Server-rendered rich-text blocks**: `RichText` is a Client Component, so a block whose
  renderer is an async Server Component (the legal blocks) is listed in
  `src/blocks/serverRenderedBlockSlugs.ts`, rendered ahead of time by `renderServerBlocks` and
  passed to `RichText` as `renderedBlocks`, keyed by block id. Every other block the editors
  offer needs a converter in `RichText`, listed in `CLIENT_RENDERED_BLOCK_SLUGS`
  (`blockConverterSlugs.test.ts` fails otherwise). A block that opts out of the prose styles
  with `not-prose` still gets the prose block spacing (`my-6`) unless it sets its own margins.
- **Shaders** (`src/components/Shaders/`) must not call `WEBGL_lose_context.loseContext()` in their
  effect cleanup: the canvas is React-owned, and a re-run on the same node (Strict Mode,
  `<Activity>`) then gets a dead context. The admin shows each preset's `thumbnail.png`
  (`ShaderThumbnail`) instead of live shaders.
- **Blog listings** (`/blog`, `/blog/<topic>`) paginate and sort via `?page=` / `?sort=`, read
  only inside the grid's Suspense boundary so the shell still prerenders. `src/lib/blog/listing.ts`
  owns the params (sort options, parsing, href building); `proxy.ts` uses it to redirect
  non-canonical forms (legacy `/page/<n>` segments, `page=1`, unknown sorts) and to mark non-default
  sorts `noindex`. The RSS feed (`/blog/feed.xml`) caches under the `posts` tag, which the
  post hooks (`revalidateContentHooks`) invalidate; the sitemap reads the route index (below).
- **Résumé documents** (`/resume/[slug]`): two slugs are reserved, `latest` (the newest document)
  and `validate` (`RESUME_VALIDATE_SLUG`), which renders the checksum validator in the same route
  instead of a document.
- **Fallback assets** in `public/` stand in when Site Settings leaves a field empty:
  `og-background-fallback.webp` (Open Graph card background, also served on its own when a card
  fails to render) and `not-found-fallback.webp` (error page hero). The `-fallback` suffix marks
  them; keep it when adding one.
- **Route index, sitemap and 404s** (`src/lib/routeIndex/`): one Redis hash lists every path the
  frontend serves (published pages, topics and posts, résumé documents, `/blog`, `/resume/latest`,
  `/resume/validate`) with an `indexable` flag and `lastModified`. `app/(frontend)/sitemap.ts`
  renders its indexable entries; `proxy.ts` rewrites any other path to `/404`, a route that calls
  `notFound()` while prerendering and so is served as a real `404`. That check has to live in the
  proxy: the dynamic routes load their content inside `<Suspense>`, so the shell, and with it a
  `200`, goes out before the page can call `notFound()`. Calling `notFound()` before the boundary
  does give a real `404` (tested on Next 16.4.6), but then every response waits for the lookup. Unchecked: `/_next`, `/admin`, `/api`, `/stats` (the Umami rewrite, which
  runs after the proxy), any path whose last segment has a dot (files), and draft mode. Each routed collection's `routeIndexHooks` adds or removes its
  document's path during the save and queues the `buildRouteIndex` task (superseding, exclusive),
  which rebuilds the whole hash; a missing hash is built inline by the first request that needs
  it. A new routable collection or static route has to be added to `buildRouteIndex`, or the
  proxy 404s it.
- **Admin nav** (`src/components/AdminPanel/Nav/`): built per request like Payload's default nav,
  from the collections and globals the user can see and read, grouped by `admin.group`. Group order
  and headings come from `ADMIN_NAV_GROUPS` (`src/types/admin-panel.ts`); within a group, entries
  follow config order (`COLLECTIONS`, then plugin collections, then globals). Each entity's icon is
  a whole SVG in its top-level `custom.navIcon` (`satisfies AdminNavCustom`), drawn in the link's
  color as a CSS mask; give a new collection or global one.
- **Dashboard widgets** (`src/widgets/`): async server components registered in `payload.config.ts`
  under `admin.dashboard.widgets`. Each widget has a `slug`, `Component` path, and optional
  `minWidth`/`maxWidth`. Run `bun run generate` after adding a new widget so its slug is included in
  the inferred `defaultLayout` union type. Client-side widget parts live alongside as
  `*.client.tsx` files and call server actions from `src/lib/actions/` for mutations.
- **Server actions** (`src/lib/actions/`): `'use server'` functions for admin mutations (job
  rescheduling, cancellation, etc.). Use `useTransition` on the client side when calling them.
- **Claude calls** (`src/lib/anthropic/`): every fetcher goes through `generateAnthropicText()`,
  which owns the model IDs (`ANTHROPIC_MODEL`, Haiku 5.5; `ANTHROPIC_TRANSLATION_MODEL`, Sonnet
  5.5, for résumé translation only), effort, timeout and output limit, and throws when
  the answer was cut off or declined rather than returning partial text. Give the model the
  content itself (wrapped in tags), never a URL: it cannot fetch. These modules are plain server
  modules, not `'use server'` files, and the worker imports them too, so `server-only` (which
  throws outside Next) is not an option. Document tasks that combine Claude with other work
  (`processImage`, `generateMeta`) catch the error, so an outage costs only the Claude field.
- **Post audio** (`generateBlogPostAudio`): a published post is read aloud by ElevenLabs `eleven_v4`
  (`src/lib/elevenlabs/generateSpeech.ts`, through the AI SDK's `generateSpeech` and
  `@ai-sdk/elevenlabs`, in chunks of up to 10,000 characters that get their neighbours as context,
  MP3 parts joined) into a `MediaAudios` upload flagged `narration`. The hook compares a hash of the
  narrated text (`src/lib/blog/narrationText.ts`) with `audio.sourceHash`, not with `previousDoc`,
  so publishing an earlier-saved draft still records it. Without `ELEVENLABS_API_KEY` the task
  skips.
- **Error tracking**: the Sentry SDK (`@sentry/nextjs`) reports to a self-hosted Rustrak
  instance, which implements the Sentry envelope and release API. `src/lib/sentry/options.ts`
  holds the shared options; nothing initializes without `NEXT_PUBLIC_SENTRY_DSN`. Initialized in
  `instrumentation.ts` (server, with `defaultIntegrations: false`: their `require()` patching
  crashes Turbopack builds on boot), `instrumentation-client.ts` (browser and admin) and
  `payload.config.ts` (job worker, outside Next). Errors arrive through `onRequestError`,
  `app/global-error.tsx`, `ErrorBoundary` (tagged with its `name`), `@payloadcms/plugin-sentry`
  (errors of API requests, through `afterError`) and the logger hook `reportJobErrors`: the job
  runner catches task and workflow errors and only logs them, so that hook reports each failed
  attempt (tagged `source: payload-jobs`). Don't use `withSentryConfig`; source maps are uploaded by a `sentry-cli`
  step in `build-and-deploy.yml` against the assembled `out/web`, which then deletes the client maps.
- **Media attribution**: every media collection carries the `attribution` group
  (`AttributionField`, `src/fields/Attribution/`: author, studio/platform, license, notes).
  Read it through `resolveAttribution` (`src/lib/attribution.ts`), which also decides whether
  anything is credited. The legal page lists each credited file with the published documents
  using it (`collectMediaCredits`); globals count as use but are not listed.
- **Analytics events**: custom Umami events are named in `src/lib/umami/events.ts` and sent with
  `track()` (`src/lib/umami/track.ts`), which skips signed-in sessions and the admin. Contact,
  outbound, feed and file links are tracked by one delegated listener (`UmamiLinkTracking`), so
  links need no handlers of their own; give a link `download` when it sends its own event.
- **Plugins** (`src/plugins/`): `redirects` and `references` are local Payload plugins that add the
  `Redirects` and `References` collections; the Document References list menu (the
  `rebuildReferenceIndex` task) or `bun run refs:rebuild` rebuilds the reference index.
  `documentTasks` adds the document-task entries to each applicable collection's ⋯ menus.
- **Document tasks** (`src/lib/documentTasks/`): every field derived from a document after a save
  (meta title/description, excerpt, reading time, audio version, image sizes/blur/alt, video and
  PDF thumbnails, skill tags, references, revalidation) is a per-document job, never inline hook work. Its input is
  only `{ collection, id, ref, steps }`; the handler loads the latest version itself and writes with
  `latestWriteOptions` (whose `triggeredByTask` context keeps the hook from queueing again). Each
  job's concurrency key is `<keyPrefix>:<slug or filename>` (collection in between for tasks that
  span collections), exclusive and superseding; `enqueueDocumentTask` merges the steps of a job
  still waiting under that key. The list view's menu and `bun run regenerate` go through the
  `regenerate` task, which queues one job per document. A new derived field becomes a step or a
  task in `DOCUMENT_TASK_DEFINITIONS`.
- **Migrations**: `src/migrations/` builds a fresh database in one migration per scope: pages
  (the protected pages with the content they need to render), navigation menus, settings globals,
  skill tags, skills, jobs, projects, customers and blog topics. Their data lives in
  `src/migrations/fixtures/`; skills and jobs find their skill tags by slug. Content a fresh
  database needs goes into these; add a new migration only to reshape data that already exists.
- **Large screens**: beyond 1920px the root font size grows with the viewport
  (`src/styles/frontend.css`), so rem-based layout scales up on large and smart screens. Size
  layout in rem (Tailwind's scale), not px, or it won't follow.
- **Stories** live under `.storybook/`, not next to the components, one folder per sidebar
  section (`main.ts` maps each to its title prefix): `components/` (UI Components), `blocks/`
  (the blocks' views, with shared fixtures in `blocks/fixtures.ts`), `richtext/` (the Kitchen
  Sink post), `og/` (the Open Graph cards, rendered by Takumi's WebAssembly build), `emails/`,
  `shaders/` and `admin/` (Payload Admin). The design-foundation docs are MDX under
  `.storybook/foundations/`; `.storybook/Introduction.mdx` is the start page. A block's
  `Renderer/` splits into `Fetcher.tsx` (the async Server Component that loads data) and
  `View.tsx` (synchronous, what a story renders); stories import the view's file, never the
  fetcher.
- **`app/global-error.tsx`, `app/robots.ts` and `app/manifest.ts`** have to stay at the root of
  `app/`: inside a route group Next silently ignores all three (no error, the URL just 404s).
  `sitemap.ts` is the exception and works from `app/(frontend)/`. `global-error.tsx` replaces the
  root layout, so it imports the stylesheet and fonts itself.
- **Two `llms.txt`**: the root `llms.txt` describes this repository for coding agents and is
  maintained by hand; `app/llms.txt/route.ts` serves the site's public `/llms.txt` from published
  content, rendered by `src/lib/llmsTxt/renderLlmsTxt.ts`. Its "about" part takes only public
  facts from the user settings (name, job title, location, employer, languages, profiles) plus
  the skill tags; address, phone, email, tax IDs and birth data stay out of it.

## Environment-specific values

Each push to `main` or `develop` runs its own `next build` against that environment's real secrets
(see `build-and-deploy.yml`) and ships straight into that environment's container — there is no
single compile deployed to several environments. Values the browser needs (site URL, status page,
Umami, the Iconify API) are therefore ordinary `NEXT_PUBLIC_*` environment variables, read via a
plain `process.env.NEXT_PUBLIC_*` reference; server-only values (e.g. `SERVER_URL`) are read the
same way without the prefix. `src/types/environment.ts` is the schema for the full set.

## Job handlers (`src/jobs-queue/`)

Task and workflow **configs** (`tasks/`, `workflows/`) are part of the Payload config and therefore of
the Next.js bundle; their **handlers** are not. Each handler lives in `handlers/<name>.ts` and the
config points at it with `handler: handlerPath('<name>.ts')` (Payload loads string handlers at run
time). A handler module must use `req.payload` instead of `getPayload({ config })`. The web process
only enqueues jobs (never `runByID`); the worker
(`scripts/start-worker.mjs`, polling every 5 seconds) runs them. The app process runs jobs itself
only when `PAYLOAD_JOBS_ENABLE_APP_WORKERS=true` (default `false`).

## Security Guardrails (found during review — respect these when touching related code)

- **SSE / Redis channels** (`app/(frontend)/api/sse/route.ts`): the `channel` query param is
  matched against an allowlist (`src/lib/sse/channels.ts`) before `subscribe()` ever sees it, and
  per-job channels (`bilingual-translate:`, `seed-task:`, `scheduled-job:`, `resume-generate:`)
  additionally require a signed-in `payload.auth()` session. The public channels in `SSE_CHANNELS`
  (e.g. `service-status`) stay unauthenticated by design. If you add a new channel that carries non-public data, add it to the
  authenticated branch rather than `SSE_CHANNELS` — see the route's own comments for the exact
  split.
- **Raw SVG**: `src/collections/ResumeCustomers` stores raw SVG markup. The frontend never
  injects it: the collection's logo endpoint (`endpoints/logo.ts`,
  `/api/resume-customers/<slug>/logo.svg`) serves it as a file with a locked-down CSP, and the
  resume marquee uses that URL as a CSS mask. It is sanitized server-side on write by a
  `beforeChange` hook and again when served (`src/lib/sanitizeSvg.ts`, DOMPurify with an explicit
  tag/attribute deny-list) — the admin UI's client-side `svgo` pass is a bypassable optimizer, not
  the security boundary. Route any other raw-HTML/SVG field through the same `sanitizeSvg` helper
  (or an equivalent real, server-side sanitizer) before it's ever rendered unescaped.
- **Uploaded files** (`src/collections/MediaFiles`) are served from the site's own origin, so
  its `mimeTypes` allowlist leaves out every type a browser renders as a page or script (HTML,
  SVG, XHTML, JavaScript). Keep it that way when adding types.
- **`CRON_SECRET`** is declared in `src/types/environment.ts` but not enforced anywhere — there
  is no cron route yet. If you add one, validate this secret explicitly (ideally with
  `crypto.timingSafeEqual`, not `!==`).
- Never commit real secrets. Configuration lives in Doppler, selected per clone with
  `doppler setup` and written to a gitignored `.env.local` by `bun run load-env`;
  `src/types/environment.ts` declares the schema and is the only place the full set of
  variables is enumerated. The one committed env file is `.env.test`, which holds dummy,
  format-valid values for E2E runs.
- **Semgrep** runs on every PR (`lint-and-test.yml`, rulesets `nodejs`, `typescript`, `react`,
  `secrets`) and fails the check on any finding. A reviewed, accepted finding is marked on its own
  line with `// nosemgrep: <rule> -- <reason>` (see `src/lib/jsonLd/JsonLd.tsx`).
- New authenticated API routes and server actions need a real `payload.auth()` session check, as
  in the SSE route's per-job branch — a Server Action is its own reachable endpoint, whichever
  page renders the button. Every `'use server'` export that reads or changes anything non-public
  calls `requireSession()` (`src/lib/actions/requireSession.ts`) first, inline actions in admin
  field components included; `src/lib/actions/sessionGuard.test.ts` lists them, and fails when a job handler or Payload
  hook imports one (it would throw there). When hooks or
  jobs need the same logic without a session, split it into a plain `.core.ts` module and keep the
  `'use server'` file a thin guarded wrapper (`generateMetaTitle`, `renderTemplate`). A server-side fetch of an uploaded file goes through `resolveOwnMediaUrl()`
  (`src/lib/resolveOwnMediaUrl.ts`), which rejects any other origin. Compare shared secrets
  with `crypto.timingSafeEqual` and accept only same-site relative redirect targets, as
  `app/(frontend)/api/preview/route.ts` does (that route checks `PREVIEW_SECRET` only, no session).
- **Production detection**: `NODE_ENV` cannot tell environments apart (every deployed image runs
  `production`). Use `isProductionHost()` (`src/lib/isProductionHost.ts`), which compares
  `SERVER_HOST` with `PRODUCTION_HOST` and reads an unset value as "not production". Outside
  production `app/robots.ts` disallows all crawlers and `src/pdf/index.tsx` stamps
  PDFs as DRAFT.

## Known Issues / Tech Debt (baseline, not blocking, but don't add more)

- `oxlint` and `@oxlint/plugins` are held at exactly `1.96.0` (ignored by `packages:update` in
  `syncpack.config.mjs`): 1.97.0 crashes in `getNodeByRangeIndex` while the vendored
  `padding-line-between-statements` rule checks the module declarations in `global.d.ts`. Lift
  the pin once a fixed release is out.
- Commented-out dead code (the `defaultPopulate` block in `src/collections/ResumeSkills/index.ts`)
  exists and should be cleaned up opportunistically.
- `payload.config.ts` sets `defaultDepth: 10`, so a query without `depth` or `select` populates
  ten levels deep; give new queries an explicit `depth` or `select`.
- `package.json` `overrides` pins `pdfjs-dist` to `5.4.296` because `patches/pdfjs-dist@5.4.296.patch`
  targets that exact version (it gives the fake-worker import a default `workerSrc`, see
  vercel/next.js#65406). Bumping `pdfjs-dist` means regenerating the patch.
- The E2E job in `lint-and-test.yml` is commented out, so Playwright only runs locally.
- No app-level rate limiting exists on public API routes.
- No shared logging abstraction — error logging is ad hoc `console.error` calls.

## Testing

- Unit tests run via **Vitest** (`bun run test`), E2E tests via **Playwright** (`bun run test:e2e`) —
  see `README.md` for prerequisites. Co-locate unit tests as `*.test.ts` next to the code under
  test; E2E specs live in `e2e/*.spec.ts` (never `*.spec.ts` under `src/`).
- `bun run test:stories` runs each story through `@storybook/addon-vitest` in headless Chromium,
  once per theme (`vitest.storybook.config.ts`, the dark project via `.storybook/vitest.dark.setup.ts`).
  An axe violation fails the story (`a11y.test: 'error'` in `.storybook/preview.tsx`). It needs
  Playwright's browser (`bunx playwright install chromium-headless-shell`) and stays out of
  `vitest.config.ts`: sharing a run with it leaves `next/link` without an `href` in the unit tests.
- Shared mocks live in `vitest.setup.ts`: `payload` (`getPayload` stubbed via `importOriginal`
  spread — never replace the whole module, value imports from it are used at runtime),
  `next/cache`, `server-only` and `redis`. `tailwind-merge`, `date-fns`, `slugify`, `pupa` and
  `neotraverse` are intentionally NOT mocked — their real behavior is the contract under test.
- `TZ=UTC` is forced in `vitest.setup.ts` and date tests depend on it. Anything touching
  `Interval.setToX()` or `getLocalISOString` needs `vi.useFakeTimers()` + `vi.setSystemTime()`.
  Use `vi.stubEnv()` for env-dependent code (`SERVER_URL`, `SERVER_HOST`, `PRODUCTION_HOST`, `PREVIEW_SECRET`).
- There is no CI-enforced coverage threshold; when fixing a bug, add a regression test near
  existing tests for that module if a suitable test file already exists.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
