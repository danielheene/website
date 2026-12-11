import { Block, Field } from 'payload'

import { camelCase, kebabCase, startCase, upperFirst, isString } from 'lodash-es'

import { ResumeLayoutBlockProps } from '@/components/AdminPanel'
import { BilingualRichTextField } from '@/fields/BilingualRichText'
import { RichTextEditorVariant, RichTextField } from '@/fields/RichText'
import { isNonNullObject } from '@/lib/isNonNullObject'
import { BlockGroup, BlockSlugValue } from '@/types/blocks'

export const ResumeBlockField = <
  K extends string = Extract<BlockSlugValue, `Resume${string}`> & string,
>(props: {
  name: K
  variant: ResumeLayoutBlockProps['backgroundColor']
  label?:
    | string
    | {
        singular: string
        plural: string
      }

  /**
   * Additional fields to be included in the block and accessble in the edit view.
   */
  additionalFields?: Field[]
  hiddenFields?: Field[]
  /**
   * Stores the caption as `{ en, de }`, edited side by side, for a block whose caption is content
   * in its own right (the About Me text, which the résumé PDF prints in both languages).
   */
  bilingualCaption?: boolean
}): Block => {
  const {
    name: nameFromProps,
    label: labelFromProps,
    variant,
    additionalFields = [],
    hiddenFields = [],
    bilingualCaption = false,
  } = props

  /**
   * Generates a PascalCase name and a KebapCase name from a given name.
   *
   * @param {string} name - The input name to be converted.
   * @returns {[string, string]} - A tuple containing the PascalCase name and the KebapCase name.
   */
  const [pascalCaseName, dashedName] = createNameVariations(nameFromProps)

  /**
   * Normalized label configuration containing both singular and plural forms.
   *
   * @type {{singular: string, plural: string}}
   */
  const labels = createLabelObject(labelFromProps, nameFromProps)

  /**
   * Object containing the file paths for block-related image assets.
   *
   * @type {Object}
   * @property {string} thumbnail - The URL path to the thumbnail SVG image for the block, constructed using the dashed name
   * @property {string} icon - The URL path to the icon SVG image for the block, constructed using the dashed name
   */
  const images = {
    thumbnail: `/payload/blocks/${dashedName.replaceAll(/(Block|-block)*$/g, '')}-thumbnail.svg`,
    icon: `/payload/blocks/${dashedName.replaceAll(/(Block|-block)*$/g, '')}-icon.svg`,
  }

  /**
   * Configuration object for dynamically loading and rendering a field component.
   * Defines the component's import path and the properties to be passed to it on the client side.
   */
  const ComponentConf = {
    path: '@/fields/ResumeBlock/components/FieldComponent',
    clientProps: {
      variant,
      imageSrc: images.thumbnail,
    },
  }

  return {
    slug: pascalCaseName,
    labels,
    interfaceName: pascalCaseName,
    admin: {
      group: BlockGroup.Resume,
      disableBlockName: true,
      components: {
        Block: ComponentConf,
      },
      images,
    },
    fields: [
      {
        type: 'group',
        admin: {
          components: {
            Field: ComponentConf,
          },
        },
        fields: [
          {
            name: 'title',
            type: 'text',
            label: 'Section title',
            admin: {
              description:
                'Shown as the section headline and as its entry in the section navigation. Defaults to the block name when left empty.',
            },
            hooks: {
              /**
               * Falls back to the block's own label rather than a lookup table,
               * so a block added later cannot end up with a missing title. Runs
               * on read so existing documents — which have no stored value —
               * resolve too, without a migration.
               */
              afterRead: [
                ({ value }) => (isString(value) && value.trim() !== '' ? value : labels?.singular),
              ],
            },
          },
          bilingualCaption
            ? BilingualRichTextField({
                name: 'caption',
                editorVariant: RichTextEditorVariant.Minimal,
              })
            : RichTextField({
                name: 'caption',
                editorVariant: 'minimal',
                overrides: {
                  label: false,
                  admin: {
                    components: {
                      Label: false,
                      Description: false,
                    },
                  },
                },
              }),
          ...additionalFields,
        ],
      },
      ...hiddenFields,
    ],
  }
}

const createNameVariations = (name: string): [string, string] => {
  const dashedName = [kebabCase(name.replaceAll(/(Block|-block)*$/g, '')), 'block'].join('-')
  const pascalCaseName = upperFirst(camelCase(dashedName))

  return [pascalCaseName, dashedName]
}

const createLabelObject = (
  label:
    | string
    | {
        singular: string
        plural: string
      }
    | undefined,
  fallBack?: string,
):
  | {
      singular: string
      plural: string
    }
  | undefined => {
  const isComplexLabel =
    isNonNullObject(label) &&
    'singular' in label &&
    isString(label.singular) &&
    label.singular !== '' &&
    'plural' in label &&
    isString(label.plural) &&
    label.plural !== ''

  const isSimpleLabel = !isComplexLabel && isString(label) && label !== ''
  const isMissingLabel = !isComplexLabel && !isSimpleLabel && typeof label === 'undefined'
  const hasFallBack = isString(fallBack) && fallBack !== ''

  return isComplexLabel
    ? {
        ...label,
      }
    : isSimpleLabel
      ? {
          singular: label,
          plural: label,
        }
      : isMissingLabel && hasFallBack
        ? {
            singular: startCase(fallBack)
              .replaceAll(/(Block|-block)*$/g, '')
              .trim(),
            plural: startCase(fallBack)
              .replaceAll(/(Block|-block)*$/g, '')
              .trim(),
          }
        : undefined
}
