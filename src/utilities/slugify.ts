/**
 * Goldeneye: turns a title into a clean URL slug.
 * "Land – Premium (Purbachal)" → "land-premium-purbachal"
 * Dashes, spaces and symbols become one hyphen; accents are removed.
 */
export const toSlug = (value: unknown): string | undefined => {
  if (typeof value !== 'string' || !value.trim()) return undefined
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Goldeneye: slug function for Payload's `slugField` that always follows the ENGLISH title.
 * When someone edits in Bangla, the existing slug is kept (a Bangla title gives no URL-safe slug).
 */
export const englishSlugify = ({
  data,
  req,
  valueToSlugify,
}: {
  data: Record<string, unknown>
  req: { locale?: string | null }
  valueToSlugify?: unknown
}): string | undefined => {
  if (req.locale && req.locale !== 'en' && typeof data?.slug === 'string' && data.slug) {
    return data.slug
  }
  return toSlug(valueToSlugify) || (typeof data?.slug === 'string' ? data.slug : undefined)
}
