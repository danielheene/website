import { cn } from 'tailwind-variants'

import { Button } from '@/components/Button'
import { Icon } from '@/components/Icon'
import type { GlobalData, GlobalSlug } from '@/types/globals'

export type PublisherInformationProps = Pick<
  GlobalData<GlobalSlug['GlobalUserSettings']>,
  'name' | 'address' | 'email' | 'phoneNumber' | 'vatID'
>

/** The publisher's name, postal address, contact links and VAT ID, as the legal notice lists them. */
export const PublisherInformation = ({
  name,
  address,
  email,
  phoneNumber,
  vatID,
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
          <Button variant="link" asChild className="mr-auto h-auto no-underline">
            <a href={`mailto:${email}`}>
              <Icon name="mail" data-icon="inline-start" /> {email}
            </a>
          </Button>
        )}
        {phoneNumber?.uri && (
          <Button variant="link" asChild className="mr-auto h-auto no-underline">
            <a href={phoneNumber.uri}>
              <Icon name="phone" data-icon="inline-start" />
              {phoneNumber.formatted}
            </a>
          </Button>
        )}
      </div>
    )}

    {vatID && <p>VAT: {vatID}</p>}

    <p className="block font-sans text-sm italic opacity-70">
      This Legal Notice complies with the German laws under § 5 DDG and § 55 RStV.
    </p>
  </section>
)
