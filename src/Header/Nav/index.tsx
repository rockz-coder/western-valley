'use client'

import React from 'react'

import type { Header as HeaderType } from '@/payload-types'

import Link from '@/i18n/client' // Pushpodhara: keeps Bangla visitors on /bn pages
import { useT } from '@/i18n/client'
import { linkHref } from '@/utilities/linkHref'
import { cn } from '@/utilities/ui'
import { ChevronIcon } from '../icons'

type Props = {
  data: HeaderType
  pathname: string
  projectsOpen: boolean
  onToggleProjects: () => void
}

const isActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : !!href && pathname.startsWith(href)

/** Goldeneye: desktop menu. Items come from Header → Navigation in the admin. */
export const HeaderNav: React.FC<Props> = ({ data, pathname, projectsOpen, onToggleProjects }) => {
  const navItems = data?.navItems || []
  const t = useT()

  return (
    <nav
      aria-label={t('Primary', 'প্রধান মেনু')}
      className="hidden items-center gap-[34px] text-[15px] font-medium min-[1101px]:flex"
    >
      {navItems.map(({ link, opensProjectsMenu, id }, i) => {
        const href = linkHref(link)
        const active = isActive(pathname, href)

        if (opensProjectsMenu) {
          return (
            <button
              aria-controls="ge-projects-menu"
              aria-expanded={projectsOpen}
              className="ge-navlink inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 font-medium"
              data-active={active || projectsOpen}
              key={id || i}
              onClick={onToggleProjects}
              type="button"
            >
              {link.label}
              <ChevronIcon
                className={cn('transition-transform duration-300', projectsOpen && 'rotate-180')}
              />
            </button>
          )
        }

        if (!href) return null

        return (
          <Link
            className="ge-navlink"
            data-active={active}
            href={href}
            key={id || i}
            {...(link.newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
