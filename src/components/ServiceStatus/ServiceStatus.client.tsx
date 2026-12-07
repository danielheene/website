'use client'

import { type JSX, useCallback, useEffect, useRef, useState } from 'react'

import { secondsToMilliseconds } from 'date-fns'

import type { OverallStatus } from '@/lib/uptime-kuma'

import { ServiceStatusBadge } from './ServiceStatusBadge'

interface ServiceStatusProps {
  className?: string
  fetchStatus: () => Promise<OverallStatus | null>
  initialStatus: OverallStatus | null
}

export const ServiceStatusClient = ({
  className,
  fetchStatus,
  initialStatus,
}: ServiceStatusProps): JSX.Element | null => {
  const fetchIntervalRef = useRef<NodeJS.Timeout>(null)
  const [status, setStatus] = useState<OverallStatus | null>(initialStatus)

  const processStatusFetching = useCallback(() => {
    fetchStatus()
      .then((status) => setStatus(status))
      .catch((error) => console.error(error))
  }, [fetchStatus])

  useEffect(() => {
    fetchIntervalRef.current = setInterval(processStatusFetching, secondsToMilliseconds(60))

    return () => {
      if (fetchIntervalRef.current) clearInterval(fetchIntervalRef.current)
    }
  }, [processStatusFetching])

  if (!status) return null

  return (
    <ServiceStatusBadge
      status={status}
      href={process.env.NEXT_PUBLIC_STATUS_PAGE_URL}
      className={className}
    />
  )
}
