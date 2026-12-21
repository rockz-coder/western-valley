import type { Metadata } from 'next'

import type { Media, Page, Post, Config } from '../payload-types'

import type { Locale } from '@/i18n'
import { siteTitle } from '@/i18n/meta'

import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  const serverUrl = getServerSideURL()

  let url = serverUrl + '/western-valley-og.png' // Goldeneye: Western Valley share image

  if (image && typeof image === 'object' && 'url' in image) {
    const ogUrl = image.sizes?.og?.url

    url = ogUrl ? serverUrl + ogUrl : serverUrl + image.url
  }

  return url
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | null
  locale?: Locale // Pushpodhara: Bangla pages
}): Promise<Metadata> => {
  const { doc, locale = 'en' } = args

  const ogImage = getImageURL(doc?.meta?.image)

  // Goldeneye: site name instead of the template's name
  const title = siteTitle(doc?.meta?.title, locale)

  return {
    description: doc?.meta?.description,
    openGraph: mergeOpenGraph({
      description: doc?.meta?.description || '',
      images: ogImage
        ? [
            {
              url: ogImage,
            },
          ]
        : undefined,
      title,
      url: Array.isArray(doc?.slug) ? doc?.slug.join('/') : '/',
    }),
    title,
  }
}
