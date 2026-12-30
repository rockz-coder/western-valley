'use client'

import React, { useState } from 'react'

import { useT } from '@/i18n/client'

/** The drawing and the town made from it, one over the other: pull the line from side to side. */
export const PlanSlide: React.FC<{ alt: string }> = ({ alt }) => {
  const t = useT()
  const [at, setAt] = useState(46)
  return (
    <div className="st-slide" style={{ '--at': `${at}%` } as React.CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element -- both pictures must have exactly the same size */}
      <img alt={alt} height={1524} loading="lazy" src="/model/plan-drawing.webp" width={1800} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="" height={1524} loading="lazy" src="/model/plan-town.webp" width={1800} />
      <i aria-hidden="true" />
      <span>{t('The drawing', 'নকশা')}</span>
      <span>{t('The town', 'শহর')}</span>
      <input
        aria-label={t('Compare the drawing with the town', 'নকশা আর শহর মিলিয়ে দেখুন')}
        max={100}
        min={0}
        onChange={(e) => setAt(Number(e.target.value))}
        step={0.2}
        type="range"
        value={at}
      />
    </div>
  )
}
