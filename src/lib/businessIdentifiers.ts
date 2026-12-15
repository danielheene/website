import { z } from 'zod'

/**
 * Codecs for the business identifiers of the legal notice. `decode` turns what an editor typed
 * into the compact form that is stored and published as structured data; `encode` turns the
 * compact form into the form a reader expects on the page.
 */
export type BusinessIdCodec = z.ZodCodec<z.ZodString, z.ZodString>

/** EU VAT ID: country prefix plus 2 to 12 characters. Stored `DE123456789`, shown `DE 123456789`. */
export const vatIdCodec: BusinessIdCodec = z.codec(
  z.string(),
  z.string().regex(/^[A-Z]{2}[0-9A-Z+*]{2,12}$/, 'Enter a VAT ID like DE123456789'),
  {
    decode: (input) => input.replace(/[\s.-]/g, '').toUpperCase(),
    encode: (vatId) => `${vatId.slice(0, 2)} ${vatId.slice(2)}`,
  },
)

/** D-U-N-S number: nine digits. Stored `123456789`, shown `12-345-6789`. */
export const dunsCodec: BusinessIdCodec = z.codec(
  z.string(),
  z.string().regex(/^\d{9}$/, 'Enter a D-U-N-S number with nine digits'),
  {
    decode: (input) => input.replace(/[\s.-]/g, ''),
    encode: (duns) => `${duns.slice(0, 2)}-${duns.slice(2, 5)}-${duns.slice(5)}`,
  },
)

/**
 * German tax number (Steuernummer), in a state's slash format (`123/456/78901`) or the 13-digit
 * federal format. The slash positions differ per state and can't be derived from the digits, so
 * the stored form keeps them and is shown as stored.
 */
export const taxNumberCodec: BusinessIdCodec = z.codec(
  z.string(),
  z
    .string()
    .regex(
      /^(\d{2,3}\/\d{3,4}\/\d{4,5}|\d{13})$/,
      'Enter a tax number like 123/456/78901 or its 13 digits',
    ),
  {
    decode: (input) => input.replace(/\s/g, ''),
    encode: (taxNumber) => taxNumber,
  },
)

/** The compact form of a stored value, or the trimmed value when it doesn't decode. */
export const normalizeBusinessId = (
  codec: BusinessIdCodec,
  value: string | null | undefined,
): string | undefined => {
  const trimmed = value?.trim()

  if (!trimmed) return undefined

  const decoded = codec.safeDecode(trimmed)

  return decoded.success ? decoded.data : trimmed
}

/** The display form of a stored value, or the trimmed value when it doesn't decode. */
export const formatBusinessId = (
  codec: BusinessIdCodec,
  value: string | null | undefined,
): string | undefined => {
  const trimmed = value?.trim()

  if (!trimmed) return undefined

  const decoded = codec.safeDecode(trimmed)

  return decoded.success ? codec.encode(decoded.data) : trimmed
}

/** Payload field validation: empty passes, anything else has to decode. */
export const validateBusinessId = (
  codec: BusinessIdCodec,
  value: string | null | undefined,
): string | true => {
  if (!value) return true

  const decoded = codec.safeDecode(value)

  return decoded.success || (decoded.error.issues[0]?.message ?? 'Invalid value')
}
