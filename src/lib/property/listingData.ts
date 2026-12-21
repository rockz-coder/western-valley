import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Locale } from '@/i18n'
import type { Media } from '@/payload-types'

import {
  type BaseType,
  type PlotStatus,
  type ProjectStatus,
  SITE_BASE_TYPE,
  yearFromText,
} from './constants'
import { type CategoryDefaults, countSection, normalizeSection, usedCategoryIds } from './section'

/** One card on the All properties page (plain data, safe to pass to client components). */
export type ListingCard = {
  id: number
  slug: string
  title: string
  cardLabel: string | null
  location: string | null
  image: Media | null
  baseType: BaseType | null
  /** Pushpodhara: projects of the site's own type (land) */
  status: ProjectStatus | null
  /** Lowest price of an AVAILABLE plot / flat (null when unknown) */
  minPrice: number | null
  /** Typed "Starting price" text, used when there is no plot price */
  startingPrice: string | null
  availableCount: number
  bedrooms: number[]
  handoverYear: number | null
}

/**
 * Goldeneye: all published properties for the listing page.
 * Prices, availability and bedrooms are worked out live from the plot grid and the
 * categories, so a category price change shows here without saving every property.
 */
export const getListingCards = cache(async (locale: Locale = 'en'): Promise<ListingCard[]> => {
  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'projects',
    draft: false,
    depth: 1,
    limit: 500,
    locale, // Pushpodhara: Bangla page → Bangla texts
    overrideAccess: false,
    pagination: false,
    sort: '-updatedAt',
    select: {
      title: true,
      slug: true,
      cardLabel: true,
      location: true,
      featuredImage: true,
      propertyType: true,
      baseType: true,
      projectStatus: true,
      startingPrice: true,
      plotHandover: true,
      handoverYear: true,
      propertySection: true,
    },
    populate: {
      'property-types': { baseType: true },
    },
  })

  const sections = result.docs.map((doc) => normalizeSection(doc.propertySection))
  const ids = [...new Set(sections.flatMap(usedCategoryIds))]

  const byId = new Map<string, CategoryDefaults & { bedrooms?: number | null }>()
  if (ids.length) {
    const cats = await payload.find({
      collection: 'property-categories',
      depth: 0,
      limit: ids.length,
      pagination: false,
      where: { id: { in: ids } },
      select: { status: true, price: true, bedrooms: true },
    })
    for (const c of cats.docs) {
      byId.set(String(c.id), {
        id: String(c.id),
        status: (c.status as PlotStatus) ?? null,
        price: c.price ?? null,
        bedrooms: c.bedrooms ?? null,
      })
    }
  }

  return result.docs.map((doc, i) => {
    const section = sections[i]
    const counts = countSection(section, byId)
    const type = typeof doc.propertyType === 'object' ? doc.propertyType : null
    const baseType = (type?.baseType ?? doc.baseType ?? null) as BaseType | null
    const bedrooms = [
      ...new Set(
        usedCategoryIds(section)
          .map((id) => byId.get(id)?.bedrooms)
          .filter((n): n is number => typeof n === 'number' && n > 0),
      ),
    ].sort((a, b) => a - b)

    return {
      id: doc.id,
      slug: doc.slug || '',
      title: doc.title,
      cardLabel: doc.cardLabel || null,
      location: doc.location || null,
      image: doc.featuredImage && typeof doc.featuredImage === 'object' ? doc.featuredImage : null,
      baseType,
      // Pushpodhara: status belongs to the site's own type (land)
      status: baseType === SITE_BASE_TYPE ? ((doc.projectStatus as ProjectStatus) ?? null) : null,
      minPrice: counts.minPrice,
      startingPrice: doc.startingPrice || null,
      availableCount: counts.availableCount,
      bedrooms,
      handoverYear: yearFromText(doc.plotHandover) ?? doc.handoverYear ?? null,
    }
  })
})
