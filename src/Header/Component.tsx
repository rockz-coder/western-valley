import React from 'react'

import { Header as Bar, type NavItem } from '@/components/relief/Header'
import { Fill } from '@/components/relief/parts'
import { type Locale, pick } from '@/i18n'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { linkHref } from '@/utilities/linkHref'

/** Western Valley: the header of every page. Content: Admin → Globals → Header. */
export async function Header({ locale = 'en' }: { locale?: Locale }) {
  // Bangla pages read the Bangla menu texts (fallback English)
  const data = await getCachedGlobal('header', 1, locale)()
  const items: NavItem[] = (data?.navItems || []).flatMap(({ link, panelText, subItems }) => {
    const url = linkHref(link)
    if (!url || !link.label) return []
    return [
      {
        label: link.label,
        url,
        text: panelText,
        links: (subItems || []).map((s) => ({
          label: s.label,
          url: s.url,
          text: s.text,
          picture: s.image ? <Fill image={s.image} size="(max-width: 1180px) 90px, 24vw" /> : null,
        })),
      },
    ]
  })
  return (
    <Bar
      items={items}
      phone={data?.contact?.phone}
      visit={{
        url: data?.cta?.url || '/contact#visit',
        label: data?.cta?.label || pick(locale)('Visit the land', 'সাইট দেখুন'),
      }}
    />
  )
}
