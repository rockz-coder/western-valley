'use client'
import { useHeaderTheme } from '@/providers/HeaderTheme'
import Link from '@/i18n/client' // Pushpodhara: keeps Bangla visitors on /bn pages
import { usePathname } from 'next/navigation'
import React, { useCallback, useEffect, useState } from 'react'

import type { Header } from '@/payload-types'

import { WesternValleyLogo } from '@/components/WesternValleyLogo'
import { num, pathFor, stripLocale } from '@/i18n'
import { useLocale, useT } from '@/i18n/client'
import { linkHref, telHref } from '@/utilities/linkHref'
import { cn } from '@/utilities/ui'
import { HeaderNav } from './Nav'
import type { MenuProject } from './menuProjects'
import { ProjectsMenu } from './ProjectsMenu'
import { MobileMenu } from './MobileMenu'
import { ArrowIcon, MailIcon, MenuIcon, PhoneIcon, WhatsAppIcon } from './icons'

interface HeaderClientProps {
  /** Western Valley: published projects, used when no cards are typed in the admin */
  projects?: MenuProject[]
  data: Header
}

/**
 * Goldeneye header (design: project-sources Header.dc.html).
 * Dark top bar (offer + contact + language) and the main bar (logo, menu, button).
 * When a page sets the header theme to "dark" (for example a full-image hero),
 * the main bar becomes transparent with white text ("overlay" look in the design).
 */
export const HeaderClient: React.FC<HeaderClientProps> = ({ data, projects }) => {
  /* Storing the value in a useState to avoid hydration errors */
  const [theme, setTheme] = useState<string | null>(null)
  const { headerTheme, setHeaderTheme } = useHeaderTheme()
  const pathname = usePathname()
  // Pushpodhara: language of this page + the same page in the other language
  const locale = useLocale()
  const t = useT()
  const enPath = stripLocale(pathname || '/')
  // The menus remember the page they were opened on, so they close by themselves
  // when the visitor goes to another page.
  const [projectsOpenOn, setProjectsOpenOn] = useState<string | null>(null)
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null)
  const projectsOpen = projectsOpenOn === pathname
  const menuOpen = menuOpenOn === pathname
  const closeMenu = useCallback(() => setMenuOpenOn(null), [])

  useEffect(() => {
    setHeaderTheme(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  useEffect(() => {
    // Copied into state after mount (template pattern) to avoid hydration errors.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (headerTheme !== theme) setTheme(headerTheme ?? null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [headerTheme])

  // Close the Projects panel with the Escape key
  useEffect(() => {
    if (!projectsOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setProjectsOpenOn(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [projectsOpen])

  const overlay = theme === 'dark'
  const topBar = data?.topBar
  const contact = data?.contact
  const cta = data?.cta
  const whatsappHref = contact?.whatsapp
    ? `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`
    : ''

  return (
    <header
      className={cn(
        'ge-header relative z-60 w-full font-body',
        overlay ? 'text-white' : 'text-ge-ink',
      )}
      {...(theme ? { 'data-theme': theme } : {})}
    >
      {/* ---------- Top bar ---------- */}
      {topBar?.enabled !== false && (
        <div className="bg-ge-navy text-[13px] text-[#ece8df]">
          <div className="ge-wrap flex items-center justify-between gap-4 py-[9px]">
            <p className="m-0 flex min-w-0 items-center gap-2.5">
              {topBar?.offerBadge && (
                <span className="inline-flex shrink-0 rounded-full bg-ge-gold px-2 py-0.5 text-[11px] font-extrabold tracking-[.06em] text-ge-ink">
                  {topBar.offerBadge}
                </span>
              )}
              {topBar?.offerText && <span className="truncate">{topBar.offerText}</span>}
              {topBar?.offerLinkLabel && topBar?.offerLinkUrl && (
                <Link
                  className="hidden whitespace-nowrap font-semibold text-ge-gold-light underline min-[861px]:inline"
                  href={topBar.offerLinkUrl}
                >
                  {topBar.offerLinkLabel}
                </Link>
              )}
            </p>
            <div className="hidden items-center gap-[22px] whitespace-nowrap min-[861px]:flex">
              {contact?.phone && (
                <a
                  className="inline-flex items-center gap-[7px] no-underline"
                  href={telHref(contact.phone)}
                >
                  <PhoneIcon />
                  {num(contact.phone, locale)}
                </a>
              )}
              {contact?.email && (
                <a
                  className="inline-flex items-center gap-[7px] no-underline"
                  href={`mailto:${contact.email}`}
                >
                  <MailIcon />
                  {contact.email}
                </a>
              )}
              {whatsappHref && (
                <a
                  className="inline-flex items-center gap-[7px] text-[#8FD9AE] no-underline"
                  href={whatsappHref}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <WhatsAppIcon />
                  WhatsApp
                </a>
              )}
              <LanguageSwitch locale={locale} pathname={pathname} />
            </div>
          </div>
        </div>
      )}

      {/* ---------- Main bar ---------- */}
      <div
        className={cn(
          'border-b',
          overlay
            ? 'border-white/20 bg-transparent'
            : 'border-ge-line bg-white', // Pushpo: solid white bar (Bay Icon style)
        )}
      >
        <div className="ge-wrap flex h-20 items-center justify-between gap-6 md:h-[92px]">
          <Link
            aria-label={t('Dhaka Western Valley — home', 'ঢাকা ওয়েস্টার্ন ভ্যালি — হোম')}
            className="no-underline"
            href="/"
          >
            <WesternValleyLogo height={62} variant={overlay ? 'light' : 'color'} />
          </Link>

          <HeaderNav
            data={data}
            onToggleProjects={() => setProjectsOpenOn(projectsOpen ? null : pathname)}
            pathname={enPath}
            projectsOpen={projectsOpen}
          />

          <div className="flex items-center gap-3">
            {cta?.label && cta?.url && (
              <Link
                className={cn(
                  'ge-btn hidden h-[46px] items-center gap-2.5 whitespace-nowrap rounded-full px-5 text-[14.5px] font-semibold no-underline min-[861px]:inline-flex',
                  overlay ? 'bg-white text-ge-ink' : 'bg-ge-cta text-white', // Western Valley: red button
                )}
                href={cta.url}
              >
                {cta.label}
                <ArrowIcon className="ge-arr" />
              </Link>
            )}
            <button
              aria-label={t('Open menu', 'মেনু খুলুন')}
              className={cn(
                'flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border bg-transparent min-[1101px]:hidden',
                overlay ? 'border-white/20' : 'border-ge-line',
              )}
              onClick={() => setMenuOpenOn(pathname)}
              type="button"
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </div>

      {projectsOpen && <ProjectsMenu menu={data?.projectsMenu} projects={projects} />}

      {menuOpen && (
        <MobileMenu
          cta={cta}
          navItems={data?.navItems}
          onClose={closeMenu}
          languageSwitch={<LanguageSwitch locale={locale} pathname={pathname} />}
          phoneHref={telHref(contact?.phone)}
          projectsHref={linkHref(data?.navItems?.find((item) => item.opensProjectsMenu)?.link)}
          whatsappHref={whatsappHref}
        />
      )}
    </header>
  )
}

/**
 * Pushpodhara: EN | বাংলা switch. Goes to the same page in the other language
 * (/projects/x ↔ /bn/projects/x). Query and #anchor are kept.
 */
export const LanguageSwitch: React.FC<{ locale: string; pathname: string | null }> = ({
  locale,
  pathname,
}) => {
  const [suffix, setSuffix] = useState('')
  useEffect(() => {
    // the address after the path (?status=… #plots) — only known in the browser
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSuffix(window.location.search + window.location.hash)
  }, [pathname])
  const base = pathname || '/'
  const item = (target: 'en' | 'bn', label: string, extra: string) => {
    const active = locale === target
    const className = cn(
      'rounded-full px-2.5 py-0.5 text-xs no-underline',
      active ? 'bg-[#ece8df] font-bold text-ge-ink' : 'bg-transparent hover:text-white',
      extra,
    )
    if (active)
      return (
        <span aria-current="true" className={className}>
          {label}
        </span>
      )
    return (
      <a
        className={className}
        href={pathFor(base, target) + suffix}
        hrefLang={target}
        lang={target}
        onClick={() => {
          document.cookie = `lang=${target}; path=/; max-age=31536000; samesite=lax`
        }}
      >
        {label}
      </a>
    )
  }
  return (
    <div
      aria-label={locale === 'bn' ? 'ভাষা' : 'Language'}
      className="inline-flex rounded-full border border-[rgba(236,232,223,.3)] p-0.5"
      role="group"
    >
      {item('en', 'EN', '')}
      {item('bn', 'বাংলা', 'font-bangla')}
    </div>
  )
}
