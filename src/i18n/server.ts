import { cache } from 'react'

import { type Locale, pick, type T } from './index'

/**
 * Pushpodhara: the language of the page being rendered (server components).
 * Set once at the top of every page / layout (`setRequestLocale`), read anywhere below
 * (`getRequestLocale`, `getT`). React `cache` keeps it per request.
 */
const store = cache(() => ({ locale: 'en' as Locale }))

export const setRequestLocale = (locale: Locale) => {
  store().locale = locale
}

export const getRequestLocale = (): Locale => store().locale

/** `const t = getT(); t('Starting price', 'শুরুর দাম')` */
export const getT = (): T => pick(getRequestLocale())
