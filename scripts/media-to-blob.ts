/**
 * Copy every file in public/media (originals + resized versions) to Vercel Blob,
 * with the same names, so Media items keep working after the move to Vercel.
 *
 *   npm run media:to-blob            (needs BLOB_READ_WRITE_TOKEN in .env)
 *   npm run media:to-blob -- --dry-run
 *
 * Safe to run again: files already in Blob are skipped.
 */
import { head, put } from '@vercel/blob'
import fs from 'fs'
import path from 'path'

const token = process.env.BLOB_READ_WRITE_TOKEN
const dryRun = process.argv.includes('--dry-run')
const dir = path.resolve(process.cwd(), 'public/media')

const types: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
}

const run = async () => {
  if (!token) throw new Error('BLOB_READ_WRITE_TOKEN is missing in .env')
  if (!fs.existsSync(dir)) throw new Error('public/media not found')
  const files = fs.readdirSync(dir).filter((f) => fs.statSync(path.join(dir, f)).isFile())
  let sent = 0
  let skipped = 0
  for (const file of files) {
    const exists = await head(file, { token }).then(() => true).catch(() => false)
    if (exists) {
      skipped++
      continue
    }
    if (!dryRun) {
      await put(file, fs.readFileSync(path.join(dir, file)), {
        access: 'public',
        addRandomSuffix: false,
        contentType: types[path.extname(file).toLowerCase()] || 'application/octet-stream',
        token,
      })
    }
    sent++
  }
  console.log(`${files.length} files: ${sent} ${dryRun ? 'would be uploaded' : 'uploaded'}, ${skipped} already in Blob`)
}

run().catch((e) => {
  console.error(e.message || e)
  process.exit(1)
})
