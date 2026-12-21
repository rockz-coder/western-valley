'use client'

import React, { useEffect, useState } from 'react'
import { useT } from '@/i18n/client'

import { cn } from '@/utilities/ui'

type Item = { id: string; label: string }

/** Goldeneye: sticky "On this page" bar; the section in view gets a gold underline. */
export const InPageNav: React.FC<{ items: Item[] }> = ({ items }) => {
  const t = useT()
  const [current, setCurrent] = useState(items[0]?.id)

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el))
    if (!sections.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible.length) setCurrent(visible[0].target.id)
      },
      { rootMargin: '-120px 0px -60% 0px' },
    )
    sections.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [items])

  if (items.length < 2) return null

  return (
    <nav
      aria-label={t('On this page', 'এই পাতায়')}
      className="sticky top-0 z-40 mt-10 border-b border-ge-line bg-[rgba(248,247,244,.94)] backdrop-blur-md"
    >
      <div className="ge-wrap flex gap-1.5 overflow-x-auto [scrollbar-width:none]">
        {items.map((item) => (
          <a
            aria-current={current === item.id ? 'true' : undefined}
            className={cn(
              'shrink-0 border-b-2 px-3.5 pb-4 pt-[18px] text-[14.5px] font-semibold no-underline transition-colors',
              current === item.id
                ? 'border-ge-gold text-ge-ink'
                : 'border-transparent text-ge-muted hover:text-ge-ink',
            )}
            href={`#${item.id}`}
            key={item.id}
            onClick={() => setCurrent(item.id)}
          >
            {item.label}
          </a>
        ))}
      </div>
    </nav>
  )
}
