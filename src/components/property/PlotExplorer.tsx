'use client'

import React, { useEffect, useMemo, useState } from 'react'

import type { PlotCell, PlotTab } from '@/lib/property/pageData'

import {
  BOOKING_RATE,
  CORNER_PREMIUM_RATE,
  type BaseType,
  type PlotStatus,
  SQFT_PER_KATHA,
} from '@/lib/property/constants'
import { formatTaka } from '@/lib/property/section'
import { cn } from '@/utilities/ui'

import { usePlotSelection } from './PlotSelection'
import { getPropertyStrings } from './strings'
import { useLocale } from '@/i18n/client'

type Box = Extract<PlotCell, { kind: 'box' }>

const STATUS_STYLE: Record<PlotStatus, string> = {
  available: 'bg-ge-ok-bg text-ge-ok border-ge-ok',
  reserved: 'bg-ge-warn-bg text-ge-warn border-ge-warn',
  sold: 'bg-ge-sold-bg text-ge-sold border-ge-sold-bg',
}
const BADGE_STYLE: Record<PlotStatus, string> = {
  available: 'bg-ge-ok-bg text-ge-ok',
  reserved: 'bg-ge-warn-bg text-ge-warn',
  sold: 'bg-ge-sold-bg text-[#4a463f]',
}

const pct = (rate: number) => Math.round(rate * 100)
const plotTotal = (box: Box, corner: boolean) =>
  box.price === null ? null : box.price * (corner ? 1 + CORNER_PREMIUM_RATE : 1)
const taka = (n: number) => `৳${Math.round(n).toLocaleString('en-IN')}`

/** "3 katha · 2,160 sqft" for land, "1,200 sqft" otherwise. */
const sizeText = (size: number | null, isLand: boolean, bn = false) => {
  if (size === null) return '—'
  const sqft = `${size.toLocaleString('en-IN')} ${bn ? 'বর্গফুট' : 'sqft'}`
  if (!isLand) return sqft
  const katha = +(size / SQFT_PER_KATHA).toFixed(2)
  return `${katha} ${bn ? 'কাঠা' : 'katha'} · ${sqft}`
}

/**
 * Goldeneye: "Pick your plot" + "Price & instalments" (design: PLOT EXPLORER and CALCULATOR).
 * Data comes from the Property Section builder, already resolved on the server.
 */
export const PlotExplorer: React.FC<{ tabs: PlotTab[]; baseType: BaseType | null }> = ({
  tabs,
  baseType,
}) => {
  const locale = useLocale()
  const t = getPropertyStrings(baseType, locale)
  const isLand = baseType === 'land'
  const { setSelected } = usePlotSelection()
  const [tabIndex, setTabIndex] = useState(0)
  const [sizeFilter, setSizeFilter] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [down, setDown] = useState(20)
  const [months, setMonths] = useState(24)

  const tab = tabs[tabIndex] || tabs[0]
  const boxes = useMemo(
    () => (tab?.rows ?? []).flatMap((row) => row.cells.filter((c): c is Box => c.kind === 'box')),
    [tab],
  )
  const available = boxes.filter((b) => b.status === 'available')
  const sizes = useMemo(() => {
    const seen = new Map<string, string>()
    boxes.forEach((b) => !seen.has(b.categoryId) && seen.set(b.categoryId, b.chipLabel))
    return [...seen.entries()]
  }, [boxes])

  const selected = boxes.find((b) => b.id === selectedId) || available[0] || boxes[0]
  // Corner premium follows the plot (owner: visitors cannot switch it on or off)
  const corner = Boolean(selected?.cornerPremium)

  // Share the chosen plot with the enquiry and hold forms
  useEffect(() => {
    setSelected(selected ? { label: selected.label, title: selected.title } : null)
  }, [selected?.label, selected?.title, setSelected]) // eslint-disable-line react-hooks/exhaustive-deps
  const total = selected ? plotTotal(selected, corner) : null
  const booking = total !== null ? total * BOOKING_RATE : null
  const downAmount = total !== null ? (total * down) / 100 : null
  const balance =
    total !== null && booking !== null && downAmount !== null
      ? Math.max(0, total - booking - downAmount)
      : null

  const pickTab = (i: number) => {
    setTabIndex(i)
    setSelectedId(null)
    setSizeFilter(null)
  }

  const pickPlot = (box: Box) => {
    setSelectedId(box.id)
  }

  if (!tab || boxes.length === 0) return null

  return (
    <>
      {/* ===================== PICK YOUR PLOT ===================== */}
      <section aria-labelledby="pl-h" className="flex scroll-mt-24 flex-col gap-[22px]" id="plots">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2.5 mt-0 text-xs font-bold uppercase tracking-[.16em] text-ge-gold-ink">
              {t.plotExplorer}
            </p>
            <h2
              className="ge-disp m-0 text-[34px] font-semibold leading-none md:text-[44px]"
              id="pl-h"
            >
              {t.pickYourPlot}
            </h2>
          </div>
          <p aria-live="polite" className="m-0 text-[14.5px] text-ge-muted">
            <strong className="tabular-nums text-ge-ok">{available.length}</strong>
            {t.availableIn(tab.name)}
          </p>
        </div>

        <div className="flex flex-wrap justify-between gap-2.5">
          {tabs.length > 1 ? (
            <div
              aria-label={locale === 'bn' ? 'ব্লক' : 'Block'}
              className="flex flex-wrap gap-1 rounded-full bg-ge-paper-2 p-1"
              role="tablist"
            >
              {tabs.map((item, i) => (
                <button
                  aria-selected={i === tabIndex}
                  className={cn(
                    'h-10 min-w-16 cursor-pointer rounded-full border-0 px-3.5 text-sm font-semibold transition-colors',
                    i === tabIndex ? 'bg-ge-ink text-white' : 'bg-transparent text-ge-ink',
                  )}
                  key={item.id}
                  onClick={() => pickTab(i)}
                  role="tab"
                  type="button"
                >
                  {item.name}
                </button>
              ))}
            </div>
          ) : (
            <span />
          )}
          {sizes.length > 1 && (
            <div aria-label={t.plotSize} className="flex flex-wrap gap-1.5" role="group">
              {[[null, t.all] as [string | null, string], ...sizes].map(([id, label]) => {
                const on = sizeFilter === id
                return (
                  <button
                    aria-pressed={on}
                    className={cn(
                      'h-10 cursor-pointer rounded-full border px-3.5 text-sm font-semibold transition-colors',
                      on
                        ? 'border-ge-ink bg-ge-ink text-white'
                        : 'border-[#d9d5cc] bg-transparent text-ge-ink',
                    )}
                    key={id ?? 'all'}
                    onClick={() => setSizeFilter(id)}
                    type="button"
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-stretch gap-5">
          {/* ---- grid ---- */}
          <div className="flex min-w-0 flex-[3_1_420px] flex-col gap-3.5 rounded-3xl border border-ge-line bg-white p-4 md:p-[22px]">
            {tab.rows.map((row) =>
              row.isRoad ? (
                <div
                  aria-hidden="true"
                  className="grid h-[30px] place-items-center rounded-lg bg-[#e8e5de] text-[11.5px] font-bold uppercase tracking-[.2em] text-ge-muted"
                  key={row.id}
                >
                  {t.road}
                </div>
              ) : (
                <div
                  className="grid gap-1.5 md:gap-2"
                  key={row.id}
                  style={{ gridTemplateColumns: `repeat(${tab.maxColumns}, minmax(0, 1fr))` }}
                >
                  {row.cells.map((cell) => {
                    if (cell.kind === 'empty') return <span aria-hidden="true" key={cell.id} />
                    if (cell.kind === 'road')
                      return (
                        <span
                          className="grid aspect-square place-items-center rounded-[10px] bg-[repeating-linear-gradient(-45deg,#e8e5de,#E8E4DA_6px,#DDD8CC_6px,#DDD8CC_12px)] text-[10.5px] font-bold uppercase tracking-[.14em] text-ge-muted"
                          key={cell.id}
                        >
                          <span className="rounded bg-[#e8e5de]/90 px-1">{t.road}</span>
                        </span>
                      )
                    const isSel = selected?.id === cell.id
                    const dim = sizeFilter !== null && cell.categoryId !== sizeFilter
                    const sold = cell.status === 'sold'
                    return (
                      <button
                        aria-label={`${locale === 'bn' ? 'প্লট' : 'Plot'} ${cell.label}, ${cell.title}, ${t.status[cell.status]}${
                          cell.cornerPremium ? `, ${t.corner}` : ''
                        }`}
                        aria-pressed={isSel}
                        className={cn(
                          'relative aspect-square rounded-[10px] border-2 text-[13px] font-bold transition-[transform,background-color] duration-300 [transition-timing-function:var(--ease-ge)]',
                          isSel
                            ? 'scale-[1.08] border-ge-ink bg-ge-ink text-white'
                            : STATUS_STYLE[cell.status],
                          dim && 'opacity-[.28]',
                          sold ? 'cursor-not-allowed' : 'cursor-pointer',
                        )}
                        disabled={sold}
                        key={cell.id}
                        onClick={() => pickPlot(cell)}
                        type="button"
                      >
                        <span className="tabular-nums">{cell.label}</span>
                        <span className="block text-[10.5px] font-semibold opacity-80">
                          {cell.chipLabel}
                        </span>
                        {cell.cornerPremium && (
                          <span
                            aria-hidden="true"
                            className="absolute right-1 top-1 h-2 w-2 rotate-45 bg-ge-gold"
                          />
                        )}
                      </button>
                    )
                  })}
                </div>
              ),
            )}
            <ul className="m-0 mt-1 flex list-none flex-wrap gap-4 p-0 text-[13px] text-ge-muted">
              <li className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded border-2 border-ge-ok bg-ge-ok-bg" />
                {t.status.available}
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded border-2 border-ge-warn bg-ge-warn-bg" />
                {t.status.reserved}
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded bg-ge-sold-bg" />
                {t.status.sold}
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded bg-ge-ink" />
                {t.selected}
              </li>
              {isLand && (
                <li className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rotate-45 bg-ge-gold" />
                  {t.cornerPlus(pct(CORNER_PREMIUM_RATE))}
                </li>
              )}
            </ul>
          </div>

          {/* ---- selected plot ---- */}
          {selected && (
            <aside
              aria-label={t.selectedPlot}
              aria-live="polite"
              className="flex flex-[2_1_280px] flex-col gap-4 rounded-3xl bg-ge-ink p-[26px] text-white"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="m-0 text-[13px] text-[#d9d4c8]">{t.selectedPlot}</p>
                  <p className="ge-disp m-0 mt-0.5 text-[40px] font-semibold leading-none tabular-nums">
                    {selected.label}
                  </p>
                  <p className="m-0 mt-1 text-sm text-[#d9d4c8]">{selected.title}</p>
                </div>
                <span
                  className={cn(
                    'rounded-full px-3 py-1.5 text-[12.5px] font-bold',
                    BADGE_STYLE[selected.status],
                  )}
                >
                  {t.status[selected.status]}
                </span>
              </div>
              <dl className="m-0 grid grid-cols-2 gap-3.5">
                <div>
                  <dt className="text-[12.5px] text-[#d9d4c8]">{t.size}</dt>
                  <dd className="m-0 mt-0.5 font-semibold tabular-nums">
                    {sizeText(selected.size, isLand, locale === 'bn')}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12.5px] text-[#d9d4c8]">{t.facing}</dt>
                  <dd className="m-0 mt-0.5 font-semibold">
                    {selected.facing || '—'}
                    {selected.cornerPremium ? ` · ${t.corner.toLowerCase()}` : ''}
                  </dd>
                </div>
                {isLand && (
                  <div>
                    <dt className="text-[12.5px] text-[#d9d4c8]">{t.roadWidth}</dt>
                    <dd className="m-0 mt-0.5 font-semibold">
                      {selected.roadFt !== null ? `${selected.roadFt} ${locale === 'bn' ? 'ফুট' : 'ft'}` : '—'}
                    </dd>
                  </div>
                )}
              </dl>
              <div className="border-t border-white/[.14] pt-3.5">
                <p className="m-0 text-[13px] text-[#d9d4c8]">{t.plotPrice}</p>
                <p className="ge-disp m-0 mt-0.5 text-[36px] font-semibold tabular-nums text-ge-gold-soft">
                  {total !== null ? formatTaka(total) : t.priceOnRequest}
                </p>
                {booking !== null && (
                  <p className="m-0 mt-1 text-[13.5px] tabular-nums text-[#d9d4c8]">
                    {t.bookingMoney(formatTaka(booking), pct(BOOKING_RATE))}
                  </p>
                )}
              </div>
              <div className="mt-auto grid grid-cols-2 gap-2">
                <a
                  className="ge-btn grid h-12 place-items-center rounded-full bg-ge-cta text-sm font-bold text-white no-underline"
                  href="#enquire"
                >
                  {t.enquire}
                </a>
                <a
                  className="ge-btn grid h-12 place-items-center rounded-full border border-white/35 text-sm font-semibold text-white no-underline"
                  href="#calc"
                >
                  {t.instalments}
                </a>
              </div>
            </aside>
          )}
        </div>
      </section>

      {/* ===================== PRICE & INSTALMENTS ===================== */}
      {selected && total !== null && (
        <section
          aria-labelledby="cl-h"
          className="flex scroll-mt-24 flex-wrap gap-10 rounded-[28px] border border-ge-line bg-white p-6 md:p-10"
          id="calc"
        >
          <div className="flex flex-[1_1_320px] flex-col gap-[26px]">
            <div>
              <p className="mb-2.5 mt-0 text-xs font-bold uppercase tracking-[.16em] text-ge-gold-ink">
                {t.priceAndInstalments}
              </p>
              <h2
                className="ge-disp m-0 text-[30px] font-semibold leading-[1.05] md:text-[36px]"
                id="cl-h"
              >
                {t.paidYourWay(selected.label)}
              </h2>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-[14px] bg-ge-paper px-4 py-3.5">
              <span>
                <span className="block font-semibold">{t.plotSize}</span>
                <span className="text-[13px] tabular-nums text-ge-muted">
                  {sizeText(selected.size, isLand, locale === 'bn')}
                  {selected.price !== null ? ` · ${formatTaka(selected.price)}` : ''}
                </span>
              </span>
              {isLand && corner && (
                <span className="flex shrink-0 items-center gap-2 rounded-full bg-ge-gold-soft px-3 py-1.5 text-[13px] font-semibold text-ge-ink">
                  <span aria-hidden="true" className="h-2 w-2 rotate-45 bg-ge-gold" />
                  {t.cornerPlus(pct(CORNER_PREMIUM_RATE))}
                </span>
              )}
            </div>
            <div>
              <div className="flex justify-between">
                <label className="font-semibold" htmlFor="c-down">
                  {t.downPayment}
                </label>
                <span className="font-bold tabular-nums">{down}%</span>
              </div>
              <input
                className="h-7 w-full cursor-pointer accent-ge-navy"
                id="c-down"
                max={60}
                min={20}
                onChange={(e) => setDown(Number(e.target.value))}
                step={5}
                type="range"
                value={down}
              />
            </div>
            <div>
              <div className="flex justify-between">
                <label className="font-semibold" htmlFor="c-months">
                  {t.instalmentPeriod}
                </label>
                <span className="font-bold tabular-nums">{t.months(months)}</span>
              </div>
              <input
                className="h-7 w-full cursor-pointer accent-ge-navy"
                id="c-months"
                max={48}
                min={6}
                onChange={(e) => setMonths(Number(e.target.value))}
                step={6}
                type="range"
                value={months}
              />
            </div>
            <p className="m-0 text-[13px] text-ge-muted">{t.calcNote}</p>
          </div>

          <div className="flex flex-[1_1_300px] flex-col gap-2.5">
            <div className="rounded-[20px] bg-ge-ink p-[22px] text-white">
              <p className="m-0 text-[13.5px] text-[#d9d4c8]">{t.monthlyInstalment}</p>
              <p
                aria-live="polite"
                className="ge-disp m-0 mt-1 text-[40px] font-semibold leading-none tabular-nums md:text-[52px]"
              >
                {taka((balance || 0) / months)}
              </p>
            </div>
            <dl className="m-0 flex flex-col">
              {[
                [t.totalPrice, formatTaka(total)],
                [t.bookingAtSigning(pct(BOOKING_RATE)), formatTaka(booking)],
                [t.downWithin30, formatTaka(downAmount)],
                [t.balanceOver(months), formatTaka(balance)],
              ].map(([label, value], i, list) => (
                <div
                  className={cn(
                    'flex justify-between gap-3 px-1 py-3.5',
                    i < list.length - 1 && 'border-b border-ge-paper-2',
                  )}
                  key={label}
                >
                  <dt className="text-ge-muted">{label}</dt>
                  <dd className="m-0 font-bold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}
    </>
  )
}
