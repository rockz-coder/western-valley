import type { Metadata } from 'next'

import React from 'react'

import { CMSLink } from '@/components/Link'
import { PropertiesExplorer } from '@/components/listing/PropertiesExplorer'
import { getListingCards } from '@/lib/property/listingData'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { type Locale, pick } from '@/i18n'
import { languageAlternates, siteTitle } from '@/i18n/meta'
import { setRequestLocale } from '@/i18n/server'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

/*
 * Goldeneye: All properties page (/projects). Western Valley: shared by /projects and /bn/projects.
 * Cards = published Properties. Texts = Website → Properties page (global).
 * Refreshed when a property, category, template or the page texts are saved.
 */

export async function ProjectsPage({ locale }: { locale: Locale }) {
  setRequestLocale(locale)
  const t = pick(locale)
  const [cards, settings] = await Promise.all([
    getListingCards(locale),
    getCachedGlobal('properties-page', 1, locale)(),
  ])

  const paragraphs = (settings?.seoText || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
  const trust = settings?.trust || []
  const cta = settings?.cta
  const showSeo = Boolean(settings?.seoHeading || paragraphs.length || settings?.seoLinks?.length)
  const showCta = Boolean(cta?.enabled && (cta.heading || cta.text))

  return (
    <div className="bg-ge-paper font-body text-ge-ink">
      <PropertiesExplorer
        cards={cards}
        countText={settings?.countText}
        emptyText={settings?.emptyText}
        emptyTitle={settings?.emptyTitle}
        heading={settings?.heading || t('Find your plot', 'আপনার প্লট খুঁজুন')}
        recentHeading={settings?.recentlyViewedHeading}
        showRecent={settings?.showRecentlyViewed !== false}
      />

      {trust.length > 0 && (
        <section
          aria-label={t('Why buy with Western Valley', 'কেন ওয়েস্টার্ন ভ্যালি থেকে কিনবেন')}
          className="bg-ge-ink text-white">
          <div className="ge-wrap grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-7 py-14">
            {trust.map((item, i) => (
              <div key={item.id || i}>
                <p className="ge-disp m-0 text-[44px] font-semibold tabular-nums text-ge-gold">
                  {item.value}
                </p>
                <p className="m-0 mt-1 text-[#d9d4c8]">{item.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {(showSeo || showCta) && (
        <section className="ge-wrap flex flex-wrap gap-14 py-16 md:py-[88px]">
          {showSeo && (
            <div className="flex-[2_1_560px] text-[15.5px] leading-[1.75] text-ge-muted">
              {settings?.seoHeading && (
                <h2 className="ge-disp m-0 mb-4 text-[30px] font-semibold text-ge-ink">
                  {settings.seoHeading}
                </h2>
              )}
              {paragraphs.map((p, i) => (
                <p className="m-0 mb-3.5" key={i}>
                  {p}
                </p>
              ))}
              {settings?.seoLinks && settings.seoLinks.length > 0 && (
                <p className="m-0 mt-[18px] flex flex-wrap gap-x-[18px] gap-y-2 font-semibold">
                  {settings.seoLinks.map((item, i) => (
                    <CMSLink className="text-ge-navy underline" key={item.id || i} {...item.link} />
                  ))}
                </p>
              )}
            </div>
          )}
          {showCta && (
            <div className="flex flex-[1_1_320px] flex-col gap-3.5 self-start rounded-[24px] bg-ge-gold-soft p-8">
              {cta?.heading && (
                <h2 className="ge-disp m-0 text-[28px] font-semibold leading-[1.1]">
                  {cta.heading}
                </h2>
              )}
              {cta?.text && <p className="m-0 text-[#33302b]">{cta.text}</p>}
              {cta?.link?.label && (
                <CMSLink
                  className="ge-btn inline-flex h-[50px] items-center self-start rounded-full bg-ge-ink px-[22px] font-semibold text-white no-underline"
                  {...cta.link}
                />
              )}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export async function projectsPageMetadata(locale: Locale): Promise<Metadata> {
  const settings = await getCachedGlobal('properties-page', 1, locale)()
  const title = siteTitle(
    settings?.metaTitle || pick(locale)('Land projects', 'ভূমি প্রকল্প'),
    locale,
  )
  const description = settings?.metaDescription || undefined
  return {
    title,
    description,
    alternates: languageAlternates('/projects', locale),
    openGraph: mergeOpenGraph({ title, description, url: locale === 'bn' ? '/bn/projects' : '/projects' }),
  }
}
