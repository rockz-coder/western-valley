import Link from '@/i18n/client' // Pushpodhara: keeps Bangla visitors on /bn pages
import { pick } from '@/i18n'
import { getRequestLocale } from '@/i18n/server'
import React from 'react'

import type {
  ConstructionProgressBlock,
  FaqBlock,
  LocationBlock,
  PaperworkBlock,
  PaymentPlansBlock,
  WhyBuyBlock,
} from '@/payload-types'

import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

import type { PropertyStrings } from '../strings'
import {
  asMedia,
  dayMonthYear,
  eyebrowClass,
  h2Class,
  mediaURL,
  monthYear,
  sectionClass,
} from './shared'

/* Goldeneye: property page sections that need no interaction (rendered on the server). */

/* ------------------------------------------------------------------ */
/* Construction progress                                               */
/* ------------------------------------------------------------------ */

const STAGE_DOT: Record<string, string> = {
  inProgress: 'bg-ge-gold',
  done: 'bg-ge-ink',
  upcoming: 'bg-white border-[#d9d5cc]',
}

export const ProgressSection: React.FC<{
  block: ConstructionProgressBlock
  t: PropertyStrings
}> = ({ block, t }) => {
  const stages = block.stages || []
  const updates = block.updates || []
  if (!stages.length && !updates.length && block.overallPercent == null) return null

  return (
    <section aria-labelledby="pg-h" className={cn(sectionClass, 'gap-6')} id="progress">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className={h2Class} id="pg-h">
          {block.heading}
        </h2>
        {block.overallPercent != null && (
          <p className="m-0 font-semibold">
            <span className="tabular-nums text-ge-ok">{block.overallPercent}%</span> {t.complete}
            {block.statusNote ? ` · ${block.statusNote}` : ''}
          </p>
        )}
      </div>

      {stages.length > 0 && (
        <ol className="m-0 ml-2 list-none border-l-2 border-ge-line p-0">
          {stages.map((stage, i) => {
            const photo = asMedia(stage.photo)
            const when =
              stage.status === 'inProgress'
                ? `${monthYear(stage.date, getRequestLocale())}${stage.date ? ' · ' : ''}${t.now.toUpperCase()}`
                : stage.status === 'upcoming'
                  ? `${t.target.toUpperCase()}${stage.date ? ` · ${monthYear(stage.date, getRequestLocale())}` : ''}`
                  : monthYear(stage.date, getRequestLocale())
            return (
              <li
                className={cn(
                  'relative flex flex-wrap items-start gap-5 pl-8',
                  i < stages.length - 1 && 'pb-8',
                )}
                key={stage.id || i}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute -left-[9px] top-0.5 h-4 w-4 rounded-full border-[3px] border-ge-paper',
                    STAGE_DOT[stage.status] || STAGE_DOT.done,
                  )}
                />
                <div className="flex-[1_1_260px]">
                  {when && (
                    <p
                      className={cn(
                        'm-0 text-[13px] font-bold',
                        stage.status === 'inProgress' ? 'text-ge-gold-ink' : 'text-ge-muted',
                      )}
                    >
                      {when}
                    </p>
                  )}
                  <p className="ge-disp mb-1.5 mt-1 text-[22px] font-semibold">{stage.title}</p>
                  {stage.text && <p className="m-0 text-[15px] text-ge-muted">{stage.text}</p>}
                </div>
                {photo && (
                  <div className="relative h-[130px] w-[200px] overflow-hidden rounded-[14px]">
                    <Media fill imgClassName="object-cover" resource={photo} size="200px" />
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      )}

      {updates.length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className="m-0 text-[17px] font-semibold">{t.latestUpdates}</h3>
          {updates.map((update, i) => {
            const photos = (update.photos || []).map(asMedia).filter(Boolean)
            return (
              <div
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-ge-line bg-white p-4"
                key={update.id || i}
              >
                <div className="flex-[1_1_240px]">
                  <p className="m-0 text-[13px] font-bold text-ge-gold-ink">
                    {dayMonthYear(update.date, getRequestLocale())}
                  </p>
                  {update.text && <p className="m-0 mt-1 text-[15px]">{update.text}</p>}
                </div>
                {photos.length > 0 && (
                  <div className="flex gap-2">
                    {photos.slice(0, 3).map((p, j) => (
                      <div className="relative h-16 w-24 overflow-hidden rounded-lg" key={j}>
                        <Media fill imgClassName="object-cover" resource={p} size="96px" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Location                                                            */
/* ------------------------------------------------------------------ */

export const LocationSection: React.FC<{
  block: LocationBlock
  projectTitle: string
  t: PropertyStrings
}> = ({ block, projectTitle, t }) => {
  const places = block.nearbyPlaces || []
  const map = asMedia(block.mapImage)
  const directions =
    block.directionsUrl ||
    (block.latitude != null && block.longitude != null
      ? `https://www.google.com/maps/search/?api=1&query=${block.latitude},${block.longitude}`
      : '')
  if (!places.length && !block.address && !map && !directions) return null

  return (
    <section aria-labelledby="lc-h" className={sectionClass} id="location">
      <h2 className={h2Class} id="lc-h">
        {block.heading}
      </h2>
      {block.address && <p className="m-0 whitespace-pre-line text-ge-muted">{block.address}</p>}
      <div className="flex flex-wrap gap-5">
        <div className="relative min-h-[320px] flex-[3_1_380px] overflow-hidden rounded-3xl border border-ge-line bg-[#e8e5de] md:min-h-[380px]">
          {map ? (
            <Media
              fill
              imgClassName="object-cover"
              resource={map}
              size="(max-width: 860px) 100vw, 60vw"
            />
          ) : (
            <>
              {/* Simple drawn map (design) when no map image is uploaded */}
              <div aria-hidden="true" className="absolute inset-x-0 top-[46%] h-[18px] bg-white" />
              <div aria-hidden="true" className="absolute inset-y-0 left-[30%] w-2.5 bg-white" />
              <div
                aria-hidden="true"
                className="absolute left-[55%] top-[12%] h-[26%] w-[30%] rounded-[45%] bg-[#CFDDE3]"
              />
              <div
                aria-hidden="true"
                className="absolute left-[8%] top-[62%] h-[22%] w-[18%] rounded-[14px] bg-[#D6E2CF]"
              />
              <span className="absolute left-[62%] top-[52%] flex -translate-x-1/2 -translate-y-full flex-col items-center">
                <span className="whitespace-nowrap rounded-xl bg-ge-ink px-3 py-2 text-[13px] font-bold text-white">
                  {projectTitle}
                </span>
                <span className="h-3.5 w-0.5 bg-ge-ink" />
              </span>
            </>
          )}
          {directions && (
            <a
              className="absolute bottom-4 left-4 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-ge-ink no-underline shadow-[0_8px_18px_-10px_rgba(0,0,0,.4)]"
              href={directions}
              rel="noopener noreferrer"
              target="_blank"
            >
              {t.getDirections}
            </a>
          )}
        </div>
        {places.length > 0 && (
          <ul className="m-0 flex flex-[2_1_280px] list-none flex-col p-0">
            {places.map((place, i) => (
              <li
                className={cn(
                  'flex justify-between gap-3 py-3.5',
                  i < places.length - 1 && 'border-b border-ge-line',
                )}
                key={place.id || i}
              >
                <span>
                  <span className="block font-semibold">{place.name}</span>
                  {place.note && <span className="text-[13px] text-ge-muted">{place.note}</span>}
                </span>
                {place.distance && (
                  <strong className="text-right text-sm tabular-nums">{place.distance}</strong>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Paperwork and legal                                                 */
/* ------------------------------------------------------------------ */

export const PaperworkSection: React.FC<{ block: PaperworkBlock; t: PropertyStrings }> = ({
  block,
  t,
}) => {
  const items = block.items || []
  if (!items.length) return null
  const checklist = asMedia(block.checklist)

  return (
    <section
      aria-labelledby="dc-h"
      className="flex scroll-mt-28 flex-col gap-6 rounded-[28px] bg-ge-ink p-6 text-white md:p-10"
      id="documents"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-[560px]">
          {block.eyebrow && <p className={cn(eyebrowClass, 'text-ge-gold')}>{block.eyebrow}</p>}
          <h2
            className="ge-disp m-0 text-[32px] font-semibold leading-[1.02] md:text-[40px]"
            id="dc-h"
          >
            {block.heading}
          </h2>
        </div>
        {checklist && (
          <a
            className="ge-btn inline-flex h-12 items-center rounded-full bg-ge-cta px-5 font-bold text-white no-underline"
            href={mediaURL(checklist)}
            rel="noopener noreferrer"
            target="_blank"
          >
            {block.checklistLabel || pick(getRequestLocale())('Checklist', 'চেকলিস্ট')}
          </a>
        )}
      </div>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-2.5 p-0">
        {items.map((item, i) => {
          const file = asMedia(item.file)
          return (
            <li
              className="flex items-center justify-between gap-3 rounded-2xl bg-ge-navy px-[18px] py-4"
              key={item.id || i}
            >
              <span>
                <span className="block font-semibold">{item.title}</span>
                <span
                  className={cn(
                    'text-[13px]',
                    item.status === 'verified' ? 'text-[#8FD9AE]' : 'text-ge-gold-soft',
                  )}
                >
                  {t.paperworkStatus[item.status] || item.status}
                  {item.description ? ` · ${item.description}` : ''}
                </span>
              </span>
              {file && (
                <a
                  aria-label={`${t.view} ${item.title}`}
                  className="text-[13.5px] font-semibold text-ge-gold-soft underline underline-offset-4 hover:text-white"
                  href={mediaURL(file)}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {t.view}
                </a>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Payment plans                                                       */
/* ------------------------------------------------------------------ */

export const PaymentPlansSection: React.FC<{ block: PaymentPlansBlock }> = ({ block }) => {
  const plans = block.plans || []
  if (!plans.length) return null
  return (
    <section aria-labelledby="pp-h" className={sectionClass} id="payment">
      <h2 className={h2Class} id="pp-h">
        {block.heading}
      </h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
        {plans.map((plan, i) => (
          <article
            className={cn(
              'rounded-[22px] border p-[26px]',
              plan.highlighted ? 'border-[#f5d27a] bg-ge-gold-soft' : 'border-ge-line bg-white',
            )}
            key={plan.id || i}
          >
            {plan.label && (
              <p
                className={cn(
                  'm-0 text-[13px]',
                  plan.highlighted ? 'text-[#33302b]' : 'text-ge-muted',
                )}
              >
                {plan.label}
              </p>
            )}
            <p className="ge-disp m-0 mt-1.5 text-[28px] font-semibold">{plan.title}</p>
            {plan.description && (
              <p
                className={cn(
                  'm-0 mt-2.5 text-[14.5px]',
                  plan.highlighted ? 'text-[#33302b]' : 'text-ge-muted',
                )}
              >
                {plan.description}
              </p>
            )}
          </article>
        ))}
      </div>
      {block.note && <p className="m-0 mt-1.5 text-[14.5px] text-ge-muted">{block.note}</p>}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Why buy                                                             */
/* ------------------------------------------------------------------ */

export const WhyBuySection: React.FC<{ block: WhyBuyBlock }> = ({ block }) => {
  const points = block.points || []
  const quote = block.testimonial?.quote
  const stats = block.stats || []
  if (!points.length && !quote) return null
  return (
    <section aria-labelledby="wb-h" className="flex flex-wrap gap-5" id="why-buy">
      {points.length > 0 && (
        <div className="flex flex-[1_1_340px] flex-col gap-4 rounded-3xl border border-ge-line bg-white p-8">
          <h2 className="ge-disp m-0 text-[32px] font-semibold leading-[1.05]" id="wb-h">
            {block.heading}
          </h2>
          <ul className="m-0 flex list-none flex-col gap-3.5 p-0 text-[15px] leading-[1.55]">
            {points.map((p, i) => (
              <li className="flex gap-2.5" key={p.id || i}>
                <span aria-hidden="true" className="font-bold text-ge-gold-ink">
                  →
                </span>
                {p.text}
              </li>
            ))}
          </ul>
        </div>
      )}
      {quote && (
        <div className="flex flex-[1_1_340px] flex-col gap-[18px] rounded-3xl bg-ge-navy p-8 text-white">
          {block.testimonial?.label && (
            <p className={cn(eyebrowClass, 'm-0 text-ge-gold')}>{block.testimonial.label}</p>
          )}
          <blockquote className="ge-disp m-0 text-2xl font-medium leading-[1.25]">
            “{quote}”
          </blockquote>
          {(block.testimonial?.name || block.testimonial?.role) && (
            <p className="m-0 text-sm text-[#d9d4c8]">
              {[block.testimonial?.name, block.testimonial?.role].filter(Boolean).join(' · ')}
            </p>
          )}
          {stats.length > 0 && (
            <div className="mt-auto grid grid-cols-3 gap-2.5 border-t border-white/[.14] pt-4">
              {stats.map((s, i) => (
                <div key={s.id || i}>
                  <p className="ge-disp m-0 text-[28px] font-semibold tabular-nums text-ge-gold">
                    {s.value}
                  </p>
                  <p className="m-0 text-[12.5px] text-[#d9d4c8]">{s.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

export const FaqSection: React.FC<{ block: FaqBlock }> = ({ block }) => {
  const items = block.items || []
  if (!items.length) return null
  return (
    <section aria-labelledby="fq-h" className="scroll-mt-28" id="faq">
      <h2 className={cn(h2Class, 'mb-[18px]')} id="fq-h">
        {block.heading}
      </h2>
      <div className="border-t border-ge-ink">
        {items.map((item, i) => (
          <details className="group border-b border-ge-line py-5" key={item.id || i} open={i === 0}>
            <summary className="flex cursor-pointer list-none justify-between gap-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
              {item.question}
              <span
                aria-hidden="true"
                className="text-2xl text-ge-gold-ink transition-transform duration-300 group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="m-0 mt-3 whitespace-pre-line leading-[1.7] text-ge-muted">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* You may also like                                                   */
/* ------------------------------------------------------------------ */

export type RelatedCard = {
  id: number | string
  title: string
  slug: string
  location?: string | null
  startingPrice?: string | null
  image?: unknown
}

export const RelatedSection: React.FC<{
  heading?: string | null
  cards: RelatedCard[]
  t: PropertyStrings
}> = ({ heading, cards, t }) => {
  if (!cards.length) return null
  return (
    <section aria-labelledby="ym-h" className="ge-wrap py-16 md:py-28">
      <h2
        className="ge-disp m-0 mb-8 text-[36px] font-semibold leading-none md:text-[48px]"
        id="ym-h"
      >
        {heading}
      </h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-[22px]">
        {cards.map((card) => {
          const image = asMedia(card.image)
          return (
            <Link
              className="ge-lift block overflow-hidden rounded-[22px] border border-ge-line bg-white text-ge-ink no-underline"
              href={`/projects/${card.slug}`}
              key={card.id}
            >
              <span className="ge-zoom relative block aspect-[16/10] bg-ge-navy">
                {image && (
                  <Media
                    fill
                    imgClassName="object-cover"
                    resource={image}
                    size="(max-width: 860px) 100vw, 33vw"
                  />
                )}
              </span>
              <span className="block px-5 py-[18px]">
                <span className="ge-disp block text-[22px] font-semibold">{card.title}</span>
                {card.location && (
                  <span className="mt-0.5 block text-sm text-ge-muted">{card.location}</span>
                )}
                {card.startingPrice && (
                  <span className="mt-2.5 block font-bold tabular-nums">
                    {t.from} {card.startingPrice}
                  </span>
                )}
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
