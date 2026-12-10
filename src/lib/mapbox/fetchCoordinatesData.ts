import { fetchGeocode, toAddressData } from '@/lib/mapbox/geocode'
import type { AddressData } from '@/types/payload'

type Params = {
  locale: string
  location: [number, number]
}

export const fetchMapboxCoordinatesData = async ({
  locale,
  location,
}: Params): Promise<AddressData> => {
  const searchParams = new URLSearchParams({
    longitude: location[0].toString(),
    latitude: location[1].toString(),
    autocomplete: 'true',
    access_token: process.env.MAPBOX_API_KEY,
    language: locale,
    limit: '1',
  })

  return toAddressData(await fetchGeocode('reverse', searchParams))
}
