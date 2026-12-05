import { Suspense } from 'react'

import { PublisherInformationFetcher } from './PublisherInformationFetcher'

export const Renderer = async () => (
  <Suspense>
    <PublisherInformationFetcher />
  </Suspense>
)

export default Renderer
