import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import React, { cache } from 'react'

import { crumbs, ForGoogle } from '@/components/relief/google'
import { Fill } from '@/components/relief/parts'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { intlLocale, type Locale, localizeHref, pick } from '@/i18n'
import { Link } from '@/i18n/client'
import { languageAlternates, siteTitle } from '@/i18n/meta'
import { setRequestLocale } from '@/i18n/server'
import type { Media, Post } from '@/payload-types'
import { generateMeta } from '@/utilities/generateMeta'
import { getServerSideURL } from '@/utilities/getURL'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

/* Western Valley: the guides, /blog and /blog/<slug>, English and Bangla. Articles: Admin → Posts. */

type Card = Pick<Post, 'id' | 'title' | 'slug' | 'publishedAt' | 'heroImage' | 'meta'>

const allPosts = cache(async (locale: Locale): Promise<Card[]> => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'posts',
    depth: 1,
    limit: 200,
    locale,
    overrideAccess: false,
    pagination: false,
    sort: '-publishedAt',
    select: { title: true, slug: true, publishedAt: true, heroImage: true, meta: true },
  })
  return docs as Card[]
})

const Day: React.FC<{ iso?: string | null; locale: Locale }> = ({ iso, locale }) =>
  iso ? (
    <time dateTime={iso}>
      {new Date(iso).toLocaleDateString(intlLocale(locale), {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Dhaka',
      })}
    </time>
  ) : null

const Cards: React.FC<{ posts: Card[]; locale: Locale }> = ({ posts, locale }) => (
  <ul className="st-posts">
    {posts.map((p) => (
      <li key={p.id}>
        <Link href={`/blog/${p.slug}`}>
          <span className="st-post-p">
            <Fill image={p.heroImage} size="(max-width: 900px) 100vw, 60vw" />
          </span>
          <span className="st-post-t">
            <h2>{p.title}</h2>
            {p.meta?.description && <p>{p.meta.description}</p>}
            <Day iso={p.publishedAt} locale={locale} />
          </span>
        </Link>
      </li>
    ))}
  </ul>
)

const TEXT = (locale: Locale) => {
  const t = pick(locale)
  return {
    name: t('Guides', 'গাইড'),
    title: t('Guides for plot buyers near Dhaka', 'প্লট কেনার গাইড'),
    description: t(
      'Short guides from Dhaka Western Valley: how river sand becomes building ground, how to choose a plot on a plan, buying from abroad and the costs beside the price.',
      'ঢাকা ওয়েস্টার্ন ভ্যালির সহজ গাইড: নদীর বালু থেকে বাড়ির জমি, প্ল্যান দেখে প্লট বাছাই, বিদেশ থেকে কেনা এবং দামের বাইরের খরচ।',
    ),
  }
}

export async function BlogPage({ locale }: { locale: Locale }) {
  setRequestLocale(locale)
  const t = pick(locale)
  const posts = await allPosts(locale)
  return (
    <main>
      <ForGoogle data={[crumbs(locale, [[TEXT(locale).name, '/blog']])]} />
      <section className="st-top quiet">
        <div className="st-top-t">
          <h1>{t('Read first, buy later', 'আগে জানুন, পরে কিনুন')}</h1>
          <p className="st-words">
            {t(
              'Short guides for people who buy a plot, here or from abroad.',
              'যারা প্লট কিনতে চান, তাদের জন্য সহজ গাইড। দেশে বা বিদেশে।',
            )}
          </p>
        </div>
      </section>
      {posts.length ? (
        <Cards locale={locale} posts={posts} />
      ) : (
        <p className="st-in">
          {t('The first article is on its way.', 'প্রথম লেখাটি শিগগিরই আসছে।')}
        </p>
      )}
    </main>
  )
}

export const blogMetadata = (locale: Locale): Metadata => {
  const x = TEXT(locale)
  return {
    title: siteTitle(x.title, locale),
    description: x.description,
    openGraph: mergeOpenGraph({
      title: siteTitle(x.title, locale),
      description: x.description,
      url: localizeHref('/blog', locale),
    }),
    alternates: languageAlternates('/blog', locale),
  }
}

const postBySlug = cache(async (slug: string, locale: Locale) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'posts',
    draft,
    limit: 1,
    locale,
    overrideAccess: draft,
    pagination: false,
    where: { slug: { equals: slug } },
  })
  return docs[0] || null
})

export async function PostPage({ slug, locale }: { slug: string; locale: Locale }) {
  setRequestLocale(locale)
  const t = pick(locale)
  const { isEnabled: draft } = await draftMode()
  const name = decodeURIComponent(slug)
  const url = `/blog/${name}`
  const post = await postBySlug(name, locale)
  if (!post) return <PayloadRedirects url={url} />
  const others = (await allPosts(locale)).filter((p) => p.id !== post.id).slice(0, 2)
  const image =
    post.heroImage && typeof post.heroImage === 'object' ? (post.heroImage as Media) : null
  return (
    <main>
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}
      <ForGoogle
        data={[
          crumbs(locale, [
            [TEXT(locale).name, '/blog'],
            [post.title, url],
          ]),
          {
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.meta?.description || undefined,
            datePublished: post.publishedAt || undefined,
            dateModified: post.updatedAt,
            inLanguage: locale,
            image: image?.url ? new URL(image.url, getServerSideURL()).href : undefined,
            author: { '@type': 'Organization', name: 'Goldeneye Consortium Ltd.' },
            publisher: { '@type': 'Organization', name: 'Goldeneye Consortium Ltd.' },
          },
        ]}
      />
      <header className={`st-top${image ? '' : ' quiet'} post`}>
        {image && (
          <div className="st-top-p">
            <Fill image={image} priority size="100vw" />
          </div>
        )}
        <div className="st-top-t">
          <h1>{post.title}</h1>
          <p className="st-row">
            <Link className="st-link" href="/blog">
              {t('All guides', 'সব গাইড')}
            </Link>
            <Day iso={post.publishedAt} locale={locale} />
          </p>
        </div>
      </header>
      <section className="st-sec st-text">
        <div className="st-in">
          <RichText data={post.content} enableGutter={false} enableProse={false} />
        </div>
      </section>
      {others.length > 0 && (
        <>
          <h2 className="st-after">{t('Read next', 'আরও পড়ুন')}</h2>
          <Cards locale={locale} posts={others} />
        </>
      )}
    </main>
  )
}

export const postMetadata = async (slug: string, locale: Locale): Promise<Metadata> => {
  const name = decodeURIComponent(slug)
  const post = await postBySlug(name, locale)
  return {
    ...(await generateMeta({ doc: post, locale })),
    alternates: languageAlternates(`/blog/${name}`, locale),
  }
}

export const postStaticParams = async () => (await allPosts('en')).map(({ slug }) => ({ slug }))
