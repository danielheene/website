import { fetchGlobalUserSettingsCached } from '@/lib/fetchers'

import { PublisherInformationRenderer } from './PublisherInformationRenderer'

export const PublisherInformationFetcher = async () => {
  const { name, address, email, phoneNumber, vatID } = await fetchGlobalUserSettingsCached('en')

  return (
    <PublisherInformationRenderer
      name={name}
      address={address}
      email={email}
      phoneNumber={phoneNumber}
      vatID={vatID}
    />
  )
}
