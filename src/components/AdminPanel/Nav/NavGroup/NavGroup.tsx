import { cn } from 'tailwind-variants'

import type { AdminNavEntry } from '../buildNavGroups'
import { NavLink } from '../NavLink'

import './NavGroup.styles.css'

export type NavGroupProps = {
  label: string | false
  entries: AdminNavEntry[]
  className?: string
}

export const NavGroup = ({ label, entries, className = '' }: NavGroupProps) => (
  <section className={cn('nav-group', className)}>
    {label && <header className="nav-group__label">{label}</header>}
    <div className="nav-group__items">
      {entries.map((entry) => (
        <NavLink key={`${entry.type}:${entry.slug}`} {...entry} />
      ))}
    </div>
  </section>
)
