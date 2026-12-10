'use client'

import { useEffect, useId, useSyncExternalStore } from 'react'
import { useSelection } from '@payloadcms/ui'

/**
 * A grouped list view gives each group its own `SelectionProvider`, while the list menu sits in
 * the outer one and sees none of the group selections. Components rendered inside a group (the
 * title cells) report the group's selected ids here, keyed by component instance, and the menu
 * reads their union.
 */
const reports = new Map<string, string[]>()
const listeners = new Set<() => void>()

const EMPTY: string[] = []
let snapshot: string[] = EMPTY

const publish = () => {
  const ids = new Set<string>()

  for (const reported of reports.values()) for (const id of reported) ids.add(id)

  snapshot = ids.size > 0 ? [...ids] : EMPTY
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

/** Reports the selection of the `SelectionProvider` the calling component renders in. */
export const useReportGroupSelection = () => {
  const key = useId()
  const { selectedIDs } = useSelection()
  const ids = (selectedIDs ?? []).map((id) => String(id))
  const signature = ids.join(',')

  useEffect(() => {
    if (signature) reports.set(key, signature.split(','))
    else reports.delete(key)

    publish()
  }, [key, signature])

  useEffect(
    () => () => {
      reports.delete(key)
      publish()
    },
    [key],
  )
}

/** The ids selected in any group of the list view. */
export const useGroupSelection = (): string[] =>
  useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => EMPTY,
  )
