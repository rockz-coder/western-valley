'use client'

import React, { useEffect, useRef, useState } from 'react'

import { LanguageSwitch } from '@/Header/Component.client'
import { WesternValleyLogo } from '@/components/WesternValleyLogo'
import { Link, useLocale, useT } from '@/i18n/client'
import { formatTaka } from '@/lib/property/section'
import { telHref } from '@/utilities/linkHref'

/* Western Valley: the parts of the home design "The drive west" that react to the visitor. */

export const DriveHeader: React.FC<{
  links: { label: string; url: string }[]
  phone?: string | null
  cta?: { label?: string | null; url?: string | null } | null
}> = ({ links, phone, cta }) => {
  const t = useT()
  const locale = useLocale()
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
      <Link aria-label={t('Dhaka Western Valley, home', 'ঢাকা ওয়েস্টার্ন ভ্যালি, হোম')} className="wv-logo" href="/">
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
        <LanguageSwitch locale={locale} pathname={locale === 'bn' ? '/bn/home-2' : '/home-2'} />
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
      <div aria-hidden="true" className="wv-line">
        <i />
      </div>
    </header>
  )
}

/* ---------------- a street of plots, seen from above ---------------- */

export type StreetPlot = { size: string; unit: string | null; tag: string | null; plan: string; url: string | null }
/** Example shapes in feet (1 katha = 720 sq ft) */
const SHAPES: Record<string, { w: number; h: number; katha: number; more: number }> = {
  small: { w: 36, h: 60, katha: 3, more: 1 },
  medium: { w: 48, h: 75, katha: 5, more: 1 },
  large: { w: 80, h: 90, katha: 10, more: 1 },
  corner: { w: 56, h: 90, katha: 7, more: 1.1 },
}
const FOOTPATH = 8
const BOTTOM = 100
const WIDE = 124
const TALL = 142

export const Street: React.FC<{
  plots: StreetPlot[]
  start: number
  pay: { perKatha: number; months: number; booking: number; down: number }
  note?: string | null
  link?: { label?: string | null; url?: string | null } | null
}> = ({ plots, start, pay, note, link }) => {
  const t = useT()
  const [i, setI] = useState(start)
  const [months, setMonths] = useState(pay.months)
  const list = plots.map((p) => ({ ...p, ...(SHAPES[p.plan] || SHAPES.medium) }))
  const places = list.map((_, j) => 64 + list.slice(0, j).reduce((s, q) => s + q.w + 4, 0))
  const end = places[places.length - 1] + list[list.length - 1].w
  const s = list[i]
  // On a phone the street is wider than the screen: bring the chosen plot into view
  const box = useRef<HTMLDivElement>(null)
  const middle = (places[i] + s.w / 2) / (end + WIDE)
  useEffect(() => {
    const e = box.current
    if (e && e.scrollWidth > e.clientWidth)
      e.scrollTo({ left: e.scrollWidth * middle - e.clientWidth / 2, behavior: 'smooth' })
  }, [middle])
  const price = s.katha * pay.perKatha * s.more
  const booking = (price * pay.booking) / 100
  const down = (price * pay.down) / 100
  const monthly = (price - booking - down) / months
  const options = [...new Set([24, 36, 48, pay.months])].sort((a, b) => a - b)
  return (
    <div className="wv-street">
      <div className="wv-top" ref={box}>
        <svg aria-hidden="true" viewBox={`0 0 ${end + WIDE} ${TALL}`}>
          <rect className="grass" height={TALL} width={end + WIDE} />
          <rect className="walk" height={FOOTPATH} width={end + FOOTPATH + 2} x="0" y={BOTTOM} />
          <rect className="walk" height={BOTTOM} width={FOOTPATH} x={end + 2} y="0" />
          <rect className="road" height="60" width={end + WIDE} y={BOTTOM + FOOTPATH} />
          <rect className="road" height={TALL} width="40" x={end + FOOTPATH + 2} y="0" />
          <path className="dash" d={`M0 ${BOTTOM + FOOTPATH + 18}H${end + 4}M${end + 30} 0V${BOTTOM - 4}`} />
          {list.map((p, j) => {
            const x = places[j]
            const y = BOTTOM - p.h
            const [hw, hh] = [p.w * 0.62, p.h * 0.44]
            return (
              <g className={`plot ${i === j ? 'on' : ''} ${p.plan}`} key={j} onClick={() => setI(j)}>
                <rect className="land" height={p.h} width={p.w} x={x} y={y} />
                <g className="built">
                  <rect className="shade" height={hh} width={hw} x={x + p.w * 0.17 - 3} y={y + p.h * 0.2 + 3} />
                  <rect className="roof" height={hh} width={hw} x={x + p.w * 0.17} y={y + p.h * 0.2} />
                  <path
                    className="ridge"
                    d={`M${x + p.w * 0.17} ${y + p.h * 0.2 + hh / 2}h${hw}M${x + p.w * 0.17 + hw * 0.62} ${y + p.h * 0.2}v${hh}`}
                  />
                  <rect className="drive" height={p.h * 0.36} width="9" x={x + p.w * 0.6} y={y + p.h * 0.64} />
                  {[
                    [0.12, 0.1, 5],
                    [0.88, 0.1, 6],
                    [0.18, 0.78, 6.4],
                    [0.36, 0.9, 4],
                  ].map(([a, b, r], k) => (
                    <circle cx={x + p.w * a} cy={y + p.h * b} key={k} r={r} />
                  ))}
                </g>
                {[x, x + p.w - 3].map((a) =>
                  [y, BOTTOM - 3].map((b) => <rect className="post" height="3" key={`${a}${b}`} width="3" x={a} y={b} />),
                )}
                <text x={x + p.w / 2} y={y + p.h * 0.5}>
                  {p.size}
                </text>
                <text className="unit" x={x + p.w / 2} y={y + p.h * 0.5 + 11}>
                  {p.plan === 'corner' ? '' : p.unit}
                </text>
              </g>
            )
          })}
          <g className="van">
            <rect height="8" rx="2" width="17" x={places[i] + list[i].w / 2 - 8} y={BOTTOM + FOOTPATH + 6} />
            <rect className="glass" height="6.4" rx="1" width="3" x={places[i] + list[i].w / 2 + 3} y={BOTTOM + FOOTPATH + 6.8} />
          </g>
        </svg>
      </div>
      <div className="wv-choose">
        <div aria-label={t('Plot size', 'প্লটের মাপ')} className="wv-keys" role="group">
          {list.map((p, j) => (
            <button aria-pressed={i === j} key={j} onClick={() => setI(j)} type="button">
              {p.size} {p.plan === 'corner' ? '' : p.unit}
            </button>
          ))}
        </div>
        <div aria-label={t('Pay in', 'কত মাসে')} className="wv-keys" role="group">
          {options.map((o) => (
            <button aria-pressed={o === months} key={o} onClick={() => setMonths(o)} type="button">
              {o} {t('months', 'মাস')}
            </button>
          ))}
        </div>
      </div>
      <p className="wv-tag">
        {s.tag}
        {s.plan === 'corner' && t(', here 7 katha, price +10%', ', এখানে ৭ কাঠা, দাম +১০%')}
      </p>
      {/* the payment is a road with stops */}
      <ol aria-live="polite" className="wv-way">
        <li>
          <span>{t('Booking money', 'বুকিং মানি')}</span>
          <b>{formatTaka(booking)}</b>
        </li>
        <li>
          <span>{t('Down payment', 'ডাউন পেমেন্ট')}</span>
          <b>{formatTaka(down)}</b>
        </li>
        <li className="long">
          <span>{t(`Every month, ${months} times`, `প্রতি মাসে, ${months} বার`)}</span>
          <b>৳{Math.round(monthly).toLocaleString('en-IN')}</b>
        </li>
        <li>
          <span>{t('Registry in your name', 'আপনার নামে রেজিস্ট্রি')}</span>
          <b>{formatTaka(price)}</b>
        </li>
      </ol>
      <div className="wv-under">
        {link?.label && link.url && (
          <Link className="wv-btn" href={link.url}>
            {link.label}
          </Link>
        )}
        {s.url && (
          <Link className="wv-link" href={s.url}>
            {t('Choose the plot on the map', 'ম্যাপে প্লট বেছে নিন')}
          </Link>
        )}
        {note && <p>{note}</p>}
      </div>
    </div>
  )
}

/* ---------------- 360° tour: loads only after a click ---------------- */

export const TourWindow: React.FC<{ url: string; label: string; children: React.ReactNode }> = ({
  url,
  label,
  children,
}) => {
  const t = useT()
  const [open, setOpen] = useState(false)
  return open ? (
    <div className="wv-tour">
      <iframe
        allow="fullscreen; xr-spatial-tracking"
        allowFullScreen
        src={`${url}${url.includes('?') ? '&' : '?'}play=1`}
        title={label}
      />
    </div>
  ) : (
    <button className="wv-tour" onClick={() => setOpen(true)} type="button">
      {children}
      <span className="wv-btn">{t('Get out and look around', 'নেমে চারপাশ দেখুন')}</span>
    </button>
  )
}
