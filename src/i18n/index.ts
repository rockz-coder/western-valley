/**
 * Pushpodhara: Bangla front end — shared helpers (server + client).
 *
 * English pages live at /…, Bangla pages at /bn/… (route group `app/(bangla)`).
 * Texts from the admin are fetched with `locale` (fallback to English).
 * Fixed words in the code use `t('English', 'বাংলা')` pairs (see `pick`).
 */

export type Locale = 'en' | 'bn'
export const LOCALES: Locale[] = ['en', 'bn']
export const DEFAULT_LOCALE: Locale = 'en'

export const isLocale = (value: unknown): value is Locale => value === 'en' || value === 'bn'

/** A pair picker: `t('Starting price', 'শুরুর দাম')`. */
export type T = (en: string, bn: string) => string
export const pick =
  (locale: Locale): T =>
  (en, bn) =>
    locale === 'bn' ? bn : en

const BN_DIGITS = '০১২৩৪৫৬৭৮৯'

/** 0–9 → ০–৯ */
export const toBnDigits = (value: string): string =>
  value.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)] ?? d)

/** Numbers in the visitor's script: `num(120, 'bn')` → "১২০". */
export const num = (value: string | number, locale: Locale): string =>
  locale === 'bn' ? toBnDigits(String(value)) : String(value)

/** Paths that are never language pages (files, admin, API). */
const NOT_A_PAGE = /^\/(api|admin|media|_next|next|bn)(\/|$|\?|#)/

/**
 * Keep the visitor in their language: on Bangla pages "/contact" → "/bn/contact".
 * External links, anchors (#…), mailto:/tel: and file paths are left alone.
 */
export const localizeHref = (href: string, locale: Locale): string => {
  if (locale !== 'bn' || !href || !href.startsWith('/') || href.startsWith('//')) return href
  if (NOT_A_PAGE.test(href) || /\.[a-z0-9]{2,4}($|\?)/i.test(href)) return href
  if (href === '/') return '/bn'
  if (href.startsWith('/#') || href.startsWith('/?')) return `/bn${href.slice(1)}`
  return `/bn${href}`
}

/** "/bn/projects/x" → "/projects/x" (the English path of any page). */
export const stripLocale = (pathname: string): string => {
  if (pathname === '/bn') return '/'
  return pathname.startsWith('/bn/') ? pathname.slice(3) : pathname
}

/** The same page in the other language. */
export const pathFor = (pathname: string, locale: Locale): string =>
  localizeHref(stripLocale(pathname || '/'), locale)

/** <html lang> and Intl locale */
export const htmlLang = (locale: Locale) => (locale === 'bn' ? 'bn' : 'en')
export const intlLocale = (locale: Locale) => (locale === 'bn' ? 'bn-BD' : 'en-GB')
