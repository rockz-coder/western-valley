import type { Config } from 'src/payload-types'

import configPromise from '@payload-config'
import { type DataFromGlobalSlug, getPayload } from 'payload'
import { unstable_cache } from 'next/cache'

import type { Locale } from '@/i18n'
import { deployKey } from './deployKey' // Pushpodhara

type Global = keyof Config['globals']

async function getGlobal<T extends Global>(
  slug: T,
  depth = 0,
  locale: Locale = 'en',
): Promise<DataFromGlobalSlug<T>> {
  const payload = await getPayload({ config: configPromise })

  const global = await payload.findGlobal({
    slug,
    depth,
    locale, // Pushpodhara: Bangla pages read the Bangla texts (fallback English)
  })

  return global
}

/**
 * Returns a unstable_cache function mapped with the cache tag for the slug
 */
export const getCachedGlobal = <T extends Global>(slug: T, depth = 0, locale: Locale = 'en') =>
  unstable_cache(
    async () => getGlobal<T>(slug, depth, locale),
    [deployKey, slug, String(depth), locale],
    {
      tags: [`global_${slug}`],
    },
  )
