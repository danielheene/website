import type { Block, Field } from 'payload'

import { isString } from 'lodash-es'

import { isNonNullObject } from '@/lib/isNonNullObject'
import { CollectionSlug, type CollectionSlugValue } from '@/types/collections'

/** Collections whose documents are trackable assets. */
export const MEDIA_COLLECTIONS: CollectionSlugValue[] = [
  CollectionSlug.MediaImages,
  CollectionSlug.MediaVideos,
  CollectionSlug.MediaFiles,
  CollectionSlug.MediaAudios,
]

export interface DocumentReference {
  /** Slug of the referenced collection. */
  relationTo: string
  /** ID of the referenced document. */
  value: string
  /** Dotted path within the source document, for diagnostics. */
  path: string
}

export interface ExtractReferencesOptions {
  /**
   * Restrict results to these collections. Omit to track every relationship,
   * which is what the plugin does by default.
   */
  only?: string[]
  /**
   * Field config of the source collection/global. Required to resolve
   * monomorphic relationships (`relationTo: 'posts'`), whose stored value is a
   * bare id carrying no collection information.
   */
  fields?: Field[]
  /**
   * Config-level block definitions (`config.blocks`). Needed when a blocks
   * field lists `blockReferences` by slug instead of inlining the blocks, since
   * the field itself then carries no field config to walk.
   */
  blocks?: Block[]
}

const isId = (value: unknown): value is string | number =>
  typeof value === 'string' || typeof value === 'number'

/** Resolves either a bare id or a populated document to its id. */
// oxlint-disable-next-line anti-slop/no-unknown-parameters -- walks Payload data of any shape
const toId = (value: unknown): string | null => {
  if (isId(value)) return String(value)

  if (isNonNullObject(value) && 'id' in value) {
    return isId(value.id) ? String(value.id) : null
  }

  return null
}

const joinPath = (parent: string, key: string | number) =>
  parent ? `${parent}.${key}` : String(key)

/**
 * Maps field name -> target collection for monomorphic relationship and upload
 * fields, recursing through the containers that can nest them.
 *
 * Keyed by field name rather than full path: names are stable, whereas full
 * paths vary per block/array index and would have to be recomputed for every
 * document.
 *
 * `blocks` carries the config-level block registry so `blockReferences` entries
 * — which may be a bare slug rather than the block itself — can be resolved.
 * `seen` guards against a block that (transitively) contains itself.
 */
const collectMonomorphicTargets = (
  fields: Field[] | undefined,
  blocks: Map<string, Block> = new Map(),
  target: Map<string, string> = new Map(),
  seen: Set<string> = new Set(),
): Map<string, string> => {
  const walkBlock = (block: Block | string): void => {
    const resolved = isString(block) ? blocks.get(block) : block

    if (!resolved?.fields) return

    // a slug can appear under several fields; only its first visit adds anything
    if (resolved.slug) {
      if (seen.has(resolved.slug)) return
      seen.add(resolved.slug)
    }

    collectMonomorphicTargets(resolved.fields, blocks, target, seen)
  }

  for (const field of fields ?? []) {
    if (
      (field.type === 'relationship' || field.type === 'upload') &&
      'relationTo' in field &&
      isString(field.relationTo) &&
      'name' in field &&
      isString(field.name)
    ) {
      target.set(field.name, field.relationTo)
    }

    if ('fields' in field && Array.isArray(field.fields)) {
      // SAFETY: Array.isArray checked the field list on the line above
      collectMonomorphicTargets(field.fields as Field[], blocks, target, seen)
    }

    if ('blocks' in field && Array.isArray(field.blocks)) {
      for (const block of field.blocks) {
        // SAFETY: block lists hold Block configs or block reference slugs
        walkBlock(block as Block | string)
      }
    }

    /**
     *    Blocks defined once on the config and referenced by slug. The field's
     *    own `blocks` array is typically empty in that case, so skipping these
     *    would leave every monomorphic field inside a block untracked.
     */
    if ('blockReferences' in field && Array.isArray(field.blockReferences)) {
      for (const block of field.blockReferences) {
        // SAFETY: block lists hold Block configs or block reference slugs
        walkBlock(block as Block | string)
      }
    }

    if ('tabs' in field && Array.isArray(field.tabs)) {
      for (const tab of field.tabs) {
        if (isNonNullObject(tab) && 'fields' in tab) {
          // SAFETY: a tab's fields are a Payload field list
          collectMonomorphicTargets(tab.fields as Field[], blocks, target, seen)
        }
      }
    }
  }

  return target
}

/**
 * Deep-walks a document and collects every relationship it holds.
 *
 * Handles the three shapes a reference can take:
 *   - polymorphic relationship/upload values — `{ relationTo, value }`
 *   - Lexical `upload` and `relationship` nodes, which use the same shape
 *   - monomorphic relationship/upload fields, whose bare id is resolved to a
 *     collection via `options.fields`
 *
 * Walking the saved document rather than enumerating field paths means blocks,
 * arrays, tabs, groups and rich text are covered without per-entity handling.
 */
export const extractReferences = (
  // oxlint-disable-next-line anti-slop/no-unknown-parameters -- walks Payload data of any shape
  data: unknown,
  options: ExtractReferencesOptions = {},
): DocumentReference[] => {
  const { only, fields, blocks } = options
  const allowed = only ? new Set(only) : null

  const monomorphic = collectMonomorphicTargets(
    fields,
    new Map((blocks ?? []).map((block) => [block.slug, block])),
  )

  const found = new Map<string, DocumentReference>()

  const add = (relationTo: string, id: string, path: string) => {
    if (allowed && !allowed.has(relationTo)) return
    const key = `${relationTo}:${id}`

    // keep the first path seen; it is the most stable for reporting
    if (!found.has(key)) {
      found.set(key, {
        relationTo,
        value: id,
        path,
      })
    }
  }

  // oxlint-disable-next-line anti-slop/no-unknown-parameters -- walks Payload data of any shape
  const walk = (node: unknown, path: string, fieldName?: string): void => {
    // monomorphic relationship: a bare id whose field config names the target
    if (isId(node) && fieldName && monomorphic.has(fieldName)) {
      // SAFETY: monomorphic.has(fieldName) was checked in the condition
      add(monomorphic.get(fieldName) as string, String(node), path)

      return
    }

    if (!isNonNullObject(node)) return

    if (Array.isArray(node)) {
      node.forEach((item, index) => {
        walk(item, joinPath(path, index), fieldName)
      })

      return
    }

    // SAFETY: the checks above leave only non-null objects
    // oxlint-disable-next-line anti-slop/no-unsafe-dictionary-type -- walks Payload data of any shape
    const record = node as Record<string, unknown>

    // polymorphic shape: { relationTo: 'images', value: <id | doc> }
    if (isString(record.relationTo)) {
      const id = toId(record.value)

      if (id) {
        add(record.relationTo, id, path)

        // a populated value may itself embed further references
        if (isNonNullObject(record.value)) {
          walk(record.value, joinPath(path, 'value'))
        }

        return
      }
    }

    // a populated monomorphic relation arrives as the document itself
    if (fieldName && monomorphic.has(fieldName) && isId(record.id)) {
      // SAFETY: monomorphic.has(fieldName) was checked in the condition
      add(monomorphic.get(fieldName) as string, String(record.id), path)

      return
    }

    for (const [key, value] of Object.entries(record)) {
      walk(value, joinPath(path, key), key)
    }
  }

  walk(data, '')

  return [...found.values()]
}
