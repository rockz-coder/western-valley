/**
 * Goldeneye: decides which page sections a property shows, in which order, with which content.
 *
 * Rules
 * 1. The ORDER comes from the template (Property Type → Page sections).
 * 2. A section the template hides ("Show this section" off) is not shown.
 * 3. For each section type: if the property has its own block of that type (Page sections
 *    (overrides) tab) and it is not empty, the property's block is used; otherwise the template's.
 * 4. If the property's own block has "Show this section" off, that section is hidden for this
 *    property only.
 * 5. Property blocks whose type is not in the template are ignored (the admin shows a warning).
 *
 * Pure function: no Payload or React imports, so the admin, scripts and website can all use it.
 */

export type SectionBlock = {
  blockType: string
  enabled?: boolean | null
  id?: string | null
  [key: string]: unknown
}

export type ResolvedSection = {
  type: string
  data: SectionBlock
  source: 'project' | 'template'
}

type WithSections = { sections?: SectionBlock[] | null } | null | undefined

/** Fields that only describe a block, not its content (ignored when checking "empty"). */
const META_KEYS = new Set(['blockType', 'blockName', 'id', 'enabled'])

const hasValue = (value: unknown): boolean => {
  if (value === null || value === undefined) return false
  if (typeof value === 'string') return value.trim() !== ''
  if (typeof value === 'number' || typeof value === 'boolean') return true
  if (Array.isArray(value)) return value.length > 0
  if (typeof value === 'object') return Object.values(value).some(hasValue)
  return false
}

/**
 * Content fields per block type. A project block counts as "not empty" when at least one of
 * these has a value. Types not listed (e.g. holdPlot, relatedProjects) use any non-meta field.
 */
const CONTENT_KEYS: Record<string, string[]> = {
  virtualTour: ['tourUrl'],
  masterPlan: ['image', 'hotspots', 'brochure'],
  plotLayouts: ['items'],
  gallery: ['images', 'videoUrl', 'tourUrl'],
  constructionProgress: ['overallPercent', 'stages', 'updates'],
  location: ['address', 'latitude', 'longitude', 'mapImage', 'nearbyPlaces'],
  paperwork: ['items'],
  paymentPlans: ['plans'],
  whyBuy: ['points', 'testimonial', 'stats'],
  faq: ['items'],
}

export const isSectionEmpty = (block: SectionBlock): boolean => {
  const keys = CONTENT_KEYS[block.blockType]
  if (keys) return !keys.some((key) => hasValue(block[key]))
  return !Object.entries(block).some(([key, value]) => !META_KEYS.has(key) && hasValue(value))
}

/** Ordered list of the sections to show for a property. */
export const resolveSections = (
  project: WithSections,
  propertyType: WithSections,
): ResolvedSection[] => {
  const own = new Map<string, SectionBlock>()
  for (const block of project?.sections || []) {
    // Only the first block of each type counts (the admin allows one per type)
    if (block?.blockType && !own.has(block.blockType)) own.set(block.blockType, block)
  }

  const result: ResolvedSection[] = []
  const seen = new Set<string>()
  for (const tpl of propertyType?.sections || []) {
    if (!tpl?.blockType || seen.has(tpl.blockType)) continue
    seen.add(tpl.blockType)
    if (tpl.enabled === false) continue

    const mine = own.get(tpl.blockType)
    if (mine && !isSectionEmpty(mine)) {
      if (mine.enabled === false) continue
      result.push({ type: tpl.blockType, data: mine, source: 'project' })
    } else {
      result.push({ type: tpl.blockType, data: tpl, source: 'template' })
    }
  }
  return result
}

/** Project block types that the template does not have (they will not be shown). */
export const sectionsNotInTemplate = (
  project: WithSections,
  propertyType: WithSections,
): string[] => {
  const inTemplate = new Set((propertyType?.sections || []).map((b) => b.blockType))
  return [
    ...new Set(
      (project?.sections || []).map((b) => b.blockType).filter((type) => !inTemplate.has(type)),
    ),
  ]
}
