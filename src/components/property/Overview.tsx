import React from 'react'

import type { Project } from '@/payload-types'

import { getRequestLocale } from '@/i18n/server'

import { getPropertyStrings } from './strings'

/** Goldeneye: first content section (design: OVERVIEW) from Details → Second section. */
export const Overview: React.FC<{ project: Project }> = ({ project }) => {
  const s = project.secondSection
  const t = getPropertyStrings('land', getRequestLocale())
  const facts = s?.facts || []
  const amenities = s?.amenities || []
  if (!s?.title && !s?.text && !facts.length && !amenities.length) return null

  return (
    <section aria-labelledby="ov-h" className="flex scroll-mt-24 flex-col gap-7" id="overview">
      {s?.title && (
        <h2
          className="ge-disp m-0 max-w-[720px] text-[34px] font-semibold leading-[1.04] md:text-[44px]"
          id="ov-h"
        >
          {s.title}
        </h2>
      )}
      {s?.text && (
        <p className="m-0 max-w-[760px] whitespace-pre-line text-[17px] leading-[1.75] text-ge-muted">
          {s.text}
        </p>
      )}
      {facts.length > 0 && (
        // Cells draw their own right/bottom lines; the wrapper hides the outer ones, so a
        // half-empty last row stays white (no grey filler box).
        <div className="overflow-hidden rounded-[20px] border border-ge-line bg-white">
          <div className="-mb-px -mr-px grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
            {facts.map((fact, i) => (
              <div
                className="border-b border-r border-ge-line bg-white px-[22px] py-5"
                key={fact.id || i}
              >
                <p className="m-0 text-[13px] text-ge-muted">{fact.label}</p>
                <p className="ge-disp m-0 mt-1 text-2xl font-semibold tabular-nums">{fact.value}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {amenities.length > 0 && (
        <div>
          <h3 className="mb-3.5 mt-0 text-[17px] font-semibold">{t.amenities}</h3>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {amenities.map((item, i) => (
              <li
                className="rounded-full border border-ge-line bg-white px-4 py-2.5 text-[14.5px]"
                key={item.id || i}
              >
                {item.text}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
