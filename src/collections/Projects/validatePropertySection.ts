import type { JSONFieldValidation } from 'payload'

import type { BaseType } from '../../lib/property/constants'
import { normalizeSection, usedCategoryIds, validateSection } from '../../lib/property/section'

/**
 * Goldeneye: server validator for the `propertySection` JSON field.
 * While editing (onChange) only the shape is checked (fast, no database).
 * On save it also checks:
 * - roads only for Land (base type of the chosen Property Type)
 * - every box uses an existing category of the same base type
 */
export const validatePropertySection: JSONFieldValidation = async (value, { data, event, req }) => {
  if (event === 'onChange' || !req?.payload) {
    return validateSection(value, null)
  }

  const typeRef = (data as { propertyType?: unknown })?.propertyType
  const typeId = typeRef && typeof typeRef === 'object' ? (typeRef as { id?: unknown }).id : typeRef

  let baseType: BaseType | null = null
  if (typeId) {
    try {
      const type = await req.payload.findByID({
        collection: 'property-types',
        id: typeId as number,
        depth: 0,
        req,
        select: { baseType: true },
      })
      baseType = (type?.baseType as BaseType) || null
    } catch {
      return 'The selected Property Type was not found.'
    }
  }

  const shape = validateSection(value, baseType)
  if (shape !== true) return shape

  const section = normalizeSection(value)
  const ids = usedCategoryIds(section)
  if (ids.length === 0) return true
  if (!typeId) return 'Select a Property Type first.'

  const found = await req.payload.find({
    collection: 'property-categories',
    where: { id: { in: ids } },
    depth: 0,
    limit: ids.length,
    pagination: false,
    req,
    select: { baseType: true },
  })
  const byId = new Map(found.docs.map((doc) => [String(doc.id), doc]))
  const missing = ids.filter((id) => !byId.has(id))
  if (missing.length) {
    return `Some boxes use a category that no longer exists (id ${missing.join(', ')}). Remove those boxes.`
  }
  const wrong = found.docs.filter((doc) => baseType && doc.baseType !== baseType)
  if (wrong.length) {
    return `Some boxes use ${wrong[0].baseType} categories, but this Property Type is ${baseType}.`
  }
  return true
}
