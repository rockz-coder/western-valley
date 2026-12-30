'use client'

import React, { useState } from 'react'

import { num } from '@/i18n'
import { useLocale, useT } from '@/i18n/client'

import { lakh, type PriceRow, SIZES, taka } from './plan'

const Chips: React.FC<{
  label: string
  value: string
  onChange: (v: string) => void
  items: { value: string; label: string }[]
}> = ({ label, value, onChange, items }) => (
  <fieldset className="st-chips">
    <legend>{label}</legend>
    <div>
      {items.map((i) => (
        <button
          aria-pressed={i.value === value}
          key={i.value}
          onClick={() => onChange(i.value)}
          type="button"
        >
          {i.label}
        </button>
      ))}
    </div>
  </fieldset>
)

/** The plot drawn to scale, and what it costs in total and every month. */
export const Prices: React.FC<{
  rows: PriceRow[]
  booking: number
  months: number[]
  children: React.ReactNode
  foot: React.ReactNode
}> = ({ rows, booking, months, children, foot }) => {
  const t = useT()
  const locale = useLocale()
  const n = (v: number | string) => num(v, locale)
  const [katha, setKatha] = useState(5)
  const [use, setUse] = useState<'home' | 'shop'>('home')
  const [at, setAt] = useState(rows.filter((r) => r.kind === 'home').at(-1)?.place || '')
  const [phase, setPhase] = useState(0)
  const [down, setDown] = useState(1)
  const [term, setTerm] = useState(months.at(-1) || 84)

  const places = rows.filter((r) => r.kind === use)
  const row = places.find((r) => r.place === at) || places.at(-1)
  const size = SIZES.find((s) => s.katha === katha) || SIZES[1]
  if (!row) return null
  const each = row.phase[phase]
  const total = each * katha
  const book = (booking * katha) / 1e5
  const first = down * katha
  const monthly = ((total - book - first) * 1e5) / term

  return (
    <div className="st-price">
      <div className="st-price-l">
        {children}
        <figure className="st-scale">
          <svg
            aria-label={t(
              `${katha} katha plot, ${size.long} by ${size.wide} feet`,
              `${n(katha)} কাঠার প্লট, ${n(size.long)} বাই ${n(size.wide)} ফুট`,
            )}
            role="img"
            viewBox="-12 -8 172 128"
          >
            <defs>
              <linearGradient id="st-brass" x1="0" x2="1" y1="1" y2="0">
                <stop offset="0" stopColor="#a8752c" />
                <stop offset=".55" stopColor="#dcb266" />
                <stop offset="1" stopColor="#bb873a" />
              </linearGradient>
            </defs>
            {[...SIZES].reverse().map((s) => (
              <rect
                className="st-ghost"
                height={s.wide}
                key={s.kind}
                width={s.long}
                x="0"
                y={100 - s.wide}
              />
            ))}
            <rect
              className="st-plot"
              fill="url(#st-brass)"
              style={{ width: size.long, height: size.wide, y: 100 - size.wide }}
              x="0"
            />
            <g className="st-car" transform="translate(5 88)">
              <rect height="6.4" rx="2" width="15" />
              <rect height="4.8" rx="1" width="3" x="4" y=".8" />
              <rect height="4.4" rx=".8" width="2" x="11" y="1" />
            </g>
            <text textAnchor="middle" x={size.long / 2} y="110">
              {n(size.long)} {t('ft', 'ফুট')}
            </text>
            <text
              textAnchor="middle"
              transform={`translate(-4 ${100 - size.wide / 2}) rotate(-90)`}
            >
              {n(size.wide)} {t('ft', 'ফুট')}
            </text>
          </svg>
          <figcaption>
            {t(
              'All six sizes of the plan, one inside the other. The car is in the same scale.',
              'প্ল্যানের ছয়টি মাপ, একটির ভেতরে আরেকটি। গাড়িটিও একই স্কেলে আঁকা।',
            )}
          </figcaption>
        </figure>
      </div>
      <div className="st-calc">
        <Chips
          items={SIZES.map((s) => ({ value: String(s.katha), label: n(s.katha) }))}
          label={t('Size in katha', 'মাপ, কাঠায়')}
          onChange={(v) => setKatha(Number(v))}
          value={String(katha)}
        />
        <div className="st-two">
          <Chips
            items={[
              { value: 'home', label: t('A home', 'বাড়ি') },
              { value: 'shop', label: t('Business', 'ব্যবসা') },
            ]}
            label={t('For', 'কীসের জন্য')}
            onChange={(v) => setUse(v as 'home' | 'shop')}
            value={use}
          />
          <Chips
            items={[
              { value: '0', label: t('Phase 1', 'ফেজ ১') },
              { value: '1', label: t('Phase 2', 'ফেজ ২') },
            ]}
            label={t('Part of the town', 'শহরের অংশ')}
            onChange={(v) => setPhase(Number(v))}
            value={String(phase)}
          />
        </div>
        <Chips
          items={places.map((r) => ({ value: r.place, label: r.place }))}
          label={t('Place of the plot', 'প্লটের অবস্থান')}
          onChange={setAt}
          value={row.place}
        />
        <div aria-live="polite" className="st-sum">
          <p>{t('The whole plot', 'পুরো প্লটের দাম')}</p>
          <strong>{lakh(total, locale)}</strong>
          <span>
            {t(
              `${katha} katha × ${lakh(each, 'en')}`,
              `${n(katha)} কাঠা × ${lakh(each, 'bn')}`,
            )}
          </span>
        </div>
        <div className="st-two">
          <Chips
            items={[1, 1.5, 2].map((v) => ({ value: String(v), label: n(v) }))}
            label={t('Down payment, lakh per katha', 'ডাউন পেমেন্ট, প্রতি কাঠায় লাখ')}
            onChange={(v) => setDown(Number(v))}
            value={String(down)}
          />
          <Chips
            items={months.map((m) => ({ value: String(m), label: n(m) }))}
            label={t('Months to pay', 'কত মাসে শোধ')}
            onChange={(v) => setTerm(Number(v))}
            value={String(term)}
          />
        </div>
        <dl className="st-pay">
          <div>
            <dt>{t('To book', 'বুকিংয়ে')}</dt>
            <dd>{taka(book * 1e5, locale)}</dd>
          </div>
          <div>
            <dt>{t('Down payment', 'ডাউন পেমেন্ট')}</dt>
            <dd>{lakh(first, locale)}</dd>
          </div>
          <div>
            <dt>{t('Every month', 'প্রতি মাসে')}</dt>
            <dd>{taka(monthly, locale)}</dd>
          </div>
        </dl>
        {foot}
      </div>
    </div>
  )
}
