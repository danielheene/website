import { CollectionBeforeChangeHook } from 'payload'

import { get } from 'lodash-es'

import { CollectionData, CollectionSlug } from '@/types/collections'

export const sanitizePageDataByLayout: CollectionBeforeChangeHook<
  CollectionData<CollectionSlug['Pages']>
> = ({ data, req }) => {
  if (data.layout === 'sections' && Array.isArray(data.sections) && data.sections.length > 0) {
    const deleted = delete data['richText']

    if (deleted) {
      req.payload.logger.info(
        `[sanitizePageDataByLayout] page layout is 'sections' and also has non empty sections data ➤ deleted former richText data which became unused now`,
      )

      return data
    }
  }

  if (data.layout === 'richText' && get(data, 'richText.root.children.length', 0) > 0) {
    const deleted = delete data['sections']

    if (deleted) {
      req.payload.logger.info(
        `[sanitizePageDataByLayout] page layout is 'richText' and also has non empty richText data ➤ deleted former sections data which became unused now`,
      )

      return data
    }
  }

  return data
}
