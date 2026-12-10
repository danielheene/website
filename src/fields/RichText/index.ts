import type { RichTextField as PayloadRichTextField } from 'payload'
import { deepMerge } from 'payload'
import {
  BlockquoteFeature,
  BlocksFeature,
  BoldFeature,
  ChecklistFeature,
  EXPERIMENTAL_TableFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  IndentFeature,
  InlineCodeFeature,
  ItalicFeature,
  LinkFeature,
  lexicalEditor,
  OrderedListFeature,
  ParagraphFeature,
  RelationshipFeature,
  StrikethroughFeature,
  UnderlineFeature,
  UnorderedListFeature,
  UploadFeature,
  FeatureProviderServer,
  AlignFeature,
} from '@payloadcms/richtext-lexical'

import { cn } from 'tailwind-variants'
import { OmitDeep } from 'type-fest'

import { RICHTEXT_BLOCK_SLUGS } from '@/blocks/slugs'
import { IconPickerFeature } from '@/fields/Icon/lexical/feature.server'
import { linkFeatureFields } from '@/fields/Link'
import { BlockSlugValue } from '@/types/blocks'
import { CollectionSlug } from '@/types/collections'

import { uploadDisplayFields } from './uploadFields'

export const RichTextEditorVariant = {
  Minimal: 'minimal',
  Caption: 'caption',
  Content: 'content',
  Post: 'post',
} as const

export type RichTextEditorVariant =
  (typeof RichTextEditorVariant)[keyof typeof RichTextEditorVariant]

export const RichTextFeatureSize = {
  Minimal: 0,
  Caption: 1,
  Content: 2,
  Post: 3,
} as const

export type RichTextFeatureSize = (typeof RichTextFeatureSize)[keyof typeof RichTextFeatureSize]

const FEATURE_SIZE_BY_VARIANT: Record<RichTextEditorVariant, RichTextFeatureSize> = {
  [RichTextEditorVariant.Minimal]: RichTextFeatureSize.Minimal,
  [RichTextEditorVariant.Caption]: RichTextFeatureSize.Caption,
  [RichTextEditorVariant.Content]: RichTextFeatureSize.Content,
  [RichTextEditorVariant.Post]: RichTextFeatureSize.Post,
}

const getRichTextFeatureSize = (variant: RichTextEditorVariant): RichTextFeatureSize =>
  FEATURE_SIZE_BY_VARIANT[variant] ?? RichTextFeatureSize.Minimal

type ModifyBlocksFunc = (blocks: BlockSlugValue[]) => BlockSlugValue[]

export type RichTextHeadingSize = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

// h1 is the page title's; only a field that stands in for the title offers it
const DEFAULT_HEADING_SIZES: RichTextHeadingSize[] = ['h2', 'h3', 'h4']

export type RichTextFieldOverrides = Partial<
  OmitDeep<
    PayloadRichTextField,
    | 'name'
    | 'type'
    | 'editor'
    | 'admin.className'
    | 'admin.disableListColumn'
    | 'admin.disableListFilter'
    | 'admin.disableGroupBy'
    | 'admin.disableBulkEdit'
  >
>

type RichTextFieldProps = {
  name: string
  editorVariant?: RichTextEditorVariant
  modifyBlocks?: ModifyBlocksFunc
  modifyInlineBlocks?: ModifyBlocksFunc
  /** The heading levels the editor offers (from the `content` variant on). */
  headingSizes?: RichTextHeadingSize[]
  overrides?: RichTextFieldOverrides
}

export const RichTextField = ({
  name,
  editorVariant = RichTextEditorVariant.Minimal,
  modifyBlocks = (blocks) => blocks,
  modifyInlineBlocks = (inlineBlocks) => inlineBlocks,
  headingSizes = DEFAULT_HEADING_SIZES,
  overrides = {},
}: RichTextFieldProps): PayloadRichTextField => {
  const featureSize = getRichTextFeatureSize(editorVariant)

  const editor = createRichTextEditor({
    featureSize,
    modifyBlocks,
    modifyInlineBlocks,
    headingSizes,
  })

  return deepMerge<PayloadRichTextField, RichTextFieldOverrides>(
    {
      type: 'richText',
      name,
      admin: {
        className: cn([
          'bg-(--theme-elevation-0)',
          String.raw`[&_.rich-text-lexical\_\_wrap_.fixed-toolbar]:top-0`,
          // String.raw`[&_.rich-text-lexical\_\_wrap_.fixed-toolbar]:border-[0_0_1px_0]`,
          String.raw`[&_.rich-text-lexical\_\_wrap]:h-full`,
          String.raw`[&_.rich-text-lexical\_\_wrap]:flex`,
          String.raw`[&_.rich-text-lexical\_\_wrap]:flex-col`,
          String.raw`[&_.rich-text-lexical\_\_wrap_.fixed-toolbar]:min-h-auto`,
          String.raw`[&_.rich-text-lexical\_\_wrap_.fixed-toolbar]:p-0.5`,
          String.raw`[&_.rich-text-lexical\_\_wrap_.toolbar-popup\_\_button-alignJustify]:hidden`,
          String.raw`[&_.rich-text-lexical\_\_wrap_.editor-container]:border`,
          String.raw`[&_.rich-text-lexical\_\_wrap_.editor-container]:border-(--theme-elevation-150)`,
          String.raw`[&_.rich-text-lexical\_\_wrap_.editor-container]:font-sans`,
          String.raw`[&_.rich-text-lexical\_\_wrap_.editor-container]:h-full`,
          String.raw`[&_.rich-text-lexical\_\_wrap_.editor-container]:grow`,
          String.raw`[&_.rich-text-lexical\_\_wrap_.ContentEditable\_\_root]:p-2.5`,
          String.raw`[&_.rich-text-lexical\_\_wrap_.ContentEditable\_\_root]:min-h-[120px]`,
          String.raw`[&_.rich-text-lexical\_\_wrap_.draggable-block-menu]:left-[30px]`,

          featureSize > RichTextFeatureSize.Caption && [
            String.raw`[&_.rich-text-lexical\_\_wrap_.ContentEditable\_\_root]:min-h-[500px]`,
          ],
        ]),
        disableGroupBy: true,
        disableListFilter: true,
        disableListColumn: true,
        disableBulkEdit: true,
      },
      editor,
    },
    overrides,
  )
}

type CreateRichTextEditorOptions = {
  featureSize: RichTextFeatureSize
  modifyBlocks: ModifyBlocksFunc
  modifyInlineBlocks: ModifyBlocksFunc
  headingSizes: RichTextHeadingSize[]
}

function createRichTextEditor({
  featureSize,
  modifyBlocks,
  modifyInlineBlocks,
  headingSizes,
}: CreateRichTextEditorOptions): ReturnType<typeof lexicalEditor> {
  // Each feature has its own props types and the generics are invariant; Payload types its own
  // feature lists the same way.
  // oxlint-disable-next-line typescript/no-explicit-any -- heterogeneous feature providers
  let features: FeatureProviderServer<any, any, any>[] = []

  if (featureSize >= RichTextFeatureSize.Minimal) {
    features = [
      ...features,
      FixedToolbarFeature({
        applyToFocusedEditor: true,
        customGroups: {
          // paragraph, headings, ordered/unordered/check list, blockquote
          text: {
            type: 'dropdown',
            order: 10,
            maxActiveItems: 1,
          },

          // bold, italic, underline, strikethrough, superscript, subscript, inline code
          format: {
            type: 'buttons',
            order: 20,
          },

          // left, center, right, justify
          align: {
            type: 'dropdown',
            order: 30,
          },

          // increase, decrease
          indent: {
            type: 'buttons',
            order: 40,
          },

          // links, blockquote, hr, code
          features: {
            type: 'buttons',
            order: 45,
          },

          // custom blocks
          add: {
            type: 'dropdown',
            order: 50,
          },

          blocks: {
            type: 'dropdown',
            order: 55,
          },
        },
        disableIfParentHasFixedToolbar: true,
      }),
      BoldFeature(),
      ItalicFeature(),
      UnderlineFeature(),
      StrikethroughFeature(),
    ]
  }

  if (featureSize >= RichTextFeatureSize.Caption) {
    features = [
      ...features,
      LinkFeature({
        fields: () => linkFeatureFields,
      }),
      IconPickerFeature(),
    ]
  }

  if (featureSize >= RichTextFeatureSize.Content) {
    features = [
      ...features,
      ParagraphFeature(),
      AlignFeature(),
      HeadingFeature({
        enabledHeadingSizes: headingSizes,
      }),
      OrderedListFeature(),
      UnorderedListFeature(),
      ChecklistFeature(),
      BlockquoteFeature(),
      InlineCodeFeature(),
      // only images and videos render inside rich text, so only they get the layout fields
      UploadFeature({
        collections: {
          [CollectionSlug.MediaImages]: { fields: uploadDisplayFields },
          [CollectionSlug.MediaVideos]: { fields: uploadDisplayFields },
        },
      }),
    ]
  }

  if (featureSize >= RichTextFeatureSize.Post) {
    features = [
      ...features,
      RelationshipFeature(),
      HorizontalRuleFeature(),
      BlocksFeature({
        blocks: modifyBlocks(RICHTEXT_BLOCK_SLUGS),
        inlineBlocks: modifyInlineBlocks([]),
      }),
      IndentFeature(),
      EXPERIMENTAL_TableFeature(),
    ]
  }

  return lexicalEditor({
    features,
    admin: {
      hideGutter: true,
      hideInsertParagraphAtEnd: true,
      hideAddBlockButton: true,
      placeholder: () => ' ',
      hideDraggableBlockElement: featureSize < RichTextFeatureSize.Content,
    },
  })
}
