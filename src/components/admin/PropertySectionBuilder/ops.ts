/**
 * Goldeneye: pure editing operations for the Property Section builder.
 * Every function returns a NEW section (nothing is changed in place).
 */
import {
  type Cell,
  type CellOverrides,
  MAX_COLUMNS,
  MAX_ROWS,
  MIN_COLUMNS,
  type PropertySection,
  type Row,
  type Tab,
  emptyCell,
  emptyRow,
  emptyTab,
} from '@/lib/property/section'

export type CellRef = { tabId: string; rowId: string; cellId: string }

const mapTab = (
  section: PropertySection,
  tabId: string,
  fn: (tab: Tab) => Tab,
): PropertySection => ({
  tabs: section.tabs.map((tab) => (tab.id === tabId ? fn(tab) : tab)),
})

const mapRow = (tab: Tab, rowId: string, fn: (row: Row) => Row): Tab => ({
  ...tab,
  rows: tab.rows.map((row) => (row.id === rowId ? fn(row) : row)),
})

const mapCell = (row: Row, cellId: string, fn: (cell: Cell) => Cell): Row => ({
  ...row,
  cells: row.cells.map((cell) => (cell.id === cellId ? fn(cell) : cell)),
})

export const findCell = (section: PropertySection, ref: CellRef): Cell | undefined =>
  section.tabs
    .find((t) => t.id === ref.tabId)
    ?.rows.find((r) => r.id === ref.rowId)
    ?.cells.find((c) => c.id === ref.cellId)

/* ---------------- tabs ---------------- */

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

/** Adds "Block A", "Block B" … (first unused letter). */
export const addTab = (section: PropertySection): { section: PropertySection; tabId: string } => {
  const used = new Set(section.tabs.map((t) => t.prefix))
  const letter = [...LETTERS].find((l) => !used.has(l)) || String(section.tabs.length + 1)
  const tab = emptyTab(`Block ${letter}`, letter)
  return { section: { tabs: [...section.tabs, tab] }, tabId: tab.id }
}

export const updateTab = (
  section: PropertySection,
  tabId: string,
  values: Partial<Pick<Tab, 'name' | 'prefix'>>,
): PropertySection =>
  mapTab(section, tabId, (tab) => {
    const next = { ...tab, ...values }
    if (!next.prefix) delete next.prefix
    return next
  })

export const removeTab = (section: PropertySection, tabId: string): PropertySection => ({
  tabs: section.tabs.filter((t) => t.id !== tabId),
})

export const moveTab = (section: PropertySection, tabId: string, by: -1 | 1): PropertySection => {
  const tabs = [...section.tabs]
  const i = tabs.findIndex((t) => t.id === tabId)
  const j = i + by
  if (i < 0 || j < 0 || j >= tabs.length) return section
  ;[tabs[i], tabs[j]] = [tabs[j], tabs[i]]
  return { tabs }
}

/* ---------------- rows ---------------- */

export const addRowAfter = (
  section: PropertySection,
  tabId: string,
  rowId?: string,
): PropertySection =>
  mapTab(section, tabId, (tab) => {
    if (tab.rows.length >= MAX_ROWS) return tab
    const at = rowId ? tab.rows.findIndex((r) => r.id === rowId) + 1 : tab.rows.length
    const columns = tab.rows[at - 1]?.columns || 6
    const rows = [...tab.rows]
    rows.splice(at, 0, emptyRow(columns))
    return { ...tab, rows }
  })

export const removeRow = (
  section: PropertySection,
  tabId: string,
  rowId: string,
): PropertySection =>
  mapTab(section, tabId, (tab) =>
    tab.rows.length <= 1 ? tab : { ...tab, rows: tab.rows.filter((r) => r.id !== rowId) },
  )

/** Changes the number of columns; extra cells are added empty, removed cells are dropped. */
export const setColumns = (
  section: PropertySection,
  tabId: string,
  rowId: string,
  columns: number,
): PropertySection =>
  mapTab(section, tabId, (tab) =>
    mapRow(tab, rowId, (row) => {
      const n = Math.max(MIN_COLUMNS, Math.min(MAX_COLUMNS, columns))
      const cells =
        n >= row.cells.length
          ? [...row.cells, ...Array.from({ length: n - row.cells.length }, emptyCell)]
          : row.cells.slice(0, n)
      return { ...row, columns: n, cells }
    }),
  )

/** Cells that would be lost when the row gets `columns` columns. */
export const cellsLostBySetColumns = (row: Row, columns: number): number =>
  row.cells.slice(columns).filter((c) => c.kind !== 'empty').length

/** Makes the whole row a road (its cells are emptied), or a normal row again. */
export const toggleRoadRow = (
  section: PropertySection,
  tabId: string,
  rowId: string,
): PropertySection =>
  mapTab(section, tabId, (tab) =>
    mapRow(tab, rowId, (row) => ({
      ...row,
      isRoad: !row.isRoad,
      cells: row.cells.map((c) => ({ id: c.id, kind: 'empty' as const })),
    })),
  )

/* ---------------- cells ---------------- */

/** Puts a category box (or a road) into a cell. Old content and own values are replaced. */
export const placeInCell = (
  section: PropertySection,
  ref: CellRef,
  content: { kind: 'box'; categoryId: string } | { kind: 'road' },
): PropertySection =>
  mapTab(section, ref.tabId, (tab) =>
    mapRow(tab, ref.rowId, (row) =>
      row.isRoad
        ? row
        : mapCell(row, ref.cellId, (cell) =>
            content.kind === 'box'
              ? { id: cell.id, kind: 'box', categoryId: content.categoryId }
              : { id: cell.id, kind: 'road' },
          ),
    ),
  )

export const clearCell = (section: PropertySection, ref: CellRef): PropertySection =>
  mapTab(section, ref.tabId, (tab) =>
    mapRow(tab, ref.rowId, (row) =>
      mapCell(row, ref.cellId, (cell) => ({ id: cell.id, kind: 'empty' })),
    ),
  )

export const setOverrides = (
  section: PropertySection,
  ref: CellRef,
  overrides: CellOverrides | undefined,
): PropertySection =>
  mapTab(section, ref.tabId, (tab) =>
    mapRow(tab, ref.rowId, (row) =>
      mapCell(row, ref.cellId, (cell) => {
        const next: Cell = { ...cell }
        if (overrides && Object.keys(overrides).length) next.overrides = overrides
        else delete next.overrides
        return next
      }),
    ),
  )

/** Moves a cell's content to another cell of the same tab. If the target is not empty, they swap. */
export const moveOrSwap = (
  section: PropertySection,
  from: CellRef,
  to: CellRef,
): PropertySection => {
  if (from.tabId !== to.tabId || from.cellId === to.cellId) return section
  const a = findCell(section, from)
  const b = findCell(section, to)
  if (!a || !b) return section
  return mapTab(section, from.tabId, (tab) => ({
    ...tab,
    rows: tab.rows.map((row) => ({
      ...row,
      cells: row.cells.map((cell) => {
        if (cell.id === a.id) return b
        if (cell.id === b.id) return a
        return cell
      }),
    })),
  }))
}

/** First empty cell of a tab: left to right, row after row (road rows skipped). */
export const nextEmptyCell = (tab: Tab): CellRef | null => {
  for (const row of tab.rows) {
    if (row.isRoad) continue
    const cell = row.cells.find((c) => c.kind === 'empty')
    if (cell) return { tabId: tab.id, rowId: row.id, cellId: cell.id }
  }
  return null
}
