/**
 * Western Valley: makes the new page the website's home page.
 *
 *   npm run home:switch                 the page /home-2 becomes "/", the old home page is kept as
 *                                       an unpublished page "home-old" (Pages in the admin)
 *   npm run home:switch -- --back       the old home page comes back, the new one is /home-2 again
 *   npm run home:switch -- --dry-run    only show what would happen
 *
 * Both pages change together or not at all. The live site shows it after the next deploy.
 */
import config from '@payload-config'
import { createLocalReq, getPayload } from 'payload'

const NEW = 'home-2'
const DESIGN = 'town'
const OLD = 'home-old'
const back = process.argv.includes('--back')
const dryRun = process.argv.includes('--dry-run')

const run = async () => {
  const payload = await getPayload({ config })
  const req = await createLocalReq({ context: { disableRevalidate: true } }, payload)
  const find = async (slug: string) =>
    (
      await payload.find({
        collection: 'pages',
        where: { slug: { equals: slug } },
        depth: 0,
        limit: 1,
        draft: true,
      })
    ).docs[0]

  const home = await find('home')
  if (!home) throw new Error('No Home page')
  const isNew = home.homeDesign === DESIGN
  if (isNew !== back) {
    console.log(back ? 'The old home page is already "/".' : 'The new page is already "/".')
    process.exit(0)
  }
  const next = await find(back ? OLD : NEW)
  if (!next) throw new Error(`No page /${back ? OLD : NEW}`)
  console.log(`"/" now: page ${home.id} (${home.title}) → next: page ${next.id} (${next.title})`)
  if (dryRun) process.exit(0)

  const transaction = await payload.db.beginTransaction()
  if (transaction) req.transactionID = transaction
  try {
    await payload.update({
      collection: 'pages',
      id: home.id,
      req,
      data: back
        ? { slug: NEW, generateSlug: false, title: 'Home (new design)' }
        : { slug: OLD, generateSlug: false, title: 'Home (old design)', _status: 'draft' },
    })
    await payload.update({
      collection: 'pages',
      id: next.id,
      req,
      data: { slug: 'home', generateSlug: false, title: 'Home', _status: 'published' },
    })
    if (transaction) await payload.db.commitTransaction(transaction)
  } catch (err) {
    if (transaction) await payload.db.rollbackTransaction(transaction)
    throw err
  }
  console.log('Done.')
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
