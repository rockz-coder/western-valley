'use client'

import React, { useState } from 'react'

import type { Media as MediaType, VirtualTourBlock } from '@/payload-types'

import { Media } from '@/components/Media'
import { useT } from '@/i18n/client'

import { asMedia, h2Class, sectionClass } from './shared'

/** A YouTube watch / share link becomes its embed link; other links are used as they are. */
const embedURL = (url: string): string => {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{11})/)
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?autoplay=1&rel=0`
  if (/matterport\.com\/show/.test(url) && !/[?&]play=/.test(url))
    return `${url}${url.includes('?') ? '&' : '?'}play=1`
  return url
}

/**
 * Goldeneye: virtual tour section. Shows a cover image with a "Start" button; the tour
 * (a third-party frame) only loads after the click.
 */
export const VirtualTourSection: React.FC<{
  block: VirtualTourBlock
  fallbackImage?: MediaType | null
}> = ({ block, fallbackImage }) => {
  const [started, setStarted] = useState(false)
  const tr = useT()
  const url = (block.tourUrl || '').trim()
  if (!/^https:\/\//.test(url)) return null
  const cover = asMedia(block.coverImage) || fallbackImage || null
  const rooms = block.rooms || []

  return (
    <section aria-labelledby="vt-h" className={sectionClass} id="tour">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-[620px]">
          <h2 className={h2Class} id="vt-h">
            {block.heading}
          </h2>
          {block.text && (
            <p className="m-0 mt-3 whitespace-pre-line leading-[1.7] text-ge-muted">{block.text}</p>
          )}
        </div>
        <a
          className="text-sm font-semibold text-ge-navy underline-offset-4 hover:underline"
          href={url}
          rel="noopener noreferrer"
          target="_blank"
        >
          {tr('Open full screen ↗', 'পুরো স্ক্রিনে দেখুন ↗')}
        </a>
      </div>

      <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-ge-ink sm:aspect-[16/9]">
        {started ? (
          <iframe
            allow="autoplay; fullscreen; xr-spatial-tracking; accelerometer; gyroscope"
            allowFullScreen
            className="absolute inset-0 size-full border-0"
            src={embedURL(url)}
            title={block.heading || tr('Virtual tour', 'ভার্চুয়াল ট্যুর')}
          />
        ) : (
          <button
            className="group absolute inset-0 grid cursor-pointer place-items-center border-0 bg-transparent p-0 text-white"
            onClick={() => setStarted(true)}
            type="button"
          >
            {cover && (
              <Media
                fill
                imgClassName="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                resource={cover}
                size="(max-width: 1100px) 100vw, 800px"
              />
            )}
            <span aria-hidden="true" className="absolute inset-0 bg-[rgba(22,21,19,.45)]" />
            <span className="relative flex flex-col items-center gap-4">
              <span className="grid size-[84px] place-items-center rounded-full bg-white text-ge-ink shadow-[0_20px_40px_-16px_rgba(0,0,0,.6)] transition-transform duration-300 group-hover:scale-105">
                <svg aria-hidden="true" fill="currentColor" height="30" viewBox="0 0 24 24" width="30">
                  <path d="M8 5.5v13l10.5-6.5z" />
                </svg>
              </span>
              <span className="rounded-full bg-[rgba(22,21,19,.6)] px-5 py-2.5 text-[15px] font-semibold backdrop-blur-md">
                {block.buttonLabel || tr('Start the 3D tour', 'থ্রিডি ট্যুর শুরু করুন')}
              </span>
            </span>
            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold uppercase tracking-[.12em] text-ge-ink">
              360° · 3D
            </span>
          </button>
        )}
      </div>

      {rooms.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {rooms.map((r, i) => (
            <li
              className="rounded-full border border-ge-line bg-white px-3.5 py-2 text-[13.5px] font-semibold"
              key={r.id || i}
            >
              {r.label}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
