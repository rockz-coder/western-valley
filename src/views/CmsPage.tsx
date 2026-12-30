import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload, type RequiredDataFromCollectionSlug } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { homeStatic } from '@/endpoints/seed/home-static'

import PageClient from '@/app/(frontend)/[slug]/page.client'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { HomeTown } from '@/components/homeTown' // Western Valley: home design
import { HomeStone } from '@/components/relief' // Western Valley: home design
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { RenderHero } from '@/heros/RenderHero'
import type { Locale } from '@/i18n'
import { languageAlternates } from '@/i18n/meta'
import { setRequestLocale } from '@/i18n/server'
import { generateMeta } from '@/utilities/generateMeta'

/*
 * Pushpodhara: the page made from Pages (moved here from app/(frontend)/[slug]/page.tsx)
 * so the English route (/[slug]) and the Bangla route (/bn/[slug]) share it.
 */

export async function cmsStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const pages = await payload.find({
    collection: 'pages',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  return pages.docs?.filter((doc) => doc.slug !== 'home').map(({ slug }) => ({ slug }))
}

export async function CmsPage({ slug = 'home', locale }: { slug?: string; locale: Locale }) {
  setRequestLocale(locale)
  const { isEnabled: draft } = await draftMode()
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = '/' + decodedSlug
  let page: RequiredDataFromCollectionSlug<'pages'> | null

  page = await queryPageBySlug({ slug: decodedSlug, locale })

  // Remove this code once your website is seeded
  if (!page && slug === 'home') {
    page = homeStatic
  }

  if (!page) {
    return <PayloadRedirects url={url} />
  }

  const { hero, layout } = page
  // Goldeneye: a page made only of our blocks gets the site look (cream background, no extra padding)
  const goldeneyeOnly =
    hero?.type === 'none' &&
    layout.length > 0 &&
    layout.every((b) => typeof b.blockType === 'string' && b.blockType.startsWith('ge'))

  return (
    <article className={goldeneyeOnly ? 'bg-ge-paper font-body text-ge-ink' : 'pt-16 pb-24'}>
      <PageClient />
      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <RenderHero {...hero} />
      {/* Western Valley: a home page can use the complete design "The living master plan" */}
      {page.homeDesign === 'town' ? (
        <HomeTown blocks={layout} locale={locale} />
      ) : page.homeDesign === 'stone' ? (
        <HomeStone blocks={layout} locale={locale} />
      ) : (
        <RenderBlocks blocks={layout} />
      )}
    </article>
  )
}

export async function cmsPageMetadata({
  slug = 'home',
  locale,
}: {
  slug?: string
  locale: Locale
}): Promise<Metadata> {
  const decodedSlug = decodeURIComponent(slug)
  const page = await queryPageBySlug({ slug: decodedSlug, locale })
  const meta = await generateMeta({ doc: page, locale })
  return {
    ...meta,
    alternates: languageAlternates(decodedSlug === 'home' ? '/' : `/${decodedSlug}`, locale),
  }
}

const queryPageBySlug = cache(async ({ slug, locale }: { slug: string; locale: Locale }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'pages',
    draft,
    limit: 1,
    locale,
    pagination: false,
    overrideAccess: draft,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
