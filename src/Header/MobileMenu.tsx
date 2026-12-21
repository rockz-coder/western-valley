'use client'

import Link from '@/i18n/client' // Pushpodhara: keeps Bangla visitors on /bn pages
import React, { useEffect } from 'react'

import type { Header } from '@/payload-types'

import { useT } from '@/i18n/client'
import { linkHref } from '@/utilities/linkHref'

type Props = {
  navItems: Header['navItems']
  cta: Header['cta']
  phoneHref: string
  whatsappHref: string
  projectsHref: string
  onClose: () => void
  /** Pushpodhara: EN | বাংলা switch */
  languageSwitch?: React.ReactNode
}

/** Goldeneye: full-screen menu for tablets and phones. */
export const MobileMenu: React.FC<Props> = ({
  navItems,
  cta,
  phoneHref,
  whatsappHref,
  projectsHref,
  onClose,
  languageSwitch,
}) => {
  const t = useT()
  // Lock page scroll and allow closing with Escape while the menu is open
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div
      aria-label={t('Menu', 'মেনু')}
      aria-modal="true"
      className="fixed inset-0 z-100 flex flex-col overflow-auto bg-ge-navy px-6 pb-8 pt-5 text-ge-paper"
      role="dialog"
    >
      <div className="flex items-center justify-between">
        <span className="ge-disp text-[22px] font-bold">{t('Western Valley', 'ওয়েস্টার্ন ভ্যালি')}</span>
        {languageSwitch}
        <button
          aria-label={t('Close menu', 'মেনু বন্ধ করুন')}
          className="h-11 w-11 cursor-pointer rounded-full border border-[rgba(248,247,244,.25)] bg-transparent text-[22px] text-ge-paper"
          onClick={onClose}
          type="button"
        >
          ×
        </button>
      </div>

      <nav aria-label={t('Mobile', 'মোবাইল মেনু')} className="mt-10 flex flex-col gap-1.5">
        {(navItems || []).map(({ link, opensProjectsMenu, id }, i) => {
          const href = opensProjectsMenu ? projectsHref || linkHref(link) : linkHref(link)
          if (!href) return null
          return (
            <Link
              className="ge-disp text-[44px] font-semibold leading-tight no-underline"
              href={href}
              key={id || i}
              onClick={onClose}
            >
              {link.label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto grid grid-cols-2 gap-2.5 pt-8">
        {phoneHref && (
          <a
            className="grid h-[52px] place-items-center rounded-full border border-[rgba(248,247,244,.3)] font-semibold no-underline"
            href={phoneHref}
          >
            {t('Call', 'কল করুন')}
          </a>
        )}
        {whatsappHref && (
          <a
            className="grid h-[52px] place-items-center rounded-full bg-ge-ok font-semibold no-underline"
            href={whatsappHref}
            rel="noopener noreferrer"
            target="_blank"
          >
            WhatsApp
          </a>
        )}
        {cta?.label && cta?.url && (
          <Link
            className="col-span-full grid h-[52px] place-items-center rounded-full bg-ge-cta font-bold text-white no-underline"
            href={cta.url}
            onClick={onClose}
          >
            {cta.label}
          </Link>
        )}
      </div>
    </div>
  )
}
