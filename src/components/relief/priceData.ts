import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Locale } from '@/i18n'
import type { Page } from '@/payload-types'

import type { PriceRow } from './plan'

export type LayoutBlock = Page['layout'][number]
export type Block<T extends LayoutBlock['blockType']> = Extract<LayoutBlock, { blockType: T }>

/** Western Valley: the prices are written once, on the Home page; other pages read them from there. */
export const homePrices = cache(async (locale: Locale): Promise<Block<'geStonePrices'> | null> => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'pages',
    depth: 0,
    limit: 1,
    locale,
    overrideAccess: false,
    pagination: false,
    select: { layout: true },
    where: { slug: { equals: 'home' } },
  })
  const found = docs[0]?.layout?.find((x) => x.blockType === 'geStonePrices')
  return (found as Block<'geStonePrices'> | undefined) || null
})

export const rowsOf = (block?: Block<'geStonePrices'> | null): PriceRow[] =>
  (block?.rows || []).map((r) => ({
    kind: r.kind === 'shop' ? 'shop' : 'home',
    place: r.place,
    phase: [r.phase1, r.phase2],
  }))

export const monthsOf = (block?: Block<'geStonePrices'> | null): number[] => {
  const list = (block?.months || '')
    .split(',')
    .map((m) => parseInt(m, 10))
    .filter((m) => m > 0)
  return list.length ? list : [36, 60, 84]
}
