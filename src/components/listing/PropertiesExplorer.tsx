'use client'

import Link from '@/i18n/client' // Pushpodhara: keeps Bangla visitors on /bn pages
import React, { useEffect, useMemo, useState } from 'react'

import { Media } from '@/components/Media'
import type { ListingCard } from '@/lib/property/listingData'
import {
  type BaseType,
  projectStatusLabelsBn,
  type ProjectStatus,
  projectStatusOptions,
  SITE_BASE_TYPE,
} from '@/lib/property/constants'
import { formatTaka } from '@/lib/property/section'
import type { Locale } from '@/i18n'
import { useLocale } from '@/i18n/client'
import { cn } from '@/utilities/ui'

import { readRecent } from './recent'

/*
 * Goldeneye: All properties page — filters (sidebar on desktop, bottom sheet on mobile),
 * active filter chips, Grid / List view, cards and "Load more".
 * Bedrooms and Status only show for Flats (Bedrooms also for Hotel when a hotel has them).
 */

const PAGE_SIZE = 9
const PRICE_STEP = 500_000

const TYPE_LABELS: Record<BaseType, string> = {
  land: 'Land',
  flat: 'Flat',
  hotel: 'Hotel share',
}

const STATUS_STYLE: Record<ProjectStatus, string> = {
  ready: 'bg-ge-ok-bg text-ge-ok',
  construction: 'bg-ge-warn-bg text-ge-warn',
  upcoming: 'bg-white text-ge-ink',
}
const statusLabel = (s: ProjectStatus, locale: Locale = 'en') =>
  locale === 'bn'
    ? projectStatusLabelsBn[s]
    : (projectStatusOptions.find((o) => o.value === s)?.label ?? s)

const EN = {
  types: TYPE_LABELS,
  home: 'Home',
  crumb: 'Land projects',
  breadcrumb: 'Breadcrumb',
  filters: 'Filters',
  clearAll: 'Clear all',
  keyword: 'Keyword',
  keywordPlaceholder: 'Property, area or keyword',
  category: 'Category',
  all: 'All',
  maxPrice: 'Max price',
  any: 'Any',
  bedrooms: 'Bedrooms',
  status: 'Status',
  handoverBy: 'Handover by',
  showResults: (n: number) => `Show ${n} result${n === 1 ? '' : 's'}`,
  closeFilters: 'Close filters',
  removeFilter: (label: string) => `Remove filter ${label}`,
  view: 'View',
  grid: 'Grid',
  list: 'List',
  from: 'From',
  priceOnRequest: 'Price on request',
  details: 'Details',
  handover: 'Handover',
  showing: (a: number, b: number) => `Showing ${a} of ${b}`,
  loadMore: 'Load more',
  clearFilters: 'Clear filters',
  bed: 'bed',
  upTo: (p: string) => `Up to ${p}`,
  by: (y: number) => `By ${y}`,
}

/** Pushpodhara: Bangla labels of the listing page */
const BN: typeof EN = {
  types: { land: 'জমি', flat: 'ফ্ল্যাট', hotel: 'হোটেল শেয়ার' },
  home: 'হোম',
  crumb: 'ভূমি প্রকল্প',
  breadcrumb: 'ব্রেডক্রাম্ব',
  filters: 'ফিল্টার',
  clearAll: 'সব মুছুন',
  keyword: 'খুঁজুন',
  keywordPlaceholder: 'প্রকল্প, এলাকা বা শব্দ',
  category: 'ধরন',
  all: 'সব',
  maxPrice: 'সর্বোচ্চ দাম',
  any: 'যেকোনো',
  bedrooms: 'বেডরুম',
  status: 'অবস্থা',
  handoverBy: 'হস্তান্তর যে বছরের মধ্যে',
  showResults: (n: number) => `${n}টি ফলাফল দেখুন`,
  closeFilters: 'ফিল্টার বন্ধ করুন',
  removeFilter: (label: string) => `ফিল্টার সরান: ${label}`,
  view: 'দেখার ধরন',
  grid: 'গ্রিড',
  list: 'তালিকা',
  from: 'শুরু',
  priceOnRequest: 'দাম জানতে যোগাযোগ করুন',
  details: 'বিস্তারিত',
  handover: 'হস্তান্তর',
  showing: (a: number, b: number) => `${b}টির মধ্যে ${a}টি দেখানো হচ্ছে`,
  loadMore: 'আরও দেখুন',
  clearFilters: 'ফিল্টার মুছুন',
  bed: 'বেড',
  upTo: (p: string) => `${p} পর্যন্ত`,
  by: (y: number) => `${y} সালের মধ্যে`,
}

const useLabels = () => (useLocale() === 'bn' ? BN : EN)

type Filters = {
  q: string
  type: BaseType | null
  maxPrice: number | null
  beds: number
  status: ProjectStatus[]
  year: number | null
}
const EMPTY: Filters = { q: '', type: null, maxPrice: null, beds: 0, status: [], year: null }

const isBaseType = (v: string | null): v is BaseType =>
  v === 'land' || v === 'flat' || v === 'hotel'

type Props = {
  cards: ListingCard[]
  heading?: string | null
  countText?: string | null
  emptyTitle?: string | null
  emptyText?: string | null
  recentHeading?: string | null
  showRecent?: boolean
}

export const PropertiesExplorer: React.FC<Props> = ({
  cards,
  heading,
  countText,
  emptyTitle,
  emptyText,
  recentHeading,
  showRecent,
}) => {
  const t = useLabels()
  const locale = useLocale()
  const [f, setF] = useState<Filters>(EMPTY)
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [shown, setShown] = useState(PAGE_SIZE)
  const [sheet, setSheet] = useState(false)
  const [recent, setRecent] = useState<string[]>([])

  // Links like /projects?type=flat&q=Purbachal open with that filter; recently viewed from storage
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const type = params.get('type')
    const q = params.get('q') || ''
    // ?max=15000000 (budget from the home page search)
    const maxNum = Number(params.get('max'))
    const maxPrice = Number.isFinite(maxNum) && maxNum > 0 ? maxNum : null
    // Pushpodhara: ?status=ready,construction (ready / under development / launching land projects)
    const status = (params.get('status') || '')
      .split(',')
      .filter((s): s is ProjectStatus => ['ready', 'construction', 'upcoming'].includes(s))
    /* eslint-disable react-hooks/set-state-in-effect -- read browser-only values once */
    if (isBaseType(type) || q || maxPrice || status.length)
      setF((prev) => ({ ...prev, type: isBaseType(type) ? type : null, q, maxPrice, status }))
    setRecent(readRecent())
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  // Lock page scroll while the mobile filter sheet is open
  useEffect(() => {
    if (!sheet) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSheet(false)
    // The sheet is for small screens only: close it when the window gets wide
    const wide = window.matchMedia('(min-width: 1024px)')
    const onWide = () => wide.matches && setSheet(false)
    window.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
    }
  }, [sheet])

  const update = (patch: Partial<Filters>) => {
    setF((prev) => ({ ...prev, ...patch }))
    setShown(PAGE_SIZE)
  }

  /* ---------- what the filters can offer ---------- */
  const types = useMemo(
    () =>
      (['land', 'flat', 'hotel'] as BaseType[]).filter((b) => cards.some((c) => c.baseType === b)),
    [cards],
  )
  const priceBounds = useMemo(() => {
    const prices = cards.map((c) => c.minPrice).filter((p): p is number => typeof p === 'number')
    if (prices.length < 2) return null
    const lo = Math.floor(Math.min(...prices) / PRICE_STEP) * PRICE_STEP
    const hi = Math.ceil(Math.max(...prices) / PRICE_STEP) * PRICE_STEP
    return hi > lo ? { lo, hi } : null
  }, [cards])
  const years = useMemo(
    () =>
      [...new Set(cards.map((c) => c.handoverYear).filter((y): y is number => !!y))].sort(
        (a, b) => a - b,
      ),
    [cards],
  )
  // Pushpo: when every property is the same kind (only flats), its filters show without picking a type
  const activeType = f.type ?? (types.length === 1 ? types[0] : null)
  const ofType = cards.filter((c) => c.baseType === activeType)
  const bedOptions = useMemo(() => {
    const set = new Set(ofType.flatMap((c) => c.bedrooms.map((b) => Math.min(b, 4))))
    return [...set].sort((a, b) => a - b)
  }, [ofType])
  const showBeds = (activeType === 'flat' || activeType === 'hotel') && bedOptions.length > 0
  const showStatus = activeType === SITE_BASE_TYPE // Pushpodhara: land projects have a status

  /* ---------- filtering ---------- */
  const results = cards.filter((c) => {
    if (f.q) {
      const text = [c.title, c.location, c.cardLabel].join(' ').toLowerCase()
      if (!text.includes(f.q.trim().toLowerCase())) return false
    }
    if (f.type && c.baseType !== f.type) return false
    if (f.maxPrice !== null && (c.minPrice === null || c.minPrice > f.maxPrice)) return false
    if (showBeds && f.beds) {
      const ok = c.bedrooms.some((b) => (f.beds >= 4 ? b >= 4 : b === f.beds))
      if (!ok) return false
    }
    if (showStatus && f.status.length && (!c.status || !f.status.includes(c.status))) return false
    if (f.year !== null && (!c.handoverYear || c.handoverYear > f.year)) return false
    return true
  })
  const page = results.slice(0, shown)

  /* ---------- active filter chips ---------- */
  const chips: { label: string; remove: () => void }[] = []
  if (f.q) chips.push({ label: `“${f.q}”`, remove: () => update({ q: '' }) })
  if (f.type && types.length > 1)
    chips.push({
      label: t.types[f.type],
      remove: () => update({ type: null, beds: 0, status: [] }),
    })
  if (f.maxPrice !== null)
    chips.push({ label: t.upTo(formatTaka(f.maxPrice)), remove: () => update({ maxPrice: null }) })
  if (showBeds && f.beds)
    chips.push({
      label: `${f.beds >= 4 ? '4+' : f.beds} ${t.bed}`,
      remove: () => update({ beds: 0 }),
    })
  if (showStatus)
    f.status.forEach((s) =>
      chips.push({
        label: statusLabel(s, locale),
        remove: () => update({ status: f.status.filter((x) => x !== s) }),
      }),
    )
  if (f.year !== null) chips.push({ label: t.by(f.year), remove: () => update({ year: null }) })
  const clearAll = () => update(EMPTY)

  const recentCards = showRecent
    ? recent
        .map((slug) => cards.find((c) => c.slug === slug))
        .filter((c): c is ListingCard => !!c)
        .slice(0, 4)
    : []

  /* ---------- filter panel (shared by sidebar and sheet) ---------- */
  const chipClass = (on: boolean) =>
    cn(
      'h-[38px] cursor-pointer rounded-full border px-3.5 text-[13.5px] font-semibold transition-colors',
      on
        ? 'border-ge-ink bg-ge-ink text-white'
        : 'border-ge-line bg-white text-ge-ink hover:border-ge-ink',
    )
  const selectClass =
    'h-11 w-full rounded-xl border border-ge-line bg-white px-2.5 text-sm font-normal text-ge-ink'

  const panel = (
    <>
      <div className="flex items-center justify-between border-b border-ge-line pb-4">
        <h2 className="ge-disp m-0 text-[22px] font-semibold">{t.filters}</h2>
        <div className="flex items-center gap-2">
          <button
            className="cursor-pointer border-0 bg-transparent text-sm font-semibold text-ge-navy underline"
            onClick={clearAll}
            type="button"
          >
            {t.clearAll}
          </button>
          {sheet && (
            <button
              aria-label={t.closeFilters}
              className="grid size-10 cursor-pointer place-items-center rounded-full border border-ge-line bg-white text-xl"
              onClick={() => setSheet(false)}
              type="button"
            >
              ×
            </button>
          )}
        </div>
      </div>

      <label className="mt-[18px] flex h-12 items-center gap-2.5 rounded-[14px] border border-ge-line bg-white px-3.5">
        <svg
          aria-hidden="true"
          fill="none"
          height="16"
          stroke="#67635b"
          strokeWidth="2"
          viewBox="0 0 24 24"
          width="16"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span className="sr-only">{t.keyword}</span>
        <input
          className="min-w-0 flex-1 border-0 bg-transparent text-[14.5px] outline-offset-[6px]"
          onChange={(e) => update({ q: e.target.value })}
          placeholder={t.keywordPlaceholder}
          type="search"
          value={f.q}
        />
      </label>

      {types.length > 1 && (
        <fieldset className="m-0 mt-[22px] border-0 p-0">
          <legend className="mb-2.5 text-[14.5px] font-semibold">{t.category}</legend>
          <div className="flex flex-wrap gap-2">
            <button
              aria-pressed={!f.type}
              className={chipClass(!f.type)}
              onClick={() => update({ type: null, beds: 0, status: [] })}
              type="button"
            >
              {t.all}
            </button>
            {types.map((b) => (
              <button
                aria-pressed={f.type === b}
                className={chipClass(f.type === b)}
                key={b}
                onClick={() => update({ type: f.type === b ? null : b, beds: 0, status: [] })}
                type="button"
              >
                {t.types[b]}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {priceBounds && (
        <div className="mt-[22px]">
          <div className="flex items-baseline justify-between">
            <label className="text-[14.5px] font-semibold" htmlFor="ge-f-price">
              {t.maxPrice}
            </label>
            <span className="font-bold tabular-nums">
              {f.maxPrice === null ? t.any : formatTaka(f.maxPrice)}
            </span>
          </div>
          <input
            className="mt-2 w-full accent-ge-ink"
            id="ge-f-price"
            max={priceBounds.hi}
            min={priceBounds.lo}
            onChange={(e) => {
              const v = Number(e.target.value)
              update({ maxPrice: v >= priceBounds.hi ? null : v })
            }}
            step={PRICE_STEP}
            type="range"
            value={f.maxPrice ?? priceBounds.hi}
          />
          <div className="flex justify-between text-xs text-ge-muted">
            <span>{formatTaka(priceBounds.lo)}</span>
            <span>{formatTaka(priceBounds.hi)}</span>
          </div>
        </div>
      )}

      {showBeds && (
        <fieldset className="m-0 mt-[22px] border-0 p-0">
          <legend className="mb-2.5 text-[14.5px] font-semibold">{t.bedrooms}</legend>
          <div className="grid grid-cols-4 gap-1.5">
            {[0, ...bedOptions].map((b) => (
              <button
                aria-pressed={f.beds === b}
                className={cn(chipClass(f.beds === b), 'h-10 rounded-xl px-0 text-sm')}
                key={b}
                onClick={() => update({ beds: b })}
                type="button"
              >
                {b === 0 ? t.any : b >= 4 ? '4+' : b}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {showStatus && (
        <fieldset className="m-0 mt-[22px] flex flex-col gap-2.5 border-0 p-0">
          <legend className="mb-2.5 text-[14.5px] font-semibold">{t.status}</legend>
          {projectStatusOptions.map((o) => (
            <label className="flex cursor-pointer items-center gap-2.5 text-[14.5px]" key={o.value}>
              <input
                checked={f.status.includes(o.value)}
                className="size-4 accent-ge-ink"
                onChange={() =>
                  update({
                    status: f.status.includes(o.value)
                      ? f.status.filter((x) => x !== o.value)
                      : [...f.status, o.value],
                  })
                }
                type="checkbox"
              />
              <span className="flex-1">{statusLabel(o.value, locale)}</span>
              <span className="text-[13px] tabular-nums text-ge-muted">
                {ofType.filter((c) => c.status === o.value).length}
              </span>
            </label>
          ))}
        </fieldset>
      )}

      {years.length > 0 && (
        <label className="mt-[22px] flex flex-col gap-1.5 text-[14.5px] font-semibold">
          {t.handoverBy}
          <select
            className={selectClass}
            onChange={(e) => update({ year: e.target.value ? Number(e.target.value) : null })}
            value={f.year ?? ''}
          >
            <option value="">{t.any}</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
      )}

      {sheet && (
        <button
          className="sticky bottom-0 mt-[22px] h-14 w-full cursor-pointer rounded-full border-0 bg-ge-ink text-base font-bold text-white"
          onClick={() => setSheet(false)}
          type="button"
        >
          {t.showResults(results.length)}
        </button>
      )}
    </>
  )

  return (
    <>
      {/* Page header: breadcrumb, heading, count, Grid / List */}
      <section className="ge-wrap pb-8 pt-10">
        <nav aria-label={t.breadcrumb} className="text-[13.5px] text-ge-muted">
          <Link className="text-ge-muted no-underline hover:underline" href="/">
            {t.home}
          </Link>{' '}
          <span aria-hidden="true">/</span>{' '}
          {/* Pushpodhara: land wording */}
          <span aria-current="page" className="font-semibold text-ge-ink">
            {t.crumb}
          </span>
        </nav>
        <div className="mt-[18px] flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="ge-disp m-0 text-[46px] font-semibold leading-[.95] md:text-[76px]">
              {heading}
              <span className="text-ge-gold">.</span>
            </h1>
            <p aria-live="polite" className="m-0 mt-3.5 text-[17px] text-ge-muted">
              <strong className="tabular-nums text-ge-ink">{results.length}</strong> {countText}
            </p>
          </div>
          <div
            aria-label={t.view}
            className="inline-flex rounded-full bg-ge-paper-2 p-1"
            role="group"
          >
            {(['grid', 'list'] as const).map((v) => (
              <button
                aria-pressed={view === v}
                className={cn(
                  'h-[38px] cursor-pointer rounded-full border-0 px-4 text-sm font-semibold text-ge-ink',
                  view === v ? 'bg-white' : 'bg-transparent',
                )}
                key={v}
                onClick={() => setView(v)}
                type="button"
              >
                {v === 'grid' ? t.grid : t.list}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Tablet / mobile: sticky Filters button + chips */}
      <div className="ge-wrap sticky top-0 z-30 flex items-center gap-2 overflow-x-auto bg-[rgba(248,247,244,.94)] py-3 backdrop-blur-md lg:hidden">
        <button
          className="inline-flex h-[46px] shrink-0 cursor-pointer items-center gap-2 rounded-full border-0 bg-ge-ink px-[18px] font-semibold text-white"
          onClick={() => setSheet(true)}
          type="button"
        >
          <svg
            aria-hidden="true"
            fill="none"
            height="16"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="16"
          >
            <path d="M4 6h16M7 12h10M10 18h4" />
          </svg>
          {t.filters}
          <span className="grid h-[22px] min-w-[22px] place-items-center rounded-full bg-ge-cta px-1 text-xs text-white">
            {chips.length}
          </span>
        </button>
        {chips.map((c) => (
          <button
            aria-label={t.removeFilter(c.label)}
            className="h-10 shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-[#d9d5cc] bg-white px-3.5 text-[13.5px] font-semibold"
            key={c.label}
            onClick={c.remove}
            type="button"
          >
            {c.label} ×
          </button>
        ))}
      </div>

      <div className="ge-wrap flex items-start gap-8 pb-20 pt-2">
        {sheet && (
          <div
            aria-hidden="true"
            className="fixed inset-0 z-[89] bg-[rgba(22,21,19,.5)] lg:hidden"
            onClick={() => setSheet(false)}
          />
        )}
        <aside
          aria-label={t.filters}
          aria-modal={sheet || undefined}
          className={cn(
            'overflow-auto',
            sheet
              ? 'fixed inset-x-0 bottom-0 z-[90] max-h-[88vh] rounded-t-[26px] bg-ge-paper px-5 pb-5 pt-[22px] shadow-[0_-20px_40px_-20px_rgba(0,0,0,.4)] lg:hidden'
              : 'sticky top-6 hidden max-h-[calc(100vh-48px)] flex-[0_0_300px] rounded-[24px] border border-ge-line bg-[#fcfbf9] p-[22px] lg:block',
          )}
          role={sheet ? 'dialog' : undefined}
        >
          {panel}
        </aside>

        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-6">
          {chips.length > 0 && (
            <div className="hidden min-h-10 flex-wrap items-center gap-2 lg:flex">
              {chips.map((c) => (
                <button
                  aria-label={t.removeFilter(c.label)}
                  className="h-9 cursor-pointer rounded-full border border-[#d9d5cc] bg-white px-3.5 text-[13.5px] font-semibold"
                  key={c.label}
                  onClick={c.remove}
                  type="button"
                >
                  {c.label}{' '}
                  <span aria-hidden="true" className="ml-1 text-ge-muted">
                    ×
                  </span>
                </button>
              ))}
              <button
                className="cursor-pointer border-0 bg-transparent text-sm font-semibold text-ge-navy underline"
                onClick={clearAll}
                type="button"
              >
                {t.clearAll}
              </button>
            </div>
          )}

          {results.length === 0 && (
            <div className="flex flex-col items-center gap-3.5 rounded-[24px] border-[1.5px] border-dashed border-[#d9d5cc] px-8 py-16 text-center">
              <svg
                aria-hidden="true"
                fill="none"
                height="48"
                stroke="#8a6107"
                strokeWidth="1.5"
                viewBox="0 0 24 24"
                width="48"
              >
                <path d="M3 21V9l9-6 9 6v12" />
                <path d="M9 21v-6h6v6" />
              </svg>
              <h3 className="ge-disp m-0 text-[28px] font-semibold">{emptyTitle}</h3>
              {emptyText && <p className="m-0 max-w-[420px] text-ge-muted">{emptyText}</p>}
              <button
                className="ge-btn h-12 rounded-full border-0 bg-ge-ink px-[22px] font-semibold text-white"
                onClick={clearAll}
                type="button"
              >
                {t.clearFilters}
              </button>
            </div>
          )}

          {results.length > 0 && view === 'grid' && (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-[22px]">
              {page.map((c) => (
                <GridCard card={c} key={c.id} />
              ))}
            </div>
          )}

          {results.length > 0 && view === 'list' && (
            <div className="flex flex-col gap-4">
              {page.map((c) => (
                <ListCard card={c} key={c.id} />
              ))}
            </div>
          )}

          {results.length > shown && (
            <div className="mt-2 flex flex-col items-center gap-2.5">
              <p className="m-0 text-sm tabular-nums text-ge-muted">
                {t.showing(page.length, results.length)}
              </p>
              <div className="h-[3px] w-[200px] rounded-full bg-ge-line">
                <div
                  className="h-full rounded-full bg-ge-ink"
                  style={{ width: `${Math.round((page.length / results.length) * 100)}%` }}
                />
              </div>
              <button
                className="ge-btn h-[52px] rounded-full border-[1.5px] border-ge-ink bg-transparent px-7 text-[15px] font-semibold"
                onClick={() => setShown((n) => n + PAGE_SIZE)}
                type="button"
              >
                {t.loadMore}
              </button>
            </div>
          )}
        </div>
      </div>

      {recentCards.length > 0 && (
        <section aria-labelledby="ge-rv-h" className="ge-wrap pb-20">
          <h2 className="ge-disp m-0 mb-5 text-[28px] font-semibold" id="ge-rv-h">
            {recentHeading}
          </h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-3.5">
            {recentCards.map((c) => (
              <Link
                className="ge-lift flex items-center gap-3.5 rounded-[18px] border border-ge-line bg-white p-2.5 text-ge-ink no-underline"
                href={`/projects/${c.slug}`}
                key={c.id}
              >
                <span className="relative block h-16 w-[84px] shrink-0 overflow-hidden rounded-xl bg-ge-navy">
                  {c.image && (
                    <Media fill imgClassName="object-cover" resource={c.image} size="84px" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{c.title}</span>
                  <span className="block truncate text-[13px] text-ge-muted">
                    {[c.cardLabel || c.location, priceText(c, t)].filter(Boolean).join(' · ')}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  )
}

/* ---------- cards ---------- */

const priceText = (c: ListingCard, t: typeof EN) =>
  c.minPrice !== null ? `${t.from} ${formatTaka(c.minPrice)}` : c.startingPrice

const StatusBadge: React.FC<{ status: ProjectStatus | null; className?: string }> = ({
  status,
  className,
}) => {
  const locale = useLocale()
  return status ? (
    <span
      className={cn(
        'absolute left-3.5 top-3.5 rounded-full px-2.5 py-[5px] text-xs font-bold',
        STATUS_STYLE[status],
        className,
      )}
    >
      {statusLabel(status, locale)}
    </span>
  ) : null
}

const Price: React.FC<{ card: ListingCard; big?: boolean }> = ({ card, big }) => {
  const t = useLabels()
  return (
  <div className={big ? 'text-right' : undefined}>
    {card.minPrice !== null ? (
      <>
        <span className="block text-[12.5px] text-ge-muted">{t.from}</span>
        <span
          className={cn(
            'ge-disp block font-semibold tabular-nums',
            big ? 'text-[28px]' : 'text-2xl',
          )}
        >
          {formatTaka(card.minPrice)}
        </span>
      </>
    ) : (
      <span className={cn('ge-disp block font-semibold', big ? 'text-[22px]' : 'text-xl')}>
        {card.startingPrice || t.priceOnRequest}
      </span>
    )}
  </div>
  )
}

const GridCard: React.FC<{ card: ListingCard }> = ({ card }) => {
  const t = useLabels()
  const href = `/projects/${card.slug}`
  return (
    <article className="ge-lift flex flex-col overflow-hidden rounded-[22px] border border-ge-line bg-white">
      <Link
        aria-hidden="true"
        className="ge-zoom relative block aspect-[4/3] bg-ge-navy"
        href={href}
        tabIndex={-1}
      >
        {card.image && (
          <Media
            fill
            imgClassName="object-cover"
            resource={card.image}
            size="(max-width: 860px) 100vw, 33vw"
          />
        )}
        <StatusBadge status={card.status} />
      </Link>
      <div className="flex flex-1 flex-col gap-2.5 px-5 pb-5 pt-[18px]">
        {card.cardLabel && (
          <p className="m-0 text-[12.5px] font-bold uppercase tracking-[.06em] text-ge-gold-ink">
            {card.cardLabel}
          </p>
        )}
        <h3 className="ge-disp m-0 text-[22px] font-semibold leading-[1.15]">
          <Link className="text-ge-ink no-underline hover:underline" href={href}>
            {card.title}
          </Link>
        </h3>
        {card.location && <p className="m-0 text-sm text-ge-muted">{card.location}</p>}
        <div className="mt-auto flex items-end justify-between gap-2.5 border-t border-ge-paper-2 pt-3">
          <Price card={card} />
          <Link
            className="ge-btn grid h-11 shrink-0 place-items-center rounded-full bg-ge-ink px-6 text-sm font-semibold text-white no-underline"
            href={href}
          >
            {t.details}
          </Link>
        </div>
      </div>
    </article>
  )
}

const ListCard: React.FC<{ card: ListingCard }> = ({ card }) => {
  const t = useLabels()
  const href = `/projects/${card.slug}`
  return (
    <article className="ge-lift flex flex-col overflow-hidden rounded-[22px] border border-ge-line bg-white sm:flex-row">
      <Link
        aria-hidden="true"
        className="ge-zoom relative block min-h-[210px] bg-ge-navy sm:flex-[0_0_300px]"
        href={href}
        tabIndex={-1}
      >
        {card.image && (
          <Media fill imgClassName="object-cover" resource={card.image} size="300px" />
        )}
        <StatusBadge className="left-3 top-3" status={card.status} />
      </Link>
      <div className="flex flex-1 flex-wrap items-center justify-between gap-[18px] px-[26px] py-[22px]">
        <div className="flex flex-[1_1_280px] flex-col gap-2">
          {card.cardLabel && (
            <p className="m-0 text-[12.5px] font-bold uppercase tracking-[.06em] text-ge-gold-ink">
              {card.cardLabel}
            </p>
          )}
          <h3 className="ge-disp m-0 text-2xl font-semibold">
            <Link className="text-ge-ink no-underline hover:underline" href={href}>
              {card.title}
            </Link>
          </h3>
          {(card.location || card.handoverYear) && (
            <p className="m-0 text-sm text-ge-muted">
              {[card.location, card.handoverYear && `${t.handover} ${card.handoverYear}`]
                .filter(Boolean)
                .join(' · ')}
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-2.5">
          <Price big card={card} />
          <Link
            className="ge-btn grid h-11 place-items-center rounded-full bg-ge-ink px-5 text-sm font-semibold text-white no-underline"
            href={href}
          >
            {t.details}
          </Link>
        </div>
      </div>
    </article>
  )
}
