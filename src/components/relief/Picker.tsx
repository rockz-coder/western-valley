'use client'

import React, { useEffect, useState } from 'react'

import { num } from '@/i18n'
import { useLocale, useT } from '@/i18n/client'

import { DUPLEX, lakh, SIZES } from './plan'
import { showPlots } from './Scene'

/** The bar under the model: choose a plot size, all plots of that size rise in gold. */
export const Picker: React.FC<{ from: number | null }> = ({ from }) => {
  const t = useT()
  const locale = useLocale()
  const [kind, setKind] = useState(0)
  useEffect(() => {
    const on = (e: Event) => setKind((e as CustomEvent<number>).detail)
    window.addEventListener('st-pick', on)
    return () => window.removeEventListener('st-pick', on)
  }, [])
  const size = SIZES.find((s) => s.kind === kind)
  const n = (v: number) => num(v, locale)
  return (
    <div className="st-pick">
      <p className="st-pick-q">{t('Find your size', 'আপনার মাপ খুঁজুন')}</p>
      <div aria-label={t('Plot size', 'প্লটের মাপ')} className="st-pick-l" role="group">
        {SIZES.map((s) => (
          <button
            aria-pressed={kind === s.kind}
            key={s.kind}
            onClick={() => showPlots(kind === s.kind ? 0 : s.kind)}
            type="button"
          >
            <i style={{ width: s.wide * 0.3, height: s.long * 0.3 }} />
            <span>
              {n(s.katha)} {t('katha', 'কাঠা')}
            </span>
          </button>
        ))}
        <button
          aria-pressed={kind === DUPLEX}
          onClick={() => showPlots(kind === DUPLEX ? 0 : DUPLEX)}
          type="button"
        >
          <i className="st-house" />
          <span>{t('Duplex zone', 'ডুপ্লেক্স জোন')}</span>
        </button>
      </div>
      <p aria-live="polite" className="st-pick-a">
        {size ? (
          <>
            <b>
              {n(size.long)} × {n(size.wide)} {t('ft', 'ফুট')}
            </b>
            {from
              ? t(
                  `from ${lakh(size.katha * from, 'en')}`,
                  `${lakh(size.katha * from, 'bn')} থেকে`,
                )
              : null}
          </>
        ) : kind === DUPLEX ? (
          <>
            <b>{t('5 katha plots', '৫ কাঠার প্লট')}</b>
            {t('three zones on the water', 'পানির ধারে তিনটি জোন')}
          </>
        ) : (
          <>
            <b>{t('Every plot is here', 'সব প্লট এখানে')}</b>
            {t('choose a size to light it up', 'মাপ বেছে নিলে জ্বলে উঠবে')}
          </>
        )}
      </p>
    </div>
  )
}
