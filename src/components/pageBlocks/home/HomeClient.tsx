'use client'

import Link from '@/i18n/client' // Pushpodhara: keeps Bangla visitors on /bn pages
import { useRouter } from 'next/navigation'
import React, { useEffect, useMemo, useRef, useState } from 'react'

import { Media } from '@/components/Media'
import type { ListingCard } from '@/lib/property/listingData'
import type { BaseType } from '@/lib/property/constants'
import { projectStatusLabelsBn, projectStatusOptions } from '@/lib/property/constants'
import { useLocalHref, useLocale, useT } from '@/i18n/client'
import { formatTaka } from '@/lib/property/section'
import type { Media as MediaType } from '@/payload-types'
import { cn } from '@/utilities/ui'

import { Arrow } from '../buttons'
import { HeadingText } from '../text'

/* Goldeneye: interactive parts of the Home blocks (client components). */

/* ------------------------------ Hero search ------------------------------ */

export const HomeSearch: React.FC<{
  locations: string[]
  budgets: { label: string; max: number }[]
  projects: { title: string; slug: string }[]
  searchLabel?: string | null
}> = ({ locations, budgets, projects, searchLabel }) => {
  const router = useRouter()
  const tr = useT()
  const localHref = useLocalHref()
  const [location, setLocation] = useState('')
  const [project, setProject] = useState('')
  const [budget, setBudget] = useState('')

  const go = (e: React.FormEvent) => {
    e.preventDefault()
    if (project) {
      router.push(localHref(`/projects/${project}`))
      return
    }
    const params = new URLSearchParams()
    if (location) params.set('q', location)
    if (budget) params.set('max', budget)
    const qs = params.toString()
    router.push(localHref(`/projects${qs ? `?${qs}` : ''}`))
  }

  const cell =
    'flex min-w-0 flex-1 flex-col justify-center gap-0.5 border-ge-line px-5 py-2.5 md:border-r'
  const label = 'text-xs font-semibold tracking-[.04em] text-ge-muted'
  const select =
    'w-full cursor-pointer appearance-none border-0 bg-transparent p-0 text-[15.5px] font-semibold text-ge-ink outline-offset-4'

  return (
    <form
      aria-label={tr('Find a property', 'প্লট খুঁজুন')}
      className="flex flex-col items-stretch gap-1 rounded-[22px] bg-white p-2.5 text-ge-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,.5)] md:flex-row"
      onSubmit={go}
    >
      {locations.length > 0 && (
        <label className={cell}>
          <span className={label}>{tr('Location', 'এলাকা')}</span>
          <select className={select} onChange={(e) => setLocation(e.target.value)} value={location}>
            <option value="">{tr('All of Dhaka', 'পুরো ঢাকা')}</option>
            {locations.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className={cell}>
        <span className={label}>{tr('Project', 'প্রকল্প')}</span>
        <select className={select} onChange={(e) => setProject(e.target.value)} value={project}>
          <option value="">{tr('Any project', 'যেকোনো প্রকল্প')}</option>
          {projects.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.title}
            </option>
          ))}
        </select>
      </label>
      {budgets.length > 0 && (
        <label className={cn(cell, 'md:border-r-0')}>
          <span className={label}>{tr('Budget', 'বাজেট')}</span>
          <select className={select} onChange={(e) => setBudget(e.target.value)} value={budget}>
            <option value="">{tr('Any budget', 'যেকোনো বাজেট')}</option>
            {budgets.map((b) => (
              <option key={b.max} value={b.max}>
                {b.label}
              </option>
            ))}
          </select>
        </label>
      )}
      <button
        className="ge-btn inline-flex min-h-[60px] shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-2xl border-0 bg-ge-ink px-[30px] text-[15.5px] font-semibold text-white"
        type="submit"
      >
        <svg
          aria-hidden="true"
          fill="none"
          height="18"
          stroke="currentColor"
          strokeWidth="2.2"
          viewBox="0 0 24 24"
          width="18"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        {searchLabel || tr('Search', 'খুঁজুন')}
      </button>
    </form>
  )
}

/* ------------------------------ Properties slider ------------------------------ */

const TYPE_LABEL: Record<BaseType, string> = { land: 'Land', flat: 'Flat', hotel: 'Hotel share' }
const TYPE_LABEL_BN: Record<BaseType, string> = { land: 'জমি', flat: 'ফ্ল্যাট', hotel: 'হোটেল শেয়ার' }
/** Pushpo: coloured dot in the white status pill (Bay Icon style cards). */
const STATUS_DOT: Record<string, string> = {
  ready: 'bg-ge-ok',
  construction: 'bg-[#d08a1c]',
  upcoming: 'bg-ge-gold',
}

/** Drag with the mouse to scroll sideways (touch screens scroll by themselves). */
const useDragScroll = () => {
  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef({ down: false, x: 0, left: 0, moved: false })
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !ref.current) return
    drag.current = { down: true, x: e.clientX, left: ref.current.scrollLeft, moved: false }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d.down || !ref.current) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 4) d.moved = true
    ref.current.scrollLeft = d.left - dx
  }
  const end = () => {
    drag.current.down = false
  }
  // A drag must not open the card link
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault()
      e.stopPropagation()
      drag.current.moved = false
    }
  }
  return {
    ref,
    onPointerDown,
    onPointerMove,
    onPointerUp: end,
    onPointerLeave: end,
    onClickCapture,
  }
}

export const ProjectsSlider: React.FC<{
  cards: ListingCard[]
  showTypeFilter?: boolean | null
  eyebrow?: string | null
  heading?: string | null
  link?: { label?: string | null; url?: string | null } | null
}> = ({ cards, showTypeFilter, eyebrow, heading, link }) => {
  const [type, setType] = useState<BaseType | 'all'>('all')
  const tr = useT()
  const drag = useDragScroll()
  const types = useMemo(
    () =>
      (['land', 'flat', 'hotel'] as BaseType[]).filter((b) => cards.some((c) => c.baseType === b)),
    [cards],
  )
  const shown = cards.filter((c) => type === 'all' || c.baseType === type)

  const scrollBy = (dir: 1 | -1) => {
    const el = drag.ref.current
    if (el) el.scrollBy({ left: dir * Math.min(424, el.clientWidth * 0.85), behavior: 'smooth' })
  }

  if (!cards.length) return null

  const chip = (on: boolean) =>
    cn(
      'h-[42px] cursor-pointer rounded-full border px-[18px] text-sm font-semibold',
      on ? 'border-ge-ink bg-ge-ink text-white' : 'border-ge-line bg-white text-ge-ink',
    )

  return (
    <section className="py-20 md:py-[120px]">
      <div className="ge-wrap flex flex-wrap items-end justify-between gap-6">
        <div>
          {eyebrow && (
            <p className="m-0 mb-4 flex items-center gap-3.5 text-[12.5px] font-extrabold uppercase tracking-[.18em] text-ge-gold-ink">
              <span className="h-[1.5px] w-[34px] bg-current" />
              {eyebrow}
            </p>
          )}
          {heading && (
            <h2 className="ge-disp m-0 text-[40px] leading-[1.04] text-ge-ink md:text-[60px]">
              <HeadingText text={heading} />
            </h2>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {showTypeFilter !== false && types.length > 1 && (
            <div aria-label="Filter properties" className="flex flex-wrap gap-2" role="group">
              <button
                aria-pressed={type === 'all'}
                className={chip(type === 'all')}
                onClick={() => setType('all')}
                type="button"
              >
                All <span className="ml-1 opacity-60">{cards.length}</span>
              </button>
              {types.map((t) => (
                <button
                  aria-pressed={type === t}
                  className={chip(type === t)}
                  key={t}
                  onClick={() => setType(t)}
                  type="button"
                >
                  {tr(TYPE_LABEL[t], TYPE_LABEL_BN[t])}{' '}
                  <span className="ml-1 opacity-60">
                    {cards.filter((c) => c.baseType === t).length}
                  </span>
                </button>
              ))}
            </div>
          )}
          <div className="hidden gap-2 md:flex">
            <button
              aria-label={tr('Previous', 'আগেরটি')}
              className="grid size-[42px] cursor-pointer place-items-center rounded-full border border-ge-line bg-white"
              onClick={() => scrollBy(-1)}
              type="button"
            >
              ‹
            </button>
            <button
              aria-label={tr('Next', 'পরেরটি')}
              className="grid size-[42px] cursor-pointer place-items-center rounded-full border border-ge-line bg-white"
              onClick={() => scrollBy(1)}
              type="button"
            >
              ›
            </button>
          </div>
        </div>
      </div>
      <div
        // Goldeneye: scroll-padding = the track padding, so the first card snaps in line with the page
        className="ge-noscroll mt-10 cursor-grab snap-x snap-mandatory scroll-pl-5 overflow-x-auto active:cursor-grabbing min-[860px]:scroll-pl-[max(40px,calc((100%-1280px)/2))]"
        onClickCapture={drag.onClickCapture}
        onPointerDown={drag.onPointerDown}
        onPointerLeave={drag.onPointerLeave}
        onPointerMove={drag.onPointerMove}
        onPointerUp={drag.onPointerUp}
        ref={drag.ref}
      >
        <div className="flex w-max gap-7 px-5 pb-5 pt-1 md:px-[max(40px,calc((100vw-1296px)/2))]">
          {shown.map((c) => (
            <SliderCard card={c} key={c.id} />
          ))}
        </div>
      </div>
      {link?.label && link.url && (
        <div className="ge-wrap mt-4">
          <Link
            className="ge-btn inline-flex h-12 items-center gap-2.5 rounded-full border-[1.5px] border-ge-navy-2 px-6 font-bold text-ge-navy-2 no-underline"
            href={link.url}
          >
            {link.label} <Arrow size={15} />
          </Link>
        </div>
      )}
    </section>
  )
}

const SliderCard: React.FC<{ card: ListingCard }> = ({ card }) => {
  const href = `/projects/${card.slug}`
  const tr = useT()
  const bn = useLocale() === 'bn'
  const status = card.status
    ? bn
      ? projectStatusLabelsBn[card.status]
      : projectStatusOptions.find((o) => o.value === card.status)?.label
    : null
  const beds = card.bedrooms.length
    ? Math.min(...card.bedrooms) === Math.max(...card.bedrooms)
      ? `${card.bedrooms[0]} ${tr('beds', 'বেড')}`
      : `${Math.min(...card.bedrooms)}–${Math.max(...card.bedrooms)} ${tr('beds', 'বেড')}`
    : null
  const chips = [
    beds,
    card.status !== 'ready' && card.handoverYear
      ? `${tr('Handover', 'হস্তান্তর')} ${card.handoverYear}`
      : null,
  ].filter(Boolean) as string[]
  return (
    <article className="ge-lift flex w-[413px] max-w-[84vw] snap-start flex-col overflow-hidden rounded-[28px] border border-ge-line bg-white">
      <Link
        className="ge-zoom relative block h-[236px] bg-ge-navy"
        draggable={false}
        href={href}
        tabIndex={-1}
      >
        {card.image && (
          <Media
            fill
            imgClassName="object-cover pointer-events-none"
            resource={card.image}
            size="420px"
          />
        )}
        {status && card.status && (
          <span className="absolute left-[18px] top-[18px] flex items-center gap-2 rounded-full bg-white px-[13px] py-[7px] text-[12.5px] font-extrabold text-ge-ink">
            <span className={cn('size-2 rounded-full', STATUS_DOT[card.status])} />
            {status}
          </span>
        )}
        <span className="absolute bottom-[18px] right-[18px] rounded-full bg-[rgba(22,21,19,.85)] px-[13px] py-[7px] text-[13px] font-extrabold text-white">
          {card.availableCount > 0
            // Pushpodhara: plots, not flats
            ? tr(
                `${card.availableCount} ${card.availableCount === 1 ? 'plot' : 'plots'} left`,
                `${card.availableCount}টি প্লট বাকি`,
              )
            : tr('Sold out', 'সব বিক্রি হয়েছে')}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-[26px]">
        <h3 className="ge-disp m-0 text-[30px] leading-[1.1]">
          <Link
            className="text-ge-navy-2 no-underline hover:underline"
            draggable={false}
            href={href}
          >
            {card.title}
          </Link>
        </h3>
        {card.location && (
          <p className="m-0 mb-4 mt-1.5 line-clamp-1 text-[15px] text-ge-muted">{card.location}</p>
        )}
        {chips.length > 0 && (
          <div className="mb-[22px] flex flex-wrap gap-2">
            {chips.map((c) => (
              <span
                className="rounded-full bg-ge-paper-2 px-3 py-1.5 text-[13px] font-bold text-ge-ink"
                key={c}
              >
                {c}
              </span>
            ))}
          </div>
        )}
        <div className="mt-auto flex items-end justify-between border-t border-ge-line pt-[18px]">
          <div>
            <span className="block text-[11.5px] font-extrabold uppercase tracking-[.14em] text-ge-muted">
              {tr('Price from', 'দাম শুরু')}
            </span>
            <span className="ge-disp text-[28px] tabular-nums text-ge-brass">
              {card.minPrice !== null ? formatTaka(card.minPrice) : card.startingPrice || '—'}
            </span>
          </div>
          <Link
            aria-label={tr(`View ${card.title}`, `${card.title} দেখুন`)}
            className="ge-btn grid size-12 place-items-center rounded-full bg-ge-navy-2 text-white no-underline"
            draggable={false}
            href={href}
          >
            <Arrow size={16} />
          </Link>
        </div>
      </div>
    </article>
  )
}

/* ------------------------------ Master plan hotspots ------------------------------ */

export type Spot = {
  id: string
  n: string
  label: string
  note: string | null
  x: number
  y: number
}

export const MasterPlanViewer: React.FC<{
  image: MediaType
  spots: Spot[]
  tag?: string | null
}> = ({ image, spots, tag }) => {
  const [active, setActive] = useState(0)
  const spot = spots[active]
  return (
    <div className="relative aspect-[480/382] min-w-0 flex-[1_1_640px] overflow-hidden rounded-[28px] bg-white">
      <Media
        fill
        imgClassName="object-cover"
        resource={image}
        size="(max-width: 860px) 100vw, 60vw"
      />
      {spots.map((s, i) => (
        <button
          aria-label={s.label}
          aria-pressed={i === active}
          className={cn(
            'ge-pulse absolute -ml-[15px] -mt-[15px] grid size-[30px] cursor-pointer place-items-center rounded-full border-[3px] border-white text-xs font-bold text-white',
            i === active ? 'bg-ge-cta text-white' : 'bg-ge-ink',
          )}
          key={s.id}
          onClick={() => setActive(i)}
          style={{ left: `${s.x}%`, top: `${s.y}%` }}
          type="button"
        >
          {s.n}
        </button>
      ))}
      {spot && (
        <div className="absolute bottom-5 left-5 hidden max-w-[300px] rounded-2xl bg-ge-ink px-5 py-[18px] text-white sm:block">
          {tag && (
            <p className="m-0 text-xs font-bold uppercase tracking-[.12em] text-ge-gold">{tag}</p>
          )}
          <p className="ge-disp m-0 mb-1.5 mt-1 text-[22px] font-semibold">{spot.label}</p>
          {spot.note && <p className="m-0 text-sm leading-normal text-[#d9d4c8]">{spot.note}</p>}
        </div>
      )}
    </div>
  )
}

/* ------------------------------ Video banner play button ------------------------------ */

const youTubeEmbed = (url: string): string | null => {
  const m = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/.exec(url)
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0` : null
}

export const VideoPlay: React.FC<{ url: string; title: string }> = ({ url, title }) => {
  const [open, setOpen] = useState(false)
  const tr = useT()
  const embed = youTubeEmbed(url)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const button = (
    <span className="ge-btn ge-pulse absolute left-1/2 top-[42%] -ml-14 -mt-14 grid size-28 place-items-center rounded-full bg-white">
      <svg aria-hidden="true" fill="#1a1917" height="34" viewBox="0 0 24 24" width="34">
        <path d="M8 5v14l11-7z" />
      </svg>
    </span>
  )

  if (!embed) {
    return (
      <a aria-label={`${tr('Play', 'চালান')}: ${title}`} href={url} rel="noopener noreferrer" target="_blank">
        {button}
      </a>
    )
  }
  return (
    <>
      <button
        aria-label={`${tr('Play', 'চালান')}: ${title}`}
        className="cursor-pointer border-0 bg-transparent p-0"
        onClick={() => setOpen(true)}
        type="button"
      >
        {button}
      </button>
      {open && (
        <div
          aria-label={title}
          aria-modal="true"
          className="fixed inset-0 z-[95] grid place-items-center bg-[rgba(22,21,19,.85)] p-4"
          onClick={() => setOpen(false)}
          role="dialog"
        >
          <div
            className="relative aspect-video w-full max-w-[1100px]"
            onClick={(e) => e.stopPropagation()}
          >
            <iframe
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 size-full rounded-2xl border-0"
              src={embed}
              title={title}
            />
            <button
              aria-label={tr('Close video', 'ভিডিও বন্ধ করুন')}
              className="absolute -top-12 right-0 grid size-10 cursor-pointer place-items-center rounded-full border-0 bg-white text-xl text-ge-ink"
              onClick={() => setOpen(false)}
              type="button"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </>
  )
}

/* ------------------------------ Construction tracker ------------------------------ */

export type TrackerProject = {
  id: string
  name: string
  location: string | null
  slug: string
  percent: number
  note: string | null
  stages: { id: string; title: string; status: string; date: string | null }[]
  photos: { id: string; image: MediaType; date: string | null; title: string | null }[]
}

export const TrackerTabs: React.FC<{ projects: TrackerProject[]; note?: string | null }> = ({
  projects,
  note,
}) => {
  const [active, setActive] = useState(0)
  const tr = useT()
  const p = projects[active]
  if (!p) return null
  const R = 52
  const C = 2 * Math.PI * R
  const dash = `${(C * Math.max(0, Math.min(100, p.percent))) / 100} ${C}`
  return (
    <>
      {projects.length > 1 && (
        <div
          className="mb-6 flex flex-wrap gap-1 self-start rounded-full bg-ge-paper-2 p-[5px]"
          role="tablist"
        >
          {projects.map((x, i) => (
            <button
              aria-selected={i === active}
              className={cn(
                'h-[42px] cursor-pointer rounded-full border-0 px-[18px] text-sm font-semibold',
                i === active ? 'bg-ge-ink text-white' : 'bg-transparent text-ge-ink',
              )}
              key={x.id}
              onClick={() => setActive(i)}
              role="tab"
              type="button"
            >
              {x.name.replace(/^(Western Valley|Pushpo|GCL)\s+/i, '')}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-6">
        <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-9 rounded-[26px] border border-ge-line bg-white p-6 md:p-9">
          <div className="flex flex-wrap items-center gap-8">
            <div className="relative size-40 shrink-0">
              <svg
                aria-label={tr(`${p.percent} percent complete`, `${p.percent}% সম্পন্ন`)}
                height="160"
                role="img"
                viewBox="0 0 120 120"
                width="160"
              >
                <circle cx="60" cy="60" fill="none" r={R} stroke="#efede7" strokeWidth="8" />
                <circle
                  cx="60"
                  cy="60"
                  fill="none"
                  r={R}
                  stroke="#d9a521"
                  strokeDasharray={dash}
                  strokeLinecap="round"
                  strokeWidth="8"
                  style={{ transition: 'stroke-dasharray .9s cubic-bezier(.22,1,.36,1)' }}
                  transform="rotate(-90 60 60)"
                />
              </svg>
              <span className="absolute inset-0 grid place-items-center text-center">
                <span>
                  <span className="ge-disp block text-[40px] font-semibold leading-none tabular-nums">
                    {p.percent}%
                  </span>
                  <span className="text-xs text-ge-muted">complete</span>
                </span>
              </span>
            </div>
            <div className="min-w-[220px] flex-[1_1_260px]">
              <h3 className="ge-disp m-0 text-[30px] font-semibold">
                <Link
                  className="text-ge-ink no-underline hover:underline"
                  href={`/projects/${p.slug}`}
                >
                  {p.name}
                </Link>
              </h3>
              {p.location && (
                <p className="m-0 mb-3.5 mt-1.5 text-[15px] text-ge-muted">{p.location}</p>
              )}
              {p.note && (
                <p className="m-0 inline-flex items-center gap-2 rounded-full bg-ge-ok-bg px-3.5 py-2 text-[13.5px] font-semibold text-ge-ok">
                  <span className="size-2 rounded-full bg-ge-ok" />
                  {p.note}
                </p>
              )}
            </div>
          </div>
          {p.stages.length > 0 && (
            <ol
              className="m-0 grid list-none gap-3 p-0"
              style={{
                gridTemplateColumns: `repeat(${Math.min(p.stages.length, 5)}, minmax(0, 1fr))`,
              }}
            >
              {p.stages.slice(0, 5).map((s) => (
                <li className="flex flex-col gap-2.5" key={s.id}>
                  <span
                    className={cn(
                      'mr-1 h-1 rounded',
                      s.status === 'done'
                        ? 'bg-ge-ink'
                        : s.status === 'inProgress'
                          ? 'bg-ge-gold'
                          : 'bg-ge-paper-2',
                    )}
                  />
                  <span
                    className={cn(
                      'text-sm font-semibold',
                      s.status === 'upcoming' ? 'text-ge-muted' : 'text-ge-ink',
                    )}
                  >
                    {s.title}
                  </span>
                  {s.date && <span className="text-[12.5px] text-ge-muted">{s.date}</span>}
                </li>
              ))}
            </ol>
          )}
          {note && <p className="m-0 text-[13.5px] text-ge-muted">{note}</p>}
        </div>
        {p.photos.length > 0 && (
          <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-3.5">
            <p className="m-0 font-semibold">Latest photo updates</p>
            {p.photos.map((ph) => (
              <figure
                className="ge-lift ge-zoom m-0 flex items-center gap-4 rounded-[18px] border border-ge-line bg-white p-2.5"
                key={ph.id}
              >
                <span className="relative block h-[88px] w-[120px] shrink-0 overflow-hidden rounded-xl bg-ge-navy">
                  <Media fill imgClassName="object-cover" resource={ph.image} size="120px" />
                </span>
                <figcaption>
                  {ph.date && (
                    <span className="block text-[12.5px] font-bold text-ge-gold-ink">
                      {ph.date}
                    </span>
                  )}
                  {ph.title && <span className="mt-0.5 block font-semibold">{ph.title}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

/* ------------------------------ EMI calculator ------------------------------ */

const taka = (n: number) => `৳${Math.round(n).toLocaleString('en-IN')}`

const Slider: React.FC<{
  id: string
  label: string
  value: number
  shown: string
  min: number
  max: number
  step: number
  onChange: (v: number) => void
  hint?: [string, string]
}> = ({ id, label, value, shown, min, max, step, onChange, hint }) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-baseline justify-between gap-3">
      <label className="font-semibold" htmlFor={id}>
        {label}
      </label>
      <span className="ge-disp text-[22px] font-semibold tabular-nums">{shown}</span>
    </div>
    <input
      className="w-full accent-ge-ink"
      id={id}
      max={max}
      min={min}
      onChange={(e) => onChange(Number(e.target.value))}
      step={step}
      type="range"
      value={value}
    />
    {hint && (
      <div className="flex justify-between text-[12.5px] text-ge-muted">
        <span>{hint[0]}</span>
        <span>{hint[1]}</span>
      </div>
    )}
  </div>
)

const Picks: React.FC<{
  label: string
  options: number[]
  value: number
  suffix: string
  onChange: (v: number) => void
}> = ({ label, options, value, suffix, onChange }) => (
  <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
    <span className="mr-1 min-w-[92px] text-[13.5px] font-bold text-ge-muted">{label}</span>
    {options.map((o) => (
      <button
        aria-pressed={value === o}
        className={cn(
          'h-9 cursor-pointer rounded-full border-[1.5px] px-3.5 text-[13.5px] font-bold',
          value === o
            ? 'border-ge-navy-2 bg-ge-navy-2 text-white'
            : 'border-ge-line bg-white text-ge-ink',
        )}
        key={o}
        onClick={() => onChange(o)}
        type="button"
      >
        {o}
        {suffix}
      </button>
    ))}
  </div>
)

/** Pushpo: EMI calculator card (Bay Icon style: big price, slider, quick picks, dark result). */
export const EmiCalculator: React.FC<{
  start: { price: number; down: number; years: number; rate: number }
  note?: string | null
  link?: { label?: string | null; url?: string | null } | null
}> = ({ start, note, link }) => {
  const [price, setPrice] = useState(start.price)
  const [down, setDown] = useState(start.down)
  const [years, setYears] = useState(start.years)
  const [rate, setRate] = useState(start.rate)
  const tr = useT()

  const loan = price * (1 - down / 100)
  const r = rate / 12 / 100
  const n = years * 12
  const emi = r === 0 ? loan / n : (loan * r * (1 + r) ** n) / ((1 + r) ** n - 1)
  const total = emi * n
  const interest = Math.max(0, total - loan)
  const pPct = total > 0 ? Math.round((loan / total) * 100) : 100
  const uniq = (list: number[]) => [...new Set(list)].sort((a, b) => a - b)

  return (
    <div className="rounded-[32px] border border-ge-line bg-ge-paper p-6 md:p-[38px]">
      <label
        className="block text-[12.5px] font-extrabold uppercase tracking-[.18em] text-ge-gold-ink"
        htmlFor="ge-emi-price"
      >
        {tr('Price', 'দাম')}
      </label>
      <p className="ge-disp m-0 mt-1 text-[52px] leading-none tabular-nums text-ge-navy-2 md:text-[76px]">
        {formatTaka(price)}
      </p>
      <input
        className="mt-6 w-full accent-ge-gold"
        id="ge-emi-price"
        max={30_000_000}
        min={5_000_000}
        onChange={(e) => setPrice(Number(e.target.value))}
        step={500_000}
        type="range"
        value={price}
      />
      <div className="mt-1 flex justify-between text-[13px] font-semibold text-ge-muted">
        <span>{formatTaka(5_000_000)}</span>
        <span>{formatTaka(30_000_000)}</span>
      </div>
      <div className="mb-6 mt-5 flex flex-col gap-2.5">
        <Picks label={tr('Down payment', 'ডাউন পেমেন্ট')} onChange={setDown} options={uniq([10, 20, 30, start.down])} suffix="%" value={down} />
        <Picks label={tr('Years', 'বছর')} onChange={setYears} options={uniq([10, 15, 20, 25, start.years])} suffix="" value={years} />
        <Picks label={tr('Interest', 'সুদ')} onChange={setRate} options={uniq([9, 10, 11, 12, start.rate])} suffix="%" value={rate} />
      </div>
      <div className="rounded-[24px] bg-ge-navy p-6 text-white md:px-[30px] md:py-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="m-0 text-[11.5px] font-extrabold uppercase tracking-[.14em] text-[#cfc8ba]">
              {tr('Every month', 'প্রতি মাসে')}
            </p>
            <p aria-live="polite" className="ge-disp m-0 mt-1 text-[40px] leading-[1.05] tabular-nums md:text-[46px]">
              {taka(emi)}
            </p>
          </div>
          <div className="text-right">
            <p className="m-0 text-[11.5px] font-extrabold uppercase tracking-[.14em] text-[#cfc8ba]">
              {tr('Down payment', 'ডাউন পেমেন্ট')}
            </p>
            <p className="ge-disp m-0 mt-1 text-[26px] tabular-nums text-ge-gold-light">
              {formatTaka((price * down) / 100)}
            </p>
          </div>
        </div>
        <div aria-hidden="true" className="mt-[18px] flex h-2 overflow-hidden rounded-full">
          <span className="bg-ge-gold-light" style={{ width: `${pPct}%` }} />
          <span className="flex-1 bg-white/25" />
        </div>
        <p className="m-0 mt-3 text-sm text-[#dcd7cc]">
          {tr(
            `Loan ${formatTaka(loan)} at ${rate}% for ${years} years · total interest ${formatTaka(interest)}`,
            `ঋণ ${formatTaka(loan)}, ${rate}% সুদে ${years} বছর · মোট সুদ ${formatTaka(interest)}`,
          )}
        </p>
      </div>
      {note && <p className="m-0 mt-4 text-[13.5px] text-ge-muted">{note}</p>}
      {link?.label && link.url && (
        <Link
          className="ge-btn mt-[18px] inline-flex h-[54px] w-full items-center justify-center gap-2.5 rounded-full ge-goldbtn font-bold no-underline"
          href={link.url}
        >
          {link.label}
          <Arrow />
        </Link>
      )}
    </div>
  )
}

/**
 * Pushpodhara: installment calculator for plots — size (katha) × price per katha,
 * booking + down payment first, the rest in equal monthly installments (no interest).
 */
export const InstallmentCalculator: React.FC<{
  start: { perKatha: number; katha: number; months: number; booking: number; down: number }
  sizes: number[]
  monthOptions: number[]
  range: [number, number]
  note?: string | null
  link?: { label?: string | null; url?: string | null } | null
}> = ({ start, sizes, monthOptions, range, note, link }) => {
  const [katha, setKatha] = useState(start.katha)
  const [months, setMonths] = useState(start.months)
  const tr = useT()
  const price = katha * start.perKatha
  const upfront = (price * (start.booking + start.down)) / 100
  const rest = Math.max(0, price - upfront)
  const monthly = months > 0 ? rest / months : rest
  const upPct = price > 0 ? Math.round((upfront / price) * 100) : 0
  const uniq = (list: number[]) => [...new Set(list)].sort((a, b) => a - b)
  const kathaText = (k: number) => `${+k.toFixed(1)} ${tr('katha', 'কাঠা')}`

  return (
    <div className="rounded-[32px] border border-ge-line bg-ge-paper p-6 md:p-[38px]">
      <label
        className="block text-[12.5px] font-extrabold uppercase tracking-[.18em] text-ge-gold-ink"
        htmlFor="ge-inst-katha"
      >
        {tr('Plot price', 'প্লটের দাম')}
      </label>
      <p className="m-0 mt-[18px] flex flex-wrap items-baseline gap-x-4">
        <span className="ge-disp text-[52px] leading-none tabular-nums text-ge-navy-2 md:text-[76px]">
          {formatTaka(price)}
        </span>
        <span className="text-[17px] font-bold text-ge-muted">{kathaText(katha)}</span>
      </p>
      <input
        aria-valuetext={kathaText(katha)}
        className="mt-6 w-full accent-ge-gold"
        id="ge-inst-katha"
        max={range[1]}
        min={range[0]}
        onChange={(e) => setKatha(Number(e.target.value))}
        step={0.5}
        type="range"
        value={katha}
      />
      <div className="mt-1 flex justify-between text-[13px] font-semibold text-ge-muted">
        <span>{kathaText(range[0])}</span>
        <span>{kathaText(range[1])}</span>
      </div>
      <div className="mb-6 mt-5 flex flex-col gap-2.5">
        <Picks
          label={tr('Size', 'মাপ')}
          onChange={setKatha}
          options={uniq(sizes)}
          suffix={tr(' katha', ' কাঠা')}
          value={katha}
        />
        <Picks
          label={tr('Months', 'মাস')}
          onChange={setMonths}
          options={uniq([...monthOptions, start.months])}
          suffix=""
          value={months}
        />
      </div>
      <div className="rounded-[24px] bg-ge-navy p-6 text-white md:px-[30px] md:py-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="m-0 text-[11.5px] font-extrabold uppercase tracking-[.14em] text-[#cfc8ba]">
              {tr('Every month', 'প্রতি মাসে')}
            </p>
            <p aria-live="polite" className="ge-disp m-0 mt-1 text-[40px] leading-[1.05] tabular-nums md:text-[46px]">
              {taka(monthly)}
            </p>
          </div>
          <div className="text-right">
            <p className="m-0 text-[11.5px] font-extrabold uppercase tracking-[.14em] text-[#cfc8ba]">
              {tr('Booking + down', 'বুকিং + ডাউন')}
            </p>
            <p className="ge-disp m-0 mt-1 text-[26px] tabular-nums text-ge-gold-light">
              {formatTaka(upfront)}
            </p>
          </div>
        </div>
        <div aria-hidden="true" className="mt-[18px] flex h-2 overflow-hidden rounded-full">
          <span className="bg-ge-gold-light" style={{ width: `${upPct}%` }} />
          <span className="flex-1 bg-white/25" />
        </div>
        <p className="m-0 mt-3 text-sm text-[#dcd7cc]">
          {tr(
            `${formatTaka(rest)} over ${months} months · ${start.booking}% booking, ${start.down}% down · price ${formatTaka(start.perKatha)} per katha`,
            `বাকি ${formatTaka(rest)} ${months} মাসে · ${start.booking}% বুকিং, ${start.down}% ডাউন · প্রতি কাঠা ${formatTaka(start.perKatha)}`,
          )}
        </p>
      </div>
      {note && <p className="m-0 mt-4 text-[13.5px] text-ge-muted">{note}</p>}
      {link?.label && link.url && (
        <Link
          className="ge-btn mt-[18px] inline-flex h-[54px] w-full items-center justify-center gap-2.5 rounded-full ge-goldbtn font-bold no-underline"
          href={link.url}
        >
          {link.label}
          <Arrow />
        </Link>
      )}
    </div>
  )
}

/* ------------------------------ Testimonials ------------------------------ */

export type Testimonial = {
  id: string
  quote: string
  name: string
  meta: string | null
  photo: MediaType | null
}

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

export const TestimonialsSwitcher: React.FC<{ heading?: string | null; items: Testimonial[] }> = ({
  heading,
  items,
}) => {
  const [active, setActive] = useState(0)
  const tr = useT()
  const t = items[active]
  if (!t) return null
  const avatar = (x: Testimonial, big: boolean) =>
    x.photo ? (
      <span
        className={cn(
          'relative block shrink-0 overflow-hidden rounded-full',
          big ? 'size-14' : 'size-10',
        )}
      >
        <Media fill imgClassName="object-cover" resource={x.photo} size="56px" />
      </span>
    ) : (
      <span
        className={cn(
          'ge-disp grid shrink-0 place-items-center rounded-full font-semibold',
          big ? 'size-14 bg-ge-ink text-xl text-ge-gold' : 'size-10 bg-ge-paper-2 text-sm',
        )}
      >
        {initialsOf(x.name)}
      </span>
    )
  return (
    <section className="ge-wrap py-16 md:py-[120px]">
      {heading && (
        <h2 className="m-0 mb-10 text-xs font-bold uppercase tracking-[.16em] text-ge-gold-ink">
          {heading}
        </h2>
      )}
      <div className="flex flex-wrap items-start gap-14">
        <figure className="m-0 flex-[2_1_620px]">
          <svg aria-hidden="true" height="44" viewBox="0 0 56 44" width="56">
            <path
              d="M0 44V26C0 11 8 2 22 0l2 6c-8 2-12 8-12 16h10v22zm32 0V26c0-15 8-24 22-26l2 6c-8 2-12 8-12 16h10v22z"
              fill="#d9a521"
            />
          </svg>
          <blockquote
            aria-live="polite"
            className="ge-disp m-0 mt-6 text-[28px] font-medium leading-[1.18] tracking-[-0.025em] md:text-[40px]"
          >
            {t.quote}
          </blockquote>
          <figcaption className="mt-8 flex items-center gap-4">
            {avatar(t, true)}
            <span>
              <span className="block font-semibold">{t.name}</span>
              {t.meta && <span className="text-sm text-ge-muted">{t.meta}</span>}
            </span>
          </figcaption>
        </figure>
        {items.length > 1 && (
          <div
            aria-label={tr('Choose a testimonial', 'একটি মতামত বেছে নিন')}
            className="flex flex-[1_1_320px] flex-col gap-2.5"
            role="tablist"
          >
            {items.map((x, i) => (
              <button
                aria-selected={i === active}
                className={cn(
                  'flex cursor-pointer items-center gap-3.5 rounded-[18px] border px-5 py-[18px] text-left',
                  i === active ? 'border-ge-ink bg-white' : 'border-ge-line bg-transparent',
                )}
                key={x.id}
                onClick={() => setActive(i)}
                role="tab"
                type="button"
              >
                {avatar(x, false)}
                <span>
                  <span className="block font-semibold">{x.name}</span>
                  {x.meta && <span className="text-[13.5px] text-ge-muted">{x.meta}</span>}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

/* ------------------------------ 360° site tour panel (Pushpodhara) ------------------------------ */

/** A YouTube link becomes its embed link; Matterport gets play=1; others are used as they are. */
const tourEmbed = (url: string): string => {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{11})/)
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?autoplay=1&rel=0`
  if (/matterport\.com\/show/.test(url) && !/[?&]play=/.test(url))
    return `${url}${url.includes('?') ? '&' : '?'}play=1`
  return url
}

/**
 * Pushpodhara: big rounded image with a play button and "stops"; the 3D tour (a third-party
 * frame) only loads after the click, in the same box.
 */
export const TourPanel: React.FC<{
  url: string
  image: MediaType | null
  label?: string | null
  title?: string | null
  stops: { id?: string | null; label?: string | null }[]
}> = ({ url, image, label, title, stops }) => {
  const [started, setStarted] = useState(false)
  const tr = useT()
  return (
    <div className="relative h-[340px] overflow-hidden rounded-[28px] bg-ge-navy md:h-[520px]">
      {started ? (
        <iframe
          allow="autoplay; fullscreen; xr-spatial-tracking; accelerometer; gyroscope"
          allowFullScreen
          className="absolute inset-0 size-full border-0"
          src={tourEmbed(url)}
          title={title || tr('360° site tour', '৩৬০° সাইট ট্যুর')}
        />
      ) : (
        <button
          aria-label={`${tr('Start the 360° tour', '৩৬০° ট্যুর শুরু করুন')}${label ? `: ${label}` : ''}`}
          className="group absolute inset-0 cursor-pointer border-0 bg-transparent p-0 text-left text-white"
          onClick={() => setStarted(true)}
          type="button"
        >
          {image && (
            <Media
              fill
              imgClassName="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              resource={image}
              size="(max-width: 1280px) 100vw, 1280px"
            />
          )}
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(0deg,rgba(20,19,17,.75),rgba(20,19,17,.1)_55%)]"
          />
          {label && (
            <span className="absolute left-5 top-5 rounded-full bg-white/90 px-4 py-2 text-xs font-extrabold uppercase tracking-[.14em] text-ge-navy-2 md:left-7 md:top-7">
              {label}
            </span>
          )}
          <span className="absolute left-1/2 top-1/2 grid size-[84px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white shadow-[0_20px_40px_-16px_rgba(0,0,0,.6)] transition-transform duration-300 group-hover:scale-105 md:size-[104px]">
            <svg aria-hidden="true" height="40" viewBox="0 0 24 24" width="40">
              <path d="M8 5v14l11-7z" fill="var(--color-ge-cta)" />
            </svg>
          </span>
          {stops.length > 0 && (
            <span className="absolute inset-x-4 bottom-4 hidden gap-2.5 sm:flex md:inset-x-7 md:bottom-7">
              {stops.map((s, i) => (
                <span
                  className={cn(
                    'flex-1 rounded-2xl px-4 py-3 text-[14px] font-bold backdrop-blur-md',
                    i === 0 ? 'bg-white text-ge-navy-2' : 'bg-[rgba(22,21,19,.55)] text-white',
                  )}
                  key={s.id || i}
                >
                  <small
                    className={cn(
                      'block text-[11px] font-extrabold uppercase tracking-[.14em]',
                      i === 0 ? 'text-ge-gold-ink' : 'text-ge-gold-light',
                    )}
                  >
                    {tr('Stop', 'স্টপ')} {i + 1}
                  </small>
                  {s.label}
                </span>
              ))}
            </span>
          )}
        </button>
      )}
    </div>
  )
}
