import Link from '@/i18n/client' // Pushpodhara: keeps Bangla visitors on /bn pages
import { pick } from '@/i18n'
import { getRequestLocale } from '@/i18n/server'
import React from 'react'

import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import type {
  GeAccordionBlock,
  GeCardsBlock,
  GeContactCardsBlock,
  GeCtaBandBlock,
  GeDesksBlock,
  GeFeaturePanelBlock,
  GeHeroBlock,
  GeImageTextBlock,
  GeRecognitionBlock,
  GeStatsBlock,
  GeStepsBlock,
  GeTeamBlock,
  GeTextBlock,
} from '@/payload-types'
import { cn } from '@/utilities/ui'

import { ButtonLink, ButtonRow } from './buttons'
import { BG, Eyebrow, HeadingText, Paragraphs, asMedia, h2Big, isExternal } from './text'

// Pushpodhara: `trFor()('English', 'বাংলা')` — picks the page language
const trFor = () => pick(getRequestLocale())

/* Goldeneye: full-width page blocks (server components). Design: About + Contact. */

const ext = (url?: string | null) =>
  isExternal(url) ? { target: '_blank', rel: 'noopener noreferrer' } : {}

/* ------------------------------ Page hero ------------------------------ */

export const HeroBlock: React.FC<GeHeroBlock> = ({
  breadcrumb,
  heading,
  text,
  image,
  sideImage,
}) => {
  const main = asMedia(image)
  const side = asMedia(sideImage)
  const crumb = breadcrumb ? (
    <nav aria-label={trFor()('Breadcrumb', 'ব্রেডক্রাম্ব')} className="text-[13.5px] text-ge-muted">
      <Link className="text-ge-muted no-underline hover:underline" href="/">
        {trFor()('Home', 'হোম')}
      </Link>{' '}
      /{' '}
      <span aria-current="page" className="font-semibold text-ge-ink">
        {breadcrumb}
      </span>
    </nav>
  ) : null
  // leading last: the class merger drops it when a text size comes after it
  const h1 = 'ge-disp m-0 font-semibold text-[52px] sm:text-[72px] lg:text-[112px] leading-[.9]'

  if (!main) {
    // Contact layout: heading left, text right
    return (
      <section className="ge-wrap pb-12 pt-10 md:pb-[56px] md:pt-14">
        {crumb}
        <div className="mt-6 flex flex-wrap items-end justify-between gap-8">
          <h1 className={h1}>
            <HeadingText text={heading} />
          </h1>
          {text && (
            <div className="max-w-[380px] text-[17px] leading-[1.6] text-ge-muted">
              <Paragraphs text={text} />
            </div>
          )}
        </div>
      </section>
    )
  }

  // About layout: big heading, big image, text + small image
  return (
    <section className="ge-wrap pb-16 pt-10 md:pb-24 md:pt-14">
      {crumb}
      <h1 className={cn(h1, 'mt-7 max-w-[1180px] lg:text-[120px] leading-[.9]')}>
        <HeadingText text={heading} />
      </h1>
      <div className="mt-10 flex flex-wrap items-end gap-6 md:mt-14">
        <div className="ge-zoom relative h-[320px] flex-[3_1_560px] overflow-hidden rounded-[28px] bg-ge-navy md:h-[520px]">
          <Media
            fill
            imgClassName="object-cover object-[center_40%]"
            priority
            resource={main}
            size="(max-width: 860px) 100vw, 66vw"
          />
        </div>
        <div className="flex flex-[1_1_320px] flex-col gap-[22px] pb-2">
          {text && (
            <div className="text-[19px] leading-[1.65]">
              <Paragraphs text={text} />
            </div>
          )}
          {side && (
            <div className="ge-zoom relative h-[220px] overflow-hidden rounded-[22px] bg-ge-navy">
              <Media
                fill
                imgClassName="object-cover"
                resource={side}
                size="(max-width: 860px) 100vw, 33vw"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ Contact cards ------------------------------ */

const CARD_STYLE: Record<string, { box: string; label: string; icon: string }> = {
  navy: { box: 'bg-ge-ink text-white', label: 'text-[#d9d4c8]', icon: '#f2c64f' },
  green: { box: 'bg-ge-ok text-white', label: 'text-[#CDEBD9]', icon: 'currentColor' },
  white: {
    box: 'border border-ge-line bg-white text-ge-ink',
    label: 'text-ge-muted',
    icon: '#8a6107',
  },
  sand: { box: 'bg-ge-gold-soft text-ge-ink', label: 'text-[#33302b]', icon: '#1a1917' },
}

const ICONS: Record<string, React.ReactNode> = {
  phone: (
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
  ),
  whatsapp: <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z" />,
  email: (
    <>
      <rect height="16" rx="2" width="20" x="2" y="4" />
      <path d="m22 6-10 7L2 6" />
    </>
  ),
  calendar: (
    <>
      <rect height="18" rx="2" width="18" x="3" y="4" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </>
  ),
  pin: (
    <>
      <path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
}

export const ContactCardsBlock: React.FC<GeContactCardsBlock> = ({ cards, mobileBar }) => {
  const list = cards || []
  if (!list.length) return null
  const bar = list.filter((c) => c.barLabel).slice(0, 3)
  return (
    <section className="ge-wrap pb-16 md:pb-[72px]">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-3.5">
        {list.map((card, i) => {
          const s = CARD_STYLE[card.style || 'navy'] || CARD_STYLE.navy
          const long = (card.value || '').length > 18
          return (
            <a
              className={cn(
                'ge-lift flex min-h-[190px] flex-col gap-7 rounded-[22px] p-[26px] no-underline',
                s.box,
              )}
              href={card.url}
              key={card.id || i}
              {...ext(card.url)}
            >
              <svg
                aria-hidden="true"
                fill="none"
                height="28"
                stroke={s.icon}
                strokeWidth="1.8"
                viewBox="0 0 24 24"
                width="28"
              >
                {ICONS[card.icon || 'phone']}
              </svg>
              <span className="mt-auto">
                <span className={cn('block text-sm', s.label)}>{card.label}</span>
                <span
                  className={cn(
                    'ge-disp block break-words font-semibold tabular-nums',
                    long ? 'text-[22px]' : 'text-[26px]',
                  )}
                >
                  {card.value}
                </span>
              </span>
            </a>
          )
        })}
      </div>
      {mobileBar && bar.length > 0 && (
        <>
          <div aria-hidden="true" className="h-20 md:hidden" />
          <nav
            aria-label={trFor()('Quick actions', 'দ্রুত যোগাযোগ')}
            className="fixed inset-x-3 bottom-3 z-50 flex gap-2 rounded-[22px] bg-ge-ink p-2 md:hidden"
          >
            {bar.map((card, i) => (
              <a
                className={cn(
                  'grid h-12 flex-1 place-items-center rounded-2xl text-sm font-semibold no-underline',
                  card.style === 'green'
                    ? 'bg-ge-ok text-white'
                    : card.style === 'sand' || i === bar.length - 1
                      ? 'flex-[1.4] bg-ge-cta font-bold text-white'
                      : 'border border-white/20 text-white',
                )}
                href={card.url}
                key={card.id || i}
                {...ext(card.url)}
              >
                {card.barLabel}
              </a>
            ))}
          </nav>
        </>
      )}
    </section>
  )
}

/* ------------------------------ Department contacts ------------------------------ */

const tel = (phone: string) => phone.replace(/[^\d+]/g, '')
const wa = (phone: string) => `https://wa.me/${phone.replace(/\D/g, '')}`

export const DesksBlock: React.FC<GeDesksBlock> = ({ heading, desks }) => {
  const list = desks || []
  if (!list.length) return null
  return (
    <section className="bg-ge-ink text-white">
      <div className="ge-wrap py-20 md:py-[104px]">
        {heading && (
          <h2 className={cn(h2Big, 'mb-10 md:text-[52px]')}>
            <HeadingText goldClass="text-ge-gold-light" text={heading} />
          </h2>
        )}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] border-t border-white/15">
          {list.map((d, i) => (
            <div
              className="border-b border-white/10 py-[26px] pr-6 md:border-b-0 md:border-r md:pl-6 md:first:pl-0 md:last:border-r-0"
              key={d.id || i}
            >
              <p className="ge-disp m-0 text-[22px] font-semibold">{d.name}</p>
              {d.text && <p className="m-0 mb-3.5 mt-1.5 text-sm text-[#d9d4c8]">{d.text}</p>}
              {d.phone && (
                <a
                  className="block tabular-nums text-ge-gold-soft no-underline hover:underline"
                  href={d.whatsapp ? wa(d.phone) : `tel:${tel(d.phone)}`}
                  {...(d.whatsapp ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {d.whatsapp ? `WhatsApp ${d.phone}` : d.phone}
                </a>
              )}
              {d.email && (
                <a
                  className="mt-1 block break-all text-sm text-ge-gold-soft no-underline hover:underline"
                  href={`mailto:${d.email}`}
                >
                  {d.email}
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ Statement cards ------------------------------ */

const STATEMENT: Record<string, { box: string; label: string }> = {
  sand: { box: 'bg-ge-gold-soft', label: 'text-ge-ink' },
  white: { box: 'border border-ge-line bg-white', label: 'text-ge-gold-ink' },
  navy: { box: 'bg-ge-ink text-white', label: 'text-ge-gold' },
}

export const CardsBlock: React.FC<GeCardsBlock> = ({ cards }) => {
  const list = cards || []
  if (!list.length) return null
  return (
    <section className="ge-wrap pt-16 md:pt-[120px]">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(380px,100%),1fr))] gap-6">
        {list.map((c, i) => {
          const s = STATEMENT[c.style || 'sand'] || STATEMENT.sand
          return (
            <div
              className={cn(
                'flex min-h-[280px] flex-col gap-[18px] rounded-[28px] p-8 md:min-h-[340px] md:p-11',
                s.box,
              )}
              key={c.id || i}
            >
              <p className={cn('m-0 text-xs font-bold uppercase tracking-[.16em]', s.label)}>
                {c.label}
              </p>
              <p className="ge-disp m-0 mt-auto text-[28px] font-semibold leading-[1.08] md:text-[38px]">
                {c.text}
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}

/* ------------------------------ List with heading (open / close) ------------------------------ */

export const AccordionBlock: React.FC<GeAccordionBlock> = ({
  heading,
  intro,
  items,
  numbered,
  openFirst,
  background,
}) => {
  const list = items || []
  if (!list.length) return null
  const white = background === 'white'
  return (
    <section className={cn(BG[background || 'paper'])}>
      <div
        className={cn(
          'ge-wrap flex flex-wrap gap-12',
          white ? 'py-20 md:py-[104px]' : 'py-16 md:py-[72px]',
        )}
      >
        {(heading || intro) && (
          <div className="flex-[1_1_300px]">
            {heading && (
              <h2 className="ge-disp m-0 text-[36px] font-semibold leading-none md:text-[44px] lg:text-[52px]">
                <HeadingText text={heading} />
              </h2>
            )}
            {intro && (
              <div className="mt-5 text-base leading-[1.6] text-ge-muted [&_a]:font-semibold [&_a]:text-ge-navy">
                <Paragraphs text={intro} />
              </div>
            )}
          </div>
        )}
        <div className="flex-[2_1_600px] border-t border-ge-ink">
          {list.map((item, i) => (
            <details
              className="group border-b border-ge-line"
              key={item.id || i}
              open={openFirst !== false && i === 0}
            >
              <summary
                className={cn(
                  'flex cursor-pointer list-none items-baseline gap-6 [&::-webkit-details-marker]:hidden',
                  numbered ? 'py-6' : 'py-6',
                )}
              >
                {numbered && (
                  <span className="ge-disp text-lg font-semibold tabular-nums text-ge-gold-ink">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                )}
                <span
                  className={cn(
                    'flex-1',
                    numbered
                      ? 'ge-disp text-[24px] font-semibold md:text-[30px]'
                      : 'text-lg font-semibold md:text-[19px]',
                  )}
                >
                  {item.title}
                </span>
                <span
                  aria-hidden="true"
                  className="text-[26px] leading-none text-ge-gold-ink transition-transform duration-300 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              {item.text && (
                <div
                  className={cn(
                    'max-w-[680px] pb-6 leading-[1.7] text-ge-muted',
                    numbered && '-mt-3 ml-[46px] text-base',
                  )}
                >
                  <Paragraphs text={item.text} />
                </div>
              )}
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ Numbers ------------------------------ */

// Big style: signs like + or % stay big; letters like M are small (design)
export const StatsBlock: React.FC<GeStatsBlock> = ({ items, style }) => {
  const list = items || []
  if (!list.length) return null
  if (style === 'big') {
    return (
      <section aria-label={trFor()('Numbers', 'সংখ্যায়')} className="bg-ge-navy text-white">
        <div className="ge-wrap grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-y-10 py-16 md:py-[88px]">
          {list.map((s, i) => (
            <div
              className="border-white/15 sm:px-8 sm:first:pl-0 sm:last:pr-0 lg:border-r lg:last:border-r-0"
              key={s.id || i}
            >
              <p className="ge-disp m-0 whitespace-nowrap text-[72px] font-medium tabular-nums md:text-[84px] xl:text-[100px] leading-[.9]">
                {s.value}
                {s.suffix && (
                  <span
                    className={cn('text-ge-gold-light', /^[+%]$/.test(s.suffix) ? '' : 'text-[0.45em]')}
                  >
                    {s.suffix}
                  </span>
                )}
              </p>
              <p className="m-0 mt-[18px] text-[15px] text-[#d9d4c8]">{s.label}</p>
            </div>
          ))}
        </div>
      </section>
    )
  }
  const dark = style === 'dark'
  return (
    <section
      aria-label={trFor()('Numbers', 'সংখ্যায়')}
      // Western Valley: dark style = logo-gold strip with charcoal numbers (Option 3)
      className={
        dark
          ? 'bg-ge-gold text-ge-ink'
          : 'border-y border-ge-line bg-white'
      }
    >
      <div
        className={cn(
          'ge-wrap grid',
          dark
            ? 'grid-cols-2 gap-x-6 gap-y-8 py-10 md:grid-cols-[repeat(auto-fit,minmax(180px,1fr))] md:gap-0 md:py-9'
            : 'grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-x-10 gap-y-8 py-14 md:py-[72px]',
        )}
      >
        {list.map((s, i) => (
          <div
            className={cn(dark && 'md:border-l md:border-black/15 md:pl-8 md:first:border-l-0 md:first:pl-0')}
            key={s.id || i}
          >
            <p
              className={cn(
                'ge-disp m-0 tabular-nums',
                dark
                  ? 'text-[36px] leading-none text-ge-ink md:text-[44px]'
                  : 'text-[52px] leading-[.95] lg:text-[64px]',
              )}
            >
              {s.value}
              {s.suffix && <span className={dark ? 'text-ge-ink' : 'text-ge-gold'}>{s.suffix}</span>}
            </p>
            <p className={cn('m-0', dark ? 'mt-2 text-[14px] font-semibold text-[#3d3624]' : 'mt-3 text-ge-muted')}>
              {s.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------ Team ------------------------------ */

const initials = (name?: string | null) =>
  (name || '')
    .replace(/^(Engr|Ar|Adv|Dr|Mr|Mrs|Ms)\.\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .filter((c) => /[A-Za-zঀ-৿]/.test(c))
    .slice(0, 2)
    .join('')
    .toUpperCase()

/** Full class names (Tailwind only sees whole words) for 1–6 team members on large screens. */
const TEAM_COLS: Record<number, string> = {
  1: 'md:grid-cols-1 lg:grid-cols-1 max-w-[320px]',
  2: 'md:grid-cols-2 lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
  5: 'lg:grid-cols-5',
  6: 'lg:grid-cols-6',
}

const TILE = [
  { bg: 'bg-ge-gold-soft', fg: 'text-ge-gold-ink' },
  { bg: 'bg-ge-navy', fg: 'text-ge-gold' },
  { bg: 'bg-ge-paper-2', fg: 'text-ge-ink' },
]

export const TeamBlock: React.FC<GeTeamBlock> = ({ eyebrow, leader, members }) => {
  const people = members || []
  const hasLeader = Boolean(leader?.name || leader?.quote)
  if (!hasLeader && !people.length) return null
  const photo = asMedia(leader?.photo)
  return (
    <section aria-label={eyebrow || trFor()('Team', 'টিম')} className="ge-wrap py-16 md:py-[120px]">
      <Eyebrow text={eyebrow} />
      {hasLeader && (
        <div className="flex flex-wrap items-center gap-10 md:gap-14">
          <figure className="relative m-0 grid aspect-[4/5] w-full max-w-[480px] flex-[1_1_380px] place-items-center overflow-hidden rounded-[28px] bg-ge-navy">
            {photo ? (
              <Media
                fill
                imgClassName="object-cover"
                resource={photo}
                size="(max-width: 860px) 100vw, 480px"
              />
            ) : (
              <span
                aria-hidden="true"
                className="ge-disp text-[140px] font-semibold text-ge-navy-2 md:text-[180px]"
              >
                {initials(leader?.name)}
              </span>
            )}
          </figure>
          <div className="flex flex-[1_1_520px] flex-col gap-6">
            {leader?.quote && (
              <h2 className="ge-disp m-0 text-[32px] font-semibold leading-[1.04] md:text-[48px]">
                “{leader.quote}”
              </h2>
            )}
            {leader?.text && (
              <div className="text-[17px] leading-[1.75] text-ge-muted">
                <Paragraphs text={leader.text} />
              </div>
            )}
            {(leader?.name || leader?.role) && (
              <div className="mt-2 flex items-center gap-5">
                {leader?.signature !== false && (
                  <svg aria-hidden="true" height="56" viewBox="0 0 160 56" width="160">
                    <path
                      d="M6 40c10-22 22-30 26-24s-8 26-2 24 14-28 22-26-6 22 2 22 10-14 16-14 2 12 8 12 12-18 20-18 4 16 12 14 16-10 22-12 10 4 16 2"
                      fill="none"
                      stroke="#1a1917"
                      strokeLinecap="round"
                      strokeWidth="2.2"
                    />
                  </svg>
                )}
                <div>
                  <p className="m-0 font-bold">{leader?.name}</p>
                  {leader?.role && (
                    <p className="m-0 mt-0.5 text-sm text-ge-muted">{leader.role}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {people.length > 0 && (
        <div
          className={cn(
            'grid gap-5',
            // Up to 6 people: one even row on big screens (no one left alone on a 2nd row)
            people.length <= 6
              ? `grid-cols-1 sm:grid-cols-2 md:grid-cols-3 ${TEAM_COLS[people.length] || ''}`
              : 'grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))]',
            hasLeader && 'mt-16 md:mt-[88px]',
          )}
        >
          {people.map((p, i) => {
            const img = asMedia(p.photo)
            const tile = TILE[i % TILE.length]
            return (
              <article
                className="ge-lift group relative overflow-hidden rounded-[22px] border border-ge-line bg-white"
                key={p.id || i}
                tabIndex={p.bio ? 0 : undefined}
              >
                <div className={cn('relative grid aspect-square place-items-center', tile.bg)}>
                  {img ? (
                    <Media
                      fill
                      imgClassName="object-cover"
                      resource={img}
                      size="(max-width: 860px) 100vw, 25vw"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className={cn('ge-disp text-[72px] font-semibold', tile.fg)}
                    >
                      {initials(p.name)}
                    </span>
                  )}
                  {p.bio && (
                    <div className="absolute inset-x-3 bottom-3 translate-y-2 rounded-[14px] bg-[rgba(22,21,19,.92)] p-3.5 text-[13.5px] leading-normal text-white opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus:translate-y-0 group-focus:opacity-100">
                      {p.bio}
                    </div>
                  )}
                </div>
                <div className="px-[18px] pb-[18px] pt-4">
                  <h3 className="m-0 text-[17px] font-semibold">{p.name}</h3>
                  {p.role && <p className="m-0 mt-0.5 text-sm text-ge-muted">{p.role}</p>}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

/* ------------------------------ Steps ------------------------------ */

export const StepsBlock: React.FC<GeStepsBlock> = ({
  heading,
  text,
  link,
  steps,
  style,
  background,
  eyebrow,
  image,
  badgeValue,
  badgeText,
}) => {
  const list = steps || []
  if (!list.length) return null

  // Pushpo: tall image with a badge + numbered italic list ("The Pushpo promise")
  if (style === 'promise') {
    const img = asMedia(image)
    return (
      <section className={BG[background || 'white']}>
        <div className="ge-wrap grid items-center gap-12 py-20 md:py-[120px] lg:grid-cols-[540px_1fr] lg:gap-20">
          {img && (
            <div className="relative h-[420px] overflow-hidden rounded-[32px] bg-ge-navy md:h-[600px]">
              <Media fill imgClassName="object-cover" resource={img} size="(max-width: 1024px) 100vw, 540px" />
              {(badgeValue || badgeText) && (
                <p className="absolute bottom-[26px] left-[26px] m-0 rounded-[20px] border-l-4 border-ge-gold bg-white px-[22px] py-[18px]">
                  {badgeValue && (
                    <b className="ge-disp block text-[36px] font-medium leading-none text-ge-navy-2">
                      {badgeValue}
                    </b>
                  )}
                  {badgeText && (
                    <span className="text-[13.5px] font-semibold text-ge-muted">{badgeText}</span>
                  )}
                </p>
              )}
            </div>
          )}
          <div>
            <Eyebrow className="mb-4" text={eyebrow} />
            {heading && (
              <h2 className="ge-disp m-0 text-[40px] leading-[1.04] text-ge-navy-2 md:text-[60px]">
                <HeadingText text={heading} />
              </h2>
            )}
            {text && (
              <div className="mt-5 text-[17px] leading-[1.65] text-ge-muted">
                <Paragraphs text={text} />
              </div>
            )}
            <ol className="m-0 mt-[38px] list-none border-t border-ge-line p-0">
              {list.map((st, i) => (
                <li
                  className="grid grid-cols-[52px_1fr] gap-x-[18px] gap-y-1.5 border-b border-ge-line py-5 md:grid-cols-[64px_1fr]"
                  key={st.id || i}
                >
                  <i className="ge-disp row-span-2 text-[34px] leading-none text-ge-gold">
                    {String(i + 1).padStart(2, '0')}
                  </i>
                  <b className="text-[17px] text-ge-ink">{st.title}</b>
                  {st.text && (
                    <span className="text-[15px] leading-[1.55] text-ge-muted">{st.text}</span>
                  )}
                </li>
              ))}
            </ol>
            {link?.label && link.url && (
              <Link
                className="mt-7 inline-block font-bold text-ge-gold-ink"
                href={link.url}
                {...ext(link.url)}
              >
                {link.label} →
              </Link>
            )}
          </div>
        </div>
      </section>
    )
  }
  const headRow = (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-12">
      {heading && (
        <h2
          className={cn(
            'ge-disp m-0 max-w-[700px] font-semibold leading-[1.02]',
            style === 'ledger'
              ? 'text-[32px] md:text-[44px]'
              : 'text-[36px] md:text-[52px] lg:text-[56px]',
          )}
        >
          <HeadingText text={heading} />
        </h2>
      )}
      {text && (
        <div className="max-w-[380px] text-ge-muted">
          <Paragraphs text={text} />
        </div>
      )}
      {link?.label && link.url && (
        <Link className="font-semibold text-ge-navy" href={link.url} {...ext(link.url)}>
          {link.label}
        </Link>
      )}
    </div>
  )

  if (style === 'ledger') {
    return (
      <section className={BG[background || 'paper']}>
        <div className="ge-wrap pb-10 pt-16 md:pt-24">
          {headRow}
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] border-t border-ge-ink">
            {list.map((s, i) => (
              <article
                className="flex flex-col gap-3 border-ge-line py-7 sm:px-7 sm:first:pl-0 sm:last:pr-0 lg:border-r lg:last:border-r-0"
                key={s.id || i}
              >
                <span className="ge-disp text-[64px] font-medium leading-none tabular-nums text-ge-gold">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="m-0 text-[19px] font-semibold">{s.title}</h3>
                {s.text && (
                  <div className="text-[15px] leading-[1.6] text-ge-muted">
                    <Paragraphs text={s.text} />
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (style === 'journey') {
    const DOT = [
      'bg-ge-ink text-white',
      'bg-ge-ink text-white',
      'bg-ge-cta text-white',
      'border-2 border-ge-line bg-white text-ge-ink',
    ]
    return (
      <section className={BG[background || 'paper']}>
        <div className="ge-wrap py-16 md:py-[120px]">
          {headRow}
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-[27px] hidden h-0.5 bg-ge-line md:block"
            >
              <div className="h-full w-[68%] bg-ge-gold" />
            </div>
            <ol className="relative m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-x-8 gap-y-10 p-0">
              {list.map((s, i) => (
                <li className="flex flex-col gap-3.5" key={s.id || i}>
                  <span
                    className={cn(
                      'ge-disp grid size-14 place-items-center rounded-full text-xl font-semibold',
                      DOT[Math.min(i, DOT.length - 1)],
                    )}
                  >
                    {i + 1}
                  </span>
                  <h3 className="ge-disp m-0 mt-2 text-[26px] font-semibold">{s.title}</h3>
                  {s.text && (
                    <div className="leading-[1.6] text-ge-muted">
                      <Paragraphs text={s.text} />
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    )
  }

  const cards = style === 'cards'
  return (
    <section className={BG[background || 'grey']}>
      <div className="ge-wrap py-16 md:py-[112px]">
        {headRow}
        {cards ? (
          <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-5 p-0">
            {list.map((s, i) => (
              <li
                className="flex flex-col gap-3 rounded-[24px] border border-ge-line bg-white p-8"
                key={s.id || i}
              >
                <span className="ge-disp text-[56px] font-medium leading-none tabular-nums text-ge-gold">
                  {i + 1}
                </span>
                <h3 className="ge-disp m-0 text-2xl font-semibold">{s.title}</h3>
                {s.text && (
                  <div className="leading-[1.6] text-ge-muted">
                    <Paragraphs text={s.text} />
                  </div>
                )}
              </li>
            ))}
          </ol>
        ) : (
          <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(190px,100%),1fr))] gap-y-8 border-t-2 border-ge-ink p-0">
            {list.map((s, i) => (
              <li className="pr-5 pt-6" key={s.id || i}>
                <span className="ge-disp text-[44px] font-medium tabular-nums text-ge-gold-ink">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="ge-disp m-0 mb-2 mt-2.5 text-[22px] font-semibold">{s.title}</h3>
                {s.text && (
                  <div className="text-[14.5px] leading-[1.6] text-ge-muted">
                    <Paragraphs text={s.text} />
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}

/* ------------------------------ Dark panel with list ------------------------------ */

export const FeaturePanelBlock: React.FC<GeFeaturePanelBlock> = ({
  eyebrow,
  heading,
  features,
  buttons,
  imageBadge,
  rows,
  image,
  imagePosition,
}) => {
  const img = asMedia(image)
  const grid = features && features.length > 0
  return (
    <section className="ge-wrap py-16 md:py-[120px]">
      <div
        className={cn(
          'flex flex-col overflow-hidden rounded-[32px] text-white md:flex-row',
          grid ? 'bg-ge-navy' : 'bg-ge-ink',
          imagePosition === 'left' && 'md:flex-row-reverse',
        )}
      >
        <div className="flex flex-1 flex-col gap-6 p-8 md:p-14">
          <Eyebrow className="mb-0 text-ge-gold" text={eyebrow} />
          {heading && (
            <h2 className="ge-disp m-0 text-[34px] font-semibold leading-none md:text-[48px]">
              <HeadingText goldClass="text-ge-gold-light" text={heading} />
            </h2>
          )}
          {grid && (
            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-[22px] p-0">
              {features.map((f, i) => (
                <li key={f.id || i}>
                  <p className="m-0 font-semibold text-ge-gold-soft">{f.title}</p>
                  {f.text && (
                    <p className="m-0 mt-1 text-[14.5px] leading-[1.55] text-[#d9d4c8]">{f.text}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
          {rows && rows.length > 0 && (
            <ul className="m-0 flex list-none flex-col p-0">
              {rows.map((r, i) => (
                <li
                  className="flex justify-between gap-4 border-t border-white/15 py-4"
                  key={r.id || i}
                >
                  <span>{r.label}</span>
                  {r.value && (
                    <span className="text-right font-semibold text-ge-gold-soft">{r.value}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
          <ButtonRow className="mt-auto pt-2" dark items={buttons} />
        </div>
        {img && (
          <div className="relative min-h-[320px] flex-1 md:min-h-[480px]">
            <Media
              fill
              imgClassName="object-cover object-[40%_60%]"
              resource={img}
              size="(max-width: 860px) 100vw, 50vw"
            />
            {imageBadge && (
              <span className="absolute left-6 top-6 rounded-full bg-[rgba(22,21,19,.7)] px-3.5 py-2 text-[13px] font-semibold backdrop-blur-md">
                {imageBadge}
              </span>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

/* ------------------------------ Image with text ------------------------------ */

export const ImageTextBlock: React.FC<GeImageTextBlock> = ({
  image,
  imagePosition,
  eyebrow,
  heading,
  text,
  stats,
  link,
  checklist,
  image2,
  badgeValue,
  badgeText,
}) => {
  const img = asMedia(image)
  const img2 = asMedia(image2)
  const collage = Boolean(img && (img2 || badgeValue))
  return (
    <section
      className={cn(
        'ge-wrap flex flex-wrap items-center gap-10 py-16 md:gap-16 md:py-[120px]',
        imagePosition === 'right' && 'flex-row-reverse',
      )}
    >
      {img && !collage && (
        <div className="ge-zoom relative h-[320px] flex-[1_1_460px] overflow-hidden rounded-[28px] bg-ge-navy md:h-[460px]">
          <Media
            fill
            imgClassName="object-cover"
            resource={img}
            size="(max-width: 860px) 100vw, 50vw"
          />
        </div>
      )}
      {img && collage && (
        <div className="relative min-h-[420px] flex-[1_1_520px] md:min-h-[560px]">
          <div className="ge-zoom absolute left-0 top-0 h-[340px] w-[78%] overflow-hidden rounded-[26px] bg-ge-navy md:h-[480px]">
            <Media
              fill
              imgClassName="object-cover"
              resource={img}
              size="(max-width: 860px) 80vw, 40vw"
            />
          </div>
          {img2 && (
            <div className="ge-zoom absolute bottom-0 right-0 h-[200px] w-[46%] overflow-hidden rounded-[22px] border-8 border-ge-paper bg-ge-navy md:h-[300px]">
              <Media
                fill
                imgClassName="object-cover"
                resource={img2}
                size="(max-width: 860px) 50vw, 25vw"
              />
            </div>
          )}
          {badgeValue && (
            <div className="absolute bottom-8 left-6 flex items-center gap-3.5 rounded-2xl bg-ge-ink px-5 py-4 text-white">
              <span className="ge-disp text-[40px] font-semibold tabular-nums text-ge-gold">
                {badgeValue}
              </span>
              {badgeText && (
                <span className="max-w-[140px] text-[13.5px] leading-[1.35]">{badgeText}</span>
              )}
            </div>
          )}
        </div>
      )}
      <div className="flex flex-[1_1_440px] flex-col gap-6">
        <Eyebrow className="mb-0" text={eyebrow} />
        {heading && (
          <h2 className="ge-disp m-0 text-[36px] font-semibold leading-none md:text-[52px] lg:text-[56px]">
            <HeadingText text={heading} />
          </h2>
        )}
        {text && (
          <div className="text-[17px] leading-[1.7] text-ge-muted">
            <Paragraphs text={text} />
          </div>
        )}
        {checklist && checklist.length > 0 && (
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-x-6 gap-y-3.5 p-0">
            {checklist.map((c, i) => (
              <li className="flex items-start gap-2.5 text-[15px]" key={c.id || i}>
                <svg
                  aria-hidden="true"
                  className="mt-px shrink-0"
                  fill="none"
                  height="20"
                  stroke="#8a6107"
                  strokeWidth="2.2"
                  viewBox="0 0 24 24"
                  width="20"
                >
                  <path d="m5 12 5 5L20 7" />
                </svg>
                {c.text}
              </li>
            ))}
          </ul>
        )}
        {stats && stats.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {stats.map((s, i) => (
              <div key={s.id || i}>
                <p className="ge-disp m-0 text-[40px] font-semibold tabular-nums">{s.value}</p>
                <p className="m-0 mt-1 text-[14.5px] text-ge-muted">{s.label}</p>
              </div>
            ))}
          </div>
        )}
        {link?.label && link.url && (
          <ButtonLink
            arrow
            className="self-start"
            item={{ label: link.label, url: link.url, style: collage ? 'outline' : 'solid' }}
          />
        )}
      </div>
    </section>
  )
}

/* ------------------------------ Awards, partners & press ------------------------------ */

export const RecognitionBlock: React.FC<GeRecognitionBlock> = ({
  heading,
  awards,
  partnersHeading,
  partners,
  quotes,
}) => (
  <section className="border-t border-ge-line bg-white">
    <div className="ge-wrap flex flex-col gap-14 py-16 md:gap-16 md:py-[112px]">
      {(heading || (awards && awards.length > 0)) && (
        <div className="flex flex-wrap gap-12">
          {heading && (
            <h2 className="ge-disp m-0 flex-[1_1_300px] text-[36px] font-semibold leading-none md:text-[48px]">
              <HeadingText text={heading} />
            </h2>
          )}
          {awards && awards.length > 0 && (
            <ul className="m-0 flex-[2_1_560px] list-none border-t border-ge-ink p-0">
              {awards.map((a, i) => (
                <li
                  className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-ge-line py-5"
                  key={a.id || i}
                >
                  <span className="ge-disp text-[19px] font-semibold md:text-[21px]">
                    {a.title}
                  </span>
                  {a.meta && <span className="tabular-nums text-ge-muted">{a.meta}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {partners && partners.length > 0 && (
        <div>
          {partnersHeading && (
            <p className="m-0 mb-[18px] text-[13px] font-bold uppercase tracking-[.14em] text-ge-muted">
              {partnersHeading}
            </p>
          )}
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(180px,100%),1fr))] gap-3">
            {partners.map((p, i) => {
              const logo = asMedia(p.logo)
              return (
                <div
                  className="ge-disp relative grid h-[88px] place-items-center rounded-2xl border border-ge-line px-4 text-center text-[19px] font-semibold text-ge-muted"
                  key={p.id || i}
                >
                  {logo ? (
                    <Media fill imgClassName="object-contain p-5" resource={logo} size="200px" />
                  ) : (
                    p.name
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
      {quotes && quotes.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-5">
          {quotes.map((q, i) => (
            <blockquote className="m-0 rounded-[22px] bg-ge-paper p-7" key={q.id || i}>
              <p className="ge-disp m-0 text-[22px] font-medium leading-[1.25]">“{q.quote}”</p>
              {q.source && <footer className="mt-3.5 text-sm text-ge-muted">{q.source}</footer>}
            </blockquote>
          ))}
        </div>
      )}
    </div>
  </section>
)

/* ------------------------------ Call-to-action band ------------------------------ */

export const CtaBandBlock: React.FC<GeCtaBandBlock> = ({
  style,
  image,
  eyebrow,
  heading,
  text,
  links,
}) => {
  // Pushpo: rounded image box with a wine gradient (draft "Walk through a show flat")
  if (style === 'banner') {
    const img = asMedia(image)
    return (
      <section className="ge-wrap py-16 md:py-[120px]">
        <div className="relative flex min-h-[420px] items-center overflow-hidden rounded-[28px] bg-ge-navy text-white md:rounded-[36px]">
          {img && (
            <div aria-hidden="true" className="absolute inset-0">
              <Media fill imgClassName="object-cover" resource={img} size="100vw" />
            </div>
          )}
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(90deg,rgba(22,21,19,.96),rgba(38,36,32,.78)_55%,rgba(38,36,32,.3))]"
          />
          <div className="relative max-w-[780px] px-6 py-14 md:px-[72px]">
            <Eyebrow className="mb-[18px] text-ge-gold-light" text={eyebrow} />
            {heading && (
              <h2 className="ge-disp m-0 text-[40px] leading-[1.04] md:text-[58px]">
                <HeadingText goldClass="text-ge-gold-light" text={heading} />
              </h2>
            )}
            {text && (
              <div className="mt-[18px] text-lg leading-[1.6] text-[#e9e5dc]">
                <Paragraphs text={text} />
              </div>
            )}
            <ButtonRow arrow className="mt-8" dark items={links} />
          </div>
        </div>
      </section>
    )
  }

  const plain = style === 'plain'
  const navy = style === 'navy'
  return (
    <section className={cn('ge-wrap', plain ? 'py-16 md:py-[104px]' : 'pb-16 md:pb-[120px]')}>
      <div
        className={cn(
          'flex flex-wrap items-end justify-between gap-7',
          plain ? 'items-center gap-8' : 'rounded-[32px] p-8 md:p-14',
          style === 'gold' && 'bg-ge-gold',
          navy && 'bg-ge-ink text-white',
        )}
      >
        <div className="max-w-[640px]">
          <Eyebrow className={cn('mb-3', navy ? 'text-ge-gold' : 'text-ge-ink')} text={eyebrow} />
          {heading && (
            <h2 className="ge-disp m-0 text-[36px] font-semibold leading-none md:text-[52px] lg:text-[56px]">
              <HeadingText goldClass={navy ? 'text-ge-gold-light' : 'text-ge-brass'} text={heading} />
            </h2>
          )}
          {text && (
            <div
              className={cn(
                'mt-3.5 text-[17px]',
                navy ? 'text-[#d9d4c8]' : plain ? 'text-ge-muted' : 'text-[#2A2620]',
              )}
            >
              <Paragraphs text={text} />
            </div>
          )}
        </div>
        <ButtonRow arrow={!plain} className="gap-2.5" dark={navy} items={links} />
      </div>
    </section>
  )
}

/* ------------------------------ Text (rich text) ------------------------------ */

/** Long texts such as the privacy policy: site fonts and colours, comfortable line length. */
export const TextBlock: React.FC<GeTextBlock> = ({ note, content }) => {
  if (!content) return null
  return (
    <section className="ge-wrap pb-20 md:pb-[112px]">
      <div className="mx-auto max-w-[760px]">
        {note && <p className="m-0 mb-6 text-sm text-ge-muted">{note}</p>}
        <RichText
          className={cn(
            'text-[16.5px] leading-[1.75] text-ge-ink',
            '[&_h2]:[font-family:var(--font-display)] [&_h2]:tracking-[-0.03em] [&_h2]:mb-3 [&_h2]:mt-12 [&_h2]:text-[28px] [&_h2]:font-semibold [&_h2]:leading-tight',
            '[&_h3]:mb-2 [&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-semibold',
            '[&_p]:my-3 [&_p]:text-[#45413a] [&_li]:my-1.5 [&_li]:text-[#45413a]',
            '[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6',
            '[&_a]:font-semibold [&_a]:text-ge-navy [&_a]:underline [&_strong]:text-ge-ink',
          )}
          data={content as never}
          enableGutter={false}
          enableProse={false}
        />
      </div>
    </section>
  )
}
