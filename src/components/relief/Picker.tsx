'use client'

import React, { useEffect, useState } from 'react'

import { num } from '@/i18n'
import { Link, useLocale, useT } from '@/i18n/client'

import { type Choice, choose, onChoice, onTool, runTool } from './events'
import { DUPLEX, lakh, SIZES } from './plan'

/** The size finder under the town: the plots of a size turn to gold and the camera flies there. */
export const Picker: React.FC<{ from: number | null }> = ({ from }) => {
  const t = useT()
  const locale = useLocale()
  const [now, setNow] = useState<Choice>({ kind: 0 })
  useEffect(() => {
    const offs = [onChoice(setNow), onTool((what) => what === 'whole' && setNow({ kind: 0 }))]
    return () => offs.forEach((off) => off())
  }, [])
  const { kind, plot } = now
  const size = SIZES.find((s) => s.kind === (kind === DUPLEX ? 2 : kind))
  const n = (v: number) => num(v, locale)
  const press = (k: number) => {
    if (kind === k && !plot) runTool('whole')
    else choose({ kind: k })
  }
  return (
    <div className="st-dock">
      <div aria-label={t('Plot size', 'প্লটের মাপ')} className="st-dock-l" role="group">
        <p>{t('Find your plot', 'প্লট খুঁজুন')}</p>
        {SIZES.map((s) => (
          <button
            aria-pressed={kind === s.kind}
            key={s.kind}
            onClick={() => press(s.kind)}
            type="button"
          >
            <i style={{ width: s.wide * 0.3, height: s.long * 0.26 }} />
            <span>
              <b>{n(s.katha)}</b> {t('katha', 'কাঠা')}
            </span>
          </button>
        ))}
        <button aria-pressed={kind === DUPLEX} onClick={() => press(DUPLEX)} type="button">
          <i className="st-house" />
          <span>{t('Duplex', 'ডুপ্লেক্স')}</span>
        </button>
      </div>
      <div aria-live="polite" className={`st-dock-a${size ? ' on' : ''}`}>
        {size ? (
          <>
            <p>
              <b>
                {plot ? t('This plot: ', 'এই প্লট: ') : ''}
                {n(size.katha)} {t('katha', 'কাঠা')}
                {kind === DUPLEX ? t(', duplex zone', ', ডুপ্লেক্স জোন') : ''}
              </b>
              <span>
                {n(size.long)} × {n(size.wide)} {t('ft', 'ফুট')}
                {from
                  ? t(
                      `, from ${lakh(size.katha * from, 'en')}`,
                      `, ${lakh(size.katha * from, 'bn')} থেকে`,
                    )
                  : ''}
              </span>
            </p>
            <Link className="st-btn" href="#prices">
              {t('See its price', 'দাম দেখুন')}
            </Link>
          </>
        ) : (
          <p>
            <b>{t('Every plot of the plan is here', 'প্ল্যানের সব প্লট এখানে')}</b>
            <span>
              {t(
                'Choose a size, or click a plot in the town',
                'মাপ বেছে নিন, বা শহরের কোনো প্লটে ক্লিক করুন',
              )}
            </span>
          </p>
        )}
      </div>
    </div>
  )
}
