import { getCachedGlobal } from '@/utilities/getGlobals'
import Link from '@/i18n/client' // Pushpodhara: keeps Bangla visitors on /bn pages
import React from 'react'

import { type Locale, num, pick } from '@/i18n'
import type { Footer as FooterType } from '@/payload-types'

import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import { CMSLink } from '@/components/Link'
import { WesternValleyLogo } from '@/components/WesternValleyLogo'
import { FacebookIcon, InstagramIcon, LinkedInIcon, YouTubeIcon } from '@/Header/icons'
import { linkHref, telHref } from '@/utilities/linkHref'
import { cn } from '@/utilities/ui'

type Platform = NonNullable<FooterType['social']>[number]['platform']

const socialIcons: Record<Platform, React.FC<{ className?: string }>> = {
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  youtube: YouTubeIcon,
  linkedin: LinkedInIcon,
}

const socialNames: Record<Platform, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  youtube: 'YouTube',
  linkedin: 'LinkedIn',
}

/** Goldeneye footer (design: project-sources Footer.dc.html). Content: Admin → Globals → Footer. */
export async function Footer({ locale = 'en' }: { locale?: Locale }) {
  // Pushpodhara: Bangla pages read the Bangla footer texts (fallback English)
  const footerData = await getCachedGlobal('footer', 1, locale)()
  const t = pick(locale)

  const { newsletter, about, social, columns, headOffice, copyright, wordmark } = footerData || {}
  const navItems = footerData?.navItems || []

  return (
    <footer className="ge-footer relative mt-auto overflow-hidden bg-ge-navy font-body text-[#dcd7cc]">
      <div className="ge-wrap pt-[88px]">
        {/* ---------- Newsletter band ---------- */}
        {newsletter?.enabled !== false && (
          <div className="flex flex-wrap items-end justify-between gap-8 border-b border-[rgba(217,212,200,.16)] pb-14">
            <div className="max-w-[560px]">
              {newsletter?.eyebrow && (
                <p className="mb-3.5 mt-0 text-xs font-bold uppercase tracking-[.16em] text-ge-gold">
                  {newsletter.eyebrow}
                </p>
              )}
              {newsletter?.heading && (
                <p className="ge-disp m-0 text-[28px] font-semibold leading-[1.08] text-white md:text-[36px]">
                  {newsletter.heading}
                </p>
              )}
            </div>
            {/* The form is not connected yet (newsletter service comes later). */}
            <form aria-label={t('Newsletter', 'নিউজলেটার')} className="flex flex-[0_1_460px] flex-wrap gap-2.5">
              <label className="sr-only" htmlFor="ge-nl-email">
                {t('Email address', 'ইমেইল ঠিকানা')}
              </label>
              <input
                className="h-[54px] flex-[1_1_240px] rounded-full border border-[rgba(217,212,200,.28)] bg-white/[.04] px-[22px] text-[15px] text-white placeholder:text-[#b8b2a6]"
                id="ge-nl-email"
                placeholder={newsletter?.placeholder || ''}
                type="email"
              />
              <button
                className="ge-btn h-[54px] rounded-full border-0 bg-ge-cta px-[26px] text-[15px] font-bold text-white"
                type="button"
              >
                {newsletter?.buttonLabel || t('Subscribe', 'সাবস্ক্রাইব')}
              </button>
            </form>
          </div>
        )}

        {/* ---------- Columns ---------- */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-10 py-14">
          <div className="flex flex-col gap-[18px]">
            <Link className="text-white no-underline" href="/">
              <WesternValleyLogo height={72} variant="light" />
            </Link>
            {about && <p className="m-0 max-w-[280px] text-[14.5px] leading-[1.65]">{about}</p>}
            {social && social.length > 0 && (
              <div className="flex gap-2.5">
                {social.map((item, i) => {
                  const Icon = socialIcons[item.platform]
                  return (
                    <a
                      aria-label={socialNames[item.platform]}
                      className="grid h-10 w-10 place-items-center rounded-full border border-[rgba(217,212,200,.25)] transition-colors hover:border-ge-gold hover:text-ge-gold"
                      href={item.url}
                      key={item.id || i}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <Icon />
                    </a>
                  )
                })}
              </div>
            )}
          </div>

          {(columns || []).map((column, i) => (
            <nav
              aria-label={column.title}
              className="flex flex-col gap-3 text-[14.5px]"
              key={column.id || i}
            >
              <p className="m-0 mb-1.5 font-semibold text-white">{column.title}</p>
              {(column.links || []).map((item, j) => {
                const href = linkHref(item.link)
                if (!href) return null
                return (
                  <Link
                    className={cn(
                      'no-underline transition-colors hover:text-white',
                      item.highlight && 'text-ge-gold hover:text-ge-gold-soft',
                    )}
                    href={href}
                    key={item.id || j}
                    {...(item.link.newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
                  >
                    {item.link.label}
                  </Link>
                )
              })}
            </nav>
          ))}

          {headOffice && (
            <div className="flex flex-col gap-3 text-[14.5px]">
              {headOffice.title && (
                <p className="m-0 mb-1.5 font-semibold text-white">{headOffice.title}</p>
              )}
              {headOffice.address && (
                <p className="m-0 whitespace-pre-line leading-[1.6]">{headOffice.address}</p>
              )}
              {headOffice.phone && (
                <a className="no-underline hover:text-white" href={telHref(headOffice.phone)}>
                  {num(headOffice.phone, locale) /* Western Valley: Bangla digits from the server */}
                </a>
              )}
              {headOffice.email && (
                <a
                  className="no-underline hover:text-white"
                  data-latin-digits
                  href={`mailto:${headOffice.email}`}
                >
                  {headOffice.email}
                </a>
              )}
              {headOffice.hours && (
                <p className="m-0 text-[13.5px] text-[#b8b2a6]">{headOffice.hours}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ---------- Big faded word ---------- */}
      {wordmark && (
        <p
          aria-hidden="true"
          className="ge-disp m-0 mb-[-0.12em] select-none whitespace-nowrap text-center text-[11.5vw] leading-[.95] text-[rgba(242,198,79,.1)]"
        >
          {wordmark}
        </p>
      )}

      {/* ---------- Bottom bar ---------- */}
      <div className="relative border-t border-[rgba(217,212,200,.16)] bg-ge-navy">
        <div className="ge-wrap flex flex-wrap items-center justify-between gap-3 py-[22px] text-[13px] text-[#b8b2a6]">
          {copyright && <p className="m-0">{copyright}</p>}
          <div className="flex flex-wrap items-center gap-[22px]">
            {navItems.map(({ link }, i) => (
              <CMSLink className="no-underline hover:text-white" key={i} {...link} />
            ))}
            {/* Template's light/dark theme switch (kept from the default template) */}
            <ThemeSelector />
          </div>
        </div>
      </div>
    </footer>
  )
}
