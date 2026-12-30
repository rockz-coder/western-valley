import React from 'react'

import { WesternValleyLogo } from '@/components/WesternValleyLogo'
import { type Locale, num, pick } from '@/i18n'
import { Link } from '@/i18n/client'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { linkHref, telHref } from '@/utilities/linkHref'

const NAMES = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  youtube: 'YouTube',
  linkedin: 'LinkedIn',
} as const

/** Western Valley: the footer of every page. Content: Admin → Globals → Footer. */
export async function Footer({ locale = 'en' }: { locale?: Locale }) {
  // Bangla pages read the Bangla footer texts (fallback English)
  const data = await getCachedGlobal('footer', 1, locale)()
  const t = pick(locale)
  const n = (v: string) => num(v, locale)
  const office = data?.headOffice
  const list = (links: { link: Parameters<typeof linkHref>[0] & { label?: string | null } }[]) =>
    links.flatMap(({ link }) => {
      const to = linkHref(link)
      return to && link.label ? [{ to, label: link.label }] : []
    })
  return (
    <footer className="st-foot">
      <div className="st-foot-g">
        <div>
          <WesternValleyLogo height={78} variant="light" />
          {data?.about && <p>{data.about}</p>}
          {!!data?.social?.length && (
            <p className="st-row">
              {data.social.map((s, i) => (
                <a href={s.url} key={s.id || i} rel="noopener noreferrer" target="_blank">
                  {NAMES[s.platform]}
                </a>
              ))}
            </p>
          )}
        </div>
        {(data?.columns || []).map((c, i) => (
          <nav aria-label={c.title} key={c.id || i}>
            <h3>{c.title}</h3>
            {list(c.links || []).map((l) => (
              <Link href={l.to} key={l.to}>
                {l.label}
              </Link>
            ))}
          </nav>
        ))}
        {(office?.address || office?.phone) && (
          <address>
            <h3>{office.title || t('Head office', 'প্রধান কার্যালয়')}</h3>
            {office.address && <span>{n(office.address)}</span>}
            {office.phone && <a href={telHref(office.phone)}>{n(office.phone)}</a>}
            {office.email && (
              <a data-latin-digits="" href={`mailto:${office.email}`}>
                {office.email}
              </a>
            )}
          </address>
        )}
      </div>
      <div className="st-foot-b">
        <span>{data?.copyright && n(data.copyright)}</span>
        {list(data?.navItems || []).map((l) => (
          <Link href={l.to} key={l.to}>
            {l.label}
          </Link>
        ))}
      </div>
    </footer>
  )
}
