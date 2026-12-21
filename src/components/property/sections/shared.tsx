import type { Media as MediaType } from '@/payload-types'
import { type Locale, intlLocale } from '@/i18n'

import { getMediaUrl } from '@/utilities/getMediaUrl'

/* Goldeneye: small helpers shared by the property page sections. */

export const h2Class = 'ge-disp m-0 text-[34px] font-semibold leading-none md:text-[44px]'
export const sectionClass = 'flex scroll-mt-28 flex-col gap-5'
export const eyebrowClass = 'mb-2.5 mt-0 text-xs font-bold uppercase tracking-[.16em]'

/** An upload field value as a Media document (or null when it is only an id / empty). */
export const asMedia = (value: unknown): MediaType | null =>
  value && typeof value === 'object' && 'url' in (value as object) ? (value as MediaType) : null

/** Public URL of a media file (optionally one of its image sizes). */
export const mediaURL = (
  media: MediaType | null | undefined,
  size?: 'thumbnail' | 'small' | 'medium' | 'large' | 'xlarge',
): string => {
  if (!media) return ''
  const url = (size && media.sizes?.[size]?.url) || media.url
  return getMediaUrl(url, media.updatedAt)
}

/** "2026-10-01" → "OCT 2026" (Dhaka time, so server and browser agree). */
export const monthYear = (iso?: string | null, locale: Locale = 'en') =>
  iso
    ? new Date(iso)
        .toLocaleString(intlLocale(locale), { month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka' })
        .toUpperCase()
    : ''

/** "2026-10-22" → "22 OCT 2026". */
export const dayMonthYear = (iso?: string | null, locale: Locale = 'en') =>
  iso
    ? new Date(iso)
        .toLocaleString(intlLocale(locale), {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          timeZone: 'Asia/Dhaka',
        })
        .toUpperCase()
    : ''
