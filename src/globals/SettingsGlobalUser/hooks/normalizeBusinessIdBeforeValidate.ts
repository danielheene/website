import type { FieldHookArgs } from 'payload'

import { type BusinessIdCodec, normalizeBusinessId } from '@/lib/businessIdentifiers'
import type { GlobalUserSettings } from '@/types/payload'

/**
 * Stores a business identifier in its compact form (`DE123456789`, `123456789`), so the page and
 * the structured data format it the same way. A value that doesn't decode is kept trimmed for
 * the field's validation to report.
 */
export const normalizeBusinessIdBeforeValidate =
  (codec: BusinessIdCodec) =>
  ({ value }: FieldHookArgs<GlobalUserSettings, string, GlobalUserSettings>) =>
    normalizeBusinessId(codec, value) ?? ''
