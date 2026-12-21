'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'

import type {
  GalleryBlock,
  HoldPlotBlock,
  MasterPlanBlock,
  Media as MediaType,
  PlotLayoutsBlock,
} from '@/payload-types'

import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

import { isValidPhone, useLeadForm } from '../leads'
import { usePlotSelection } from '../PlotSelection'
import type { BaseType } from '@/lib/property/constants'

import { type PropertyStrings, getPropertyStrings } from '../strings'
import { useLocale } from '@/i18n/client'
import { asMedia, h2Class, mediaURL, sectionClass } from './shared'

/* Goldeneye: property page sections with interaction (client components). */

const inputClass =
  'h-12 rounded-xl border border-ge-line bg-white px-3.5 text-[15px] font-normal text-ge-ink outline-none focus:border-ge-navy'

/** Closes a pop-up with Escape and stops the page from scrolling behind it. */
const useModal = (open: boolean, onClose: () => void) => {
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])
}

/* ------------------------------------------------------------------ */
/* Brochure pop-up (asks for name + phone, then downloads)              */
/* ------------------------------------------------------------------ */

const BrochureModal: React.FC<{
  onClose: () => void
  projectTitle: string
  text?: string | null
  file: MediaType | null
  formId?: number | string | null
  t: PropertyStrings
}> = ({ onClose, projectTitle, text, file, formId, t }) => {
  useModal(true, onClose)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const { state, error, setError, send } = useLeadForm()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setError(t.nameError)
    if (!isValidPhone(phone)) return setError(t.phoneError)
    const ok = await send(formId, { name, phone, property: projectTitle }, { failed: t.formError })
    if (ok && file) window.open(mediaURL(file), '_blank', 'noopener')
  }

  return (
    <div
      className="fixed inset-0 z-[99] grid place-items-center bg-[rgba(22,21,19,.6)] p-5"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="presentation"
    >
      <div
        aria-labelledby="br-h"
        aria-modal="true"
        className="flex w-full max-w-[460px] flex-col gap-3.5 rounded-[26px] bg-white p-[30px] text-ge-ink"
        role="dialog"
      >
        <div className="flex justify-between gap-3">
          <h2 className="ge-disp m-0 text-[28px] font-semibold leading-[1.05]" id="br-h">
            {t.brochureTitle(projectTitle)}
          </h2>
          <button
            aria-label={t.close}
            className="h-10 w-10 shrink-0 cursor-pointer rounded-full border border-ge-line bg-white text-lg"
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>
        {state === 'sent' ? (
          <p className="m-0 rounded-[14px] bg-ge-ok-bg p-4 font-semibold text-ge-ok" role="status">
            {file ? t.brochureThanks : t.brochureThanksNoFile}
          </p>
        ) : (
          <form className="flex flex-col gap-3.5" noValidate onSubmit={submit}>
            <p className="m-0 text-[14.5px] text-ge-muted">{text || t.brochureFallback}</p>
            <label className="flex flex-col gap-[5px] text-[13.5px] font-semibold">
              {t.name}
              <input
                className={inputClass}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.yourName}
                value={name}
              />
            </label>
            <label className="flex flex-col gap-[5px] text-[13.5px] font-semibold">
              {t.phoneWhatsapp}
              <input
                className={inputClass}
                inputMode="tel"
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.phonePlaceholder}
                type="tel"
                value={phone}
              />
            </label>
            {error && (
              <p className="m-0 text-sm font-semibold text-red-700" role="alert">
                {error}
              </p>
            )}
            <button
              className="ge-btn h-[52px] rounded-full border-0 bg-ge-ink font-bold text-white disabled:opacity-60"
              disabled={state === 'sending'}
              type="submit"
            >
              {state === 'sending' ? t.sending : t.downloadPdf}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Master plan                                                         */
/* ------------------------------------------------------------------ */

export const MasterPlanSection: React.FC<{
  block: MasterPlanBlock
  projectTitle: string
  brochureFormId?: number | string | null
  baseType: BaseType | null
}> = ({ block, projectTitle, brochureFormId, baseType }) => {
  const locale = useLocale()
  const t = getPropertyStrings(baseType, locale)
  const image = asMedia(block.image)
  const spots = block.hotspots || []
  const brochure = asMedia(block.brochure)
  const [current, setCurrent] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [brochureOpen, setBrochureOpen] = useState(false)
  const closeBrochure = useCallback(() => setBrochureOpen(false), [setBrochureOpen])

  if (!image) return null
  const spot = spots[current]
  const showBrochureButton = Boolean(brochure || brochureFormId)

  return (
    <section aria-labelledby="mpl-h" className={sectionClass} id="masterplan">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className={h2Class} id="mpl-h">
          {block.heading}
        </h2>
        {showBrochureButton && (
          <button
            className="ge-btn inline-flex h-12 items-center gap-2 rounded-full border-[1.5px] border-ge-ink bg-transparent px-[22px] font-semibold text-ge-ink"
            onClick={() => setBrochureOpen(true)}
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
              <path d="M12 3v12m0 0-5-5m5 5 5-5M5 21h14" />
            </svg>
            {block.brochureLabel}
          </button>
        )}
      </div>
      <div className="relative aspect-[480/382] overflow-hidden rounded-[26px] border border-ge-line bg-white">
        <div
          className="absolute inset-0 transition-transform duration-700 [transition-timing-function:var(--ease-ge)]"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: spot ? `${spot.x}% ${spot.y}%` : 'center',
          }}
        >
          <Media
            alt={block.caption || image.alt || ''}
            fill
            imgClassName="object-cover"
            resource={image}
            size="(max-width: 860px) 100vw, 900px"
          />
          {spots.map((h, i) => (
            <button
              aria-label={h.label}
              aria-pressed={i === current}
              className={cn(
                'absolute -ml-3.5 -mt-3.5 h-7 w-7 cursor-pointer rounded-full border-[3px] border-white text-[11px] font-bold text-white',
                i === current ? 'bg-ge-gold' : 'bg-ge-ink',
                i === current && 'ge-pulse',
              )}
              key={h.id || i}
              onClick={() => {
                setCurrent(i)
                setZoom(1.6)
              }}
              style={{ left: `${h.x}%`, top: `${h.y}%` }}
              type="button"
            >
              {h.marker || i + 1}
            </button>
          ))}
        </div>
        <div className="absolute right-4 top-4 flex flex-col gap-1.5">
          <button
            aria-label={t.zoomIn}
            className="h-11 w-11 cursor-pointer rounded-xl border-0 bg-white text-xl text-ge-ink shadow-[0_6px_16px_-8px_rgba(0,0,0,.4)]"
            onClick={() => setZoom((z) => Math.min(2.4, z + 0.4))}
            type="button"
          >
            +
          </button>
          <button
            aria-label={t.zoomOut}
            className="h-11 w-11 cursor-pointer rounded-xl border-0 bg-white text-xl text-ge-ink shadow-[0_6px_16px_-8px_rgba(0,0,0,.4)]"
            onClick={() => setZoom((z) => Math.max(1, z - 0.4))}
            type="button"
          >
            −
          </button>
        </div>
        {spot && (
          <div
            className="absolute bottom-4 left-4 max-w-[300px] rounded-2xl bg-ge-ink px-[18px] py-4 text-white"
            aria-live="polite"
          >
            <p className="ge-disp m-0 text-[19px] font-semibold">{spot.label}</p>
            {spot.note && <p className="m-0 mt-1 text-[13.5px] text-[#d9d4c8]">{spot.note}</p>}
          </div>
        )}
      </div>
      {brochureOpen && (
        <BrochureModal
          file={brochure}
          formId={brochureFormId}
          onClose={closeBrochure}
          projectTitle={projectTitle}
          t={t}
          text={block.brochureText}
        />
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Plot layouts                                                        */
/* ------------------------------------------------------------------ */

export const PlotLayoutsSection: React.FC<{
  block: PlotLayoutsBlock
  /** category id → available boxes on this property */
  availableByCategory: Record<string, number>
  baseType: BaseType | null
}> = ({ block, availableByCategory, baseType }) => {
  const locale = useLocale()
  const t = getPropertyStrings(baseType, locale)
  // Pushpo: hide layouts whose size (category) is not in this property's grid
  const gridCats = Object.keys(availableByCategory)
  const items = (block.items || []).filter((it) => {
    const id = it.category && typeof it.category === 'object' ? it.category.id : it.category
    return !gridCats.length || id == null || gridCats.includes(String(id))
  })
  const [index, setIndex] = useState(0)
  if (!items.length) return null
  const item = items[Math.min(index, items.length - 1)]
  const image = asMedia(item.image)
  const maxFront = Math.max(1, ...items.map((i) => i.frontFt || 0))
  const width = item.frontFt ? Math.round(36 + 40 * (item.frontFt / maxFront)) : 56
  const categoryId =
    item.category && typeof item.category === 'object'
      ? String(item.category.id)
      : item.category
        ? String(item.category)
        : null
  const available = categoryId ? availableByCategory[categoryId] : undefined

  const facts: [string, React.ReactNode, string?][] = []
  if (item.size) facts.push([t.area, item.size, 'ge-disp text-2xl tabular-nums'])
  if (item.home) facts.push([t.typicalHome, item.home])
  if (item.far) facts.push([t.farCoverage, item.far])
  if (available !== undefined)
    facts.push([t.availableNow, t.countUnits(available), 'tabular-nums text-ge-ok'])

  return (
    <section aria-labelledby="ly-h" className={sectionClass} id="layouts">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className={h2Class} id="ly-h">
          {block.heading}
        </h2>
        {items.length > 1 && (
          <div
            aria-label={t.plotSize}
            className="flex flex-wrap gap-1 rounded-full bg-ge-paper-2 p-1"
            role="tablist"
          >
            {items.map((it, i) => (
              <button
                aria-selected={i === index}
                className={cn(
                  'h-10 cursor-pointer rounded-full border-0 px-4 text-sm font-semibold transition-colors',
                  i === index ? 'bg-ge-ink text-white' : 'bg-transparent text-ge-ink',
                )}
                key={it.id || i}
                onClick={() => setIndex(i)}
                role="tab"
                type="button"
              >
                {it.tabLabel}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-5">
        <div className="relative grid min-h-[300px] flex-[2_1_380px] place-items-center overflow-hidden rounded-3xl border border-ge-line bg-white p-9 md:min-h-[360px]">
          {image ? (
            <Media
              fill
              imgClassName="object-contain p-6"
              resource={image}
              size="(max-width: 860px) 100vw, 600px"
            />
          ) : item.frontFt && item.depthFt ? (
            <div
              className="relative rounded border-2 border-dashed border-ge-ink bg-[#faf3e1]"
              style={{ width: `${width}%`, aspectRatio: `${item.frontFt} / ${item.depthFt}` }}
            >
              <span className="absolute -top-[26px] left-1/2 -translate-x-1/2 text-[13px] font-bold tabular-nums">
                {item.frontFt} {locale === 'bn' ? 'ফুট' : 'ft'}
              </span>
              <span className="absolute right-[-12px] top-1/2 -translate-y-1/2 translate-x-full text-[13px] font-bold tabular-nums">
                {item.depthFt} {locale === 'bn' ? 'ফুট' : 'ft'}
              </span>
              <div className="absolute inset-[14%_12%_12%_12%] grid place-items-center rounded-sm border-[1.5px] border-ge-gold-ink text-center text-[12.5px] font-semibold text-ge-gold-ink">
                <span>
                  {t.buildableArea}
                  {item.buildable && (
                    <>
                      <br />
                      <span className="tabular-nums">{item.buildable}</span>
                    </>
                  )}
                </span>
              </div>
              {item.roadLabel && (
                <span className="absolute inset-x-0 -bottom-[30px] text-center text-xs font-bold uppercase tracking-[.16em] text-ge-muted">
                  {item.roadLabel}
                </span>
              )}
            </div>
          ) : (
            <p className="ge-disp m-0 text-2xl font-semibold">{item.title || item.tabLabel}</p>
          )}
        </div>
        <div className="flex flex-[1_1_240px] flex-col">
          {item.title && <p className="m-0 mb-2 font-semibold">{item.title}</p>}
          <dl className="m-0 flex flex-col border-t border-ge-ink">
            {facts.map(([label, value, cls], i) => (
              <div
                className={cn('py-4', i < facts.length - 1 && 'border-b border-ge-line')}
                key={label}
              >
                <dt className="text-[13px] text-ge-muted">{label}</dt>
                <dd className={cn('m-0 mt-0.5 font-semibold', cls)}>{value}</dd>
              </div>
            ))}
          </dl>
          {item.notes && (
            <p className="m-0 mt-3 whitespace-pre-line text-[14.5px] text-ge-muted">{item.notes}</p>
          )}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Gallery                                                             */
/* ------------------------------------------------------------------ */

const CATEGORY_LABEL: Record<string, string> = {
  aerial: 'Aerial',
  exterior: 'Exterior',
  interior: 'Interior',
  construction: 'Construction',
  handover: 'Handover',
  other: 'Other',
}
const SPAN: Record<string, string> = {
  normal: '',
  wide: 'sm:col-span-2',
  large: 'sm:col-span-2 sm:row-span-2',
}

export const GallerySection: React.FC<{ block: GalleryBlock; baseType: BaseType | null }> = ({
  block,
  baseType,
}) => {
  const locale = useLocale()
  const t = getPropertyStrings(baseType, locale)
  const photos = useMemo(
    () =>
      (block.images || [])
        .map((p) => {
          // Tag from Properties → Gallery Tags; older photos fall back to the old fixed list
          const tag = p.tag && typeof p.tag === 'object' ? p.tag : null
          const key = tag ? `tag-${tag.id}` : p.category ? `old-${p.category}` : ''
          const label = tag ? tag.title : p.category ? CATEGORY_LABEL[p.category] || p.category : ''
          return {
            ...p,
            media: asMedia(p.image),
            tagKey: key,
            tagLabel: label,
            tagOrder: tag?.sortOrder ?? 999,
          }
        })
        .filter((p): p is typeof p & { media: MediaType } => Boolean(p.media)),
    [block.images],
  )
  const [filter, setFilter] = useState<string | null>(null)
  const [open, setOpen] = useState(-1)
  const close = useCallback(() => setOpen(-1), [setOpen])
  useModal(open >= 0, close)

  // Filter buttons: one per tag used in this gallery, in the tag order
  const categories = [
    ...new Map(
      [...photos]
        .filter((p) => p.tagKey)
        .sort((a, b) => a.tagOrder - b.tagOrder)
        .map((p) => [p.tagKey, p.tagLabel] as const),
    ).entries(),
  ]
  const visible = photos.filter((p) => !filter || p.tagKey === filter)
  const poster = asMedia(block.videoPoster) || photos[0]?.media || null
  const hasVideo = Boolean(block.videoUrl || block.tourUrl)

  useEffect(() => {
    if (open < 0) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setOpen((i) => (i + 1) % visible.length)
      if (e.key === 'ArrowLeft') setOpen((i) => (i - 1 + visible.length) % visible.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, visible.length])

  if (!photos.length && !hasVideo) return null
  const current = open >= 0 ? visible[open] : null

  return (
    <section aria-labelledby="gl-h" className={sectionClass} id="gallery">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className={h2Class} id="gl-h">
          {block.heading}
        </h2>
        {categories.length > 1 && (
          <div aria-label={t.home === 'হোম' ? 'ধরন' : 'Category'} className="flex flex-wrap gap-1.5" role="group">
            {[[null, t.all] as const, ...categories].map(([c, label]) => (
              <button
                aria-pressed={filter === c}
                className={cn(
                  'h-[38px] cursor-pointer rounded-full border px-3.5 text-[13.5px] font-semibold transition-colors',
                  filter === c
                    ? 'border-ge-ink bg-ge-ink text-white'
                    : 'border-[#d9d5cc] bg-transparent text-ge-ink',
                )}
                key={c ?? 'all'}
                onClick={() => setFilter(c)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {visible.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3 [grid-auto-rows:150px] sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] sm:[grid-auto-rows:180px]">
          {visible.map((p, i) => (
            <button
              aria-label={t.openPhoto(p.caption || p.media.alt || '')}
              className={cn(
                'ge-zoom relative cursor-zoom-in overflow-hidden rounded-[18px] border-0 bg-ge-navy p-0',
                SPAN[p.size || 'normal'],
              )}
              key={p.id || i}
              onClick={() => setOpen(i)}
              type="button"
            >
              <Media
                fill
                imgClassName="object-cover"
                resource={p.media}
                size="(max-width: 860px) 50vw, 400px"
              />
              {p.tagLabel && (
                <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[rgba(22,21,19,.7)] px-2.5 py-1 text-xs font-semibold text-white">
                  {p.tagLabel}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {(hasVideo || block.videoTitle) && poster && (
        <div className="flex flex-col overflow-hidden rounded-3xl bg-ge-ink text-white md:flex-row">
          <div className="relative min-h-[260px] flex-1">
            <Media
              fill
              imgClassName="object-cover"
              resource={poster}
              size="(max-width: 860px) 100vw, 50vw"
            />
            {block.videoUrl && (
              <a
                aria-label={t.watchFilm}
                className="ge-btn ge-pulse absolute left-1/2 top-1/2 -ml-[38px] -mt-[38px] grid h-[76px] w-[76px] place-items-center rounded-full bg-white text-ge-ink"
                href={block.videoUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                <svg
                  aria-hidden="true"
                  fill="currentColor"
                  height="26"
                  viewBox="0 0 24 24"
                  width="26"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </a>
            )}
          </div>
          <div className="flex flex-1 flex-col justify-center gap-3.5 p-9">
            {block.videoTitle && (
              <p className="ge-disp m-0 text-[30px] font-semibold leading-[1.05]">
                {block.videoTitle}
              </p>
            )}
            {block.videoText && <p className="m-0 text-[#d9d4c8]">{block.videoText}</p>}
            {hasVideo && (
              <div className="flex flex-wrap gap-2.5">
                {block.videoUrl && (
                  <a
                    className="ge-btn inline-flex h-[46px] items-center rounded-full bg-white px-5 font-semibold text-ge-ink no-underline"
                    href={block.videoUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {t.watchFilm}
                  </a>
                )}
                {block.tourUrl && (
                  <a
                    className="ge-btn inline-flex h-[46px] items-center rounded-full border border-white/40 px-5 font-semibold text-white no-underline"
                    href={block.tourUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {t.tour360}
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {current && (
        <div
          aria-label={t.photoViewer}
          aria-modal="true"
          className="fixed inset-0 z-[99] flex flex-col items-center justify-center gap-4 bg-[rgba(14,13,12,.94)] p-6"
          role="dialog"
        >
          <button
            aria-label={t.close}
            className="absolute right-5 top-5 h-12 w-12 cursor-pointer rounded-full border border-white/30 bg-transparent text-[22px] text-white"
            onClick={close}
            type="button"
          >
            ×
          </button>
          <div className="relative h-[76vh] w-full max-w-[1100px]">
            <Media fill imgClassName="object-contain" resource={current.media} size="1100px" />
          </div>
          <div className="flex items-center gap-4 text-white">
            <button
              aria-label={t.previous}
              className="h-12 w-12 cursor-pointer rounded-full border border-white/30 bg-transparent text-xl text-white"
              onClick={() => setOpen((i) => (i - 1 + visible.length) % visible.length)}
              type="button"
            >
              ‹
            </button>
            <span className="text-sm tabular-nums">
              {open + 1} / {visible.length}
              {current.caption ? ` · ${current.caption}` : ''}
            </span>
            <button
              aria-label={t.next}
              className="h-12 w-12 cursor-pointer rounded-full border border-white/30 bg-transparent text-xl text-white"
              onClick={() => setOpen((i) => (i + 1) % visible.length)}
              type="button"
            >
              ›
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Hold a plot                                                         */
/* ------------------------------------------------------------------ */

export const HoldPlotSection: React.FC<{
  block: HoldPlotBlock
  projectTitle: string
  availableCount: number
  formId?: number | string | null
  baseType: BaseType | null
}> = ({ block, projectTitle, availableCount, formId, baseType }) => {
  const locale = useLocale()
  const t = getPropertyStrings(baseType, locale)
  const { selected } = usePlotSelection()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [heldPlot, setHeldPlot] = useState('')
  const { state, error, setError, send } = useLeadForm()
  const hours = block.holdHours || 72
  if (!formId) return null

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setError(t.nameError)
    if (!isValidPhone(phone)) return setError(t.phoneError)
    const ok = await send(
      formId,
      { name, phone, property: projectTitle, plot: selected?.label, holdHours: hours },
      { failed: t.formError },
    )
    if (ok) setHeldPlot(selected?.label || '')
  }

  return (
    <section
      aria-labelledby="rs-h"
      className="flex flex-wrap items-center justify-between gap-7 rounded-[28px] bg-ge-cta p-6 text-white md:p-10"
      id="hold"
    >
      <div className="max-w-[440px]">
        {availableCount > 0 && (
          <p className="m-0 inline-flex items-center gap-2 font-bold tabular-nums">
            <span className="ge-pulse h-2.5 w-2.5 rounded-full bg-ge-ink" />
            {t.remain(availableCount)}
          </p>
        )}
        <h2
          className="ge-disp m-0 mt-2 text-[32px] font-semibold leading-none md:text-[40px]"
          id="rs-h"
        >
          {block.heading}
        </h2>
        {block.text && <p className="m-0 mt-3 text-[15px]">{block.text}</p>}
      </div>
      {state === 'sent' ? (
        <p className="m-0 text-lg font-bold" role="status">
          {t.holdThanks(heldPlot, hours)}
        </p>
      ) : (
        <form className="flex flex-[1_1_420px] flex-wrap gap-2.5" noValidate onSubmit={submit}>
          <label className="flex flex-[1_1_160px] flex-col gap-1 text-[13px] font-semibold">
            {t.name}
            <input
              className="h-[52px] rounded-[14px] border-0 bg-white px-4 text-[15px] font-normal text-ge-ink"
              onChange={(e) => setName(e.target.value)}
              placeholder={t.yourName}
              value={name}
            />
          </label>
          <label className="flex flex-[1_1_160px] flex-col gap-1 text-[13px] font-semibold">
            {t.phone}
            <input
              className="h-[52px] rounded-[14px] border-0 bg-white px-4 text-[15px] font-normal text-ge-ink"
              inputMode="tel"
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t.phonePlaceholder}
              type="tel"
              value={phone}
            />
          </label>
          <button
            className="ge-btn h-[52px] self-end rounded-[14px] border-0 bg-ge-ink px-6 font-bold text-white disabled:opacity-60"
            disabled={state === 'sending'}
            type="submit"
          >
            {state === 'sending'
              ? t.sending
              : selected
                ? t.hold(selected.label)
                : block.buttonLabel || t.hold('')}
          </button>
          {error && (
            <p className="m-0 w-full text-sm font-bold text-red-900" role="alert">
              {error}
            </p>
          )}
        </form>
      )}
    </section>
  )
}
