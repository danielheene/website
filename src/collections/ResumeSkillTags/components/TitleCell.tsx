import type { DefaultServerCellComponentProps, TextFieldClient } from 'payload'

import { isEmpty, isString, upperFirst } from 'lodash-es'

import { LinkedTitleCell } from '@/components/AdminPanel/LinkedTitleCell'

type TitleCellProps = DefaultServerCellComponentProps<TextFieldClient, string> & {
  viewType?: string
}

export const TitleCell = ({
  rowData,
  cellData,
  field,
  collectionSlug,
  link,
  linkURL,
  viewType,
}: TitleCellProps) => {
  let title: string

  if (isString(cellData) && !isEmpty(cellData)) {
    title = cellData
  } else if ('name' in field && isString(field.name) && !isEmpty(field.name)) {
    title = `<No ${upperFirst(field.name)}>`
  } else {
    title = '<No Value>'
  }

  return (
    <LinkedTitleCell
      title={title}
      icon={isString(rowData?.icon) ? rowData.icon : undefined}
      // plain JSON: the row crosses the server/client boundary and reaches `onSelect`
      rowData={JSON.parse(JSON.stringify(rowData))}
      collectionSlug={collectionSlug}
      link={link}
      linkURL={linkURL}
      viewType={viewType}
    />
  )
}

export default TitleCell
