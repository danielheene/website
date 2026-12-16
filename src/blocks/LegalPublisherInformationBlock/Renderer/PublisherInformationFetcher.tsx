import { PublisherInformation } from '@/components/PublisherInformation'
import { fetchGlobalUserSettingsCached } from '@/lib/fetchers'

export const PublisherInformationFetcher = async () => {
  const { name, address, email, phoneNumber, vatID, taxID, duns } =
    await fetchGlobalUserSettingsCached('en')

  return (
    <PublisherInformation
      name={name}
      address={address}
      email={email}
      phoneNumber={phoneNumber}
      vatID={vatID}
      taxID={taxID}
      duns={duns}
    />
  )
}
