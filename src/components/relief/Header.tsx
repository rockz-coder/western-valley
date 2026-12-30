'use client'

import { usePathname } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

import { WesternValleyLogo } from '@/components/WesternValleyLogo'
import { num, pathFor } from '@/i18n'
import { Link, useLocale, useT } from '@/i18n/client'
import { telHref } from '@/utilities/linkHref'

export type NavLink = { label: string; url: string }

/** The other language, on the same page. */
const Lang: React.FC = () => {
  const locale = useLocale()
  const pathname = usePathname()
  const to = locale === 'bn' ? 'en' : 'bn'
  return (
    <a
      className="st-lang"
      href={pathFor(pathname || '/', to)}
      hrefLang={to}
      lang={to}
      onClick={() => {
        document.cookie = `lang=${to}; path=/; max-age=31536000; samesite=lax`
      }}
    >
      {to === 'bn' ? 'বাংলা' : 'English'}
    </a>
  )
}

/**
 * The header: the logo hangs in the middle on a stone plate, cut like the wall of the gate.
 * The plate gets smaller when the visitor scrolls.
 */
export const Header: React.FC<{ links: NavLink[]; phone?: string | null; visit: NavLink }> = ({
  links,
  phone,
  visit,
}) => {
  const t = useT()
  const locale = useLocale()
  const [down, setDown] = useState(false)
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const on = () => setDown(window.scrollY > 60)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.documentElement.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])
  return (
    <header className={`st-hd${down ? ' down' : ''}${open ? ' open' : ''}`}>
      <button
        aria-controls="st-nav"
        aria-expanded={open}
        className="st-burger"
        onClick={() => setOpen((v) => !v)}
        ref={button}
        type="button"
      >
        <i />
        <span>{open ? t('Close', 'বন্ধ') : t('Menu', 'মেনু')}</span>
      </button>
      <nav aria-label={t('Main', 'প্রধান মেনু')} id="st-nav">
        <ul>
          {links.map((l) => (
            <li key={l.url}>
              <Link href={l.url} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            </li>
          ))}
          <li className="st-nav-v">
            <Link href={visit.url} onClick={() => setOpen(false)}>
              {visit.label}
            </Link>
          </li>
        </ul>
        <div className="st-nav-more">
          {phone && <a href={telHref(phone)}>{num(phone, locale)}</a>}
          <Lang />
        </div>
      </nav>
      <Link
        aria-label={t('Dhaka Western Valley, home', 'ঢাকা ওয়েস্টার্ন ভ্যালি, হোম')}
        className="st-plate"
        href="/"
      >
        <span>
          <WesternValleyLogo height={62} />
        </span>
      </Link>
      <div className="st-hd-r">
        <Lang />
        {phone && (
          <a className="st-tel" href={telHref(phone)}>
            {num(phone, locale)}
          </a>
        )}
        <Link className="st-btn" href={visit.url} onClick={() => setOpen(false)}>
          {visit.label}
        </Link>
      </div>
    </header>
  )
}
