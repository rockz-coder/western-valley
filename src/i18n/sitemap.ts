import { localizeHref } from './index'

/** Pushpodhara: one page as two sitemap entries (English, Bangla) that name each other. */
export const bothLanguages = (site: string, path: string, lastmod: string) => {
  const bn = site + localizeHref(path, 'bn')
  const alternateRefs = [
    { href: site + path, hreflang: 'en', hrefIsAbsolute: true },
    { href: bn, hreflang: 'bn', hrefIsAbsolute: true },
  ]
  return [
    { loc: site + path, lastmod, alternateRefs },
    { loc: bn, lastmod, alternateRefs },
  ]
}
