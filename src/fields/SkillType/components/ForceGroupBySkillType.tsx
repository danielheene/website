'use client'

import { useEffect } from 'react'
import { useListQuery } from '@payloadcms/ui'

const SKILL_TYPE_FIELD = 'type'

// Payload's group-by control would let an editor switch the grouping off again.
const HIDE_GROUP_BY_CONTROL = `
.list-controls__toggle-group-by,
.list-controls__group-by {
  display: none !important;
}
`

/**
 * Keeps a list view grouped by skill type. Payload has no config for a fixed `groupBy`, only the
 * query (URL, saved preference or preset), so this refines the query whenever it differs; the
 * refined value is saved as the preference, so later visits render grouped from the start.
 */
export const ForceGroupBySkillType = () => {
  const { query, refineListData } = useListQuery()

  useEffect(() => {
    if (query?.groupBy === SKILL_TYPE_FIELD) return

    void refineListData({ groupBy: SKILL_TYPE_FIELD, page: 1 }, false)
  }, [query?.groupBy, refineListData])

  return <style>{HIDE_GROUP_BY_CONTROL}</style>
}
