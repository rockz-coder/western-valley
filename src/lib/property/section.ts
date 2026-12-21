/**
 * Goldeneye: Property Section (plot grid) — shared types and pure helpers.
 * Used by the admin builder, the Properties collection hooks and (later) the front end,
 * so numbering and value rules are the same everywhere.
 * No React and no Payload imports here: only plain TypeScript.
 */
import { type BaseType, PLOT_STATUSES, type PlotStatus, ROAD_BASE_TYPE } from './constants'

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export const MIN_ROWS = 1
export const MAX_ROWS = 6
export const MIN_COLUMNS = 1
export const MAX_COLUMNS = 6

export type LocalizedText = { en?: string; bn?: string }

/** Values a single box can change. Only changed values are stored. */
export type CellOverrides = {
  title?: LocalizedText
  size?: number
  facing?: LocalizedText
  roadFt?: number
  price?: number
  cornerPremium?: boolean
  status?: PlotStatus
}

export type CellKind = 'box' | 'road' | 'empty'

export type Cell = {
  id: string
  kind: CellKind
  /** ID of a document in `property-categories` (boxes only) */
  categoryId?: string
  overrides?: CellOverrides
}

export type Row = {
  id: string
  /** 1 to 6 */
  columns: number
  /** true = the whole row is a road */
  isRoad: boolean
  /** always `columns` long */
  cells: Cell[]
}

export type Tab = {
  id: string
  /** e.g. "Block A" */
  name: string
  /** e.g. "A" → box numbers "A-01" */
  prefix?: string
  rows: Row[]
}

export type PropertySection = { tabs: Tab[] }

/** The category values a box falls back to. Title/facing are already in the wanted locale. */
export type CategoryDefaults = {
  id: string
  title?: string | null
  chipLabel?: string | null
  sizeSq?: number | null
  facing?: string | null
  roadFt?: number | null
  price?: number | null
  cornerPremium?: boolean | null
  status?: PlotStatus | null
}

export type ResolvedCell = {
  title: string
  chipLabel: string
  size: number | null
  facing: string
  roadFt: number | null
  price: number | null
  cornerPremium: boolean
  status: PlotStatus
  /** true when the box has at least one own (override) value */
  customized: boolean
  /** true when the category was deleted or is missing */
  missingCategory: boolean
}

export type Locale = 'en' | 'bn'

/* ------------------------------------------------------------------ */
/* Creating things                                                     */
/* ------------------------------------------------------------------ */

/** Short random id (good enough for rows/cells inside one document). */
export const newId = (): string =>
  Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4)

export const emptyCell = (): Cell => ({ id: newId(), kind: 'empty' })

export const emptyRow = (columns = 6): Row => ({
  id: newId(),
  columns,
  isRoad: false,
  cells: Array.from({ length: columns }, emptyCell),
})

export const emptyTab = (name: string, prefix?: string): Tab => ({
  id: newId(),
  name,
  ...(prefix ? { prefix } : {}),
  rows: [emptyRow()],
})

export const emptySection = (): PropertySection => ({ tabs: [] })

/** Turns anything (null, old data, wrong shape) into a safe PropertySection. */
export const normalizeSection = (value: unknown): PropertySection => {
  if (!value || typeof value !== 'object' || !Array.isArray((value as PropertySection).tabs)) {
    return emptySection()
  }
  return value as PropertySection
}

/* ------------------------------------------------------------------ */
/* Numbering                                                           */
/* ------------------------------------------------------------------ */

/**
 * Numbers the boxes of one tab: 01, 02, 03 … left to right, row after row.
 * Roads, road rows and empty cells get no number. Numbering restarts in each tab.
 * With a prefix the number becomes "A-03".
 * Returns a map: cell id → label.
 */
export const numberCells = (tab: Tab): Map<string, string> => {
  const labels = new Map<string, string>()
  let n = 0
  for (const row of tab.rows) {
    if (row.isRoad) continue
    for (const cell of row.cells) {
      if (cell.kind !== 'box') continue
      n += 1
      const num = String(n).padStart(2, '0')
      labels.set(cell.id, tab.prefix ? `${tab.prefix}-${num}` : num)
    }
  }
  return labels
}

/* ------------------------------------------------------------------ */
/* Resolving values (override → category default)                      */
/* ------------------------------------------------------------------ */

const pickText = (text: LocalizedText | undefined, locale: Locale): string | undefined => {
  if (!text) return undefined
  return text[locale] || text.en || undefined
}

export const hasOverrides = (overrides?: CellOverrides): boolean =>
  !!overrides &&
  Object.values(overrides).some((v) => {
    if (v === undefined || v === null) return false
    if (typeof v === 'object') return Object.values(v).some((t) => t !== undefined && t !== '')
    return true
  })

/**
 * Final values of a box: its own (override) value if set, otherwise the category value.
 * `categories` can be an array or a map by id.
 */
export const resolveCell = (
  cell: Cell,
  categories: CategoryDefaults[] | Map<string, CategoryDefaults>,
  locale: Locale = 'en',
): ResolvedCell => {
  const byId =
    categories instanceof Map ? categories : new Map(categories.map((c) => [String(c.id), c]))
  const cat = cell.categoryId ? byId.get(String(cell.categoryId)) : undefined
  const o = cell.overrides || {}
  const title = pickText(o.title, locale) ?? cat?.title ?? ''

  return {
    title,
    chipLabel: cat?.chipLabel || title,
    size: o.size ?? cat?.sizeSq ?? null,
    facing: pickText(o.facing, locale) ?? cat?.facing ?? '',
    roadFt: o.roadFt ?? cat?.roadFt ?? null,
    price: o.price ?? cat?.price ?? null,
    cornerPremium: o.cornerPremium ?? cat?.cornerPremium ?? false,
    status: o.status ?? cat?.status ?? 'available',
    customized: hasOverrides(cell.overrides),
    missingCategory: cell.kind === 'box' && !cat,
  }
}

/* ------------------------------------------------------------------ */
/* Counting                                                            */
/* ------------------------------------------------------------------ */

export type SectionCounts = {
  totalCount: number
  availableCount: number
  reservedCount: number
  soldCount: number
  /** lowest price of the AVAILABLE boxes (null when none) */
  minPrice: number | null
}

export const countSection = (
  section: PropertySection,
  categories: CategoryDefaults[] | Map<string, CategoryDefaults>,
): SectionCounts => {
  const byId =
    categories instanceof Map ? categories : new Map(categories.map((c) => [String(c.id), c]))
  const counts: SectionCounts = {
    totalCount: 0,
    availableCount: 0,
    reservedCount: 0,
    soldCount: 0,
    minPrice: null,
  }
  for (const tab of section.tabs) {
    for (const row of tab.rows) {
      if (row.isRoad) continue
      for (const cell of row.cells) {
        if (cell.kind !== 'box') continue
        const r = resolveCell(cell, byId)
        counts.totalCount += 1
        if (r.status === 'available') {
          counts.availableCount += 1
          if (r.price !== null && (counts.minPrice === null || r.price < counts.minPrice)) {
            counts.minPrice = r.price
          }
        } else if (r.status === 'reserved') counts.reservedCount += 1
        else if (r.status === 'sold') counts.soldCount += 1
      }
    }
  }
  return counts
}

/** All category ids used by boxes (to load them in one query). */
export const usedCategoryIds = (section: PropertySection): string[] => {
  const ids = new Set<string>()
  for (const tab of section.tabs)
    for (const row of tab.rows)
      for (const cell of row.cells)
        if (cell.kind === 'box' && cell.categoryId) ids.add(String(cell.categoryId))
  return [...ids]
}

export const countBoxes = (section: PropertySection): number =>
  section.tabs.reduce(
    (sum, tab) =>
      sum +
      tab.rows.reduce(
        (s, row) => s + (row.isRoad ? 0 : row.cells.filter((c) => c.kind === 'box').length),
        0,
      ),
    0,
  )

/** True when there is any box, road cell or road row (used before clearing). */
export const hasContent = (section: PropertySection): boolean =>
  section.tabs.some((tab) =>
    tab.rows.some((row) => row.isRoad || row.cells.some((c) => c.kind !== 'empty')),
  )

/** Keeps tabs and rows but empties every cell and removes roads. */
export const clearContent = (section: PropertySection): PropertySection => ({
  tabs: section.tabs.map((tab) => ({
    ...tab,
    rows: tab.rows.map((row) => ({
      ...row,
      isRoad: false,
      cells: row.cells.map((cell) => ({ id: cell.id, kind: 'empty' as const })),
    })),
  })),
})

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object'
const isNum = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
const isText = (v: unknown) =>
  isObj(v) && Object.entries(v).every(([k, t]) => ['en', 'bn'].includes(k) && typeof t === 'string')

/**
 * Checks the shape and the rules. Returns `true` or an error message (Payload validator style).
 * `baseType` is the base type of the chosen Property Type (roads only allowed for land).
 * When `baseType` is not known (null/undefined) the road rule is skipped.
 */
export const validateSection = (value: unknown, baseType?: BaseType | null): true | string => {
  if (value === null || value === undefined) return true
  if (!isObj(value) || !Array.isArray(value.tabs)) return 'Property Section: wrong data format.'
  const roadsAllowed = !baseType || baseType === ROAD_BASE_TYPE
  const ids = new Set<string>()
  const uniqueId = (id: unknown, where: string): string | null => {
    if (typeof id !== 'string' || !id) return `${where}: missing id.`
    if (ids.has(id)) return `${where}: duplicate id.`
    ids.add(id)
    return null
  }

  for (const [t, tab] of (value.tabs as unknown[]).entries()) {
    const where = `Tab ${t + 1}`
    if (!isObj(tab)) return `${where}: wrong format.`
    const idErr = uniqueId(tab.id, where)
    if (idErr) return idErr
    if (typeof tab.name !== 'string' || !tab.name.trim()) return `${where}: the tab needs a name.`
    if (tab.prefix !== undefined && typeof tab.prefix !== 'string') return `${where}: wrong prefix.`
    if (!Array.isArray(tab.rows)) return `${where}: wrong rows.`
    if (tab.rows.length < MIN_ROWS || tab.rows.length > MAX_ROWS)
      return `"${tab.name}": must have ${MIN_ROWS} to ${MAX_ROWS} rows.`

    for (const [r, row] of (tab.rows as unknown[]).entries()) {
      const rw = `"${tab.name}" row ${r + 1}`
      if (!isObj(row)) return `${rw}: wrong format.`
      const rowIdErr = uniqueId(row.id, rw)
      if (rowIdErr) return rowIdErr
      if (
        !Number.isInteger(row.columns) ||
        (row.columns as number) < MIN_COLUMNS ||
        (row.columns as number) > MAX_COLUMNS
      )
        return `${rw}: columns must be ${MIN_COLUMNS} to ${MAX_COLUMNS}.`
      if (typeof row.isRoad !== 'boolean') return `${rw}: wrong road value.`
      if (row.isRoad && !roadsAllowed) return `${rw}: roads are only allowed for Land.`
      if (!Array.isArray(row.cells) || row.cells.length !== row.columns)
        return `${rw}: number of cells must equal the number of columns.`

      for (const [c, cell] of (row.cells as unknown[]).entries()) {
        const cw = `${rw}, cell ${c + 1}`
        if (!isObj(cell)) return `${cw}: wrong format.`
        const cellIdErr = uniqueId(cell.id, cw)
        if (cellIdErr) return cellIdErr
        if (!['box', 'road', 'empty'].includes(cell.kind as string)) return `${cw}: wrong kind.`
        if (cell.kind === 'road' && !roadsAllowed) return `${cw}: roads are only allowed for Land.`
        if (cell.kind === 'box') {
          if (cell.categoryId === undefined || cell.categoryId === null || cell.categoryId === '')
            return `${cw}: box without a category.`
        }
        if (cell.overrides !== undefined) {
          if (cell.kind !== 'box') return `${cw}: only boxes can have own values.`
          const o = cell.overrides
          if (!isObj(o)) return `${cw}: wrong own values.`
          if (o.title !== undefined && !isText(o.title)) return `${cw}: wrong title.`
          if (o.facing !== undefined && !isText(o.facing)) return `${cw}: wrong facing.`
          for (const key of ['size', 'roadFt', 'price'] as const) {
            if (o[key] !== undefined && (!isNum(o[key]) || (o[key] as number) < 0))
              return `${cw}: ${key} must be a number (0 or more).`
          }
          if (o.cornerPremium !== undefined && typeof o.cornerPremium !== 'boolean')
            return `${cw}: wrong corner value.`
          if (o.status !== undefined && !PLOT_STATUSES.includes(o.status as PlotStatus))
            return `${cw}: wrong status.`
          if (!roadsAllowed && (o.roadFt !== undefined || o.cornerPremium !== undefined))
            return `${cw}: road and corner are only for Land.`
        }
      }
    }
  }
  return true
}

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

/** 13500000 → "৳1.35 Crore", 4000000 → "৳40 Lakh", 95000 → "৳95,000" */
export const formatTaka = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '—'
  if (value >= 10_000_000) return `৳${+(value / 10_000_000).toFixed(2)} Crore`
  if (value >= 100_000) return `৳${+(value / 100_000).toFixed(2)} Lakh`
  return `৳${value.toLocaleString('en-IN')}`
}
