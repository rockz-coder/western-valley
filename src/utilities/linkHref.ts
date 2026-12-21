import type { Page, Post } from '@/payload-types'

type LinkData = {
  type?: 'reference' | 'custom' | null
  url?: string | null
  reference?: {
    relationTo: 'pages' | 'posts'
    value: Page | Post | string | number
  } | null
}

/** Goldeneye: turns a Payload `link` field value into a URL (same rules as the template's CMSLink). */
export const linkHref = (link?: LinkData | null): string => {
  if (!link) return ''
  if (link.type === 'reference' && link.reference && typeof link.reference.value === 'object') {
    const slug = link.reference.value.slug
    if (!slug) return ''
    return `${link.reference.relationTo !== 'pages' ? `/${link.reference.relationTo}` : ''}/${slug}`
  }
  return link.url || ''
}

/** Phone text like "+880 1700-000000" → "+8801700000000" for tel: links. */
export const telHref = (phone?: string | null): string =>
  phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : ''
