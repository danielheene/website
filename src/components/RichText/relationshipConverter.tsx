import Link from 'next/link'
import type { SerializedRelationshipNode } from '@payloadcms/richtext-lexical'
import type { JSXConverters } from '@payloadcms/richtext-lexical/react'

import { isString } from 'lodash-es'

import { Icon } from '@/components/Icon'
import { generateContentPath } from '@/lib/generateContentPath'
import { isNonNullObject } from '@/lib/isNonNullObject'

const COLLECTION_LABELS = [
  ['pages', 'Page'],
  ['posts', 'Blog post'],
  ['topics', 'Blog topic'],
] as const

const collectionLabel = (relationTo: string) =>
  COLLECTION_LABELS.find(([slug]) => slug === relationTo)?.[1] ?? relationTo

/**
 * The `relationship` node (`RelationshipFeature`): a card linking the referenced document. Payload
 * ships no converter for it; a reference that isn't populated (too shallow, or deleted) renders
 * nothing rather than a bare id.
 */
export const relationshipConverter: JSXConverters<SerializedRelationshipNode>['relationship'] = ({
  node,
}) => {
  const { relationTo, value } = node

  if (!isNonNullObject(value)) return null

  const slug = 'slug' in value && isString(value.slug) ? value.slug : undefined
  const title = 'title' in value && isString(value.title) ? value.title : undefined

  if (!slug || !title) return null

  return (
    <Link
      href={generateContentPath(relationTo, slug)}
      className="not-prose group my-8 flex items-center gap-4 rounded-md border border-border bg-card p-4 text-card-foreground transition-colors hover:border-primary"
    >
      <span className="flex min-w-0 flex-col gap-1">
        <span className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
          {collectionLabel(relationTo)}
        </span>
        <span className="truncate font-mono text-lg font-semibold">{title}</span>
      </span>
      <Icon
        name="arrow-right"
        aria-hidden="true"
        className="ml-auto shrink-0 text-2xl text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
      />
    </Link>
  )
}
