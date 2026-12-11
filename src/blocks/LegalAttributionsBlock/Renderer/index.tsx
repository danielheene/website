import type { JSX } from 'react'

import { LegalAttributions } from '@/components/LegalAttributions'
import { collectMediaCredits } from '@/lib/collectMediaCredits'

/**
 * Lists every media asset that carries an attribution and is used somewhere
 * the public can see, alongside the documents using it.
 *
 * Unused assets are intentionally omitted: an attribution list should cover
 * what is published, nothing more.
 */
export const LegalAttributionsBlockRenderer = async (): Promise<JSX.Element | null> => {
  const credits = await collectMediaCredits()

  if (credits.length === 0) return null

  return <LegalAttributions credits={credits} />
}

export default LegalAttributionsBlockRenderer
