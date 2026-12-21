/**
 * Pushpodhara: generator for MORE demo land projects, so the Properties page, home slider
 * and filters have plenty to show. (Copied from the GCL Property generator; land only.)
 *   npm run seed                      → the 3 detailed demo projects + 9 generated ones
 *   npm run seed -- --properties=20   → 3 + 20 generated (0–60)
 * Every generated property is marked "Demo content" and uses the demo template and categories.
 */
import { type CategoryKey, demoCategories, img, l } from './seed-data'

type BaseType = 'land'
type ImageKey = Parameters<typeof img>[0]

const BN_DIGITS = '০১২৩৪৫৬৭৮৯'
const bn = (text: string | number) => String(text).replace(/\d/g, (d) => BN_DIGITS[Number(d)])

/** Names and areas of the generated projects (used in this order, then repeated). */
const POOL: { en: string; bn: string; area: [string, string] }[] = [
  { en: 'Sunrise City', bn: 'সানরাইজ সিটি', area: ['Kanchan, Rupganj', 'কাঞ্চন, রূপগঞ্জ'] },
  { en: 'Garden City', bn: 'গার্ডেন সিটি', area: ['Ashulia, Savar', 'আশুলিয়া, সাভার'] },
  { en: 'Green Acres', bn: 'গ্রিন একরস', area: ['Kaliakair, Gazipur', 'কালিয়াকৈর, গাজীপুর'] },
  { en: 'Lake Park', bn: 'লেক পার্ক', area: ['Purbachal Sector 9 side', 'পূর্বাচল সেক্টর ৯ সংলগ্ন'] },
  { en: 'Padma Town', bn: 'পদ্মা টাউন', area: ['Mawa, Munshiganj', 'মাওয়া, মুন্সীগঞ্জ'] },
  { en: 'Shapla Model Town', bn: 'শাপলা মডেল টাউন', area: ['Hemayetpur, Savar', 'হেমায়েতপুর, সাভার'] },
  { en: 'Bashundhara Side', bn: 'বসুন্ধরা সাইড', area: ['Bhatara, Dhaka', 'ভাটারা, ঢাকা'] },
  { en: 'River Bank', bn: 'রিভার ব্যাংক', area: ['Narayanganj', 'নারায়ণগঞ্জ'] },
  { en: 'Palm Grove', bn: 'পাম গ্রোভ', area: ['Tongi, Gazipur', 'টঙ্গী, গাজীপুর'] },
  { en: 'Meadows', bn: 'মেডোজ', area: ['Dohar, Dhaka', 'দোহার, ঢাকা'] },
  { en: 'Golden Fields', bn: 'গোল্ডেন ফিল্ডস', area: ['Sreepur, Gazipur', 'শ্রীপুর, গাজীপুর'] },
  { en: 'Airport View', bn: 'এয়ারপোর্ট ভিউ', area: ['Uttarkhan, Dhaka', 'উত্তরখান, ঢাকা'] },
]

const IMAGES: ImageKey[] = ['aerial', 'fields', 'masterplan', 'landfill', 'villa']
const STATUSES = ['ready', 'construction', 'upcoming'] as const

const MONTHS: [string, string][] = [
  ['March', 'মার্চ'],
  ['June', 'জুন'],
  ['September', 'সেপ্টেম্বর'],
  ['December', 'ডিসেম্বর'],
]

const CAT_PRICE = Object.fromEntries(demoCategories.map((c) => [c.key, c.price])) as Record<
  CategoryKey,
  number
>

const ROWS: CategoryKey[][] = [
  ['land-5', 'land-3', 'land-3', 'land-3', 'land-5'],
  ['land-3', 'land-5', 'land-10', 'land-5', 'land-3'],
]

/** Lakh text in English and Bangla: 950000 → ["৳9.5 Lakh", "৳৯.৫ লাখ"]. */
const lakhText = (n: number): [string, string] => {
  const v = +(n / 100_000).toFixed(1)
  return [`৳${v} Lakh`, `৳${bn(v)} লাখ`]
}

const STATUS = ['available', 'available', 'sold', 'available', 'reserved', 'available', 'sold']

let cellNo = 0
const cid = (p: string) => `x${p}${++cellNo}`

/** A plot grid with this project's own prices (category price × factor) and mixed statuses. */
const grid = (cats: Partial<Record<CategoryKey, number>>, factor: number, seed: number) => {
  let k = seed
  return {
    tabs: ['Block A', 'Block B'].map((name, t) => ({
      id: cid('tab'),
      name,
      prefix: String.fromCharCode(65 + t),
      rows: ROWS.map((row) => ({
        id: cid('row'),
        columns: row.length,
        isRoad: false,
        cells: row.map((key, c) => {
          const status = STATUS[k++ % STATUS.length]
          const overrides: Record<string, unknown> = {
            price: Math.round((CAT_PRICE[key] * factor) / 10_000) * 10_000,
          }
          if (status !== 'available') overrides.status = status
          if ((c === 0 || c === row.length - 1) && t === 0) overrides.cornerPremium = true
          return { id: cid('c'), kind: 'box', categoryId: String(cats[key]), overrides }
        }),
      })),
    })),
  }
}

export type ExtraProperty = {
  slug: string
  type: BaseType
  template: string
  tree: Record<string, unknown>
  propertySection: Record<string, unknown>
}

/** Reads "--properties=N" (default 9, 0–60). */
export const extraCountFromArgs = (argv: string[]) => {
  const arg = argv.find((a) => a.startsWith('--properties='))
  const n = arg ? Number(arg.split('=')[1]) : 9
  return Number.isFinite(n) ? Math.max(0, Math.min(60, Math.round(n))) : 9
}

export const extraProperties = (
  count: number,
  cats: Partial<Record<CategoryKey, number>>,
): ExtraProperty[] =>
  Array.from({ length: count }, (_, i) => {
    const p = POOL[i % POOL.length]
    const round = Math.floor(i / POOL.length)
    const en = `${p.en}${round ? ` ${round + 1}` : ''}`
    const bnName = `${p.bn}${round ? ` ${bn(round + 1)}` : ''}`
    const slug = en
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
    const factor = 0.6 + ((i * 37) % 70) / 100 // 0.6 – 1.29: each project has its own prices
    const year = 2026 + (i % 4)
    const [mEn, mBn] = MONTHS[i % MONTHS.length]
    const perKatha = Math.round(((CAT_PRICE['land-3'] / 3) * factor) / 10_000) * 10_000
    const [fromEn, fromBn] = lakhText(perKatha)
    const status = STATUSES[i % STATUSES.length]
    return {
      slug,
      type: 'land',
      template: 'land',
      propertySection: grid(cats, factor, i * 3),
      tree: {
        title: l(en, bnName),
        cardLabel: l(
          `${p.area[0].split(',')[0]} · Residential plots`,
          `${p.area[1].split(',')[0]} · আবাসিক প্লট`,
        ),
        projectStatus: status,
        location: l(p.area[0], p.area[1]),
        startingPrice: l(`${fromEn} / katha`, `${fromBn} / কাঠা`),
        plotSizes: l('3 – 10 katha', '৩ – ১০ কাঠা'),
        plotHandover: l(`${mEn} ${year}`, `${mBn} ${bn(year)}`),
        featuredImage: img(IMAGES[i % IMAGES.length]),
        heroBadges: [
          { text: l('Demo project', 'ডেমো প্রকল্প') },
          { text: l('Residential plots', 'আবাসিক প্লট') },
        ],
        secondSection: {
          title: l(
            'Plots with roads, drains and clean papers.',
            'রাস্তা, ড্রেন ও পরিষ্কার কাগজসহ প্লট।',
          ),
          text: l(
            'A planned plot project with 25–40 ft roads, boundary pillars and an approved layout. Pay in up to 48 months and build your home whenever you are ready.',
            '২৫–৪০ ফুট রাস্তা, সীমানা খুঁটি ও অনুমোদিত লে-আউটসহ পরিকল্পিত প্লট প্রকল্প। ৪৮ মাস পর্যন্ত কিস্তিতে পরিশোধ করুন, প্রস্তুত হলেই বাড়ি বানান।',
          ),
          amenities: [
            ['Gated entry', 'গেটেড প্রবেশ'],
            ['Boundary pillars', 'সীমানা খুঁটি'],
            ['Park & playground', 'পার্ক ও খেলার মাঠ'],
            ['Mosque plot', 'মসজিদ প্লট'],
            ['Street lighting', 'রাস্তার বাতি'],
          ].map(([a, b]) => ({ text: l(a, b) })),
        },
      },
    }
  })
