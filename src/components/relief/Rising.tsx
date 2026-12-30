'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'

import { num } from '@/i18n'
import { useLocale, useT } from '@/i18n/client'

export type Shot = {
  key: string
  /** the picture on the page (made by the server) */
  picture?: React.ReactNode
  /** the big file for the viewer */
  src?: string
  film?: string
  alt: string
  text?: string | null
  wide: boolean
}

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches

/** A film in the wall: runs without sound while it is on the screen. */
const Clip: React.FC<{ src: string }> = ({ src }) => {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !calm()) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.15 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return (
    <video
      aria-hidden="true"
      loop
      muted
      playsInline
      poster={src.replace(/\.mp4$/, '.jpg')}
      preload="none"
      ref={ref}
      src={src}
      tabIndex={-1}
    />
  )
}

/**
 * "The land is rising now": a wall of photos and films from the site. Its three columns move
 * against each other while the visitor scrolls; every picture opens in a large viewer.
 */
export const Rising: React.FC<{ shots: Shot[]; children: React.ReactNode }> = ({ shots, children }) => {
  const t = useT()
  const locale = useLocale()
  const wall = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDialogElement>(null)
  const [at, setAt] = useState<number | null>(null)

  useEffect(() => {
    const el = wall.current
    if (!el || calm()) return
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        const p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (r.height + window.innerHeight)))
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

  const open = (i: number) => {
    setAt(i)
    box.current?.showModal()
  }
  const go = useCallback(
    (d: number) => setAt((i) => (i === null ? i : (i + d + shots.length) % shots.length)),
    [shots.length],
  )
  const now = at === null ? null : shots[at]
  const films = shots.filter((s) => s.film).length
  const cols = [0, 1, 2].map((c) => shots.map((s, i) => ({ s, i })).filter(({ i }) => i % 3 === c))

  return (
    <div className="st-wall" ref={wall}>
      <div className="st-wall-in">
        <div className="st-wall-t">
          {children}
          <button className="st-btn" onClick={() => open(0)} type="button">
            {t(
              `Open all ${shots.length - films} photos and ${films} films`,
              `${num(shots.length - films, locale)}টি ছবি ও ${num(films, locale)}টি ভিডিও দেখুন`,
            )}
          </button>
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
      <dialog
        aria-label={t('Photos and films from the site', 'সাইটের ছবি ও ভিডিও')}
        className="st-view"
        onClick={(e) => e.target === box.current && box.current?.close()}
        onClose={() => setAt(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(1)
          if (e.key === 'ArrowLeft') go(-1)
        }}
        ref={box}
      >
        {now && at !== null && (
          <figure>
            {now.film ? (
              <video autoPlay controls key={now.key} loop muted playsInline src={now.film} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- the full photo is wanted here
              <img alt={now.alt} key={now.key} src={now.src} />
            )}
            <figcaption>
              <b>
                {num(at + 1, locale)} / {num(shots.length, locale)}
              </b>
              {now.text || now.alt}
            </figcaption>
          </figure>
        )}
        <div className="st-view-b">
          <button onClick={() => go(-1)} type="button">
            {t('Back', 'আগের')}
          </button>
          <button onClick={() => go(1)} type="button">
            {t('Next', 'পরের')}
          </button>
          <button onClick={() => box.current?.close()} type="button">
            {t('Close', 'বন্ধ')}
          </button>
        </div>
      </dialog>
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
