'use client'

import { usePathname } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

import { WesternValleyLogo } from '@/components/WesternValleyLogo'
import { num, pathFor, stripLocale } from '@/i18n'
import { Link, useLocale, useT } from '@/i18n/client'
import { telHref } from '@/utilities/linkHref'

export type NavLink = { label: string; url: string }
export type NavItem = NavLink & {
  text?: string | null
  /** links in the panel that opens under the word; none = a plain link */
  links: (NavLink & { text?: string | null; picture?: React.ReactNode })[]
}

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
 * sails along it while the visitor reads down the page. Menu words open a wide panel with
 * pictures of the town. On phones the same menu opens under the bar.
 */
export const Header: React.FC<{ items: NavItem[]; phone?: string | null; visit: NavLink }> = ({
  items,
  phone,
  visit,
}) => {
  const t = useT()
  const locale = useLocale()
  const path = stripLocale(usePathname() || '/')
  const [open, setOpen] = useState(false)
  /** the word whose panel is open */
  const [at, setAt] = useState<number | null>(null)
  const bar = useRef<HTMLElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const all = document.documentElement.scrollHeight - window.innerHeight
        const now = Math.min(1, window.scrollY / Math.max(1, all))
        bar.current?.style.setProperty('--sail', now.toFixed(4))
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
  }, [path])

  const shut = () => {
    clearTimeout(wait.current)
    setOpen(false)
    setAt(null)
  }
  const busy = open || at !== null
  useEffect(() => {
    if (!busy) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (open) button.current?.focus()
      shut()
    }
    const onDown = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) shut()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [busy, open])
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [open])

  /** the panel follows the mouse on wide screens; on phones it opens with a tap */
  const hover = (i: number | null) => (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || open) return
    clearTimeout(wait.current)
    wait.current = setTimeout(() => setAt(i), i === null ? 220 : 90)
  }
  const here = (url: string) => url.split('#')[0] === path

  return (
    <header className={`st-hd${open ? ' open' : ''}`} ref={bar}>
      <div className="st-bar">
        <Link
          aria-label={t('Dhaka Western Valley, home', 'ঢাকা ওয়েস্টার্ন ভ্যালি, হোম')}
          className="st-logo"
          href="/"
          onClick={shut}
        >
          <WesternValleyLogo height={52} />
        </Link>
        <nav aria-label={t('Main', 'প্রধান মেনু')} id="st-nav" onPointerLeave={hover(null)}>
          <ul>
            {items.map((x, i) => {
              const now = here(x.url) || x.links.some((l) => here(l.url))
              if (!x.links.length)
                return (
                  <li key={x.label} onPointerEnter={hover(null)}>
                    <Link aria-current={now ? 'page' : undefined} href={x.url} onClick={shut}>
                      {x.label}
                    </Link>
                  </li>
                )
              return (
                <li key={x.label} onPointerEnter={hover(i)}>
                  <button
                    aria-controls={`st-drop-${i}`}
                    aria-current={now ? 'true' : undefined}
                    aria-expanded={at === i}
                    onClick={() => {
                      clearTimeout(wait.current)
                      setAt(at === i ? null : i)
                    }}
                    type="button"
                  >
                    {x.label}
                  </button>
                  <div className={`st-drop${at === i ? ' on' : ''}`} id={`st-drop-${i}`}>
                    <div>
                      {x.text && <p>{x.text}</p>}
                      <ul className={x.links.some((l) => l.picture) ? 'pics' : ''}>
                        {x.links.map((l) => (
                          <li key={l.url}>
                            <Link
                              aria-current={here(l.url) ? 'page' : undefined}
                              href={l.url}
                              onClick={shut}
                            >
                              {l.picture && <span className="st-drop-p">{l.picture}</span>}
                              <b>{l.label}</b>
                              {l.text && <small>{l.text}</small>}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </li>
              )
            })}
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
          <Link className="st-btn" href={visit.url} onClick={shut}>
            {visit.label}
          </Link>
          <button
            aria-controls="st-nav"
            aria-expanded={open}
            aria-label={open ? t('Close the menu', 'মেনু বন্ধ করুন') : t('Menu', 'মেনু')}
            className="st-burger"
            onClick={() => (open ? shut() : setOpen(true))}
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
