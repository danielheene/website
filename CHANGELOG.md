# [1.21.0](https://github.com/danielheene/website/compare/v1.20.0...v1.21.0) (2026-12-17)


### Bug Fixes

* **footer:** center the menu columns on small screens ([1fbc6d5](https://github.com/danielheene/website/commit/1fbc6d5ca3507bf8cb175c62ebc4bd49679a7bc0))


### Features

* **audio:** narrate blog posts with ElevenLabs through the AI SDK ([75b6413](https://github.com/danielheene/website/commit/75b64134a9c3e4052438c10bb9451ee0c14fdbc4))

# [1.20.0](https://github.com/danielheene/website/compare/v1.19.0...v1.20.0) (2026-12-16)


### Bug Fixes

* **ci:** merge pull requests into develop with a merge commit ([7cb730d](https://github.com/danielheene/website/commit/7cb730d4db671a05cee6fd4be63db067aaaaa6fa)), closes [#172](https://github.com/danielheene/website/issues/172)
* **hero:** keep hero text white and let the post header follow the theme ([c4c8dd1](https://github.com/danielheene/website/commit/c4c8dd1e6abc436eeb1f998a05661bd63fb0e80f))


### Features

* frontend fixes, sidebar blocks, stock image search and storybook coverage ([4f0fcd8](https://github.com/danielheene/website/commit/4f0fcd809e1c57a4369c7d2de8e066c9c1bfe424))

# [1.19.0](https://github.com/danielheene/website/compare/v1.18.0...v1.19.0) (2026-12-11)


### Bug Fixes

* **build:** keep image symlinks relative and build production with Turbopack ([#143](https://github.com/danielheene/website/issues/143)) ([6087670](https://github.com/danielheene/website/commit/608767095c36041877a780cd8ff8797b2db0e2e5))
* **cache:** trending-posts caching, missing invalidations, dead Turbopack setting ([#146](https://github.com/danielheene/website/issues/146)) ([71f1887](https://github.com/danielheene/website/commit/71f188798145d577aacebed5e46e4b7d2469d65f))
* **ci:** point app boot-check at the real /api/health route ([#135](https://github.com/danielheene/website/issues/135)) ([0f421d9](https://github.com/danielheene/website/commit/0f421d992619e06887f5968b81199b9013f12041))
* **docker:** point app healthcheck at the real /api/health route ([#137](https://github.com/danielheene/website/issues/137)) ([57335bd](https://github.com/danielheene/website/commit/57335bd42c881b8ef3519b92b05356f7af6600fc))
* **jobs:** report jobs stuck in processing and overdue jobs without waitUntil ([#165](https://github.com/danielheene/website/issues/165)) ([7fbf83b](https://github.com/danielheene/website/commit/7fbf83bacab8961a9195cb64d24063a46171921b))
* **revalidation:** tag groups for related content and draft-aware résumé fetchers ([#154](https://github.com/danielheene/website/issues/154)) ([0dad594](https://github.com/danielheene/website/commit/0dad5940b77fc4fedbbaf2b6bffd73757a062a99))
* **routing:** real 404s from a route index shared with the sitemap ([#145](https://github.com/danielheene/website/issues/145)) ([414832e](https://github.com/danielheene/website/commit/414832e418d81be48c16fcf14c6852b95a29d7b6))
* **status:** keep the live service status out of prerendering ([#141](https://github.com/danielheene/website/issues/141)) ([c52595c](https://github.com/danielheene/website/commit/c52595cedbfe7d86e3c64d24f11a59a76b124c62))
* **worker:** fail the container health check only on a stale heartbeat ([#169](https://github.com/danielheene/website/issues/169)) ([eefb4b9](https://github.com/danielheene/website/commit/eefb4b95d988060b3b27549cc6ba64d15fc6f31e)), closes [#165](https://github.com/danielheene/website/issues/165)


### Features

* **analytics:** track theme, contact, copy, link and 404 events in Umami ([#149](https://github.com/danielheene/website/issues/149)) ([43ace21](https://github.com/danielheene/website/commit/43ace21b4a154c2989976c57fb0bc5c956845343))
* **media:** rename the documents collection to files and accept more file types ([#148](https://github.com/danielheene/website/issues/148)) ([2fd0049](https://github.com/danielheene/website/commit/2fd0049ffbda9fcebbff0a8b38e1bb2cbf125198))
* **media:** structured attribution field for all media, replacing the credits rich text ([#147](https://github.com/danielheene/website/issues/147)) ([58c0e6a](https://github.com/danielheene/website/commit/58c0e6a81716c135550a5e2b0610afc7796974ae))
* Open Graph route, structured data, feed caching, customers marquee and phone number ([#140](https://github.com/danielheene/website/issues/140)) ([3c155ed](https://github.com/danielheene/website/commit/3c155edfb643618dd647b5bc1f5f1a6985409850))
* PDF generation options, reference rebuild, review fixes and flat Site Settings ([#164](https://github.com/danielheene/website/issues/164)) ([2ce902d](https://github.com/danielheene/website/commit/2ce902d3329d9b37817ba24b746e4b27c73fc779))
* regenerate dialog, per-scope migration fixtures, skill chart paging ([#160](https://github.com/danielheene/website/issues/160)) ([a60c85f](https://github.com/danielheene/website/commit/a60c85f52d4878d4981e51fe21cfa7ced4d3d650))
* **shaders:** add CRTWarp, Dither, PixelBlast, and Silk shaders ([#136](https://github.com/danielheene/website/issues/136)) ([3e1c69a](https://github.com/danielheene/website/commit/3e1c69a08eaa859f431eb13f50016d9630aa795d))
* **ui:** shared components, story tests, editor typography and Sentry/Rustrak ([#156](https://github.com/danielheene/website/issues/156)) ([8b35fa6](https://github.com/danielheene/website/commit/8b35fa6c05ea8372625f3e0d2e6b2cdeb4cdae52))


### Performance Improvements

* **resume:** serve customer logos from an endpoint and mask the marquee tiles ([#144](https://github.com/danielheene/website/issues/144)) ([32433a2](https://github.com/danielheene/website/commit/32433a25f5a3a4545290497dafaa977ae921f0a9))

# [1.18.0](https://github.com/danielheene/website/compare/v1.17.0...v1.18.0) (2026-12-10)


### Features

* release develop to main (Open Graph, media attribution, route index, shared UI) ([#159](https://github.com/danielheene/website/issues/159)) ([af186d1](https://github.com/danielheene/website/commit/af186d18c01071ff1e3070fdfa9caa0b435d99d3)), closes [#135](https://github.com/danielheene/website/issues/135) [#136](https://github.com/danielheene/website/issues/136)

# [1.17.0-rc.12](https://github.com/danielheene/website/compare/v1.17.0-rc.11...v1.17.0-rc.12) (2026-12-05)


### Features

* **ui:** shared components, story tests, editor typography and Sentry/Rustrak ([#156](https://github.com/danielheene/website/issues/156)) ([8b35fa6](https://github.com/danielheene/website/commit/8b35fa6c05ea8372625f3e0d2e6b2cdeb4cdae52))

# [1.17.0-rc.11](https://github.com/danielheene/website/compare/v1.17.0-rc.10...v1.17.0-rc.11) (2026-11-30)


### Bug Fixes

* **revalidation:** tag groups for related content and draft-aware résumé fetchers ([#154](https://github.com/danielheene/website/issues/154)) ([0dad594](https://github.com/danielheene/website/commit/0dad5940b77fc4fedbbaf2b6bffd73757a062a99))

# [1.17.0-rc.10](https://github.com/danielheene/website/compare/v1.17.0-rc.9...v1.17.0-rc.10) (2026-11-20)


### Features

* **analytics:** track theme, contact, copy, link and 404 events in Umami ([#149](https://github.com/danielheene/website/issues/149)) ([43ace21](https://github.com/danielheene/website/commit/43ace21b4a154c2989976c57fb0bc5c956845343))

# [1.17.0-rc.9](https://github.com/danielheene/website/compare/v1.17.0-rc.8...v1.17.0-rc.9) (2026-11-20)


### Features

* **media:** rename the documents collection to files and accept more file types ([#148](https://github.com/danielheene/website/issues/148)) ([2fd0049](https://github.com/danielheene/website/commit/2fd0049ffbda9fcebbff0a8b38e1bb2cbf125198))

# [1.17.0-rc.8](https://github.com/danielheene/website/compare/v1.17.0-rc.7...v1.17.0-rc.8) (2026-11-20)


### Features

* **media:** structured attribution field for all media, replacing the credits rich text ([#147](https://github.com/danielheene/website/issues/147)) ([58c0e6a](https://github.com/danielheene/website/commit/58c0e6a81716c135550a5e2b0610afc7796974ae))

# [1.17.0-rc.7](https://github.com/danielheene/website/compare/v1.17.0-rc.6...v1.17.0-rc.7) (2026-11-20)


### Bug Fixes

* **cache:** trending-posts caching, missing invalidations, dead Turbopack setting ([#146](https://github.com/danielheene/website/issues/146)) ([71f1887](https://github.com/danielheene/website/commit/71f188798145d577aacebed5e46e4b7d2469d65f))

# [1.17.0-rc.6](https://github.com/danielheene/website/compare/v1.17.0-rc.5...v1.17.0-rc.6) (2026-11-20)


### Bug Fixes

* **routing:** real 404s from a route index shared with the sitemap ([#145](https://github.com/danielheene/website/issues/145)) ([414832e](https://github.com/danielheene/website/commit/414832e418d81be48c16fcf14c6852b95a29d7b6))

# [1.17.0-rc.5](https://github.com/danielheene/website/compare/v1.17.0-rc.4...v1.17.0-rc.5) (2026-11-19)


### Bug Fixes

* **build:** keep image symlinks relative and build production with Turbopack ([#143](https://github.com/danielheene/website/issues/143)) ([6087670](https://github.com/danielheene/website/commit/608767095c36041877a780cd8ff8797b2db0e2e5))


### Performance Improvements

* **resume:** serve customer logos from an endpoint and mask the marquee tiles ([#144](https://github.com/danielheene/website/issues/144)) ([32433a2](https://github.com/danielheene/website/commit/32433a25f5a3a4545290497dafaa977ae921f0a9))

# [1.17.0-rc.5](https://github.com/danielheene/website/compare/v1.17.0-rc.4...v1.17.0-rc.5) (2026-11-19)


### Bug Fixes

* **build:** keep image symlinks relative and build production with Turbopack ([#143](https://github.com/danielheene/website/issues/143)) ([6087670](https://github.com/danielheene/website/commit/608767095c36041877a780cd8ff8797b2db0e2e5))


### Performance Improvements

* **resume:** serve customer logos from an endpoint and mask the marquee tiles ([#144](https://github.com/danielheene/website/issues/144)) ([32433a2](https://github.com/danielheene/website/commit/32433a25f5a3a4545290497dafaa977ae921f0a9))

# [1.17.0-rc.4](https://github.com/danielheene/website/compare/v1.17.0-rc.3...v1.17.0-rc.4) (2026-11-19)


### Bug Fixes

* **status:** keep the live service status out of prerendering ([#141](https://github.com/danielheene/website/issues/141)) ([c52595c](https://github.com/danielheene/website/commit/c52595cedbfe7d86e3c64d24f11a59a76b124c62))

# [1.17.0-rc.3](https://github.com/danielheene/website/compare/v1.17.0-rc.2...v1.17.0-rc.3) (2026-11-19)


### Features

* Open Graph route, structured data, feed caching, customers marquee and phone number ([#140](https://github.com/danielheene/website/issues/140)) ([3c155ed](https://github.com/danielheene/website/commit/3c155edfb643618dd647b5bc1f5f1a6985409850))

# [1.17.0](https://github.com/danielheene/website/compare/v1.16.0...v1.17.0) (2026-11-06)


### Features

* **shaders:** add CRTWarp, Dither, PixelBlast, Silk shaders and healthcheck fixes ([#138](https://github.com/danielheene/website/issues/138)) ([aa58056](https://github.com/danielheene/website/commit/aa58056c410fe911741e5321054d3790ef2dfd2d)), closes [#135](https://github.com/danielheene/website/issues/135) [#136](https://github.com/danielheene/website/issues/136)

# [1.17.0-rc.2](https://github.com/danielheene/website/compare/v1.17.0-rc.1...v1.17.0-rc.2) (2026-11-06)


### Bug Fixes

* **docker:** point app healthcheck at the real /api/health route ([#137](https://github.com/danielheene/website/issues/137)) ([57335bd](https://github.com/danielheene/website/commit/57335bd42c881b8ef3519b92b05356f7af6600fc))

# [1.17.0-rc.1](https://github.com/danielheene/website/compare/v1.16.1-rc.1...v1.17.0-rc.1) (2026-11-06)


### Features

* **shaders:** add CRTWarp, Dither, PixelBlast, and Silk shaders ([#136](https://github.com/danielheene/website/issues/136)) ([3e1c69a](https://github.com/danielheene/website/commit/3e1c69a08eaa859f431eb13f50016d9630aa795d))

## [1.16.1-rc.1](https://github.com/danielheene/website/compare/v1.16.0...v1.16.1-rc.1) (2026-11-05)


### Bug Fixes

* **ci:** point app boot-check at the real /api/health route ([#135](https://github.com/danielheene/website/issues/135)) ([0f421d9](https://github.com/danielheene/website/commit/0f421d992619e06887f5968b81199b9013f12041))

# [1.16.0](https://github.com/danielheene/website/compare/v1.15.2...v1.16.0) (2026-11-05)


### Features

* draft-mode indicator, secure preview route, cached service status ([#134](https://github.com/danielheene/website/issues/134)) ([76712d9](https://github.com/danielheene/website/commit/76712d988e17452964b1f42f21b1a977d3c63d0f))

## [1.15.2](https://github.com/danielheene/website/compare/v1.15.1...v1.15.2) (2026-11-05)


### Bug Fixes

* **ci:** fix multiline tag substitution breaking the push-image loops ([#132](https://github.com/danielheene/website/issues/132)) ([4791524](https://github.com/danielheene/website/commit/4791524ca68ea01c966bd307f0e92749282b712b))

## [1.15.1](https://github.com/danielheene/website/compare/v1.15.0...v1.15.1) (2026-11-05)


### Reverts

* run app container with next start instead of standalone output ([#131](https://github.com/danielheene/website/issues/131)) ([0e6548e](https://github.com/danielheene/website/commit/0e6548e094274448a2d3588bac318267edbf7bb1)), closes [#130](https://github.com/danielheene/website/issues/130)

# [1.15.0](https://github.com/danielheene/website/compare/v1.14.0...v1.15.0) (2026-11-05)


### Bug Fixes

* break circular import crashing the production build ([#126](https://github.com/danielheene/website/issues/126)) ([e408c10](https://github.com/danielheene/website/commit/e408c10142b6b3ad417b30168c5a4cfacf7ec601))
* restore 'use client' on global-error.tsx ([#127](https://github.com/danielheene/website/issues/127)) ([2b159d0](https://github.com/danielheene/website/commit/2b159d028b6b7e214b1663df157d266c504da6f1))
* run app container with next start instead of standalone output ([#130](https://github.com/danielheene/website/issues/130)) ([73f3943](https://github.com/danielheene/website/commit/73f3943a16ea94f289920da6192772c2cfaee40a))


### Features

* **collections:** enable autosave for single-version drafts ([#114](https://github.com/danielheene/website/issues/114)) ([26f8791](https://github.com/danielheene/website/commit/26f8791be28406d43ae56cf778b31609a1aa9478))

# [1.15.0](https://github.com/danielheene/website/compare/v1.14.0...v1.15.0) (2026-11-05)


### Bug Fixes

* break circular import crashing the production build ([#126](https://github.com/danielheene/website/issues/126)) ([e408c10](https://github.com/danielheene/website/commit/e408c10142b6b3ad417b30168c5a4cfacf7ec601))
* restore 'use client' on global-error.tsx ([#127](https://github.com/danielheene/website/issues/127)) ([2b159d0](https://github.com/danielheene/website/commit/2b159d028b6b7e214b1663df157d266c504da6f1))


### Features

* **collections:** enable autosave for single-version drafts ([#114](https://github.com/danielheene/website/issues/114)) ([26f8791](https://github.com/danielheene/website/commit/26f8791be28406d43ae56cf778b31609a1aa9478))

# [1.15.0](https://github.com/danielheene/website/compare/v1.14.0...v1.15.0) (2026-11-04)


### Bug Fixes

* break circular import crashing the production build ([#126](https://github.com/danielheene/website/issues/126)) ([e408c10](https://github.com/danielheene/website/commit/e408c10142b6b3ad417b30168c5a4cfacf7ec601))
* restore 'use client' on global-error.tsx ([#127](https://github.com/danielheene/website/issues/127)) ([2b159d0](https://github.com/danielheene/website/commit/2b159d028b6b7e214b1663df157d266c504da6f1))


### Features

* **collections:** enable autosave for single-version drafts ([#114](https://github.com/danielheene/website/issues/114)) ([26f8791](https://github.com/danielheene/website/commit/26f8791be28406d43ae56cf778b31609a1aa9478))

# [1.15.0](https://github.com/danielheene/website/compare/v1.14.0...v1.15.0) (2026-11-04)


### Features

* **collections:** enable autosave for single-version drafts ([#114](https://github.com/danielheene/website/issues/114)) ([26f8791](https://github.com/danielheene/website/commit/26f8791be28406d43ae56cf778b31609a1aa9478))

# [1.15.0](https://github.com/danielheene/website/compare/v1.14.0...v1.15.0) (2026-11-04)


### Features

* **collections:** enable autosave for single-version drafts ([#114](https://github.com/danielheene/website/issues/114)) ([26f8791](https://github.com/danielheene/website/commit/26f8791be28406d43ae56cf778b31609a1aa9478))

## [1.15.5](https://github.com/danielheene/website/compare/v1.15.4...v1.15.5) (2026-10-24)


### Bug Fixes

* **sentry:** drop redis/mongoose/pino require-patching integrations ([#119](https://github.com/danielheene/website/issues/119)) ([c2566a6](https://github.com/danielheene/website/commit/c2566a6aa32c583e1130fafdbbbe7558b85d6957)), closes [#118](https://github.com/danielheene/website/issues/118)

## [1.15.4](https://github.com/danielheene/website/compare/v1.15.3...v1.15.4) (2026-10-24)


### Bug Fixes

* **sentry:** disable Sentry's default integrations, they crash the server under Turbopack ([#118](https://github.com/danielheene/website/issues/118)) ([acf9afa](https://github.com/danielheene/website/commit/acf9afa0c60a012450e54f2df43b3f13b6d2efe7))

## [1.15.3](https://github.com/danielheene/website/compare/v1.15.2...v1.15.3) (2026-10-23)


### Bug Fixes

* **sentry:** remove withSentryConfig, it's unusable on Turbopack ([#117](https://github.com/danielheene/website/issues/117)) ([be80c6d](https://github.com/danielheene/website/commit/be80c6d65a09876a41bd992752007d0e6e0629e1))

## [1.15.2](https://github.com/danielheene/website/compare/v1.15.1...v1.15.2) (2026-10-23)


### Bug Fixes

* **sentry:** filter Sentry's default server externals to avoid broken orchestrion requires ([#116](https://github.com/danielheene/website/issues/116)) ([0bb1044](https://github.com/danielheene/website/commit/0bb10440f5d7ffc1134875d86e82286ca5523ef8))

## [1.15.1](https://github.com/danielheene/website/compare/v1.15.0...v1.15.1) (2026-10-17)


### Bug Fixes

* **sentry:** disable Turbopack orchestrion instrumentation to fix boot crash ([#115](https://github.com/danielheene/website/issues/115)) ([8028fc9](https://github.com/danielheene/website/commit/8028fc9d2067aa8e61a6b52ee91b27572834764f))

# [1.15.0](https://github.com/danielheene/website/compare/v1.14.0...v1.15.0) (2026-10-17)


### Features

* **collections:** enable autosave for single-version drafts ([#114](https://github.com/danielheene/website/issues/114)) ([26f8791](https://github.com/danielheene/website/commit/26f8791be28406d43ae56cf778b31609a1aa9478))

# [1.14.0](https://github.com/danielheene/website/compare/v1.13.0...v1.14.0) (2026-10-17)


### Features

* **lint:** vendor anti-slop and install oxlint-tailwindcss ([#113](https://github.com/danielheene/website/issues/113)) ([f973364](https://github.com/danielheene/website/commit/f973364bf28baa0c96dfe8d0b939f3ddc08e73b9))

# [1.13.0](https://github.com/danielheene/website/compare/v1.12.3...v1.13.0) (2026-10-09)


### Features

* **ui:** blog layout, prose styles, ThemeSwitch refactor, two-column alignment ([#110](https://github.com/danielheene/website/issues/110)) ([ff11d33](https://github.com/danielheene/website/commit/ff11d33fd71578e2660800e8bceee9416bdc226c))

## [1.12.3](https://github.com/danielheene/website/compare/v1.12.2...v1.12.3) (2026-10-09)


### Bug Fixes

* **umami:** drop console.error noise from Umami unreachable paths ([#109](https://github.com/danielheene/website/issues/109)) ([4b352f0](https://github.com/danielheene/website/commit/4b352f04335581355c12a60c1cf83ee804dbc632))

## [1.12.2](https://github.com/danielheene/website/compare/v1.12.1...v1.12.2) (2026-10-09)


### Bug Fixes

* **umami:** restore /stats rewrite dropped during env-agnostic refactor ([#106](https://github.com/danielheene/website/issues/106)) ([8b412c1](https://github.com/danielheene/website/commit/8b412c138f4cec48f4c34ee18cde6d5270c62f92))

## [1.12.1](https://github.com/danielheene/website/compare/v1.12.0...v1.12.1) (2026-10-09)


### Bug Fixes

* **jobs:** load .ts handlers on Node 26 via --import tsx/esm ([#105](https://github.com/danielheene/website/issues/105)) ([409b554](https://github.com/danielheene/website/commit/409b5540fe7adeef1516260afde13e0cc3582f2f))

# [1.12.0](https://github.com/danielheene/website/compare/v1.11.0...v1.12.0) (2026-10-03)


### Features

* **blocks:** render two-column blocks inline in the editor ([#103](https://github.com/danielheene/website/issues/103)) ([2bff85d](https://github.com/danielheene/website/commit/2bff85d68aca3a1c594b36bc27dc49fc160a563f))

# [1.11.0](https://github.com/danielheene/website/compare/v1.10.1...v1.11.0) (2026-10-02)


### Bug Fixes

* **migrations:** create the missing latest version for drafts documents ([#101](https://github.com/danielheene/website/issues/101)) ([eeb5150](https://github.com/danielheene/website/commit/eeb515060ec8428aad2782ff6cc3859742957cc5)), closes [#88](https://github.com/danielheene/website/issues/88)


### Features

* **blocks:** add a Feature Cards block for teaser sections ([#100](https://github.com/danielheene/website/issues/100)) ([eacf6a3](https://github.com/danielheene/website/commit/eacf6a35762bd7cf53d653e1416e4f38f93faa70)), closes [resume/latest#validate](https://github.com/resume/latest/issues/validate)

## [1.10.1](https://github.com/danielheene/website/compare/v1.10.0...v1.10.1) (2026-10-02)


### Bug Fixes

* make the full production build pass again ([#99](https://github.com/danielheene/website/issues/99)) ([c0b6325](https://github.com/danielheene/website/commit/c0b63251885313bff725577c1066eea3d049a4d5))

# [1.10.0](https://github.com/danielheene/website/compare/v1.9.0...v1.10.0) (2026-10-02)


### Features

* **blocks:** replace column page blocks with a Rich Text block ([#97](https://github.com/danielheene/website/issues/97)) ([b3fdf21](https://github.com/danielheene/website/commit/b3fdf214175acccbde77b35be51273385dda6450))

# [1.9.0](https://github.com/danielheene/website/compare/v1.8.0...v1.9.0) (2026-10-01)


### Features

* **blog:** hand-written rich-text excerpts with a Claude fallback ([#96](https://github.com/danielheene/website/issues/96)) ([7bb2bd3](https://github.com/danielheene/website/commit/7bb2bd36ae16947f7158c53819f0b51671f544a9))

# [1.8.0](https://github.com/danielheene/website/compare/v1.7.1...v1.8.0) (2026-10-01)


### Bug Fixes

* recompute stale rich-text blog excerpts and stop mutating resume thumbnails ([#94](https://github.com/danielheene/website/issues/94)) ([e24130f](https://github.com/danielheene/website/commit/e24130f9171ee4e5f676054f755717c0d1efdbd0))


### Features

* **frontend:** crossfade page navigations and reveal content on scroll ([#95](https://github.com/danielheene/website/issues/95)) ([be95001](https://github.com/danielheene/website/commit/be9500172756d2ebdf3c6f391773e940ba46e797))

## [1.7.1](https://github.com/danielheene/website/compare/v1.7.0...v1.7.1) (2026-10-01)


### Bug Fixes

* address Kilo review follow-ups from [#90](https://github.com/danielheene/website/issues/90) ([#91](https://github.com/danielheene/website/issues/91)) ([e51e71e](https://github.com/danielheene/website/commit/e51e71e82297945990c32ede4a4c80c8df9827cc))

# [1.7.0](https://github.com/danielheene/website/compare/v1.6.1...v1.7.0) (2026-09-30)


### Features

* **resume:** derive skill tag types, relate tags to jobs and skills, cut layout shift ([#90](https://github.com/danielheene/website/issues/90)) ([2238476](https://github.com/danielheene/website/commit/2238476b96c544a6b88d52b8cf89a7d31f7f0a3e))

## [1.6.1](https://github.com/danielheene/website/compare/v1.6.0...v1.6.1) (2026-09-30)


### Bug Fixes

* **storybook:** use react-docgen, which works with TypeScript 7 ([#87](https://github.com/danielheene/website/issues/87)) ([5090105](https://github.com/danielheene/website/commit/5090105e62cdb582a3c390b4092e0639528a3dba))

# [1.6.0](https://github.com/danielheene/website/compare/v1.5.0...v1.6.0) (2026-09-28)


### Features

* hero video player, footer legal links, and dependency updates ([#84](https://github.com/danielheene/website/issues/84)) ([045b423](https://github.com/danielheene/website/commit/045b423a4ccc8fa68bd02911aba4150a6b71c1dd))

# [1.5.0](https://github.com/danielheene/website/compare/v1.4.2...v1.5.0) (2026-09-28)


### Features

* **blog:** search-param pagination, RSS feed, sitemap; publishable-schema access ([#82](https://github.com/danielheene/website/issues/82)) ([9d50f54](https://github.com/danielheene/website/commit/9d50f549bea919ffb04f41d88e0abe3377586bbc))

## [1.4.2](https://github.com/danielheene/website/compare/v1.4.1...v1.4.2) (2026-09-21)


### Bug Fixes

* **ts:** resolve ButtonProps type errors from tailwind-variants v3.7 ([#79](https://github.com/danielheene/website/issues/79)) ([02c75cd](https://github.com/danielheene/website/commit/02c75cd3a7120095d264878d32bc72aed6b87aab))

## [1.4.1](https://github.com/danielheene/website/compare/v1.4.0...v1.4.1) (2026-09-21)


### Bug Fixes

* **env:** remove unused NEXT_PUBLIC_MAPBOX_API_KEY from env schema ([#78](https://github.com/danielheene/website/issues/78)) ([1d948b4](https://github.com/danielheene/website/commit/1d948b4c81c082381313a8aad14c525d1c31f64a))

# [1.4.0](https://github.com/danielheene/website/compare/v1.3.0...v1.4.0) (2026-09-21)


### Features

* hero single variant, OG fallback bg, address sync, skill sort fixes ([#77](https://github.com/danielheene/website/issues/77)) ([20e9487](https://github.com/danielheene/website/commit/20e94873211f104446fdd325abcc9292938d03bb))

# [1.3.0](https://github.com/danielheene/website/compare/v1.2.7...v1.3.0) (2026-09-20)


### Features

* **admin:** link group row labels, meta SERP progress bar, own-tracking hook ([#76](https://github.com/danielheene/website/issues/76)) ([c27175b](https://github.com/danielheene/website/commit/c27175b57799f1cc0e440c036aaabfeaa365dd0c)), closes [#e8eaf2](https://github.com/danielheene/website/issues/e8eaf2) [#9e9e9e](https://github.com/danielheene/website/issues/9e9e9e)

## [1.2.7](https://github.com/danielheene/website/compare/v1.2.6...v1.2.7) (2026-09-20)


### Bug Fixes

* **storybook:** suppress noisy "use client" Rollup warnings on build ([#75](https://github.com/danielheene/website/issues/75)) ([4c53529](https://github.com/danielheene/website/commit/4c535296e5a1cc65a757d11335e277d3f66c3124))

## [1.2.6](https://github.com/danielheene/website/compare/v1.2.5...v1.2.6) (2026-09-19)


### Bug Fixes

* **bilingual:** require a signed-in user in enqueueBilingualTranslation ([#74](https://github.com/danielheene/website/issues/74)) ([b06aba0](https://github.com/danielheene/website/commit/b06aba0642791c30e1064a4ac2039939b30a91c5))

## [1.2.5](https://github.com/danielheene/website/compare/v1.2.4...v1.2.5) (2026-09-19)


### Bug Fixes

* **storybook:** drop serve's SPA rewrite mode, breaking iframe routing ([#71](https://github.com/danielheene/website/issues/71)) ([363dafe](https://github.com/danielheene/website/commit/363dafedcef23040a1069ba2de0f33b517ad12ad))

## [1.2.4](https://github.com/danielheene/website/compare/v1.2.3...v1.2.4) (2026-09-06)


### Bug Fixes

* **docker:** pin builder stage to NODE_ENV=production ([#67](https://github.com/danielheene/website/issues/67)) ([2f43050](https://github.com/danielheene/website/commit/2f430508a7004894e86c394cf9e0bfc5609e8532))

## [1.2.3](https://github.com/danielheene/website/compare/v1.2.2...v1.2.3) (2026-09-06)


### Bug Fixes

* **docker:** mount build secrets to .env instead of .env.production ([#66](https://github.com/danielheene/website/issues/66)) ([c6266a2](https://github.com/danielheene/website/commit/c6266a25ec5567a14888436f28ef733898b06432))

## [1.2.2](https://github.com/danielheene/website/compare/v1.2.1...v1.2.2) (2026-09-05)


### Bug Fixes

* **deps:** resolve 13 of 23 open Dependabot alerts ([#61](https://github.com/danielheene/website/issues/61)) ([f61a732](https://github.com/danielheene/website/commit/f61a732a7ff2b8ef85cb6e99e4f427aa26d58401))

## [1.2.1](https://github.com/danielheene/website/compare/v1.2.0...v1.2.1) (2026-09-02)


### Bug Fixes

* **ci:** wait for ci.yml's images before promoting on push/PR-merge ([#60](https://github.com/danielheene/website/issues/60)) ([397c08f](https://github.com/danielheene/website/commit/397c08fa7ea325d1694d1cf73c91093cccd9c784)), closes [#57](https://github.com/danielheene/website/issues/57)

# [1.2.0](https://github.com/danielheene/website/compare/v1.1.0...v1.2.0) (2026-09-01)


### Features

* **docker:** add OCI version/revision labels to app/worker/storybook images ([#57](https://github.com/danielheene/website/issues/57)) ([c5743f9](https://github.com/danielheene/website/commit/c5743f9bf794d54b9a8a186f7878d10efde77c0d))

# [1.1.0](https://github.com/danielheene/website/compare/v1.0.1...v1.1.0) (2026-09-01)


### Features

* **ci:** build docker images for amd64 and arm64 ([#59](https://github.com/danielheene/website/issues/59)) ([f3e5317](https://github.com/danielheene/website/commit/f3e5317baffbe542eb14660c70ca08aa3f95b725))

## [1.0.1](https://github.com/danielheene/website/compare/v1.0.0...v1.0.1) (2026-09-01)


### Bug Fixes

* **docker:** point worker's HEALTHCHECK at its own health server ([#56](https://github.com/danielheene/website/issues/56)) ([7a64734](https://github.com/danielheene/website/commit/7a647340a433c64fca1828be62bb5149be4cdcba))
* **husky:** pass syncpack a real subcommand + --source in the pre-commit hook ([#58](https://github.com/danielheene/website/issues/58)) ([b9ae018](https://github.com/danielheene/website/commit/b9ae018cd3752ce5790d554cafd5e331deb0d6e1))

# 1.0.0 (2026-08-31)


### Bug Fixes

* **ci:** stop skipped test/commitlint jobs from cascading into build skips ([#50](https://github.com/danielheene/website/issues/50)) ([358439b](https://github.com/danielheene/website/commit/358439bebcf91e3b03638436ea33d7a355f16cf0))
* **ci:** use a GitHub App token to push release's version-bump commit ([#55](https://github.com/danielheene/website/issues/55)) ([52ad39e](https://github.com/danielheene/website/commit/52ad39ed25c687234ef9f02060efb0d86ba2a942))


### Features

* initial commit ([81e3a68](https://github.com/danielheene/website/commit/81e3a682f2eb196ced820c0816d0d869e286f5ae))
