import type { ArrayField, GlobalConfig } from 'payload'

import { HeroSlidesField } from '@/fields/HeroSlides'
import { LinkField } from '@/fields/Link'
import { SectionGroupField } from '@/fields/SectionGroup'
import { TemplateField } from '@/fields/Template'
import { authenticated } from '@/lib/access/authenticated'
import { generateResumeDocumentHook } from '@/lib/payloadHooks/global'
import { revalidateGlobal } from '@/lib/payloadHooks/revalidateGlobal'
import { AdminGroup } from '@/types/admin-panel'
import { GlobalSlug } from '@/types/globals'

const NavEntries = (): ArrayField => ({
  type: 'array',
  name: 'entries',
  labels: {
    singular: 'Navigation Entry',
    plural: 'Navigation Entries',
  },
  admin: {
    components: {
      Label: false,
    },
  },
  hooks: {
    afterRead: [({ value = [] }) => value],
  },
  interfaceName: 'NavEntries',
  fields: [...LinkField().fields],
})

export const SiteSettings: GlobalConfig = {
  slug: GlobalSlug.SiteSettings,
  label: 'Site Settings',
  access: {
    read: authenticated,
    readVersions: authenticated,
    update: authenticated,
  },
  hooks: {
    afterChange: [revalidateGlobal(GlobalSlug.SiteSettings), generateResumeDocumentHook],
  },
  admin: {
    group: AdminGroup.Settings,
  },
  typescript: {
    interface: 'SiteSettings',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        /**
         * General Settings
         */
        {
          label: 'General',
          fields: [
            {
              type: 'group',
              name: 'general',
              interfaceName: 'GeneralSettings',
              required: true,
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'siteName',
                      label: 'Site Name',
                      type: 'text',
                      hooks: {
                        afterRead: [({ value }) => value || process.env.SERVER_HOST],
                      },
                      admin: {
                        width: '50%',
                        description: 'The name of the site.',
                      },
                    },
                    {
                      name: 'category',
                      type: 'text',
                      hooks: {
                        afterRead: [({ value }) => value || 'website'],
                      },
                      admin: {
                        width: '50%',
                        description: 'This category is used for generating website metadata.',
                      },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'siteHost',
                      label: 'Site Host',
                      type: 'text',
                      virtual: true,
                      hooks: {
                        afterRead: [() => process.env.SERVER_HOST],
                      },
                      admin: {
                        readOnly: true,
                        width: '50%',
                        description: 'The host of the site.',
                      },
                    },
                    {
                      name: 'siteURL',
                      label: 'Site URL',
                      type: 'text',
                      virtual: true,
                      hooks: {
                        afterRead: [() => process.env.SERVER_URL],
                      },
                      admin: {
                        readOnly: true,
                        width: '50%',
                        description: 'The URL of the site.',
                      },
                    },
                  ],
                },

                TemplateField({
                  name: 'titleTemplate',
                  label: 'Title Template',
                  description:
                    'This template is used for generating the title tag value on each page. ' +
                    'Title refers to the actual document title which is suffixed with siteName.',
                  renderLocale: ['en'],
                  data: {
                    title:
                      'This is an extra long example title template that is used for generating the title tag value on each page.',
                  },
                  defaultValue: '{title | trunc50 } | {siteName}',
                }),

                {
                  name: 'description',
                  type: 'textarea',
                  admin: {
                    description:
                      'This description is used for generating website metadata.  ' +
                      'This description is also used as fallback if no document description is available.',
                  },
                },
                {
                  type: 'row',
                  admin: {
                    className: 'py-8',
                  },
                  fields: [
                    SectionGroupField({
                      label: 'OpenGraph Image Background Fallback',
                      description: `
                        Background of a page's Open Graph image when its hero has no image. The
                        title, description and logo are still drawn on top, so this is not used
                        as a complete Open Graph image. Left empty, the cards fall back to
                        public/og-background-fallback.webp, which is also served on its own when
                        a card fails to render
                      `,
                      hideGutter: true,
                      overrides: {
                        admin: {
                          width: '50%',
                        },
                      },
                      fields: [
                        HeroSlidesField({
                          name: 'fallbackOgBackground',
                          position: undefined,
                          editorVariant: 'single',
                        }),
                      ],
                    }),
                    SectionGroupField({
                      label: 'Error Page Hero',
                      description: `
                        The selected item is used to render the error page hero. Left empty, the
                        error page falls back to public/not-found-fallback.webp
                      `,
                      hideGutter: true,
                      overrides: {
                        admin: {
                          width: '50%',
                        },
                      },
                      fields: [
                        HeroSlidesField({
                          name: 'errorHero',
                          position: undefined,
                          editorVariant: 'single',
                        }),
                      ],
                    }),
                  ],
                },
              ],
            },
          ],
        },

        /**
         * Header Settings
         */
        {
          name: 'header',
          label: 'Header',
          interfaceName: 'HeaderSettings',
          fields: [
            {
              type: 'tabs',
              admin: {
                className: 'tabs-field--vertical',
              },
              tabs: [
                {
                  name: 'mainNavigation',
                  label: 'Main Navigation',
                  fields: [NavEntries()],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  versions: false,
}
