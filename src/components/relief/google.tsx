import React from 'react'

import { type Locale, localizeHref, pick } from '@/i18n'
import { getServerSideURL } from '@/utilities/getURL'

/** Western Valley: facts of a page for search engines. */
export const ForGoogle: React.FC<{ data: object[] }> = ({ data }) => (
  <script
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': data }).replace(
        /</g,
        '\\u003c',
      ),
    }}
    type="application/ld+json"
  />
)

/** "Home → this page" */
export const crumbs = (locale: Locale, list: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [[pick(locale)('Home', 'হোম'), '/'] as [string, string], ...list].map(
    ([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: getServerSideURL() + localizeHref(path, locale),
    }),
  ),
})
