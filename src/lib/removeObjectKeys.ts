import { isNonNullObject } from '@/lib/isNonNullObject'

/** Recursively omit the given keys `K` from every object in `T`. */
type WithoutKeys<T, K extends string> = T extends readonly (infer U)[]
  ? WithoutKeys<U, K>[]
  : // oxlint-disable-next-line anti-slop/no-unknown-returns -- a type-level test for any function, not a return
    T extends (...args: never[]) => unknown
    ? T
    : T extends object
      ? { [P in keyof T as P extends K ? never : P]: WithoutKeys<T[P], K> }
      : T

/**
 * Deep-clones `obj` and recursively removes the provided `keys` from every
 * nested object. The returned value is typed with those keys omitted.
 */
export function removeObjectKeys<T, const K extends string = never>(
  obj: T,
  keys: readonly K[] = [],
): WithoutKeys<T, K> {
  // oxlint-disable-next-line anti-slop/no-unknown-returns, anti-slop/no-unknown-parameters -- clones any value; removeObjectKeys types the result
  const clone = (value: unknown): unknown => {
    if (Array.isArray(value)) {
      return value.map(clone)
    }

    if (isNonNullObject(value)) {
      // oxlint-disable-next-line anti-slop/no-unsafe-dictionary-type -- clones any value
      const result: Record<string, unknown> = {}

      for (const [key, val] of Object.entries(value)) {
        // SAFETY: widened only to call includes; any other key fails the check
        if (keys.includes(key as K)) continue
        result[key] = clone(val)
      }

      // oxlint-disable-next-line anti-slop/no-known-value-widening -- the clone returns values of any shape; removeObjectKeys types the result
      return result
    }

    return value
  }

  // SAFETY: clone drops exactly the keys in keys at every depth
  return clone(obj) as WithoutKeys<T, K>
}
