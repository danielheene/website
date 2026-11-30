import { timingSafeEqual } from 'node:crypto'

/**
 * Compares the supplied secret in constant time, so the endpoint does not leak
 * the expected value one character at a time through response timing.
 * `timingSafeEqual` requires equal-length buffers, hence the length check.
 */
export const matchesPreviewSecret = (candidate: string): boolean => {
  const expected = Buffer.from(process.env.PREVIEW_SECRET ?? '')
  const supplied = Buffer.from(candidate)

  if (expected.length === 0 || expected.length !== supplied.length) return false

  return timingSafeEqual(expected, supplied)
}
