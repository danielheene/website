import type { GlobalConfig } from 'payload'

import { hoursToMilliseconds, minutesToMilliseconds } from 'date-fns'

import { DurationField } from '@/fields/Duration'
import { SectionGroupField } from '@/fields/SectionGroup'
import { TemplateField } from '@/fields/Template'
import { authenticated } from '@/lib/access/authenticated'
import { UNSAFE_generateResumeId } from '@/lib/generateResumeId.unsafe'
import { generateResumeDocumentHook } from '@/lib/payloadHooks/global'
import { revalidateGlobal } from '@/lib/payloadHooks/revalidateGlobal'
import { AdminGroup, type AdminNavCustom } from '@/types/admin-panel'
import { GlobalSlug } from '@/types/globals'

import { sanitizeSkillSorting } from './hooks/sanitizeSkillSorting'
import { skillSortingKeys } from './skillSorting'

const previewCustomId = UNSAFE_generateResumeId()

export { skillSortingKeys, skillTypeSortables } from './skillSorting'

export const PDFGeneratorSettings: GlobalConfig<GlobalSlug['PDFGeneratorSettings']> = {
  slug: GlobalSlug.PDFGeneratorSettings,
  custom: {
    navIcon:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="m17.15 20.7l-6.05-6.1q-.5.2-1.012.3T9 15q-2.5 0-4.25-1.75T3 9q0-.9.25-1.712t.7-1.538L7.6 9.4l1.8-1.8l-3.65-3.65q.725-.45 1.538-.7T9 3q2.5 0 4.25 1.75T15 9q0 .575-.1 1.088t-.3 1.012l6.1 6.05q.3.3.3.725t-.3.725l-2.1 2.1q-.3.3-.725.3t-.725-.3"/></svg>',
  } satisfies AdminNavCustom,
  label: 'PDF Builder',
  access: {
    read: authenticated,
    readVersions: authenticated,
    update: authenticated,
  },
  hooks: {
    afterChange: [revalidateGlobal(GlobalSlug.PDFGeneratorSettings), generateResumeDocumentHook],
  },
  admin: {
    group: AdminGroup.Settings,
    components: {
      elements: {
        beforeDocumentControls: [
          {
            path: '@/components/AdminPanel/SyncSkillSortingAction#SyncSkillSortingAction',
            clientProps: {
              variant: 'button',
            },
          },
          '@/globals/PDFGeneratorSettings/components/PreviewButton',
          '@/globals/PDFGeneratorSettings/components/GenerateButton',
        ],
      },
    },
  },
  typescript: {
    interface: 'PDFGeneratorSettings',
  },
  fields: [
    {
      type: 'group',
      admin: {
        hideGutter: true,
      },
      fields: [
        TemplateField({
          name: 'documentTitleTemplate',
          label: 'Document Title Template',
          description: `
            The document name template for the documents collection.
            The document contains all meta data, file references and the data which was used to generate the PDFs.
          `,
          // Without a default, this is empty on a fresh database — every
          // settings-global save enqueues a PDF-generation job
          // (generateResumeDocumentHook) that feeds this straight into
          // renderTemplate, so an empty template is a real, immediate
          // failure mode rather than a rendering nicety.
          defaultValue: 'Resume {customId}',
          overrides: {
            required: true,
          },
          data: {
            customId: previewCustomId,
          },
          anntotation: {
            label: 'Custom Data',
            entries: {
              '{customId}':
                'Eight uppercase alphanumeric characters which also serve as a unique identifier for the document.',
            },
          },
          renderLocale: ['en'],
        }),
      ],
    },
    {
      type: 'group',
      admin: {
        hideGutter: true,
      },
      fields: [
        TemplateField({
          name: 'filenameTemplate',
          label: 'Filename Template',
          description: `
            The filename template for the generated PDF which must satisfy both locales and result in two different filenames.
            To get an full overview of all available variables or filter functions use the info icon.
          `,
          // Without a default, this is empty on a fresh database — same
          // failure mode as documentTitleTemplate above. Includes {locale}
          // so the EN/DE outputs stay distinct, matching this field's own
          // "must result in two different filenames" requirement.
          defaultValue:
            '{firstName}{lastName}_Resume_{locale | uppercase}_{date | yyyy}{date | MM}{date | dd}_{customId}',
          overrides: {
            required: true,
          },
          data: () => ({
            customId: UNSAFE_generateResumeId(),
          }),
          anntotation: {
            label: 'Custom Data',
            entries: {
              '{customId}':
                'Eight uppercase alphanumeric characters which also serve as a unique identifier for the document.',
            },
          },
          renderLocale: ['en', 'de'],
        }),
      ],
    },
    SectionGroupField({
      label: 'Queue Handling',
      description: `
        Defines the behavior of the PDF generation queue. How long throttling new jobs to avoid enqueueing too many builds at once, while editing. How long to wait between the last generated PDF and the next scheduled job or the attempts to prevent hard failures due to flaky network connections or server issues.
        `,
      fields: [
        {
          type: 'row',
          fields: [
            DurationField({
              name: 'generateThrottle',
              label: 'Generate Throttle',
              width: '33.3%',
              defaultValue: minutesToMilliseconds(15),
            }),
            DurationField({
              name: 'timeoutBetweenJobs',
              label: 'Timeout Between Jobs',
              width: '33.3%',
              defaultValue: hoursToMilliseconds(4),
            }),
            {
              type: 'number',
              name: 'maximumRetries',
              label: 'Maximum Retries',
              defaultValue: 3,
              required: true,
            },
          ],
        },
      ],
    }),

    SectionGroupField({
      label: 'Skill Type Sorting',
      description: `
          Order the skill types in the generated document.
        `,
      fields: [
        {
          name: 'skillSorting',

          label: false,
          type: 'json',
          required: true,

          typescriptSchema: [
            () => ({
              title: 'SkillSorting',
              type: 'object',
              properties: Object.fromEntries(
                skillSortingKeys.map((key) => [
                  key,
                  {
                    type: 'array',
                    items: {
                      $ref:
                        key === 'skillTypeSortable'
                          ? '#/definitions/SkillTypeSortable'
                          : '#/definitions/SkillEntrySortable',
                    },
                  },
                ]),
              ),
              additionalProperties: false,
              required: skillSortingKeys,
            }),
          ],
          hooks: {
            afterRead: [sanitizeSkillSorting],
          },
          admin: {
            components: {
              Field: '@/globals/PDFGeneratorSettings/components/SkillSortingField',
            },
          },
        },
      ],
    }),
  ],
  versions: false,
}
