import { Suspense } from 'react'
import type { ServerProps } from 'payload'

import { buildNavGroups } from './buildNavGroups'
import { NavClient } from './Nav.client'
import { NavFooterAsync } from './NavFooter/NavFooterAsync'
import { NavFooterSkeleton } from './NavFooter/NavFooterSkeleton'

import './Nav.styles.css'

export const Nav = async (props: ServerProps) => {
  const { i18n, payload, permissions, user, visibleEntities } = props

  if (!payload?.config || !permissions || !visibleEntities) return null

  const groups = buildNavGroups({
    collections: payload.config.collections,
    globals: payload.config.globals,
    visibleEntities,
    permissions,
    i18n,
  })

  return (
    <NavClient
      groups={groups}
      footer={
        <Suspense fallback={<NavFooterSkeleton />}>
          <NavFooterAsync user={user} />
        </Suspense>
      }
    />
  )
}
