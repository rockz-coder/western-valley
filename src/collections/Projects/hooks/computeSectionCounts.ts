import type { CollectionBeforeChangeHook } from 'payload'

import type { PlotStatus } from '../../../lib/property/constants'
import {
  type CategoryDefaults,
  countSection,
  normalizeSection,
  usedCategoryIds,
} from '../../../lib/property/section'

/**
 * Goldeneye: fills the read-only counts (total / available / reserved / sold / lowest price)
 * from the Property Section every time a property is saved.
 */
export const computeSectionCounts: CollectionBeforeChangeHook = async ({
  data,
  originalDoc,
  req,
}) => {
  if (!data) return data
  const section = normalizeSection(data.propertySection ?? originalDoc?.propertySection)
  const ids = usedCategoryIds(section)

  let categories: CategoryDefaults[] = []
  let bedrooms: number[] = []
  if (ids.length) {
    const found = await req.payload.find({
      collection: 'property-categories',
      where: { id: { in: ids } },
      depth: 0,
      limit: ids.length,
      pagination: false,
      req,
      select: { status: true, price: true, bedrooms: true },
    })
    // Goldeneye: bedroom counts offered (Bedrooms filter on the Properties page)
    bedrooms = [
      ...new Set(
        found.docs
          .map((doc) => doc.bedrooms)
          .filter((n): n is number => typeof n === 'number' && n > 0),
      ),
    ].sort((a, b) => a - b)
    categories = found.docs.map((doc) => ({
      id: String(doc.id),
      status: (doc.status as PlotStatus) ?? null,
      price: doc.price ?? null,
    }))
  }

  const counts = countSection(section, categories)
  data.totalCount = counts.totalCount
  data.availableCount = counts.availableCount
  data.reservedCount = counts.reservedCount
  data.soldCount = counts.soldCount
  data.minPrice = counts.minPrice
  data.bedroomsList = bedrooms
  return data
}
