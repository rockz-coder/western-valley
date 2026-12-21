/**
 * Pushpodhara: put the HD photos from `.seed-images/` into the EXISTING demo Media items
 * (found by their alt text), so every page that uses them keeps its image — only the file
 * changes. Demo images that don't exist yet are left to `npm run seed`.
 *
 *   npm run seed:images
 *   npm run seed:images -- --dry-run
 *
 * The owner's own Media items are never touched (only the alt texts in `demoImages`).
 */
import config from '@payload-config'
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'

import { demoImages } from './seed-data'

const dryRun = process.argv.includes('--dry-run')
const dir = path.resolve(process.cwd(), '.seed-images')

const run = async () => {
  const payload = await getPayload({ config })
  for (const [key, { file, alt }] of Object.entries(demoImages)) {
    const filePath = path.join(dir, file)
    if (!fs.existsSync(filePath)) {
      console.log(`  ${key}: no ${file} in .seed-images — skipped`)
      continue
    }
    const found = await payload.find({
      collection: 'media',
      where: { alt: { equals: alt } },
      limit: 1,
      depth: 0,
    })
    const doc = found.docs[0]
    if (!doc) {
      console.log(`  ${key}: not in Media yet — run npm run seed`)
      continue
    }
    if (dryRun) {
      console.log(`  ${key}: would replace Media ${doc.id} (${doc.filename})`)
      continue
    }
    const updated = await payload.update({
      collection: 'media',
      id: doc.id,
      data: { alt },
      filePath,
      overwriteExistingFiles: true,
      context: { disableRevalidate: true },
    })
    console.log(`  ${key}: Media ${doc.id} → ${updated.filename} (${updated.width}×${updated.height})`)
  }
  console.log(dryRun ? 'Dry run — nothing changed.' : 'Done.')
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
