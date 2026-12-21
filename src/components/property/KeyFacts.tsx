import React from 'react'

import type { Project } from '@/payload-types'

import type { BaseType } from '@/lib/property/constants'

import { getPropertyStrings } from './strings'
import { getRequestLocale } from '@/i18n/server'

/** "৳40 Lakh / katha" → main "৳40 Lakh" + small " / katha" (like the design). */
const splitUnit = (text: string) => {
  const i = text.indexOf(' / ')
  return i > 0 ? [text.slice(0, i), text.slice(i)] : [text, '']
}

/** Goldeneye: white facts bar that overlaps the bottom of the hero (design: KEY FACTS BAR). */
export const KeyFacts: React.FC<{ project: Project; baseType: BaseType | null }> = ({
  project,
  baseType,
}) => {
  const t = getPropertyStrings(baseType, getRequestLocale())
  const total = project.totalCount || 0
  const available = project.availableCount || 0
  const soldShare = total ? Math.round(((total - available) / total) * 100) : 0
  const [price, unit] = splitUnit(project.startingPrice || '')

  const items: { key: string; label: string; value: React.ReactNode }[] = []
  if (project.startingPrice)
    items.push({
      key: 'price',
      label: t.startingPrice,
      value: (
        <>
          {price}
          {unit && <span className="font-body text-[15px] font-normal text-ge-muted">{unit}</span>}
        </>
      ),
    })
  if (project.plotSizes) items.push({ key: 'sizes', label: t.plotSizes, value: project.plotSizes })
  if (total > 0)
    items.push({
      key: 'availability',
      label: t.availability,
      value: (
        <>
          <span className="text-ge-ok">{available}</span>
          <span className="font-body text-[15px] font-normal text-ge-muted">
            {t.ofPlots(total)}
          </span>
          <span className="mt-2 block h-1 rounded-full bg-ge-paper-2" aria-hidden="true">
            <span
              className="block h-full rounded-full bg-ge-ink"
              style={{ width: `${soldShare}%` }}
            />
          </span>
        </>
      ),
    })
  if (project.plotHandover)
    items.push({ key: 'handover', label: t.plotHandover, value: project.plotHandover })

  if (items.length === 0) return null

  return (
    <div className="ge-wrap relative z-[5] -mt-16">
      <dl className="m-0 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] overflow-hidden rounded-3xl border border-ge-line bg-white text-ge-ink shadow-[0_30px_60px_-36px_rgba(22,21,19,.45)]">
        {items.map((item) => (
          <div
            className="border-b border-r border-ge-paper-2 px-7 py-6 last:border-r-0"
            key={item.key}
          >
            <dt className="text-[13px] text-ge-muted">{item.label}</dt>
            <dd className="ge-disp m-0 mt-1 text-[26px] font-semibold tabular-nums md:text-[30px]">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
