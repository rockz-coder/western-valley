'use client'

import NextLink from 'next/link'
import React, { createContext, useContext, useEffect } from 'react'

import { type Locale, localizeHref, pick, type T, toBnDigits } from './index'

/** Pushpodhara: the page language for client components. */
const LocaleContext = createContext<Locale>('en')

export const LocaleProvider: React.FC<{ children: React.ReactNode; locale: Locale }> = ({
  children,
  locale,
}) => (
  <LocaleContext.Provider value={locale}>
    {locale === 'bn' && <BanglaDigits />}
    {children}
  </LocaleContext.Provider>
)

export const useLocale = (): Locale => useContext(LocaleContext)

/** `const t = useT(); t('Starting price', 'শুরুর দাম')` */
export const useT = (): T => pick(useContext(LocaleContext))

/** Turns "/contact" into "/bn/contact" on Bangla pages. */
export const useLocalHref = () => {
  const locale = useContext(LocaleContext)
  return (href: string) => localizeHref(href, locale)
}

type LinkProps = React.ComponentProps<typeof NextLink>

/** next/link that keeps the visitor in their language. */
const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(function Link({ href, ...rest }, ref) {
  const locale = useContext(LocaleContext)
  const target = typeof href === 'string' ? localizeHref(href, locale) : href
  return <NextLink href={target} ref={ref} {...rest} />
})
export default Link
export { Link }

/* ------------------------------------------------------------------ */
/* Bangla digits                                                        */
/* ------------------------------------------------------------------ */

/** Digits, and the money words of formatted prices ("৳9.5 Lakh" → "৳৯.৫ লাখ"). */
const toBanglaText = (text: string) =>
  toBnDigits(text).replace(/\bLakh\b/g, 'লাখ').replace(/\bCrore\b/g, 'কোটি')

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CODE', 'PRE', 'NOSCRIPT'])

const convertNode = (node: Node) => {
  if (node.nodeType === Node.TEXT_NODE) {
    const parent = node.parentElement
    if (!parent || SKIP_TAGS.has(parent.tagName) || parent.closest('[data-latin-digits]')) return
    const text = node.nodeValue || ''
    if (/[0-9]|Lakh|Crore/.test(text)) {
      const next = toBanglaText(text)
      if (next !== text) node.nodeValue = next
    }
    return
  }
  if (node.nodeType === Node.ELEMENT_NODE) {
    const el = node as Element
    if (SKIP_TAGS.has(el.tagName) || el.hasAttribute('data-latin-digits')) return
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    let n: Node | null = walker.nextNode()
    while (n) {
      convertNode(n)
      n = walker.nextNode()
    }
  }
}

/**
 * On Bangla pages every number on screen is shown with Bangla digits (০–৯), including
 * numbers that change (calculators, counters). Inputs, code and `data-latin-digits`
 * areas (e.g. email addresses) are left alone. Links and form values are not changed.
 */
function BanglaDigits() {
  useEffect(() => {
    const root = document.body
    convertNode(root)
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'characterData') convertNode(m.target)
        else m.addedNodes.forEach(convertNode)
      }
    })
    observer.observe(root, { characterData: true, childList: true, subtree: true })
    return () => observer.disconnect()
  }, [])
  return null
}
