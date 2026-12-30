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
 * The header: a white bar that floats over the town. Its lower edge is the river: a small boat
 * sails along it while the visitor reads down the page, and the part of the page that is on the
 * screen is marked in the menu.
 */
export const Header: React.FC<{ links: NavLink[]; phone?: string | null; visit: NavLink }> = ({
  links,
  phone,
  visit,
}) => {
  const t = useT()
  const locale = useLocale()
  const [open, setOpen] = useState(false)
  const [now, setNow] = useState('')
  const bar = useRef<HTMLElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const all = document.documentElement.scrollHeight - window.innerHeight
        bar.current?.style.setProperty('--sail', (window.scrollY / Math.max(1, all)).toFixed(4))
        const parts = [...links, visit].map((l) => l.url)
        const hit = parts.filter((u) => {
          const r = u.startsWith('#') && document.querySelector(u)?.getBoundingClientRect()
          return r && r.top < window.innerHeight * 0.45 && r.bottom > window.innerHeight * 0.45
        })
        setNow(hit[0] || '')
      })
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the links never change while the page is open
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
    <header className={`st-hd${open ? ' open' : ''}`} ref={bar}>
      <div className="st-bar">
        <Link
          aria-label={t('Dhaka Western Valley, home', 'ঢাকা ওয়েস্টার্ন ভ্যালি, হোম')}
          className="st-logo"
          href="/"
        >
          <WesternValleyLogo height={52} />
        </Link>
        <nav aria-label={t('Main', 'প্রধান মেনু')} id="st-nav">
          <ul>
            {links.map((l) => (
              <li key={l.url}>
                <Link
                  aria-current={now === l.url ? 'true' : undefined}
                  href={l.url}
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="st-nav-more">
            {phone && <a href={telHref(phone)}>{num(phone, locale)}</a>}
            <Lang />
          </div>
        </nav>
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
          <button
            aria-controls="st-nav"
            aria-expanded={open}
            aria-label={open ? t('Close the menu', 'মেনু বন্ধ করুন') : t('Menu', 'মেনু')}
            className="st-burger"
            onClick={() => setOpen((v) => !v)}
            ref={button}
            type="button"
          >
            <i />
          </button>
        </div>
        <div aria-hidden="true" className="st-sail">
          <i />
          <svg viewBox="0 0 34 26">
            <path d="M16 1v17M17.5 3c7 3 9.500 8 9.500 13h-9.500zM14.500 6c-4 2.500-6 6-6 10h6z" />
            <path d="M2 18.500h30c-1.500 4-4 6-7 6H9c-3.500 0-6-2-7-6z" />
          </svg>
        </div>
      </div>
    </header>
  )
}
