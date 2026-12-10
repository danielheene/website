import type { UIFieldServerProps } from 'payload'

import { get, isString } from 'lodash-es'

import { fetchSiteSettings } from '@/lib/fetchers'
import { generateContentURL } from '@/lib/generateContentURL'

import { FieldComponentClient } from './FieldComponent.client'

type FieldComponentProps = {
  slugPath: string
} & UIFieldServerProps

export const FieldComponent = async ({
  data,
  collectionSlug,
  clientField,
  path,
  slugPath,
}: FieldComponentProps) => {
  const {
    general: { siteName },
  } = await fetchSiteSettings()

  const slug: unknown = get(data, slugPath)

  const pageUrl = generateContentURL({
    collection: collectionSlug,
    slug: isString(slug) ? slug : undefined,
  })

  const faviconUrl = generateContentURL({
    path: '/favicon.svg',
  })

  return (
    <FieldComponentClient
      field={clientField}
      path={path}
      pageUrl={pageUrl}
      faviconUrl={faviconUrl}
      siteName={siteName ?? undefined}
    />
  )
}

export default FieldComponent
