'use client'

import React, { useCallback, useEffect, useRef } from 'react'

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

export const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches

/** A film in the wall: runs without sound while it is on the screen. */
export const Clip: React.FC<{ src: string }> = ({ src }) => {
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

/** Photos and films in large, one after the other. `at` = the one that is open, null = closed. */
export const Viewer: React.FC<{
  shots: Shot[]
  at: number | null
  setAt: React.Dispatch<React.SetStateAction<number | null>>
}> = ({ shots, at, setAt }) => {
  const t = useT()
  const locale = useLocale()
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (at !== null && !box.current?.open) box.current?.showModal()
  }, [at])
  const go = useCallback(
    (d: number) => setAt((i) => (i === null ? i : (i + d + shots.length) % shots.length)),
    [setAt, shots.length],
  )
  const now = at === null ? null : shots[at]
  return (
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
  )
}
