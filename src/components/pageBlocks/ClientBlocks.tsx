'use client'

import Link from '@/i18n/client' // Pushpodhara: keeps Bangla visitors on /bn pages
import { useT } from '@/i18n/client'
import React, { useState } from 'react'

import { Media } from '@/components/Media'
import type { GeTimelineBlock, Media as MediaType } from '@/payload-types'
import { cn } from '@/utilities/ui'

import { LeadForm, type LeadFormProps, type SimpleFormField } from './LeadForm'
import { Eyebrow, HeadingText, h2Big } from './text'

/* Goldeneye: interactive page blocks (client components). */

/* ------------------------------ Timeline ------------------------------ */

export const TimelineBlock: React.FC<Pick<GeTimelineBlock, 'eyebrow' | 'heading' | 'items'>> = ({
  eyebrow,
  heading,
  items,
}) => {
  const list = items || []
  const [active, setActive] = useState(Math.max(0, list.length - 1))
  if (!list.length) return null
  return (
    <section className="bg-ge-ink text-white">
      <div className="ge-wrap flex flex-wrap items-start gap-14 py-20 md:py-[120px]">
        <div className="flex-[1_1_360px] md:sticky md:top-10">
          <Eyebrow className="text-ge-gold" text={eyebrow} />
          {heading && (
            <h2 className={h2Big}>
              <HeadingText goldClass="text-ge-gold-light" text={heading} />
            </h2>
          )}
          <p
            aria-live="polite"
            className="ge-disp m-0 mt-8 text-[110px] font-semibold leading-[.8] tabular-nums text-ge-gold md:mt-10 md:text-[160px]"
          >
            {list[active]?.year}
          </p>
        </div>
        <ol className="m-0 flex flex-[1_1_520px] list-none flex-col p-0">
          {list.map((m, i) => {
            const on = i === active
            return (
              <li key={m.id || i}>
                <button
                  aria-pressed={on}
                  className={cn(
                    'flex w-full cursor-pointer items-start gap-5 border-0 border-t border-white/15 bg-transparent py-[30px] text-left text-white transition-opacity duration-400 md:gap-7',
                    on ? 'opacity-100' : 'opacity-55 hover:opacity-80',
                  )}
                  onClick={() => setActive(i)}
                  type="button"
                >
                  <span
                    className={cn(
                      'ge-disp w-[72px] shrink-0 text-[26px] font-semibold tabular-nums md:w-24 md:text-[30px]',
                      on ? 'text-ge-gold' : 'text-white',
                    )}
                  >
                    {m.year}
                  </span>
                  <span>
                    <span className="ge-disp block text-[22px] font-semibold leading-[1.15] md:text-[26px]">
                      {m.title}
                    </span>
                    {m.text && (
                      <span className="mt-2 block text-[15.5px] leading-[1.6] text-[#d9d4c8]">
                        {m.text}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

/* ------------------------------ Portfolio ------------------------------ */

export type PortfolioItem = {
  id: string
  name: string
  location: string | null
  year: string | null
  status: 'completed' | 'ongoing' | 'upcoming'
  url: string | null
  image: MediaType | null
}

const STATUS = {
  completed: { label: 'Completed', cls: 'bg-ge-ok-bg text-ge-ok' },
  ongoing: { label: 'Ongoing', cls: 'bg-ge-warn-bg text-ge-warn' },
  upcoming: { label: 'Upcoming', cls: 'bg-white text-ge-ink' },
}
const STATUS_BN: Record<string, string> = {
  completed: 'সম্পন্ন',
  ongoing: 'চলমান',
  upcoming: 'আসন্ন',
} as const

export const PortfolioGrid: React.FC<{
  heading?: string | null
  showFilter?: boolean | null
  items: PortfolioItem[]
}> = ({ heading, showFilter, items }) => {
  const [filter, setFilter] = useState<'all' | PortfolioItem['status']>('all')
  const tr = useT()
  if (!items.length) return null
  const statuses = (['completed', 'ongoing', 'upcoming'] as const).filter((s) =>
    items.some((i) => i.status === s),
  )
  const shown = items.filter((i) => filter === 'all' || i.status === filter)

  return (
    <section className="ge-wrap pb-16 md:pb-[120px]">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        {heading && (
          <h2 className={h2Big}>
            <HeadingText text={heading} />
          </h2>
        )}
        {showFilter !== false && statuses.length > 1 && (
          <div
            aria-label={tr('Filter by status', 'অবস্থা অনুযায়ী দেখুন')}
            className="flex flex-wrap gap-1 rounded-full bg-ge-paper-2 p-1"
            role="group"
          >
            {(['all', ...statuses] as const).map((s) => (
              <button
                aria-pressed={filter === s}
                className={cn(
                  'h-10 cursor-pointer rounded-full border-0 px-4 text-sm font-semibold',
                  filter === s ? 'bg-ge-ink text-white' : 'bg-transparent text-ge-ink',
                )}
                key={s}
                onClick={() => setFilter(s)}
                type="button"
              >
                {s === 'all' ? tr('All', 'সব') : tr(STATUS[s].label, STATUS_BN[s])}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))] gap-5">
        {shown.map((p) => {
          const body = (
            <>
              <span
                className={cn(
                  'ge-zoom relative block aspect-[4/3]',
                  p.image ? 'bg-ge-navy' : 'bg-ge-gold-soft',
                )}
              >
                {p.image ? (
                  <Media
                    fill
                    imgClassName="object-cover"
                    resource={p.image}
                    size="(max-width: 860px) 100vw, 33vw"
                  />
                ) : (
                  <span className="ge-disp absolute inset-0 grid place-items-center px-6 text-center text-[22px] font-semibold text-ge-gold-ink">
                    {p.name}
                  </span>
                )}
                <span
                  className={cn(
                    'absolute left-3 top-3 rounded-full px-2.5 py-[5px] text-xs font-bold',
                    STATUS[p.status].cls,
                  )}
                >
                  {STATUS[p.status].label}
                </span>
              </span>
              <span className="flex items-end justify-between gap-3 px-5 py-[18px]">
                <span>
                  <span className="ge-disp block text-[21px] font-semibold">{p.name}</span>
                  {p.location && <span className="text-sm text-ge-muted">{p.location}</span>}
                </span>
                {p.year && (
                  <span className="whitespace-nowrap text-right text-[13.5px] tabular-nums text-ge-muted">
                    {p.year}
                  </span>
                )}
              </span>
            </>
          )
          const cls =
            'ge-lift flex flex-col overflow-hidden rounded-[22px] border border-ge-line bg-white text-ge-ink no-underline'
          return p.url ? (
            <Link className={cls} href={p.url} key={p.id}>
              {body}
            </Link>
          ) : (
            <div className={cls} key={p.id}>
              {body}
            </div>
          )
        })}
      </div>
    </section>
  )
}

/* ------------------------------ Contact form + offices ------------------------------ */

export type Office = {
  id: string
  tab: string
  name?: string | null
  address?: string | null
  hours?: string | null
  phone?: string | null
  mapEmbedUrl?: string | null
  directionsUrl?: string | null
}

export type { SimpleFormField }

type ContactFormProps = LeadFormProps & { offices: Office[] }

export const ContactFormSection: React.FC<ContactFormProps> = ({ offices, ...form }) => {
  const [office, setOffice] = useState(0)
  const o = offices[office]
  const tr = useT()
  const embed =
    o?.mapEmbedUrl && /^https:\/\/www\.google\.com\/maps\/embed/.test(o.mapEmbedUrl)
      ? o.mapEmbedUrl
      : null

  return (
    <section className="ge-wrap flex flex-wrap items-start gap-8 pb-20 md:pb-[112px]">
      <div className="min-w-0 flex-[3_1_560px] rounded-[28px] border border-ge-line bg-white p-6 md:p-11">
        <LeadForm {...form} />
      </div>

      {o && (
        <aside aria-label={tr('Offices', 'অফিস')} className="flex min-w-0 flex-[2_1_380px] flex-col gap-3.5">
          {offices.length > 1 && (
            <div
              className="flex flex-wrap gap-1 self-start rounded-full bg-ge-paper-2 p-1"
              role="tablist"
            >
              {offices.map((of, i) => (
                <button
                  aria-selected={i === office}
                  className={cn(
                    'h-10 cursor-pointer rounded-full border-0 px-4 text-sm font-semibold',
                    i === office ? 'bg-ge-ink text-white' : 'bg-transparent text-ge-ink',
                  )}
                  key={of.id}
                  onClick={() => setOffice(i)}
                  role="tab"
                  type="button"
                >
                  {of.tab}
                </button>
              ))}
            </div>
          )}
          <div className="relative h-[280px] overflow-hidden rounded-[24px] border border-ge-line bg-[#e8e5de]">
            {embed ? (
              <iframe
                allowFullScreen
                className="absolute inset-0 size-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={embed}
                title={`Map: ${o.name || o.tab}`}
              />
            ) : (
              <>
                <div aria-hidden="true" className="absolute inset-x-0 top-[54%] h-3.5 bg-white" />
                <div aria-hidden="true" className="absolute inset-y-0 left-[36%] w-2.5 bg-white" />
                <div
                  aria-hidden="true"
                  className="absolute left-[62%] top-[10%] h-[30%] w-[26%] rounded-[14px] bg-[#D6E2CF]"
                />
                <span className="absolute left-[48%] top-1/2 flex -translate-x-1/2 -translate-y-full flex-col items-center">
                  <span className="whitespace-nowrap rounded-xl bg-ge-ink px-3 py-2 text-[13px] font-bold text-white">
                    {o.tab}
                  </span>
                  <span className="h-3.5 w-0.5 bg-ge-ink" />
                </span>
              </>
            )}
          </div>
          <div className="flex flex-col gap-3.5 rounded-[24px] border border-ge-line bg-white p-[26px]">
            {(o.name || o.tab) && (
              <h2 className="ge-disp m-0 text-[26px] font-semibold">{o.name || o.tab}</h2>
            )}
            {o.address && <p className="m-0 whitespace-pre-line leading-[1.6]">{o.address}</p>}
            {(o.hours || o.phone) && (
              <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-[18px] gap-y-2 text-[14.5px]">
                {o.hours && (
                  <>
                    <dt className="text-ge-muted">{tr('Hours', 'সময়')}</dt>
                    <dd className="m-0">{o.hours}</dd>
                  </>
                )}
                {o.phone && (
                  <>
                    <dt className="text-ge-muted">{tr('Phone', 'ফোন')}</dt>
                    <dd className="m-0">
                      <a className="text-ge-ink" href={`tel:${o.phone.replace(/[^\d+]/g, '')}`}>
                        {o.phone}
                      </a>
                    </dd>
                  </>
                )}
              </dl>
            )}
            {o.directionsUrl && (
              <a
                className="ge-btn inline-flex h-[46px] items-center self-start rounded-full bg-ge-ink px-5 text-sm font-semibold text-white no-underline"
                href={o.directionsUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                {tr('Get directions ↗', 'পথ দেখুন ↗')}
              </a>
            )}
          </div>
        </aside>
      )}
    </section>
  )
}
