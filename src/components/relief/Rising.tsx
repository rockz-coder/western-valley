'use client'

import React, { useEffect, useRef, useState } from 'react'

import { num } from '@/i18n'
import { useLocale, useT } from '@/i18n/client'

import { calm, Clip, type Shot, Viewer } from './Viewer'

/**
 * "The land is rising now": a wall of photos and films from the site. Its three columns move
 * against each other while the visitor scrolls; every picture opens in a large viewer.
 */
export const Rising: React.FC<{
  shots: Shot[]
  children: React.ReactNode
  link?: React.ReactNode
}> = ({ shots, children, link }) => {
  const t = useT()
  const locale = useLocale()
  const wall = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState<number | null>(null)

  useEffect(() => {
    const el = wall.current
    if (!el || calm()) return
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        const p = Math.min(
          1,
          Math.max(0, (window.innerHeight - r.top) / (r.height + window.innerHeight)),
        )
        el.style.setProperty('--p', p.toFixed(4))
      })
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [])

  const open = setAt
  const films = shots.filter((s) => s.film).length
  const cols = [0, 1, 2].map((c) => shots.map((s, i) => ({ s, i })).filter(({ i }) => i % 3 === c))

  return (
    <div className="st-wall" ref={wall}>
      <div className="st-wall-in">
        <div className="st-wall-t">
          {children}
          <div className="st-row">
            <button className="st-btn" onClick={() => open(0)} type="button">
              {t(
                `Open all ${shots.length - films} photos and ${films} films`,
                `${num(shots.length - films, locale)}টি ছবি ও ${num(films, locale)}টি ভিডিও দেখুন`,
              )}
            </button>
            {link}
          </div>
        </div>
        <div className="st-cols">
          {cols.map((col, c) => (
            <div key={c}>
              {col.map(({ s, i }) => (
                <button
                  aria-label={`${s.film ? t('Film', 'ভিডিও') : t('Photo', 'ছবি')}: ${s.text || s.alt}`}
                  className={`${s.wide ? 'wide' : 'tall'}${s.film ? ' film' : ''}`}
                  key={s.key}
                  onClick={() => open(i)}
                  type="button"
                >
                  {s.film ? <Clip src={s.film} /> : s.picture}
                  {s.text && <span>{s.text}</span>}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
      <Viewer at={at} setAt={setAt} shots={shots} />
    </div>
  )
}

/** How sand becomes ground: four tall photos, the chosen one opens wide. */
export const Steps: React.FC<{
  items: { key: string; picture: React.ReactNode; title: string; text?: string | null }[]
}> = ({ items }) => {
  const locale = useLocale()
  const [on, setOn] = useState(0)
  return (
    <ol className="st-lift">
      {items.map((s, i) => (
        <li className={on === i ? 'on' : ''} key={s.key} onMouseEnter={() => setOn(i)}>
          {s.picture}
          <button aria-expanded={on === i} onClick={() => setOn(i)} type="button">
            <b>{num(i + 1, locale)}</b>
            <span>{s.title}</span>
          </button>
          {s.text && <p>{s.text}</p>}
        </li>
      ))}
    </ol>
  )
}
