'use client'

import Link from '@/i18n/client' // Pushpodhara: keeps Bangla visitors on /bn pages
import React from 'react'

import type { Header } from '@/payload-types'

import { getMediaUrl } from '@/utilities/getMediaUrl'

type Props = { menu: Header['projectsMenu'] }

/** Goldeneye: the white dropdown panel under the header ("Projects" menu item). */
export const ProjectsMenu: React.FC<Props> = ({ menu }) => {
  if (!menu) return null
  const items = menu.items || []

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
          <div className="grid flex-[1_1_700px] grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-[18px]">
            {items.map((item, i) => {
              const image = item.image && typeof item.image === 'object' ? item.image : null
              const sub = [item.area, item.status].filter(Boolean).join(' · ')
              return (
                <Link
                  className="ge-lift flex flex-col gap-2.5 rounded-[14px] no-underline"
                  href={item.url || '#'}
                  key={item.id || i}
                >
                  <span className="ge-zoom block aspect-[4/3] rounded-xl bg-ge-navy">
                    {image?.url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        alt={image.alt || item.name}
                        className="h-full w-full object-cover"
                        src={getMediaUrl(image.sizes?.medium?.url || image.url, image.updatedAt)}
                      />
                    )}
                  </span>
                  <span className="text-[15px] font-semibold">{item.name}</span>
                  {sub && <span className="-mt-1.5 text-[13px] text-ge-muted">{sub}</span>}
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
