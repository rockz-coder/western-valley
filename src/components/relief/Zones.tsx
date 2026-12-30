'use client'

import React, { useRef, useState } from 'react'

import { useT } from '@/i18n/client'

export type Zone = { key: string; title: string; text?: string | null; picture: React.ReactNode }

/** A walk through the town: one large picture, the parts of the town in a bar below it. */
export const Zones: React.FC<{ items: Zone[]; note?: string | null }> = ({ items, note }) => {
  const t = useT()
  const [on, setOn] = useState(0)
  const bar = useRef<HTMLDivElement>(null)
  const go = (i: number) => {
    const next = (i + items.length) % items.length
    setOn(next)
    const b = bar.current?.children[next] as HTMLElement | undefined
    if (b && bar.current)
      bar.current.scrollTo({
        left: b.offsetLeft - bar.current.clientWidth / 2 + b.offsetWidth / 2,
        behavior: 'smooth',
      })
  }
  const now = items[on]
  return (
    <div className="st-zones">
      <div className="st-zones-p">
        {items.map((z, i) => (
          <div className={i === on ? 'on' : ''} key={z.key}>
            {z.picture}
          </div>
        ))}
      </div>
      <div aria-live="polite" className="st-zones-t">
        <h3>{now.title}</h3>
        {now.text && <p>{now.text}</p>}
      </div>
      <div className="st-zones-b">
        <button
          aria-label={t('Back', 'আগের')}
          className="st-arrow"
          onClick={() => go(on - 1)}
          type="button"
        />
        <div ref={bar}>
          {items.map((z, i) => (
            <button aria-pressed={i === on} key={z.key} onClick={() => go(i)} type="button">
              {z.title}
            </button>
          ))}
        </div>
        <button
          aria-label={t('Next', 'পরের')}
          className="st-arrow next"
          onClick={() => go(on + 1)}
          type="button"
        />
      </div>
      {note && <p className="st-note">{note}</p>}
    </div>
  )
}
