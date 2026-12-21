import type { BlocksField, PayloadRequest } from 'payload'

import { propertySectionLabels } from '../../blocks/property/labels'

/*
 * Goldeneye: rules for Properties → "Page sections (overrides)".
 * - only section types that exist in the chosen Property Type can be added
 * - at most one block of each type per property (so one Gallery only)
 */

const CACHE_MS = 30_000
const cache = new Map<string, { at: number; types: string[] }>()

/** Section types used by a Property Type (cached briefly: this runs on every form change). */
const templateSectionTypes = async (req: PayloadRequest, typeId: unknown): Promise<string[]> => {
  const key = String(typeId)
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.types
  try {
    const type = await req.payload.findByID({
      collection: 'property-types',
      id: typeId as number,
      depth: 0,
      req,
      select: { sections: true },
    })
    const types = [...new Set((type?.sections || []).map((block) => block.blockType))]
    cache.set(key, { at: Date.now(), types })
    return types
  } catch {
    return []
  }
}

const typeIdOf = (data: unknown) => {
  const ref = (data as { propertyType?: unknown })?.propertyType
  return ref && typeof ref === 'object' ? (ref as { id?: unknown }).id : ref
}

export const sectionsFilterOptions: BlocksField['filterOptions'] = async ({ data, req }) => {
  const typeId = typeIdOf(data)
  if (!typeId) return []
  return templateSectionTypes(req, typeId)
}

/**
 * Save rules for the property's own sections:
 * 1. at most one block of each type
 * 2. (on save) only types that exist in the chosen Property Type
 */
export const validateSectionOverrides: BlocksField['validate'] = async (
  value,
  { data, event, req },
) => {
  const blocks = (value as { blockType: string }[] | null | undefined) || []
  const label = (type: string) => propertySectionLabels[type] || type

  const seen = new Set<string>()
  for (const block of blocks) {
    if (seen.has(block.blockType)) {
      return `Only one "${label(block.blockType)}" section is allowed per property. Remove the extra one.`
    }
    seen.add(block.blockType)
  }

  // The template check needs the database: only on save, not on every keystroke
  if (event === 'onChange' || !req?.payload || blocks.length === 0) return true
  const typeId = typeIdOf(data)
  if (!typeId) return 'Select a Property Type before adding page sections.'
  const allowed = new Set(await templateSectionTypes(req, typeId))
  const wrong = blocks.find((block) => !allowed.has(block.blockType))
  if (wrong) {
    return `"${label(wrong.blockType)}" is not in this property's template, so it cannot be used. Remove it or add it to the Property Type first.`
  }
  return true
}
