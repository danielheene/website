import { cn } from 'tailwind-variants'

import { Button } from '@/components/Button'
import { Icon } from '@/components/Icon'
import { dunsCodec, formatBusinessId, taxNumberCodec, vatIdCodec } from '@/lib/businessIdentifiers'
import type { GlobalData, GlobalSlug } from '@/types/globals'

export type PublisherInformationProps = Pick<
  GlobalData<GlobalSlug['GlobalUserSettings']>,
  'name' | 'address' | 'email' | 'phoneNumber' | 'vatID' | 'taxID' | 'duns'
>

/**
 * The publisher's name, postal address, contact links, VAT ID, tax ID and D-U-N-S number, as the
 * legal notice lists them.
 */
export const PublisherInformation = ({
  name,
  address,
  email,
  phoneNumber,
  vatID,
  taxID,
  duns,
}: PublisherInformationProps) => (
  <section
    className={cn([
      'flex flex-col gap-6',
      'font-mono text-lg leading-snug text-foreground not-italic',
      '[&_strong]:font-bold',
    ])}
  >
    <address className="flex flex-col gap-1">
      <p>
        <strong>{name}</strong>
      </p>
      {address && (
        <p>
          {address.street} {address.number}
          <br />
          {address.postCode} {address.place}
          <br />
          {address.countryName}
        </p>
      )}
    </address>

    {(email || phoneNumber?.uri) && (
      <div className="flex flex-col gap-1">
        {email && (
          <Button variant="link" asChild className="mr-auto h-auto gap-x-2 no-underline">
            <a href={`mailto:${email}`}>
              <Icon name="mail" data-icon="inline-start" /> {email}
            </a>
          </Button>
        )}
        {phoneNumber?.uri && (
          <Button variant="link" asChild className="mr-auto h-auto gap-x-2 no-underline">
            <a href={phoneNumber.uri}>
              <Icon name="phone" data-icon="inline-start" />
              {phoneNumber.formatted}
            </a>
          </Button>
        )}
      </div>
    )}

    {(vatID || taxID || duns) && (
      <div className="grid grid-cols-[max-content_auto] gap-x-2 gap-y-0.5">
        {vatID && (
          <p className="col-span-2 grid grid-cols-subgrid">
            <span>VAT ID:</span>
            <span>{formatBusinessId(vatIdCodec, vatID)}</span>
          </p>
        )}
        {taxID && (
          <p className="col-span-2 grid grid-cols-subgrid">
            <span>Tax ID:</span>
            <span>{formatBusinessId(taxNumberCodec, taxID)}</span>
          </p>
        )}
        {duns && (
          <p className="col-span-2 grid grid-cols-subgrid">
            <span>D-U-N-S:</span>
            <span>{formatBusinessId(dunsCodec, duns)}</span>
          </p>
        )}
      </div>
    )}

    <p className="block font-sans text-sm italic opacity-70">
      This Legal Notice complies with the German laws under § 5 DDG and § 55 RStV.
    </p>
  </section>
)
