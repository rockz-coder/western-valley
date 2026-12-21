'use client'

import type { JSONFieldClientComponent } from 'payload'

import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { FieldError, toast, useField, useFormFields, useLocale } from '@payloadcms/ui'
import React, { useCallback, useMemo, useState } from 'react'

import { type BaseType, ROAD_BASE_TYPE } from '@/lib/property/constants'
import {
  type CategoryDefaults,
  type Cell,
  type Locale,
  MAX_COLUMNS,
  MAX_ROWS,
  type PropertySection,
  type Row,
  type Tab,
  countSection,
  formatTaka,
  normalizeSection,
  numberCells,
  resolveCell,
} from '@/lib/property/section'

import { useCategories, usePropertyTypes } from '../propertyAdminApi'
import '../ButtonGroupField/index.scss'
import { EditPanel } from './EditPanel'
import {
  type CellRef,
  addRowAfter,
  addTab,
  cellsLostBySetColumns,
  clearCell,
  findCell,
  moveOrSwap,
  moveTab,
  nextEmptyCell,
  placeInCell,
  removeRow,
  removeTab,
  setColumns,
  setOverrides,
  toggleRoadRow,
  updateTab,
} from './ops'
import './index.scss'

/* ------------------------------------------------------------------ */
/* Drag data                                                           */
/* ------------------------------------------------------------------ */

type DragData =
  | { type: 'chip'; categoryId: string; label: string }
  | { type: 'road'; label: string }
  | { type: 'cell'; ref: CellRef; label: string }

type DropData = { ref: CellRef }

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

const Chip: React.FC<{
  id: string
  data: DragData
  title: string
  sub?: string
  road?: boolean
  onAdd: () => void
}> = ({ id, data, title, sub, road, onAdd }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id, data })
  return (
    <div
      className={`ge-psb-chip${road ? ' ge-psb-chip--road' : ''}${isDragging ? ' is-dragging' : ''}`}
    >
      <div
        className="ge-psb-chip__drag"
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        title="Drag into a cell"
      >
        <span className="ge-psb-chip__title">{title}</span>
        {sub && <span className="ge-psb-chip__sub">{sub}</span>}
      </div>
      <button
        aria-label={`Add ${title} to the next empty cell`}
        className="ge-psb-chip__add"
        onClick={onAdd}
        title="Add to the next empty cell"
        type="button"
      >
        +
      </button>
    </div>
  )
}

const CellView: React.FC<{
  cell: Cell
  refInfo: CellRef
  label?: string
  categories: Map<string, CategoryDefaults>
  /** false while the chips are still loading (then "missing" is not known yet) */
  categoriesReady: boolean
  locale: Locale
  onEdit: () => void
  onRemove: () => void
}> = ({ cell, refInfo, label, categories, categoriesReady, locale, onEdit, onRemove }) => {
  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `drop:${cell.id}`,
    data: { ref: refInfo } satisfies DropData,
  })
  const {
    setNodeRef: setDragRef,
    listeners,
    attributes,
    isDragging,
  } = useDraggable({
    id: `cell:${cell.id}`,
    data: { type: 'cell', ref: refInfo, label: label || 'Road' } satisfies DragData,
    disabled: cell.kind === 'empty',
  })

  if (cell.kind === 'empty') {
    return (
      <div className={`ge-psb-cell ge-psb-cell--empty${isOver ? ' is-over' : ''}`} ref={setDropRef}>
        <span>Drop here</span>
      </div>
    )
  }

  if (cell.kind === 'road') {
    return (
      <div className={`ge-psb-cell ge-psb-cell--road${isOver ? ' is-over' : ''}`} ref={setDropRef}>
        <div className="ge-psb-cell__body" ref={setDragRef} {...listeners} {...attributes}>
          <span className="ge-psb-cell__road">ROAD</span>
        </div>
        <div className="ge-psb-cell__actions">
          <button className="ge-psb-cell__btn" onClick={onRemove} type="button">
            Remove
          </button>
        </div>
      </div>
    )
  }

  const r = resolveCell(cell, categories, locale)
  return (
    <div
      className={`ge-psb-cell ge-psb-cell--box ge-psb-cell--${r.status}${isOver ? ' is-over' : ''}${
        categoriesReady && r.missingCategory ? ' is-missing' : ''
      }${isDragging ? ' is-dragging' : ''}`}
      ref={setDropRef}
      title={`${label} · ${r.title} · ${r.status}${r.customized ? ' · customized' : ''}`}
    >
      <div className="ge-psb-cell__body" ref={setDragRef} {...listeners} {...attributes}>
        {r.customized && (
          <span className="ge-psb-cell__custom" title="This box has its own values" />
        )}
        {r.cornerPremium && <span className="ge-psb-cell__corner" title="Corner premium" />}
        <span className="ge-psb-cell__num">{label}</span>
        <span className="ge-psb-cell__title">
          {!categoriesReady ? '…' : r.missingCategory ? 'Missing category' : r.title}
        </span>
      </div>
      <div className="ge-psb-cell__actions">
        <button className="ge-psb-cell__btn" onClick={onEdit} type="button">
          Edit
        </button>
        <button className="ge-psb-cell__btn" onClick={onRemove} type="button">
          Remove
        </button>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

/**
 * Goldeneye: Property Section builder (custom admin field for the `propertySection` JSON).
 * Left: tabs (blocks) and the plot grid. Right: category chips to drag in.
 */
export const PropertySectionBuilder: JSONFieldClientComponent = (props) => {
  const { field, path: pathFromProps, readOnly } = props
  const path = pathFromProps ?? field.name
  const { value, setValue, showError } = useField<PropertySection>({ path })
  const section = useMemo(() => normalizeSection(value), [value])
  const locale = ((useLocale()?.code as Locale) || 'en') as Locale

  /* ---- property type → base type ---- */
  const typeValue = useFormFields(([fields]) => fields.propertyType?.value)
  const typeId =
    typeValue && typeof typeValue === 'object' ? (typeValue as { id: unknown }).id : typeValue
  const { data: types, loading: typesLoading } = usePropertyTypes()
  const baseType: BaseType | null =
    (types.find((t) => String(t.id) === String(typeId))?.baseType as BaseType) ?? null
  const isLand = baseType === ROAD_BASE_TYPE

  /* ---- categories (chips) ---- */
  const { data: categoryList, loading: catLoading, error: catError } = useCategories(baseType)
  const categories = useMemo(
    () => new Map<string, CategoryDefaults>(categoryList.map((c) => [c.id, c])),
    [categoryList],
  )

  /* ---- ui state ---- */
  const [activeTabId, setActiveTabId] = useState<string | null>(null)
  const [editing, setEditing] = useState<CellRef | null>(null)
  const [dragging, setDragging] = useState<DragData | null>(null)
  const activeTab: Tab | undefined =
    section.tabs.find((t) => t.id === activeTabId) || section.tabs[0]

  const commit = useCallback(
    (next: PropertySection) => {
      if (!readOnly) setValue(next)
    },
    [readOnly, setValue],
  )

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor),
  )

  const labels = useMemo(
    () => (activeTab ? numberCells(activeTab) : new Map<string, string>()),
    [activeTab],
  )
  const counts = useMemo(() => countSection(section, categories), [section, categories])

  /* ---- actions ---- */
  const placeNext = (content: { kind: 'box'; categoryId: string } | { kind: 'road' }) => {
    if (!activeTab) return
    const target = nextEmptyCell(activeTab)
    if (!target) {
      toast.error(`No empty cell in "${activeTab.name}". Add a row or more columns first.`)
      return
    }
    commit(placeInCell(section, target, content))
  }

  const onDragStart = (e: DragStartEvent) =>
    setDragging((e.active.data.current as DragData) || null)

  const onDragEnd = (e: DragEndEvent) => {
    setDragging(null)
    const from = e.active.data.current as DragData | undefined
    const to = e.over?.data.current as DropData | undefined
    if (!from || !to) return
    if (from.type === 'chip')
      commit(placeInCell(section, to.ref, { kind: 'box', categoryId: from.categoryId }))
    else if (from.type === 'road') commit(placeInCell(section, to.ref, { kind: 'road' }))
    else if (from.type === 'cell') commit(moveOrSwap(section, from.ref, to.ref))
  }

  const confirmLoss = (what: string, n: number) =>
    n === 0 || window.confirm(`${what} will remove ${n} box(es)/road(s). Continue?`)

  const rowContent = (row: Row) => row.cells.filter((c) => c.kind !== 'empty').length

  /* ---- no type selected ---- */
  if (!typeId) {
    return (
      <div className="ge-psb-empty">
        <strong>Select a Property Type first.</strong>
        <p>
          Go to the Details tab and choose a Property Type. Its base type decides which chips you
          can use here.
        </p>
      </div>
    )
  }

  if (typesLoading && !baseType) return <div className="ge-psb-empty">Loading…</div>

  const editingCell = editing ? findCell(section, editing) : undefined

  return (
    <div className="ge-psb">
      <FieldError path={path} showError={showError} />
      <DndContext
        onDragCancel={() => setDragging(null)}
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        sensors={sensors}
      >
        <div className="ge-psb__layout">
          {/* ================= LEFT: tabs + grid ================= */}
          <div className="ge-psb__main">
            <div className="ge-psb-tabs" role="tablist">
              {section.tabs.map((tab) => (
                <button
                  aria-selected={tab.id === activeTab?.id}
                  className={`ge-psb-tabs__tab${tab.id === activeTab?.id ? ' is-active' : ''}`}
                  key={tab.id}
                  onClick={() => setActiveTabId(tab.id)}
                  role="tab"
                  type="button"
                >
                  {tab.name || 'Untitled'}
                </button>
              ))}
              <button
                className="ge-psb-tabs__add"
                disabled={readOnly}
                onClick={() => {
                  const { section: next, tabId } = addTab(section)
                  commit(next)
                  setActiveTabId(tabId)
                }}
                type="button"
              >
                + Add tab
              </button>
            </div>

            {!activeTab ? (
              <div className="ge-psb-empty">
                <strong>No tabs yet.</strong>
                <p>
                  Click “+ Add tab” to add your first block (for example “Block A” or “Building 1”).
                </p>
              </div>
            ) : (
              <>
                {/* tab settings */}
                <div className="ge-psb-tabbar">
                  <label>
                    Tab name
                    <input
                      onChange={(e) =>
                        commit(updateTab(section, activeTab.id, { name: e.target.value }))
                      }
                      value={activeTab.name}
                    />
                  </label>
                  <label className="ge-psb-tabbar__prefix">
                    Number prefix
                    <input
                      maxLength={4}
                      onChange={(e) =>
                        commit(
                          updateTab(section, activeTab.id, {
                            prefix: e.target.value.trim() || undefined,
                          }),
                        )
                      }
                      placeholder="none"
                      value={activeTab.prefix || ''}
                    />
                  </label>
                  <div className="ge-psb-tabbar__actions">
                    <button
                      className="ge-psb-btn ge-psb-btn--ghost"
                      disabled={section.tabs[0]?.id === activeTab.id}
                      onClick={() => commit(moveTab(section, activeTab.id, -1))}
                      title="Move tab left"
                      type="button"
                    >
                      ←
                    </button>
                    <button
                      className="ge-psb-btn ge-psb-btn--ghost"
                      disabled={section.tabs[section.tabs.length - 1]?.id === activeTab.id}
                      onClick={() => commit(moveTab(section, activeTab.id, 1))}
                      title="Move tab right"
                      type="button"
                    >
                      →
                    </button>
                    <button
                      className="ge-psb-btn ge-psb-btn--danger"
                      onClick={() => {
                        const n = activeTab.rows.reduce(
                          (s, r) => s + rowContent(r) + (r.isRoad ? 1 : 0),
                          0,
                        )
                        if (
                          !window.confirm(
                            `Remove tab "${activeTab.name}"${n ? ` and its ${n} item(s)` : ''}?`,
                          )
                        )
                          return
                        commit(removeTab(section, activeTab.id))
                        setActiveTabId(null)
                      }}
                      type="button"
                    >
                      Remove tab
                    </button>
                  </div>
                </div>

                {/* grid */}
                <div className="ge-psb-grid">
                  {activeTab.rows.map((row, rowIndex) => (
                    <div className={`ge-psb-row${row.isRoad ? ' is-road' : ''}`} key={row.id}>
                      <div className="ge-psb-row__controls">
                        <span className="ge-psb-row__label">Row {rowIndex + 1}</span>
                        {!row.isRoad && (
                          <label>
                            Columns
                            <select
                              onChange={(e) => {
                                const n = Number(e.target.value)
                                if (!confirmLoss('Fewer columns', cellsLostBySetColumns(row, n)))
                                  return
                                commit(setColumns(section, activeTab.id, row.id, n))
                              }}
                              value={row.columns}
                            >
                              {Array.from({ length: MAX_COLUMNS }, (_, i) => i + 1).map((n) => (
                                <option key={n} value={n}>
                                  {n}
                                </option>
                              ))}
                            </select>
                          </label>
                        )}
                        <span style={{ flex: 1 }} />
                        <button
                          className="ge-psb-btn ge-psb-btn--ghost"
                          disabled={activeTab.rows.length >= MAX_ROWS}
                          onClick={() => commit(addRowAfter(section, activeTab.id, row.id))}
                          title={
                            activeTab.rows.length >= MAX_ROWS
                              ? `Maximum ${MAX_ROWS} rows`
                              : 'Add a row below'
                          }
                          type="button"
                        >
                          + Add row
                        </button>
                        {isLand && (
                          <button
                            className="ge-psb-btn ge-psb-btn--ghost"
                            onClick={() => {
                              if (
                                !row.isRoad &&
                                !confirmLoss('Making this row a road', rowContent(row))
                              )
                                return
                              commit(toggleRoadRow(section, activeTab.id, row.id))
                            }}
                            type="button"
                          >
                            {row.isRoad ? 'Make normal row' : 'Make this row a road'}
                          </button>
                        )}
                        <button
                          className="ge-psb-btn ge-psb-btn--danger"
                          disabled={activeTab.rows.length <= 1}
                          onClick={() => {
                            if (!confirmLoss('Removing this row', rowContent(row))) return
                            commit(removeRow(section, activeTab.id, row.id))
                          }}
                          title={
                            activeTab.rows.length <= 1
                              ? 'A tab needs at least one row'
                              : 'Remove this row'
                          }
                          type="button"
                        >
                          Remove row
                        </button>
                      </div>

                      {row.isRoad ? (
                        <div className="ge-psb-roadrow">ROAD</div>
                      ) : (
                        <div
                          className="ge-psb-cells"
                          style={{ gridTemplateColumns: `repeat(${row.columns}, minmax(0, 1fr))` }}
                        >
                          {row.cells.map((cell) => {
                            const ref: CellRef = {
                              tabId: activeTab.id,
                              rowId: row.id,
                              cellId: cell.id,
                            }
                            return (
                              <CellView
                                categories={categories}
                                categoriesReady={!catLoading}
                                cell={cell}
                                key={cell.id}
                                label={labels.get(cell.id)}
                                locale={locale}
                                onEdit={() => setEditing(ref)}
                                onRemove={() => commit(clearCell(section, ref))}
                                refInfo={ref}
                              />
                            )
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="ge-psb-legend">
                  <span>
                    <i className="ge-psb-dot ge-psb-dot--available" />
                    Available
                  </span>
                  <span>
                    <i className="ge-psb-dot ge-psb-dot--reserved" />
                    Reserved
                  </span>
                  <span>
                    <i className="ge-psb-dot ge-psb-dot--sold" />
                    Sold
                  </span>
                  <span>
                    <i className="ge-psb-dot ge-psb-dot--custom" />
                    Customized
                  </span>
                  {isLand && (
                    <span>
                      <i className="ge-psb-dot ge-psb-dot--corner" />
                      Corner premium
                    </span>
                  )}
                </div>
              </>
            )}

            {/* summary (all tabs) */}
            <div className="ge-psb-summary" aria-live="polite">
              <div>
                <span>Total boxes</span>
                <strong>{counts.totalCount}</strong>
              </div>
              <div>
                <span>Available</span>
                <strong className="is-available">{counts.availableCount}</strong>
              </div>
              <div>
                <span>Reserved</span>
                <strong className="is-reserved">{counts.reservedCount}</strong>
              </div>
              <div>
                <span>Sold</span>
                <strong className="is-sold">{counts.soldCount}</strong>
              </div>
              <div>
                <span>Lowest price (available)</span>
                <strong>{formatTaka(counts.minPrice)}</strong>
              </div>
            </div>
          </div>

          {/* ================= RIGHT: chips ================= */}
          <aside className="ge-psb__side">
            <div className="ge-psb-side__inner">
              <h4>
                Chips <span>({baseType})</span>
              </h4>
              <p className="ge-psb-side__hint">
                Drag a chip into a cell, or click <b>+</b> to fill the next empty cell
                {activeTab ? ` of “${activeTab.name}”` : ''}.
              </p>
              {catLoading && <p>Loading chips…</p>}
              {catError && <p className="ge-psb-error">Could not load chips: {catError}</p>}
              {!catLoading && !catError && categoryList.length === 0 && (
                <p className="ge-psb-side__hint">
                  No {baseType} categories yet. Create them under{' '}
                  <b>Properties → Property Categories</b>.
                </p>
              )}
              <div className="ge-psb-chips">
                {categoryList.map((cat) => (
                  <Chip
                    data={{ type: 'chip', categoryId: cat.id, label: cat.chipLabel || cat.title }}
                    id={`chip:${cat.id}`}
                    key={cat.id}
                    onAdd={() => placeNext({ kind: 'box', categoryId: cat.id })}
                    sub={formatTaka(cat.price)}
                    title={cat.chipLabel || cat.title}
                  />
                ))}
                {isLand && (
                  <Chip
                    data={{ type: 'road', label: 'Road' }}
                    id="chip:road"
                    onAdd={() => placeNext({ kind: 'road' })}
                    road
                    sub="one cell"
                    title="Road"
                  />
                )}
              </div>
              {!activeTab && section.tabs.length === 0 && (
                <p className="ge-psb-side__hint">Add a tab first.</p>
              )}
            </div>
          </aside>
        </div>

        <DragOverlay dropAnimation={null}>
          {dragging ? <div className="ge-psb-overlay">{dragging.label}</div> : null}
        </DragOverlay>
      </DndContext>

      {editing && editingCell?.kind === 'box' && (
        <EditPanel
          category={
            editingCell.categoryId ? categories.get(String(editingCell.categoryId)) : undefined
          }
          isLand={isLand}
          label={labels.get(editingCell.id) || ''}
          onClose={() => setEditing(null)}
          onSave={(overrides) => {
            commit(setOverrides(section, editing, overrides))
            setEditing(null)
          }}
          overrides={editingCell.overrides}
        />
      )}
    </div>
  )
}
