import Link from 'next/link'

import { cn } from 'tailwind-variants'

import { Attribution } from '@/components/Attribution'
import { Icon } from '@/components/Icon'
import { ImageMedia } from '@/components/ImageMedia/ImageMedia'
import type { MediaCredit, MediaCreditUsage } from '@/lib/collectMediaCredits'

export interface LegalAttributionsProps {
  credits: MediaCredit[]
}

/** "Title (Page)", linked when the document has its own URL. */
const Usage = ({ title, collectionLabel, href }: MediaCreditUsage) => {
  const label = title ? `${title} (${collectionLabel})` : collectionLabel

  return href ? (
    <Link href={href} className="tracking-tighter hover:underline">
      {label}
    </Link>
  ) : (
    <>{label}</>
  )
}

/** Each credited media asset with a thumbnail, its attribution and the documents using it. */
export const LegalAttributions = ({ credits }: LegalAttributionsProps) => (
  <section>
    {credits.length > 0 ? (
      <ul className={cn(['m-0 flex list-none flex-col gap-6 p-0'])}>
        {credits.map((credit) => (
          <li key={`${credit.collection}:${credit.id}`} className="flex flex-row items-start gap-4">
            <div
              className={cn([
                'relative w-12 shrink-0 lg:w-18 xl:w-24',
                'aspect-square overflow-hidden bg-muted',
                'text-2xl lg:text-3xl xl:text-4xl',
                'flex items-center justify-center',
              ])}
            >
              {credit.thumbnailUrl ? (
                <ImageMedia url={credit.thumbnailUrl} alt={credit.filename} fill />
              ) : (
                <Icon name="material-symbols:music-note" className="opacity-60" />
              )}
            </div>

            <div className="flex flex-col gap-1 lg:py-1">
              <Attribution
                attribution={credit.attribution}
                className="text-base leading-tight lg:leading-snug"
              />

              {credit.usages.length > 0 && (
                <p className="m-0 font-mono text-sm opacity-80">
                  <span className="leading-snug font-medium lg:leading-normal">Used on: </span>
                  {credit.usages.map((usage, index) => (
                    <span key={`${usage.collection}:${usage.href ?? usage.title}`}>
                      {index > 0 && ', '}
                      <Usage {...usage} />
                    </span>
                  ))}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    ) : (
      <p className="m-0 italic opacity-80">
        There are no media assets with legal attributions used for now.
        <br />
        Future media assets will be attributed here.
      </p>
    )}
  </section>
)
