import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import {
  Anek_Bangla,
  Funnel_Display,
  Funnel_Sans,
  Hind_Siliguri,
  Manrope,
  Marcellus,
  Zilla_Slab,
} from 'next/font/google'
import { draftMode } from 'next/headers'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { type Locale, htmlLang } from '@/i18n'
import { LocaleProvider } from '@/i18n/client'
import { setRequestLocale } from '@/i18n/server'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'

import '@/app/(frontend)/globals.css'
import '@/app/(frontend)/home-stone.css' // Western Valley: the design of the website
import '@/app/(frontend)/pages-stone.css' // Western Valley: sections of the other pages

// Western Valley fonts (owner's Option 3): Marcellus headings, Manrope text,
// Zilla Slab for the logo words (like the sign).
const marcellus = Marcellus({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-marcellus',
  display: 'swap',
  preload: false,
})
// The design of the website
const funnel = Funnel_Display({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-funnel',
  display: 'swap',
})
const funnelSans = Funnel_Sans({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-funnel-sans',
  display: 'swap',
})
const anek = Anek_Bangla({
  subsets: ['bengali'],
  weight: 'variable',
  variable: '--font-anek',
  display: 'swap',
  preload: false,
})
const zilla = Zilla_Slab({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-zilla',
  display: 'swap',
})
const manrope = Manrope({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-manrope',
  display: 'swap',
})
const hind = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '600'],
  variable: '--font-hind',
  display: 'swap',
  preload: false,
})

/**
 * Pushpodhara: the <html> document of the website, shared by the English root layout
 * (app/(frontend)/layout.tsx) and the Bangla one (app/(bangla)/layout.tsx).
 */
export async function SiteDocument({
  children,
  locale,
}: {
  children: React.ReactNode
  locale: Locale
}) {
  setRequestLocale(locale)
  const { isEnabled } = await draftMode()

  return (
    <html
      className={cn(
        GeistSans.variable,
        GeistMono.variable,
        marcellus.variable,
        zilla.variable,
        manrope.variable,
        hind.variable,
        funnel.variable,
        funnelSans.variable,
        anek.variable,
      )}
      data-locale={locale}
      lang={htmlLang(locale)}
      suppressHydrationWarning
    >
      <head>
        <InitTheme />
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
      </head>
      <body>
        <LocaleProvider locale={locale}>
          <Providers>
            <AdminBar
              adminBarProps={{
                preview: isEnabled,
              }}
            />

            <div className="st" lang={htmlLang(locale)}>
              <Header locale={locale} />
              {children}
              <Footer locale={locale} />
            </div>
          </Providers>
        </LocaleProvider>
      </body>
    </html>
  )
}
