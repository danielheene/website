import type { JSX } from 'react'
import Link from 'next/link'

import { cn } from 'tailwind-variants'

import { Badge, type BadgeProps } from '@/components/Badge'
import { type OverallStatus, OverallStatusCode } from '@/lib/uptime-kuma'

/** Maps each overall status to the Badge color that carries the same meaning. */
const STATUS_BADGE_COLOR: Record<OverallStatusCode, BadgeProps['color']> = {
  [OverallStatusCode.NoServices]: 'gray',
  [OverallStatusCode.PartialDown]: 'warning',
  [OverallStatusCode.AllDown]: 'error',
  [OverallStatusCode.Maintenance]: 'info',
  [OverallStatusCode.AllUp]: 'success',
}

export interface ServiceStatusBadgeProps {
  status: OverallStatus
  /** The public status page. */
  href?: string
  className?: string
}

/** The overall service status as a badge linking to the status page; pulses unless nothing is monitored. */
export const ServiceStatusBadge = ({
  status,
  href,
  className,
}: ServiceStatusBadgeProps): JSX.Element => (
  <Badge
    asChild
    color={STATUS_BADGE_COLOR[status.code]}
    style="outline"
    size="sm"
    className={cn(['gap-2 transition-colors', className])}
  >
    <Link href={href ?? '#'} target="_blank" rel="noopener noreferrer">
      {status.code !== OverallStatusCode.NoServices && (
        <span
          aria-hidden
          className={cn([
            'relative inline-flex size-2',
            'before:inline-flex before:size-2 before:rounded-full before:bg-current',
            'after:absolute after:inline-flex after:size-full after:animate-ping after:rounded-full after:bg-current after:opacity-75',
          ])}
        />
      )}
      <span>{status.message}</span>
    </Link>
  </Badge>
)
