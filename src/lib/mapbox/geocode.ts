import type { AddressData } from '@/types/payload'

type NamedContext = {
  name?: string
}

/** The part of a Mapbox Geocoding v6 response that is read here. */
type GeocodeResponse = {
  features?: {
    geometry?: {
      coordinates?: [number, number]
    }
    properties?: {
      context?: {
        address?: {
          street_name?: string
          address_number?: string
        }
        postcode?: NamedContext
        place?: NamedContext
        locality?: NamedContext
        region?: NamedContext
        country?: NamedContext & {
          country_code?: string
        }
      }
    }
  }[]
}

/** Requests one Geocoding v6 endpoint (`forward` or `reverse`) with the given parameters. */
export const fetchGeocode = async (
  endpoint: 'forward' | 'reverse',
  searchParams: URLSearchParams,
): Promise<GeocodeResponse> => {
  const response = await fetch(
    `https://api.mapbox.com/search/geocode/v6/${endpoint}?${searchParams.toString()}`,
  )

  // SAFETY: the documented Geocoding v6 response; every field read from it is optional
  return (await response.json()) as GeocodeResponse
}

/** Maps the first feature of a response to an address, keeping `fallback` for what it lacks. */
export const toAddressData = (
  response: GeocodeResponse,
  fallback: Partial<AddressData> = {},
): AddressData => {
  const feature = response.features?.[0]
  const context = feature?.properties?.context

  return {
    location: feature?.geometry?.coordinates,
    street: context?.address?.street_name ?? fallback.street,
    number: context?.address?.address_number ?? fallback.number,
    postCode: context?.postcode?.name ?? fallback.postCode,
    place: context?.place?.name ?? fallback.place,
    countryCode: context?.country?.country_code ?? fallback.countryCode,
    locality: context?.locality?.name,
    region: context?.region?.name,
    countryName: context?.country?.name ?? fallback.countryName,
  }
}
