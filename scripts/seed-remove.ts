/**
 * Goldeneye: remove the demo content made by `npm run seed`.
 *   npm run seed:remove                → demo properties, templates, categories, gallery tags
 *   npm run seed:remove -- --all       → also demo pages (Home, About, …) and demo images
 *   npm run seed:remove -- --dry-run   → only shows what would be removed
 *
 * Only documents with "Demo content" ticked (images: alt text starting "Demo ·") are removed.
 * Forms, Form Submissions (leads), users and your own documents are never touched.
 * A demo template or category that one of YOUR properties still uses is kept.
 */
import config from '@payload-config'
import { type CollectionSlug, getPayload } from 'payload'

import { normalizeSection, usedCategoryIds } from '../src/lib/property/section'

const all = process.argv.includes('--all')
const dryRun = process.argv.includes('--dry-run')
const context = { disableRevalidate: true }

const run = async () => {
  const payload = await getPayload({ config })
  console.log(`Remove demo content${dryRun ? ' (dry run — nothing is deleted)' : ''}`)

  // What the owner's own properties still need
  const own = await payload.find({
    collection: 'projects',
    where: { demo: { not_equals: true } },
    depth: 0,
    limit: 1000,
    pagination: false,
    draft: true,
    select: { propertyType: true, propertySection: true },
  })
  const keepTypes = new Set(own.docs.map((d) => String(d.propertyType)))
  const keepCats = new Set(
    own.docs.flatMap((d) => usedCategoryIds(normalizeSection(d.propertySection))),
  )

  const remove = async (collection: CollectionSlug, keep: Set<string> = new Set()) => {
    const res = await payload.find({
      collection,
      where: { demo: { equals: true } },
      depth: 0,
      limit: 1000,
      pagination: false,
      draft: true,
    } as never)
    let removed = 0
    let kept = 0
    for (const doc of res.docs as { id: number | string }[]) {
      if (keep.has(String(doc.id))) {
        kept++
        continue
      }
      if (!dryRun) await payload.delete({ collection, id: doc.id, context })
      removed++
    }
    console.log(
      `  ${collection}: ${removed} ${dryRun ? 'would be removed' : 'removed'}${kept ? `, ${kept} kept (used by your own properties)` : ''}`,
    )
  }

  // Order matters: properties first, then what they use
  if (all) await remove('pages')
  await remove('projects')
  await remove('property-types', keepTypes)
  await remove('property-categories', keepCats)
  await remove('gallery-tags')

  if (all) {
    const media = await payload.find({
      collection: 'media',
      where: { alt: { like: 'Demo ·' } },
      depth: 0,
      limit: 1000,
      pagination: false,
    })
    if (!dryRun)
      for (const m of media.docs) await payload.delete({ collection: 'media', id: m.id, context })
    console.log(
      `  media: ${media.docs.length} demo image(s) ${dryRun ? 'would be removed' : 'removed'}`,
    )
  } else {
    console.log('  pages and images kept (add --all to remove them too)')
  }

  console.log('Done. Forms, leads, users and your own content were not touched.')
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
