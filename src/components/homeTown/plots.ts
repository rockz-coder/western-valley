import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Locale } from '@/i18n'
import { CORNER_PREMIUM_RATE, type PlotStatus } from '@/lib/property/constants'
import {
  type CategoryDefaults,
  normalizeSection,
  numberCells,
  resolveCell,
  usedCategoryIds,
} from '@/lib/property/section'

import type { TownPlot } from './world'

/** A plot of the 3D town with everything its card shows. */
export type Plot = TownPlot & {
  block: string
  price: number | null
  facing: string
  roadFt: number | null
  corner: boolean
}

/**
 * Western Valley: every plot of the chosen projects, straight from the Property Section
 * builder. A status or price that changes in the admin changes in the 3D town too.
 */
export const getTownPlots = cache(async (slugs: string, locale: Locale): Promise<Plot[]> => {
  const list = slugs.split(',').filter(Boolean)
  if (!list.length) return []
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'projects',
    where: { slug: { in: list } },
    draft: false,
    depth: 0,
    limit: list.length,
    pagination: false,
    overrideAccess: false,
    select: { slug: true, propertySection: true },
  })
  const sections = list.map((s) =>
    normalizeSection(docs.find((d) => d.slug === s)?.propertySection),
  )
  const ids = [...new Set(sections.flatMap(usedCategoryIds))]
  const cats = ids.length
    ? (
        await payload.find({
          collection: 'property-categories',
          where: { id: { in: ids } },
          depth: 0,
          limit: ids.length,
          pagination: false,
          locale,
        })
      ).docs
    : []
  const byId = new Map<string, CategoryDefaults>(
    cats.map((c) => [
      String(c.id),
      {
        id: String(c.id),
        title: c.title,
        sizeSq: c.sizeSq,
        facing: c.facing,
        roadFt: c.roadFt,
        price: c.price,
        cornerPremium: c.cornerPremium,
        status: c.status as PlotStatus,
      },
    ]),
  )
  return sections.flatMap((section, project) =>
    section.tabs.flatMap((tab, t) => {
      const labels = numberCells(tab)
      return tab.rows.flatMap((row, r) =>
        row.isRoad
          ? []
          : row.cells.flatMap((cell, c) => {
              if (cell.kind !== 'box') return []
              const v = resolveCell(cell, byId, locale)
              const free = v.status === 'available'
              return [
                {
                  project,
                  tab: t,
                  row: r,
                  col: c,
                  cols: row.columns,
                  label: labels.get(cell.id) || '',
                  size: v.size,
                  kind: String(v.size ?? ''),
                  status: v.status,
                  block: locale === 'bn' ? tab.name.replace(/^Block /, 'ব্লক ') : tab.name,
                  // the price of a sold or reserved plot is nobody's business
                  price:
                    free && v.price !== null
                      ? v.price * (v.cornerPremium ? 1 + CORNER_PREMIUM_RATE : 1)
                      : null,
                  facing: v.facing,
                  roadFt: v.roadFt,
                  corner: v.cornerPremium,
                },
              ]
            }),
      )
    }),
  )
})
