/** Whether a value is an object (arrays included), which `typeof` alone also says of `null`. */
export const isNonNullObject = (value: unknown): value is object =>
  typeof value === 'object' && value !== null
