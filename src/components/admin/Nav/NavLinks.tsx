'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

export type NavItemDef = {
  label: string
  href: string
  badge?: number
  /** gold badge (e.g. leads) */
  gold?: boolean
  /** only active on this exact address (not on sub pages) */
  exact?: boolean
}
export type NavGroupDef = { label: string; items: NavItemDef[] }

/** Goldeneye: the grouped links of the admin sidebar; the current page is highlighted. */
export const NavLinks: React.FC<{ groups: NavGroupDef[] }> = ({ groups }) => {
  const pathname = usePathname() || ''

  // The most specific matching link wins (e.g. "Create property" over "All properties")
  const all = groups.flatMap((g) => g.items)
  const matches = all.filter((i) =>
    i.exact ? pathname === i.href : pathname === i.href || pathname.startsWith(`${i.href}/`),
  )
  const active = matches.sort((a, b) => b.href.length - a.href.length)[0]?.href
  // Editing one property counts as "All properties"
  const fallback =
    !active && /\/collections\/projects\//.test(pathname)
      ? all.find((i) => /\/collections\/projects$/.test(i.href))?.href
      : undefined
  const current = active || fallback

  return (
    <div className="ge-nav__groups">
      {groups.map((group) => (
        <div className="ge-nav__group" key={group.label}>
          <p className="ge-nav__group-label">{group.label}</p>
          {group.items.map((item) => {
            const isActive = item.href === current
            return (
              <Link
                aria-current={isActive ? 'page' : undefined}
                className={`ge-nav__link${isActive ? ' is-active' : ''}`}
                href={item.href}
                key={item.href}
                prefetch={false}
              >
                <span className="ge-nav__link-label">
                  <span aria-hidden="true" className="ge-nav__dot" />
                  {item.label}
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className={`ge-nav__badge${item.gold ? ' is-gold' : ''}`}>
                    {item.badge}
                  </span>
                )}
              </Link>
            )
          })}
        </div>
      ))}
    </div>
  )
}
