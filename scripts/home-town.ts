/**
 * Western Valley: the page "Home 2" (/home-2 and /bn/home-2) with the home design "The living master plan".
 * It copies the sections, texts and photos of the Home page, so nothing has to be typed again.
 *
 *   npm run home:town                 save the page as a DRAFT
 *   npm run home:town -- --publish    publish it
 *
 * The Home page and all other pages are not changed. Run again: a page that is there is left alone.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import type { Page } from '@/payload-types'

const publish = process.argv.includes('--publish')
const context = { disableRevalidate: true }

/** From the sky: the town, the plan, the pipes under the road, the phases, one plot, tour, the gate. */
const ORDER = [
  'geHomeHero',
  'geStats',
  'geSteps',
  'geProjects',
  'geFlatSizes',
  'geEmi',
  'geTracker',
  'geCtaBand',
]
type Texts = Record<string, { heading?: string; text?: string }>
const TEXTS: Record<'en' | 'bn', Texts> = {
  en: {
    geHomeHero: {
      heading: 'See the town.\n*Pick your plot.*',
      text: 'Residential land at Hemayetpur, Savar. The gold plots are free now: touch one and fly down to it.',
    },
    geSteps: {
      heading: 'Look under *your plot.*',
    },
    geFlatSizes: {
      heading: 'This is\n*your plot.*',
      text: 'House, car and people are in real scale. Choose a size and see what you pay every month.',
    },
  },
  bn: {
    geHomeHero: {
      heading: 'শহরটি দেখুন।\n*প্লট বেছে নিন।*',
      text: 'হেমায়েতপুর, সাভারে আবাসিক জমি। সোনালি প্লটগুলো এখন খালি: একটিতে চাপ দিন, সোজা সেখানে নেমে যান।',
    },
    geSteps: {
      heading: 'দেখুন প্লটের *নিচে কী আছে।*',
    },
    geFlatSizes: {
      heading: 'এটাই\n*আপনার প্লট।*',
      text: 'বাড়ি, গাড়ি আর মানুষ আসল মাপে। মাপ বেছে নিন, দেখুন প্রতি মাসে কত দেবেন।',
    },
  },
}

/** Without the ids of the copied sections, so the new page gets its own. */
const copy = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(copy)
    : v && typeof v === 'object'
      ? Object.fromEntries(
          Object.entries(v)
            .filter(([k]) => k !== 'id')
            .map(([k, x]) => [k, copy(x)]),
        )
      : v

const run = async () => {
  const payload = await getPayload({ config })
  const find = async (slug: string, locale: 'en' | 'bn' = 'en') =>
    (
      await payload.find({
        collection: 'pages',
        where: { slug: { equals: slug } },
        depth: 0,
        limit: 1,
        draft: true,
        locale,
      })
    ).docs[0]

  // after `npm run home:switch` this page is the Home page itself
  if ((await find('home'))?.homeDesign === 'town') {
    console.log('This page is the Home page now, nothing to add.')
    process.exit(0)
  }
  const old = await find('home-2')
  if (old) {
    if (publish && old._status !== 'published') {
      await payload.update({ collection: 'pages', id: old.id, context, data: { _status: 'published' } })
      console.log('Home 2 was a draft, now it is published.')
    } else console.log('Home 2 is already there, nothing changed.')
    process.exit(0)
  }

  const home = await find('home')
  if (!home) throw new Error('The Home page was not found.')
  const inOrder = (page: Page, texts: Texts) =>
    ORDER.flatMap((type) => {
      const block = page.layout.find((x) => x.blockType === type)
      return block ? [{ ...(copy(block) as object), ...texts[type] }] : []
    }) as Page['layout']

  const page = await payload.create({
    collection: 'pages',
    context,
    draft: !publish,
    data: {
      title: 'Home 2',
      slug: 'home-2',
      hero: { type: 'none' },
      homeDesign: 'town',
      layout: inOrder(home, TEXTS.en),
      meta: {
        title: 'Dhaka Western Valley: plots at Hemayetpur, Savar',
        description:
          'A planned town of residential plots, 25 minutes from Gabtoli. See the phases, sizes and installments.',
      },
      _status: publish ? 'published' : 'draft',
    },
  })
  // The same sections in Bangla: Bangla words, with the ids of the new page
  const bangla = await find('home', 'bn')
  const withIds = (text: unknown, ids: unknown): unknown => {
    if (Array.isArray(text) && Array.isArray(ids)) return text.map((x, i) => withIds(x, ids[i]))
    if (text && typeof text === 'object' && ids && typeof ids === 'object') {
      const old = ids as Record<string, unknown>
      const next = Object.fromEntries(Object.entries(text).map(([k, x]) => [k, withIds(x, old[k])]))
      return 'id' in old ? { ...next, id: old.id } : next
    }
    return text
  }
  const made = await payload.findByID({ collection: 'pages', id: page.id, depth: 0, draft: true })
  await payload.update({
    collection: 'pages',
    id: page.id,
    context,
    draft: !publish,
    locale: 'bn',
    data: {
      title: 'হোম ২',
      layout: withIds(inOrder(bangla, TEXTS.bn), made.layout) as Page['layout'],
      meta: {
        title: 'ঢাকা ওয়েস্টার্ন ভ্যালি: হেমায়েতপুর, সাভারে প্লট',
        description:
          'গাবতলী থেকে ২৫ মিনিটে পরিকল্পিত আবাসিক প্লটের শহর। দেখুন ফেজ, মাপ ও কিস্তি।',
      },
      _status: publish ? 'published' : 'draft',
    },
  })
  console.log(`Home 2 is saved as a ${publish ? 'published page' : 'draft'}: /home-2`)
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
