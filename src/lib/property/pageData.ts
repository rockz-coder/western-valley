import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Project, PropertyType } from '@/payload-types'

import { type ResolvedSection, resolveSections } from '../resolveSections'

import { type BaseType, LEAD_FORM_TITLES, type PlotStatus } from './constants'
import {
  type CategoryDefaults,
  type Locale,
  normalizeSection,
  numberCells,
  resolveCell,
  usedCategoryIds,
} from './section'

/* Goldeneye: loads one property for the front end and turns its plot grid into plain data. */

export type PlotCell =
  | { id: string; kind: 'empty' }
  | { id: string; kind: 'road' }
  | {
      id: string
      kind: 'box'
      label: string
      categoryId: string
      title: string
      chipLabel: string
      size: number | null
      facing: string
      roadFt: number | null
      price: number | null
      cornerPremium: boolean
      status: PlotStatus
    }

export type PlotRow = { id: string; isRoad: boolean; cells: PlotCell[] }
export type PlotTab = { id: string; name: string; maxColumns: number; rows: PlotRow[] }

export type ProjectPageData = {
  project: Project
  baseType: BaseType | null
  plotTabs: PlotTab[]
  /** page sections after "Price & instalments", template order, project overrides applied */
  sections: ResolvedSection[]
  /** category id → available boxes (for "Available now" in Plot layouts) */
  availableByCategory: Record<string, number>
}

const findProject = cache(async (slug: string, draft: boolean, locale: Locale) => {
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'projects',
    draft,
    limit: 1,
    // depth 2: the template (propertyType) AND the images inside its sections
    depth: 2,
    locale, // Pushpodhara: Bangla page → Bangla texts (fallback English)
    overrideAccess: draft,
    pagination: false,
    where: { slug: { equals: slug } },
  })
  return result.docs[0] || null
})

export const getProjectPageData = cache(
  async (slug: string, draft: boolean, locale: Locale = 'en'): Promise<ProjectPageData | null> => {
    const project = await findProject(slug, draft, locale)
    if (!project) return null

    const payload = await getPayload({ config: configPromise })
    const section = normalizeSection(project.propertySection)
    const ids = usedCategoryIds(section)

    let categories: CategoryDefaults[] = []
    if (ids.length) {
      const found = await payload.find({
        collection: 'property-categories',
        where: { id: { in: ids } },
        depth: 0,
        limit: ids.length,
        locale,
        pagination: false,
      })
      categories = found.docs.map((doc) => ({
        id: String(doc.id),
        title: doc.title,
        chipLabel: doc.chipLabel,
        sizeSq: doc.sizeSq,
        facing: doc.facing,
        roadFt: doc.roadFt,
        price: doc.price,
        cornerPremium: doc.cornerPremium,
        status: doc.status as PlotStatus,
      }))
    }
    const byId = new Map(categories.map((c) => [c.id, c]))

    const plotTabs: PlotTab[] = section.tabs.map((tab) => {
      const labels = numberCells(tab)
      return {
        id: tab.id,
        name: tab.name,
        maxColumns: Math.max(1, ...tab.rows.filter((r) => !r.isRoad).map((r) => r.columns)),
        rows: tab.rows.map((row) => ({
          id: row.id,
          isRoad: row.isRoad,
          cells: row.isRoad
            ? []
            : row.cells.map((cell): PlotCell => {
                if (cell.kind === 'empty') return { id: cell.id, kind: 'empty' }
                if (cell.kind === 'road') return { id: cell.id, kind: 'road' }
                const r = resolveCell(cell, byId, locale)
                if (r.missingCategory) return { id: cell.id, kind: 'empty' }
                return {
                  id: cell.id,
                  kind: 'box',
                  label: labels.get(cell.id) || '',
                  categoryId: String(cell.categoryId),
                  title: r.title,
                  chipLabel: r.chipLabel,
                  size: r.size,
                  facing: r.facing,
                  roadFt: r.roadFt,
                  price: r.price,
                  cornerPremium: r.cornerPremium,
                  status: r.status,
                }
              }),
        })),
      }
    })

    const type = project.propertyType
    const baseType = type && typeof type === 'object' ? (type.baseType as BaseType) : null

    // Pushpo: every category in the grid gets an entry (0 = all sold), so the layouts
    // section can hide sizes this building does not have.
    const availableByCategory: Record<string, number> = {}
    for (const tab of plotTabs)
      for (const row of tab.rows)
        for (const cell of row.cells)
          if (cell.kind === 'box')
            availableByCategory[cell.categoryId] =
              (availableByCategory[cell.categoryId] || 0) + (cell.status === 'available' ? 1 : 0)

    const sections = resolveSections(
      project as never,
      (type && typeof type === 'object' ? (type as PropertyType) : null) as never,
    )

    return { project, baseType, plotTabs, sections, availableByCategory }
  },
)

/** Published property slugs (for static pages at build time). */
export const getPublishedProjectSlugs = async (): Promise<string[]> => {
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'projects',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: { slug: true },
  })
  return result.docs.map((doc) => doc.slug).filter((slug): slug is string => Boolean(slug))
}

/** Other published properties for "You may also like" (same base type first). */
export const getRelatedProjects = cache(
  async (
    currentId: number | string,
    baseType: BaseType | null,
    limit: number,
    locale: Locale = 'en',
  ) => {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'projects',
      draft: false,
      depth: 1,
      limit: 24,
      locale,
      overrideAccess: false,
      pagination: false,
      sort: '-updatedAt',
      where: { id: { not_equals: currentId } },
      select: {
        title: true,
        slug: true,
        location: true,
        startingPrice: true,
        featuredImage: true,
        propertyType: true,
      },
    })
    const same = (doc: Pick<Project, 'propertyType'>) =>
      typeof doc.propertyType === 'object' && doc.propertyType?.baseType === baseType ? 0 : 1
    return [...result.docs]
      .sort((a, b) => same(a) - same(b))
      .slice(0, Math.max(1, limit))
      .map((doc) => ({
        id: doc.id,
        title: doc.title,
        slug: doc.slug || '',
        location: doc.location,
        startingPrice: doc.startingPrice,
        image: doc.featuredImage,
      }))
  },
)


/** IDs of the property page forms (missing ones are null → that form is hidden). */
export const getLeadFormIds = cache(async () => {
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'forms',
    depth: 0,
    limit: 10,
    pagination: false,
    where: { title: { in: Object.values(LEAD_FORM_TITLES) } },
    select: { title: true },
  })
  const byTitle = new Map(result.docs.map((f) => [f.title, f.id]))
  return {
    enquiry: byTitle.get(LEAD_FORM_TITLES.enquiry) ?? null,
    hold: byTitle.get(LEAD_FORM_TITLES.hold) ?? null,
    brochure: byTitle.get(LEAD_FORM_TITLES.brochure) ?? null,
  }
})
