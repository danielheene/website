import { fetchGeocode, toAddressData } from '@/lib/mapbox/geocode'
import type { AddressData } from '@/types/payload'

type Params = {
  locale: string
} & Pick<AddressData, 'street' | 'number' | 'place' | 'postCode' | 'countryCode' | 'countryName'>

export const fetchMapboxAddressData = async ({
  street,
  number,
  place,
  postCode,
  countryCode,
  countryName,
  locale,
}: Params): Promise<AddressData> => {
  const searchString = `${street} ${number}, ${postCode} ${place}, ${countryName || countryCode}`

  const searchParams = new URLSearchParams({
    q: searchString,
    autocomplete: 'true',
    access_token: process.env.MAPBOX_API_KEY,
    language: locale,
    limit: '1',
  })

  return toAddressData(await fetchGeocode('forward', searchParams), {
    street,
    number,
    postCode,
    place,
    countryCode,
    countryName,
  })
}
