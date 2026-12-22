import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import type { Locale } from '@/i18n'
import { type ProjectStatus, projectStatusLabelsBn, projectStatusOptions } from '@/lib/property/constants'
import { getMediaUrl } from '@/utilities/getMediaUrl'

/** Western Valley: one project in the "Projects" dropdown (plain data for the client component). */
export type MenuProject = {
  id: number
  name: string
  sub: string
  url: string
  image: string | null
}

/** Most projects the dropdown shows; "Browse all" leads to the rest. */
const MAX = 12

const statusLabel = (status: ProjectStatus, locale: Locale) =>
  locale === 'bn'
    ? projectStatusLabelsBn[status]
    : projectStatusOptions.find((o) => o.value === status)?.label

/**
 * Western Valley: the published projects for the dropdown, so the menu is never empty.
 * Used when no "Project cards" are typed in Admin → Header → Projects dropdown.
 * The cache is cleared when a project is saved or deleted (see revalidateProject).
 */
export const getMenuProjects = (locale: Locale = 'en') =>
  unstable_cache(
    async (): Promise<MenuProject[]> => {
      const payload = await getPayload({ config: configPromise })
      const res = await payload.find({
        collection: 'projects',
        draft: false,
        depth: 1,
        limit: MAX,
        locale,
        overrideAccess: false,
        pagination: false,
        sort: '-createdAt',
        select: {
          title: true,
          slug: true,
          location: true,
          cardLabel: true,
          projectStatus: true,
          featuredImage: true,
        },
      })
      // The newest MAX projects, first one added on top
      return res.docs.reverse().map((doc) => {
        const img =
          doc.featuredImage && typeof doc.featuredImage === 'object' ? doc.featuredImage : null
        const src = img?.sizes?.small?.url || img?.sizes?.medium?.url || img?.url
        const kind = doc.projectStatus
          ? statusLabel(doc.projectStatus as ProjectStatus, locale)
          : doc.cardLabel?.split(' · ').pop()
        return {
          id: doc.id,
          name: doc.title,
          sub: [doc.location?.split(' · ')[0], kind].filter(Boolean).join(' · '),
          url: `/projects/${doc.slug}`,
          image: src ? getMediaUrl(src, img?.updatedAt) : null,
        }
      })
    },
    ['header-projects', locale],
    { tags: ['header-projects'], revalidate: 3600 },
  )()
