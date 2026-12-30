'use client'

import React, { useState } from 'react'

import { num } from '@/i18n'
import { useLocale, useT } from '@/i18n/client'

import { Clip, type Shot, Viewer } from './Viewer'

/** All photos and films, with a filter. Every picture opens in the large viewer. */
export const Gallery: React.FC<{ shots: Shot[] }> = ({ shots }) => {
  const t = useT()
  const locale = useLocale()
  const [kind, setKind] = useState<'all' | 'photo' | 'film'>('all')
  const [at, setAt] = useState<number | null>(null)
  const films = shots.filter((s) => s.film).length
  const list = shots.filter((s) => kind === 'all' || (kind === 'film') === Boolean(s.film))
  const tabs = [
    { v: 'all', label: t('All', 'সব'), n: shots.length },
    { v: 'photo', label: t('Photos', 'ছবি'), n: shots.length - films },
    { v: 'film', label: t('Films', 'ভিডিও'), n: films },
  ] as const
  return (
    <>
      {films > 0 && films < shots.length && (
        <div className="st-tabs">
          {tabs.map((x) => (
            <button
              aria-pressed={kind === x.v}
              key={x.v}
              onClick={() => setKind(x.v)}
              type="button"
            >
              {x.label} <span>{num(x.n, locale)}</span>
            </button>
          ))}
        </div>
      )}
      <div className="st-gal">
        {list.map((s, i) => (
          <button
            aria-label={`${s.film ? t('Film', 'ভিডিও') : t('Photo', 'ছবি')}: ${s.text || s.alt}`}
            className={`${s.wide ? 'wide' : 'tall'}${s.film ? ' film' : ''}`}
            key={s.key}
            onClick={() => setAt(i)}
            type="button"
          >
            {s.film ? <Clip src={s.film} /> : s.picture}
            {s.text && <span>{s.text}</span>}
          </button>
        ))}
      </div>
      <Viewer at={at} setAt={setAt} shots={list} />
    </>
  )
}
