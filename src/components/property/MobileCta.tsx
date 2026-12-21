import React from 'react'

import type { PropertyStrings } from './strings'

/** Goldeneye: bottom bar on phones (design: MOBILE STICKY CTA) — price, WhatsApp, Enquire. */
export const MobileCta: React.FC<{
  startingPrice?: string | null
  whatsapp?: string | null
  t: PropertyStrings
}> = ({ startingPrice, whatsapp, t }) => {
  const wa = whatsapp ? `https://wa.me/${whatsapp.replace(/\D/g, '')}` : ''
  return (
    <nav
      aria-label={t.home === 'হোম' ? 'দ্রুত যোগাযোগ' : 'Quick actions'}
      className="fixed inset-x-3 bottom-3 z-50 flex items-center gap-2 rounded-[22px] bg-ge-ink p-2 shadow-[0_20px_40px_-16px_rgba(0,0,0,.5)] min-[861px]:hidden"
    >
      <span className="flex-1 pl-2 text-white">
        {startingPrice && (
          <>
            <span className="block text-[11.5px] text-[#d9d4c8]">{t.from}</span>
            <span className="font-bold tabular-nums">{startingPrice}</span>
          </>
        )}
      </span>
      {wa && (
        <a
          aria-label={t.whatsapp}
          className="grid h-12 w-12 place-items-center rounded-2xl bg-ge-ok text-white no-underline"
          href={wa}
          rel="noopener noreferrer"
          target="_blank"
        >
          <svg
            aria-hidden="true"
            fill="none"
            height="20"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="20"
          >
            <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z" />
          </svg>
        </a>
      )}
      <a
        className="grid h-12 place-items-center rounded-2xl bg-ge-cta px-[18px] text-sm font-bold text-white no-underline"
        href="#enquire"
      >
        {t.enquire}
      </a>
    </nav>
  )
}
