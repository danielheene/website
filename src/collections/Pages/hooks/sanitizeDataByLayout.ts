import type { CollectionBeforeValidateHook } from 'payload'

import { CollectionData, CollectionSlug } from '@/types/collections'

export const sanitizePageDataByLayout: CollectionBeforeValidateHook<
  CollectionData<CollectionSlug['Pages']>
> = ({ data, req }) => {
  if (!data) return data

  const hasRichTextData =
    Array.isArray(data.richText?.root?.children) && data.richText.root.children.length > 0

  const hasSectionsData = Array.isArray(data.sections) && data.sections.length > 0

  if (data.layout === 'sections' && hasSectionsData) {
    const deleted = delete data['richText']

    if (deleted && hasRichTextData) {
      req.payload.logger.info(
        `[sanitizePageDataByLayout] deleted old richText data as page layout is 'sections' now`,
      )

      return data
    }
  }

  if (data.layout === 'richText' && hasRichTextData) {
    const deleted = delete data['sections']

    if (deleted && hasSectionsData) {
      req.payload.logger.info(
        `[sanitizePageDataByLayout] deleted old sections data as page layout is 'richText' now`,
      )

      return data
    }
  }

  return data
}
