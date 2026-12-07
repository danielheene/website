import { type DefaultServerCellComponentProps, type TextFieldClient } from 'payload'

import { get, upperFirst, isString } from 'lodash-es'

import { resolveRelations } from '@/lib/resolveRelation'

import CellWithThumbnailClient, { type CellRowDoc } from './CellWithThumbnail.client'

type CellWithThumbnailProps = {
  thumbnailPath: string
} & DefaultServerCellComponentProps<TextFieldClient, string>

export const CellWithThumbnail = async (props: CellWithThumbnailProps) => {
  const { rowData, cellData, field, collectionSlug, thumbnailPath } = props

  const thumbnailPathBase = thumbnailPath.replace(/\.(url|thumbnailURL)$/, '')
  const document = await resolveRelations(rowData)

  const thumbnailURL: unknown =
    get(document, `${thumbnailPathBase}.thumbnailURL`) ?? get(document, `${thumbnailPathBase}.url`)

  let titleValue: string | undefined

  if (cellData && isString(cellData) && cellData.length > 0) {
    titleValue = cellData
  } else if ('name' in field && isString(field.name) && field.name.length > 0) {
    titleValue = `<No ${upperFirst(field.name)}>`
  } else {
    titleValue = `<No Value>`
  }

  return (
    <CellWithThumbnailClient
      thumbnailURL={isString(thumbnailURL) ? thumbnailURL : ''}
      titleValue={titleValue}
      // SAFETY: a JSON round trip of the row leaves a plain object
      doc={JSON.parse(JSON.stringify(rowData)) as CellRowDoc}
      docID={String(rowData.id)}
      collectionSlug={collectionSlug}
    />
  )
}
