import Link from '@/i18n/client' // Pushpodhara: keeps Bangla visitors on /bn pages
import React from 'react'

import type { Project } from '@/payload-types'

import { Media } from '@/components/Media'
import { ArrowIcon } from '@/Header/icons'

import type { BaseType } from '@/lib/property/constants'

import { getPropertyStrings } from './strings'
import { getRequestLocale } from '@/i18n/server'

const badgeStyles = [
  'bg-ge-cta text-white font-bold',
  'bg-white/95 text-ge-ink font-bold',
  'bg-white/[.18] text-white font-semibold',
]

/** Goldeneye: full-width hero of the property page (design: HERO). */
export const PropertyHero: React.FC<{
  project: Project
  hasPlots: boolean
  baseType: BaseType | null
}> = ({ project, hasPlots, baseType }) => {
  const t = getPropertyStrings(baseType, getRequestLocale())
  const badges = project.heroBadges || []

  return (
    <section
      aria-labelledby="p-title"
      className="relative flex min-h-[560px] flex-col overflow-hidden bg-ge-ink text-white md:min-h-[680px]"
    >
      {project.featuredImage && typeof project.featuredImage === 'object' && (
        <div className="ge-kb absolute inset-0">
          <Media
            fill
            imgClassName="object-cover"
            priority
            resource={project.featuredImage}
            size="100vw"
          />
        </div>
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(22,21,19,.5)_0%,rgba(22,21,19,.2)_40%,rgba(22,21,19,.85)_100%)]"
      />

      <div className="ge-wrap relative flex w-full flex-1 flex-col pb-[120px] pt-8">
        <nav aria-label={t.home === 'হোম' ? 'ব্রেডক্রাম্ব' : 'Breadcrumb'} className="text-[13.5px] text-white/85">
          <Link className="no-underline hover:text-white" href="/">
            {t.home}
          </Link>{' '}
          /{' '}
          <Link className="no-underline hover:text-white" href="/projects">
            {t.projects}
          </Link>{' '}
          /{' '}
          <span aria-current="page" className="font-semibold text-white">
            {project.title}
          </span>
        </nav>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-7 pt-16">
          <div className="max-w-[820px]">
            {badges.length > 0 && (
              <div className="mb-[18px] flex flex-wrap gap-2">
                {badges.map((badge, i) => (
                  <span
                    className={`rounded-full px-3.5 py-[7px] text-[13px] ${badgeStyles[Math.min(i, 2)]}`}
                    key={badge.id || i}
                  >
                    {badge.text}
                  </span>
                ))}
              </div>
            )}
            <h1
              className="ge-disp ge-rise m-0 text-[44px] font-semibold leading-[.95] md:text-[72px] lg:text-[96px] lg:leading-[.92]"
              id="p-title"
            >
              {project.title}
            </h1>
            {project.location && (
              <p className="mt-4 flex items-center gap-2 text-[17px] text-white/90">
                <svg
                  aria-hidden="true"
                  fill="none"
                  height="18"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  width="18"
                >
                  <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
                {project.location}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {hasPlots && (
              <a
                className="ge-btn inline-flex h-14 items-center gap-2.5 rounded-full bg-white px-[26px] font-bold text-ge-ink no-underline"
                href="#plots"
              >
                {t.explorePlots}
                <ArrowIcon className="ge-arr" />
              </a>
            )}
            <a
              className="ge-btn inline-flex h-14 items-center rounded-full border-[1.5px] border-white/60 px-[26px] font-semibold text-white no-underline"
              href="#enquire"
            >
              {t.requestCallback}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
