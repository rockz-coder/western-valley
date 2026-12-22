'use client'

import Link from '@/i18n/client' // Pushpodhara: keeps Bangla visitors on /bn pages
import React from 'react'

import type { Header } from '@/payload-types'

import { getMediaUrl } from '@/utilities/getMediaUrl'
import { cn } from '@/utilities/ui'

import type { MenuProject } from './menuProjects'

type Props = { menu: Header['projectsMenu']; projects?: MenuProject[] }

/** Goldeneye: the white dropdown panel under the header ("Projects" menu item). */
export const ProjectsMenu: React.FC<Props> = ({ menu, projects = [] }) => {
  if (!menu) return null
  // Western Valley: cards typed in the admin win; otherwise the published projects are listed
  const typed: MenuProject[] = (menu.items || []).map((item, i) => {
    const image = item.image && typeof item.image === 'object' ? item.image : null
    return {
      id: i,
      name: item.name,
      sub: [item.area, item.status].filter(Boolean).join(' · '),
      url: item.url || '#',
      image: image?.url
        ? getMediaUrl(image.sizes?.medium?.url || image.url, image.updatedAt)
        : null,
    }
  })
  const items = typed.length ? typed : projects
  // Up to 6 projects: photo cards. More: a compact list with small photos.
  const compact = items.length > 6

  return (
    <div
      className="absolute inset-x-0 top-full border-b border-ge-line bg-white text-ge-ink shadow-[0_40px_80px_-40px_rgba(22,21,19,.4)]"
      id="ge-projects-menu"
    >
      <div className="ge-wrap flex flex-wrap gap-10 pb-9 pt-8">
        <div className="flex flex-[0_0_260px] flex-col gap-3.5">
          {menu.eyebrow && (
            <p className="m-0 text-xs font-bold uppercase tracking-[.14em] text-ge-gold-ink">
              {menu.eyebrow}
            </p>
          )}
          {menu.heading && (
            <p className="ge-disp m-0 text-[30px] font-semibold leading-[1.05]">{menu.heading}</p>
          )}
          {menu.linkLabel && menu.linkUrl && (
            <Link className="mt-1.5 font-semibold text-ge-navy" href={menu.linkUrl}>
              {menu.linkLabel} →
            </Link>
          )}
        </div>

        {items.length > 0 && (
          <div
            className={cn(
              'grid flex-[1_1_700px]',
              compact
                ? 'max-h-[calc(100vh-260px)] grid-cols-3 content-start gap-x-6 gap-y-2 overflow-y-auto'
                : 'grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-[18px]',
            )}
          >
            {items.map((item) => (
              <Link
                className={cn(
                  'no-underline',
                  compact
                    ? 'flex items-center gap-3.5 rounded-xl p-2 transition-colors hover:bg-ge-paper'
                    : 'ge-lift flex flex-col gap-2.5 rounded-[14px]',
                )}
                href={item.url}
                key={item.id}
              >
                <span
                  className={cn(
                    'ge-zoom block overflow-hidden bg-ge-navy',
                    compact ? 'h-[60px] w-20 shrink-0 rounded-lg' : 'aspect-[4/3] rounded-xl',
                  )}
                >
                  {item.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img alt="" className="h-full w-full object-cover" src={item.image} />
                  )}
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-[15px] font-semibold leading-snug">{item.name}</span>
                  {item.sub && (
                    <span className="text-[13px] leading-snug text-ge-muted">{item.sub}</span>
                  )}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
