'use client'

import { usePathname } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

import { LanguageSwitch } from '@/Header/Component.client'
import { WesternValleyLogo } from '@/components/WesternValleyLogo'
import { Link, useLocale, useT } from '@/i18n/client'
import { SQFT_PER_KATHA } from '@/lib/property/constants'
import { formatTaka } from '@/lib/property/section'
import { telHref } from '@/utilities/linkHref'

import type { Plot } from './plots'
import { choosePlot, showPlan, showSize } from './TownScene'

/* Western Valley: the parts of the home design "The living master plan" that react to the visitor. */

export type Pay = { perKatha: number; months: number; booking: number; down: number }
type Phase = { title: string; slug: string }
type LinkTo = { label?: string | null; url?: string | null } | null

const katha = (size: number | null) => (size ? +(size / SQFT_PER_KATHA).toFixed(1) : null)
const taka = (n: number) => `৳${Math.round(n).toLocaleString('en-IN')}`

export const TownHeader: React.FC<{
  links: { label: string; url: string }[]
  phone?: string | null
  cta?: LinkTo
}> = ({ links, phone, cta }) => {
  const t = useT()
  const locale = useLocale()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <header className={`wv-hd ${open ? 'open' : ''}`}>
      <Link
        aria-label={t('Dhaka Western Valley, home', 'ঢাকা ওয়েস্টার্ন ভ্যালি, হোম')}
        className="wv-logo"
        href="/"
      >
        <WesternValleyLogo height={52} variant="light" />
      </Link>
      <nav aria-label={t('Main', 'প্রধান মেনু')} id="wv-nav">
        <ul>
          {links.map((l) => (
            <li key={l.url}>
              <Link href={l.url} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            </li>
          ))}
          {phone && (
            <li className="wv-only-s">
              <a href={telHref(phone)}>
                {t('Call', 'কল করুন')} {phone}
              </a>
            </li>
          )}
        </ul>
      </nav>
      <div className="wv-hd-r">
        <LanguageSwitch locale={locale} pathname={pathname} />
        {cta?.label && cta.url && (
          <Link className="wv-btn" href={cta.url}>
            {cta.label}
          </Link>
        )}
        <button
          aria-controls="wv-nav"
          aria-expanded={open}
          className="wv-burger"
          onClick={() => setOpen((v) => !v)}
          ref={button}
          type="button"
        >
          {open ? t('Close', 'বন্ধ') : t('Menu', 'মেনু')}
        </button>
      </div>
    </header>
  )
}

/* ---------------- the plot finder on the first screen ---------------- */

/** Free plots, the cheapest first */
const freeOnes = (plots: Plot[], size: string | null, project: number | null = null) =>
  plots
    .map((p, id) => ({ ...p, id }))
    .filter(
      (p) =>
        p.status === 'available' &&
        (size === null || p.kind === size) &&
        (project === null || p.project === project),
    )
    .sort((a, b) => (a.price ?? 1e15) - (b.price ?? 1e15) || a.id - b.id)

export const Finder: React.FC<{ plots: Plot[]; children?: React.ReactNode }> = ({
  plots,
  children,
}) => {
  const t = useT()
  const [size, setSize] = useState<string | null>(null)
  const turn = useRef(0)
  const sizes = [...new Set(plots.map((p) => p.kind))]
    .filter(Boolean)
    .sort((a, b) => Number(a) - Number(b))
  const found = freeOnes(plots, size)
  const pick = (s: string | null) => {
    setSize(s)
    turn.current = 0
    showSize(s)
  }
  if (!found.length && size === null) return null
  return (
    <div className="wv-find">
      <div aria-label={t('Plot size', 'প্লটের মাপ')} className="wv-keys" role="group">
        <button aria-pressed={size === null} onClick={() => pick(null)} type="button">
          {t('All', 'সব')}
        </button>
        {sizes.map((s) => (
          <button aria-pressed={size === s} key={s} onClick={() => pick(s)} type="button">
            {katha(Number(s))} {t('katha', 'কাঠা')}
          </button>
        ))}
      </div>
      <div className="wv-go">
        <p aria-live="polite" className="wv-count">
          <b>{found.length}</b> {t('plots are free now', 'টি প্লট এখন খালি')}
        </p>
        <button
          className="wv-btn"
          disabled={!found.length}
          onClick={() => {
            // not the same corner every time: jump through the list
            choosePlot(found[turn.current % found.length].id)
            turn.current += 7
          }}
          type="button"
        >
          {t('Fly to a free plot', 'খালি প্লটে চলুন')}
        </button>
        {children}
      </div>
    </div>
  )
}

export const FlyTo: React.FC<{ plots: Plot[]; project: number }> = ({ plots, project }) => {
  const t = useT()
  const turn = useRef(0)
  const found = freeOnes(plots, null, project)
  if (!found.length) return null
  return (
    <button
      className="wv-link wv-fly"
      onClick={() => {
        choosePlot(found[turn.current % found.length].id)
        turn.current += 7
      }}
      type="button"
    >
      {t('Fly to a free plot', 'খালি প্লটে চলুন')}
    </button>
  )
}

/* ---------------- the card of the chosen plot ---------------- */

export const PlotCard: React.FC<{ plots: Plot[]; phases: Phase[]; pay: Pay; visit?: LinkTo }> = ({
  plots,
  phases,
  pay,
  visit,
}) => {
  const t = useT()
  const [id, setId] = useState<number | null>(null)
  const close = useRef<HTMLButtonElement>(null)
  const back = useRef<Element | null>(null)
  useEffect(() => {
    const onChoose = (e: Event) => setId((e as CustomEvent<number | null>).detail)
    window.addEventListener('wv-choose', onChoose)
    return () => window.removeEventListener('wv-choose', onChoose)
  }, [])
  const open = id !== null
  useEffect(() => {
    if (!open) return
    back.current = document.activeElement
    close.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && choosePlot(null)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (back.current instanceof HTMLElement) back.current.focus({ preventScroll: true })
    }
  }, [open])
  const p = id === null ? null : plots[id]
  if (!p || id === null) return null
  const phase = phases[p.project]
  const others = freeOnes(plots, p.kind)
  const next = others[(others.findIndex((o) => o.id === id) + 1) % others.length]
  const first = p.price === null ? null : (p.price * (pay.booking + pay.down)) / 100
  const facts = [
    [
      t('Size', 'মাপ'),
      p.size &&
        `${katha(p.size)} ${t('katha', 'কাঠা')}, ${p.size.toLocaleString('en-IN')} ${t('sq ft', 'বর্গফুট')}`,
    ],
    [t('Faces', 'মুখ'), p.facing],
    [t('Road', 'রাস্তা'), p.roadFt && `${p.roadFt} ${t('ft', 'ফুট')}`],
    [t('First payment', 'শুরুতে'), first && formatTaka(first)],
    [
      t(`Then ${pay.months} months`, `তারপর ${pay.months} মাস`),
      p.price && first && `${taka((p.price - first) / pay.months)} ${t('a month', 'প্রতি মাসে')}`,
    ],
  ].filter((f) => f[1])
  return (
    <aside aria-label={t(`Plot ${p.label}`, `প্লট ${p.label}`)} className="wv-card">
      <button
        aria-label={t('Close', 'বন্ধ করুন')}
        className="wv-x"
        onClick={() => choosePlot(null)}
        ref={close}
        type="button"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      </button>
      <p className="wv-no">{p.label}</p>
      <p>
        {phase?.title}, {p.block}
        {p.corner && t(', corner plot', ', কর্নার প্লট')}
      </p>
      <p className="wv-price">
        {p.price === null ? t('Price on request', 'দাম জানতে ফোন করুন') : formatTaka(p.price)}
      </p>
      <dl>
        {facts.map(([k, v]) => (
          <div key={String(k)}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="wv-card-b">
        {visit?.url && (
          <Link className="wv-btn" href={visit.url}>
            {t('Visit this plot', 'এই প্লট দেখতে যান')}
          </Link>
        )}
        {next && next.id !== id && (
          <button className="wv-btn light" onClick={() => choosePlot(next.id)} type="button">
            {t('Next free plot', 'পরের খালি প্লট')}
          </button>
        )}
      </div>
      {phase && (
        <Link className="wv-link" href={`/projects/${phase.slug}#plots`}>
          {t(`All plots of ${phase.title}`, `${phase.title}-এর সব প্লট`)}
        </Link>
      )}
    </aside>
  )
}

/* ---------------- one plot: how big, how much ---------------- */

export type SizeOption = {
  size: string
  unit: string | null
  tag: string | null
  plan: string
  url: string | null
}
/** The same example shapes as in world.js (1 katha = 720 sq ft) */
const SHAPES: Record<string, { feet: string; katha: number; more: number }> = {
  small: { feet: '36 × 60', katha: 3, more: 1 },
  medium: { feet: '48 × 75', katha: 5, more: 1 },
  large: { feet: '80 × 90', katha: 10, more: 1 },
  corner: { feet: '56 × 90', katha: 7, more: 1.1 },
}

export const PlotPlan: React.FC<{
  sizes: SizeOption[]
  start: number
  pay: Pay
  note?: string | null
  link?: LinkTo
  children: React.ReactNode
}> = ({ sizes, start, pay, note, link, children }) => {
  const t = useT()
  const [i, setI] = useState(start)
  const [months, setMonths] = useState(pay.months)
  const s = sizes[i]
  if (!s) return null
  const shape = SHAPES[s.plan] || SHAPES.medium
  const price = shape.katha * pay.perKatha * shape.more
  const booking = (price * pay.booking) / 100
  const down = (price * pay.down) / 100
  const monthly = (price - booking - down) / months
  const options = [...new Set([24, 36, 48, pay.months])].sort((a, b) => a - b)
  return (
    <div className="wv-in wv-plan" data-plan={s.plan}>
      <div className="wv-plan-t">
        {children}
        <div aria-label={t('Plot size', 'প্লটের মাপ')} className="wv-keys" role="group">
          {sizes.map((p, j) => (
            <button
              aria-pressed={i === j}
              key={j}
              onClick={() => {
                setI(j)
                showPlan(p.plan)
              }}
              type="button"
            >
              {p.size} {p.plan === 'corner' ? '' : p.unit}
            </button>
          ))}
        </div>
        <p className="wv-what">
          {shape.feet} {t('feet', 'ফুট')}
          {s.plan === 'corner'
            ? t(', 7 katha, two roads, price +10%', ', ৭ কাঠা, দুই পাশে রাস্তা, দাম +১০%')
            : s.tag && `, ${s.tag.charAt(0).toLowerCase()}${s.tag.slice(1)}`}
        </p>
      </div>
      <div className="wv-panel">
        <div aria-live="polite">
          <p className="wv-month">
            <b>{taka(monthly)}</b> {t('a month', 'প্রতি মাসে')}
          </p>
          <div aria-label={t('Pay in', 'কত মাসে')} className="wv-keys small" role="group">
            {options.map((o) => (
              <button
                aria-pressed={o === months}
                key={o}
                onClick={() => setMonths(o)}
                type="button"
              >
                {o} {t('months', 'মাস')}
              </button>
            ))}
          </div>
          <dl>
            <div>
              <dt>{t('Booking money', 'বুকিং মানি')}</dt>
              <dd>{formatTaka(booking)}</dd>
            </div>
            <div>
              <dt>{t('Down payment', 'ডাউন পেমেন্ট')}</dt>
              <dd>{formatTaka(down)}</dd>
            </div>
            <div>
              <dt>{t('Full price', 'মোট দাম')}</dt>
              <dd>{formatTaka(price)}</dd>
            </div>
          </dl>
        </div>
        {link?.label && link.url && (
          <Link className="wv-btn" href={link.url}>
            {link.label}
          </Link>
        )}
        {note && <p className="wv-small">{note}</p>}
      </div>
    </div>
  )
}

/* ---------------- 360° tour: loads only after a click ---------------- */

export const TourWindow: React.FC<{
  url: string
  label: string
  children: React.ReactNode
  words: React.ReactNode
}> = ({ url, label, children, words }) => {
  const t = useT()
  const [open, setOpen] = useState(false)
  return (
    <div className="wv-tour">
      {open ? (
        <iframe
          allow="fullscreen; xr-spatial-tracking"
          allowFullScreen
          src={`${url}${url.includes('?') ? '&' : '?'}play=1`}
          title={label}
        />
      ) : (
        <>
          {children}
          <div className="wv-tour-t">
            {words}
            <button className="wv-btn" onClick={() => setOpen(true)} type="button">
              {t('Stand there in 360°', '৩৬০°-তে দাঁড়িয়ে দেখুন')}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
