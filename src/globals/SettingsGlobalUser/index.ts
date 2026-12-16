import type { FieldHookArgs, GlobalConfig, TextField, ValidateOptions } from 'payload'

import { AddressField } from '@/fields/Address'
import { IconField } from '@/fields/Icon'
import { SectionGroupField } from '@/fields/SectionGroup'
import { authenticated } from '@/lib/access/authenticated'
import {
  dunsCodec,
  taxNumberCodec,
  validateBusinessId,
  vatIdCodec,
} from '@/lib/businessIdentifiers'
import { translate } from '@/lib/i18n'
import { generateResumeDocumentHook } from '@/lib/payloadHooks/global'
import { revalidateGlobal } from '@/lib/payloadHooks/revalidateGlobal'
import { AdminGroup, type AdminNavCustom } from '@/types/admin-panel'
import { CollectionSlug } from '@/types/collections'
import { type GlobalData, GlobalSlug } from '@/types/globals'
import type { GlobalUserSettings as GlobalUserSettingsType, PhoneNumberData } from '@/types/payload'
import { LANGUAGE_CODE, LANGUAGE_PROFICIENCY } from '@/types/select-options'

import { normalizeBusinessIdBeforeValidate } from './hooks/normalizeBusinessIdBeforeValidate'
import { trimValueBeforeValidate } from './hooks/trimValueBeforeValidate'
import {
  formatPhoneNumber,
  getPhoneNumberURI,
  normalizePhoneNumber,
  validatePhoneNumber,
} from './phoneNumber'

export const GlobalUserSettings: GlobalConfig<GlobalSlug['GlobalUserSettings']> = {
  slug: GlobalSlug.GlobalUserSettings,
  custom: {
    navIcon:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M14 21v-3.075l5.525-5.5q.225-.225.5-.325t.55-.1q.3 0 .575.113t.5.337l.925.925q.2.225.313.5t.112.55t-.1.563t-.325.512l-5.5 5.5zM4 20v-2.8q0-.85.438-1.562T5.6 14.55q1.55-.775 3.15-1.162T12 13q.925 0 1.825.113t1.8.362L12 17.1V20zm16.575-4.6l.925-.975l-.925-.925l-.95.95zm-11.4-4.575Q8 9.65 8 8t1.175-2.825T12 4t2.825 1.175T16 8t-1.175 2.825T12 12t-2.825-1.175"/></svg>',
  } satisfies AdminNavCustom,
  label: 'Global User Settings',
  access: {
    read: authenticated,
    update: authenticated,
  },
  hooks: {
    afterChange: [revalidateGlobal(GlobalSlug.GlobalUserSettings), generateResumeDocumentHook],
  },
  admin: {
    group: AdminGroup.Settings,
    description:
      "These user details are stored centrally and used throughout the website wherever the user's profile information is needed.",
  },
  typescript: {
    interface: 'GlobalUserSettings',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Personal',
          fields: [
            SectionGroupField({
              name: 'portrait',
              label: 'Profile Picture',
              description: `
                Upload your profile picture here.
                You can choose between a regular and a duotone version.
               `,
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'regular',
                      type: 'upload',
                      relationTo: [CollectionSlug.MediaImages],
                      admin: {
                        width: '50%',
                      },
                    },
                    {
                      name: 'duotone',
                      type: 'upload',
                      relationTo: [CollectionSlug.MediaImages],
                      admin: {
                        width: '50%',
                      },
                    },
                  ],
                },
              ],
            }),
            SectionGroupField({
              label: 'Personal Information',
              hideGutter: false,
              description: `
                  This section describes personal information about you.
                `,
              fields: [
                {
                  name: 'url',
                  type: 'text',
                  defaultValue: process.env.SERVER_URL,
                  admin: {
                    hidden: true,
                  },
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'firstName',
                      type: 'text',
                      hooks: {
                        beforeValidate: [trimValueBeforeValidate],
                      },
                      admin: {
                        width: '50%',
                      },
                    },
                    {
                      name: 'lastName',
                      type: 'text',
                      hooks: {
                        beforeValidate: [trimValueBeforeValidate],
                      },
                      admin: {
                        width: '50%',
                      },
                    },
                    {
                      name: 'name',
                      type: 'text',
                      virtual: true,
                      hooks: {
                        afterRead: [
                          ({
                            siblingData,
                          }: FieldHookArgs<
                            GlobalData<GlobalSlug['GlobalUserSettings']>,
                            string,
                            GlobalData<GlobalSlug['GlobalUserSettings']>
                          >) => {
                            return `${siblingData.firstName ?? ''} ${siblingData.lastName ?? ''}`.trim()
                          },
                        ],
                      },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'gender',
                      type: 'text',
                      hooks: {
                        beforeValidate: [trimValueBeforeValidate],
                      },
                      admin: {
                        width: '50%',
                      },
                    },
                    {
                      name: 'pronouns',
                      type: 'text',
                      hooks: {
                        beforeValidate: [trimValueBeforeValidate],
                      },
                      admin: {
                        width: '50%',
                      },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'jobTitle',
                      type: 'text',
                      hooks: {
                        beforeValidate: [trimValueBeforeValidate],
                      },
                      admin: {
                        width: '50%',
                      },
                    },
                    {
                      name: 'homeLocation',
                      type: 'text',
                      hooks: {
                        beforeValidate: [trimValueBeforeValidate],
                      },
                      admin: {
                        width: '50%',
                      },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'birthPlace',
                      type: 'text',
                      hooks: {
                        beforeValidate: [trimValueBeforeValidate],
                      },
                      admin: {
                        width: '50%',
                      },
                    },
                    {
                      name: 'birthDate',
                      type: 'date',
                      admin: {
                        width: '50%',
                        date: {
                          displayFormat: 'yyyy-MM-dd',
                        },
                      },
                    },
                  ],
                },
              ],
            }),
            {
              type: 'group',
              fields: [
                {
                  name: 'languages',
                  label: 'Languages',
                  type: 'array',
                  admin: {
                    components: {
                      RowLabel: '@/globals/SettingsGlobalUser/components/LanguagesRowLabel',
                    },
                  },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'language',
                          type: 'select',
                          interfaceName: 'LanguageCode',
                          options: Object.values(LANGUAGE_CODE).map((value) => ({
                            value,
                            label: translate('en', `language.name.${value}`),
                          })),
                          admin: {
                            width: '50%',
                          },
                        },
                        {
                          name: 'proficiency',
                          type: 'select',
                          interfaceName: 'LanguageProficiency',
                          options: Object.values(LANGUAGE_PROFICIENCY).map((value) => ({
                            value,
                            label: translate('en', `language.proficiency.${value}`),
                          })),
                          admin: {
                            width: '50%',
                          },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            SectionGroupField({
              label: 'Tax Information',
              hideGutter: false,
              description: `
                  This section describes your tax information, including your Tax ID, VAT ID and DUNS number.
                  Those informations are also used on the legal-notice page.
                `,
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'taxID',
                      label: 'Tax ID',
                      type: 'text',
                      validate: (value: string | null | undefined) =>
                        validateBusinessId(taxNumberCodec, value),
                      hooks: {
                        beforeValidate: [normalizeBusinessIdBeforeValidate(taxNumberCodec)],
                      },
                      admin: {
                        width: '33.3%',
                      },
                    },
                    {
                      name: 'vatID',
                      label: 'VAT ID',
                      type: 'text',
                      validate: (value: string | null | undefined) =>
                        validateBusinessId(vatIdCodec, value),
                      hooks: {
                        beforeValidate: [normalizeBusinessIdBeforeValidate(vatIdCodec)],
                      },
                      admin: {
                        width: '33.3%',
                      },
                    },
                    {
                      name: 'duns',
                      label: 'DUNS',
                      type: 'text',
                      validate: (value: string | null | undefined) =>
                        validateBusinessId(dunsCodec, value),
                      hooks: {
                        beforeValidate: [normalizeBusinessIdBeforeValidate(dunsCodec)],
                      },
                      admin: {
                        width: '33.3%',
                      },
                    },
                  ],
                },
              ],
            }),
          ],
        },
        {
          label: 'Contact',
          fields: [
            SectionGroupField({
              label: 'Contact Information',
              hideGutter: false,
              description: `
                  This section describes your contact details, including your phone number and email address.
                  These details are used on the website like in the footer section, to generate structured data and to render the resume document.
                `,
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      type: 'group',
                      name: 'phoneNumber',
                      label: false,
                      interfaceName: 'PhoneNumberData',
                      admin: {
                        hideGutter: true,
                        width: '50%',
                      },
                      fields: [
                        {
                          name: 'value',
                          type: 'text',
                          label: 'Phone Number',
                          hasMany: false,
                          validate: (
                            value,
                            {
                              data,
                            }: ValidateOptions<
                              GlobalUserSettingsType,
                              PhoneNumberData,
                              TextField,
                              string
                            >,
                          ) => {
                            return validatePhoneNumber(value, data)
                          },
                          hooks: {
                            beforeValidate: [
                              trimValueBeforeValidate,
                              ({
                                value = '',
                                data,
                              }: FieldHookArgs<
                                GlobalUserSettingsType,
                                string,
                                GlobalUserSettingsType
                              >) => {
                                return normalizePhoneNumber(value, data)
                              },
                            ],
                          },
                        },
                        {
                          name: 'formatted',
                          type: 'text',
                          admin: {
                            hidden: true,
                          },
                          hooks: {
                            afterRead: [
                              ({
                                data,
                                siblingData,
                              }: FieldHookArgs<
                                GlobalUserSettingsType,
                                string,
                                PhoneNumberData
                              >) => {
                                return formatPhoneNumber(siblingData?.value, data)
                              },
                            ],
                          },
                        },
                        {
                          name: 'uri',
                          type: 'text',
                          admin: {
                            hidden: true,
                          },
                          hooks: {
                            afterRead: [
                              ({
                                data,
                                siblingData,
                              }: FieldHookArgs<
                                GlobalUserSettingsType,
                                string,
                                PhoneNumberData
                              >) => {
                                return getPhoneNumberURI(siblingData?.value, data)
                              },
                            ],
                          },
                        },
                      ],
                    },
                    {
                      name: 'email',
                      label: 'Email',
                      type: 'email',
                      admin: {
                        width: '50%',
                      },
                    },
                  ],
                },
              ],
            }),
            AddressField({
              description: `
                This section describes your address information.
                Those informations are also used on the legal-notice page.
              `,
            }),
            {
              type: 'group',
              fields: [
                {
                  name: 'sameAs',
                  label: 'Referenced Profiles',
                  labels: {
                    singular: 'Referenced Profile',
                    plural: 'Referenced Profiles',
                  },
                  type: 'array',
                  admin: {
                    description: `
                      This section describes links to your profiles on other platforms, such as social media accounts or personal websites.
                      Those links are also used in the footer of the website in the same order.
                    `,
                    components: {
                      Description: '@/components/AdminPanel/FieldDescriptionMultiline',
                      RowLabel: '@/globals/SettingsGlobalUser/components/SameAsRowLabel',
                    },
                  },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        IconField({
                          overrides: {
                            admin: {},
                          },
                        }),
                        {
                          name: 'name',
                          type: 'text',
                          admin: {},
                        },
                        {
                          name: 'url',
                          label: 'URL',
                          type: 'text',
                          admin: {},
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Works For',
          fields: [
            SectionGroupField({
              name: 'worksFor',
              label: 'Works For',
              hideGutter: false,
              description: `
                 This section describes the organization you work for.
                 It can be used to generate structured data about your employment.
              `,
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'name',
                      type: 'text',
                      admin: {
                        width: '50%',
                      },
                    },
                    {
                      name: 'url',
                      label: 'URL',
                      type: 'text',
                      admin: {
                        width: '50%',
                      },
                    },
                  ],
                },
                AddressField(),
              ],
            }),
          ],
        },
      ],
    },
    //
    // {
    //   name: 'description',
    //   type: 'text',
    //   localized: true,
    // },
  ],
  versions: false,
}
