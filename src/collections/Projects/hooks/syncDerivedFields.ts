import type { CollectionBeforeChangeHook } from 'payload'

import { SITE_BASE_TYPE, yearFromText } from '../../../lib/property/constants'

/**
 * Goldeneye: fills the automatic fields used by the Properties listing page.
 * - baseType: copied from the chosen Property Type (Land / Flat / Hotel)
 * - projectStatus: kept for the site's own type (Pushpodhara / Western Valley: land)
 * - handoverYear: the year read from the "Plot Handover" text ("June 2027" → 2027)
 */
export const syncDerivedFields: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  if (!data) return data

  const typeRef = data.propertyType ?? originalDoc?.propertyType
  const typeId = typeRef && typeof typeRef === 'object' ? typeRef.id : typeRef
  if (typeId) {
    try {
      const type = await req.payload.findByID({
        collection: 'property-types',
        id: typeId,
        depth: 0,
        req,
        select: { baseType: true },
      })
      data.baseType = type?.baseType ?? null
    } catch {
      // Type was deleted: keep the old value
    }
  }

  // Pushpodhara: the status belongs to land projects here (GCL: flats only)
  if ((data.baseType ?? originalDoc?.baseType) !== SITE_BASE_TYPE) data.projectStatus = null

  // Handover text is localized: read the text of the locale being saved
  const handover = data.plotHandover ?? originalDoc?.plotHandover
  const text = typeof handover === 'string' ? handover : null
  const year = yearFromText(text)
  if (year || req.locale === 'en' || !req.locale) data.handoverYear = year

  return data
}
