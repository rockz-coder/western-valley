/**
 * Western Valley: writes the complete website into the database, in English and Bangla:
 * pictures, forms, all pages, the first blog articles, header and footer.
 *
 *   npm run website                 only looks and says what it would do
 *   npm run website -- --write      creates what is missing. Pages and articles that exist are left alone.
 *   npm run website -- --write --replace=about,contact   writes these pages again (or --replace=all)
 *
 * Texts: scripts/website/{home,pages,posts}.ts. Afterwards edit everything in the admin.
 */
import path from 'path'

import config from '@payload-config'
import { getPayload } from 'payload'

import type { Form, Page, Post } from '@/payload-types'

import { EMAIL, OFFICES, PAGES, PHONE } from './pages'
import { keyOf, PHOTOS } from './photos'
import { POSTS } from './posts'
import { b, context, type Kit, say, uploaded, withIds } from './tools'

const write = process.argv.includes('--write')
const replace = (process.argv.find((a) => a.startsWith('--replace='))?.slice(10) || '').split(',')
const again = (slug: string) => replace.includes('all') || replace.includes(slug)
const only = { context: { ...context } }

/* ---------------- forms ---------------- */
const field = (blockType: string, name: string, label: unknown, more: object = {}) => ({
  blockType,
  name,
  label,
  width: 100,
  ...more,
})
const PERSON = [
  field('text', 'name', b('Your name', 'আপনার নাম'), { required: true }),
  field('text', 'phone', b('Mobile number', 'মোবাইল নম্বর'), { required: true }),
]
const thanks = (text: string) => ({
  root: {
    type: 'root',
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
    children: [
      {
        type: 'paragraph',
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
        children: [
          {
            type: 'text',
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text,
            version: 1,
          },
        ],
      },
    ],
  },
})
const option = (en: string, bn: string) => ({ label: b(en, bn), value: en })
const FORMS = {
  visit: {
    title: 'Site visit request',
    button: b('Ask for a visit', 'ভিজিটের অনুরোধ পাঠান'),
    fields: [
      ...PERSON,
      field('select', 'size', b('Which size are you thinking of?', 'কোন মাপের প্লট ভাবছেন?'), {
        options: [
          option('Not sure yet', 'এখনো ঠিক করিনি'),
          option('3 to 5 katha', '৩ থেকে ৫ কাঠা'),
          option('6 to 10 katha', '৬ থেকে ১০ কাঠা'),
          option('1 bigha', '১ বিঘা'),
          option('Commercial', 'বাণিজ্যিক'),
        ],
      }),
      field('text', 'date', b('A day that suits you', 'কোন দিন সুবিধা?')),
      field('textarea', 'message', b('Anything we should know?', 'আর কিছু জানাতে চান?')),
    ],
  },
  message: {
    title: 'Contact message',
    button: b('Send the message', 'বার্তা পাঠান'),
    fields: [
      ...PERSON,
      field('email', 'email', b('Email (optional)', 'ইমেইল (না দিলেও চলবে)')),
      field('textarea', 'message', b('Your question', 'আপনার প্রশ্ন'), { required: true }),
    ],
  },
  job: {
    title: 'Job request',
    button: b('Send my details', 'তথ্য পাঠান'),
    fields: [
      ...PERSON,
      field('email', 'email', b('Email', 'ইমেইল')),
      field('select', 'field', b('Field of work', 'কোন ধরনের কাজ?'), {
        options: [
          option('Sales and customer care', 'বিক্রয় ও গ্রাহকসেবা'),
          option('Site and engineering', 'সাইট ও প্রকৌশল'),
          option('Land and legal', 'ভূমি ও আইন'),
          option('Office and accounts', 'অফিস ও হিসাব'),
        ],
      }),
      field('textarea', 'message', b('What have you done so far?', 'এ পর্যন্ত কী কাজ করেছেন?'), {
        required: true,
      }),
    ],
  },
}

/* ---------------- header and footer ---------------- */
const link = (label: unknown, url: string) => ({ link: { type: 'custom', url, label } })
const sub = (label: unknown, url: string, text: unknown, image?: number) => ({
  label,
  url,
  text,
  image,
})
const header = (photo: Kit['photo']) => ({
  topBar: { enabled: false },
  contact: { phone: PHONE, email: EMAIL, whatsapp: '' },
  navItems: [
    {
      ...link(b('The town', 'শহর'), '/the-town'),
      panelText: b('Walk through it before it is built.', 'গড়ে ওঠার আগেই ঘুরে দেখুন।'),
      subItems: [
        sub(
          b('The town', 'শহরটি'),
          '/the-town',
          b('Homes, lake, schools, business', 'বাড়ি, লেক, স্কুল, ব্যবসা'),
          photo['town-lake'],
        ),
        sub(
          b('Master plan', 'মাস্টারপ্ল্যান'),
          '/master-plan',
          b('Find your plot size on it', 'নিজের মাপের প্লট খুঁজুন'),
          photo['town-plan'],
        ),
        sub(
          b('The site today', 'সাইট এখন'),
          '/site-today',
          b('Photos and films', 'ছবি ও ভিডিও'),
          photo['site-sunset'],
        ),
      ],
    },
    link(b('Plots and prices', 'প্লট ও দাম'), '/plots-and-prices'),
    link(b('Location', 'অবস্থান'), '/location'),
    {
      ...link(b('How to buy', 'কেনার নিয়ম'), '/how-to-buy'),
      panelText: b('Read first, then decide.', 'আগে জানুন, পরে সিদ্ধান্ত।'),
      subItems: [
        sub(
          b('Papers and steps', 'কাগজ ও ধাপ'),
          '/how-to-buy',
          b('What to check, what to bring', 'কী দেখবেন, কী আনবেন'),
        ),
        sub(
          b('Questions', 'প্রশ্ন ও উত্তর'),
          '/questions',
          b('Road, plot, papers, money', 'রাস্তা, প্লট, কাগজ, টাকা'),
        ),
        sub(b('Guides', 'গাইড'), '/blog', b('Short articles for buyers', 'ক্রেতাদের জন্য ছোট লেখা')),
      ],
    },
    {
      ...link(b('Company', 'কোম্পানি'), '/about'),
      panelText: b(
        'A project of Goldeneye Consortium Ltd.',
        'গোল্ডেনআই কনসোর্টিয়াম লিমিটেডের প্রকল্প।',
      ),
      subItems: [
        sub(
          b('About us', 'আমাদের সম্পর্কে'),
          '/about',
          b('Who is behind the plan', 'নকশার পেছনে কারা'),
        ),
        sub(b('Careers', 'ক্যারিয়ার'), '/careers', b('Work with us', 'আমাদের সঙ্গে কাজ')),
        sub(
          b('Contact', 'যোগাযোগ'),
          '/contact',
          b('Phone, offices, site visit', 'ফোন, অফিস, সাইট ভিজিট'),
        ),
      ],
    },
  ],
  cta: { label: b('Visit the land', 'সাইট দেখুন'), url: '/contact#visit' },
})
const footer = {
  newsletter: { enabled: false },
  about: b(
    'A planned town on the west bank of the Turag, opposite Mirpur. A project of Goldeneye Consortium Ltd. (GCL).',
    'তুরাগের পশ্চিম পাড়ে, মিরপুরের উল্টো দিকে পরিকল্পিত শহর। গোল্ডেনআই কনসোর্টিয়াম লিমিটেডের (জিসিএল) একটি প্রকল্প।',
  ),
  social: [],
  columns: [
    {
      title: b('The project', 'প্রকল্প'),
      links: [
        link(b('The town', 'শহরটি'), '/the-town'),
        link(b('Master plan', 'মাস্টারপ্ল্যান'), '/master-plan'),
        link(b('Plots and prices', 'প্লট ও দাম'), '/plots-and-prices'),
        link(b('Location', 'অবস্থান'), '/location'),
        link(b('The site today', 'সাইট এখন'), '/site-today'),
      ],
    },
    {
      title: b('For buyers', 'ক্রেতাদের জন্য'),
      links: [
        link(b('How to buy', 'কেনার নিয়ম'), '/how-to-buy'),
        link(b('Questions', 'প্রশ্ন ও উত্তর'), '/questions'),
        link(b('Guides', 'গাইড'), '/blog'),
        link(b('About us', 'আমাদের সম্পর্কে'), '/about'),
        link(b('Careers', 'ক্যারিয়ার'), '/careers'),
      ],
    },
  ],
  headOffice: {
    title: b('Sales office', 'সেলস অফিস'),
    address: OFFICES.sales,
    phone: PHONE,
    email: EMAIL,
    hours: '',
  },
  copyright: b('© 2026 Dhaka Western Valley', '© ২০২৬ ঢাকা ওয়েস্টার্ন ভ্যালি'),
  wordmark: '',
  navItems: [
    link(b('Privacy', 'গোপনীয়তা'), '/privacy-policy'),
    link(b('Terms of use', 'ব্যবহারের শর্ত'), '/terms'),
    link(b('Contact', 'যোগাযোগ'), '/contact'),
  ],
}

const run = async () => {
  const payload = await getPayload({ config })
  const log = (s: string) => console.log(`${write ? '' : '(would) '}${s}`)

  /* pictures: the same file is not uploaded twice */
  const photo: Kit['photo'] = {}
  for (const [file, alt] of Object.entries(PHOTOS)) {
    const { docs } = await payload.find({
      collection: 'media',
      where: { alt: { equals: alt } },
      limit: 1,
      depth: 0,
    })
    if (docs[0]) photo[keyOf(file)] = docs[0].id
    else {
      log(`add picture ${file}`)
      if (!write) continue
      const made = await payload.create({
        collection: 'media',
        data: { alt },
        filePath: path.resolve('scripts/website/pictures', file),
        ...only,
        context: { ...context },
      })
      await uploaded([made.filename, ...Object.values(made.sizes || {}).map((s) => s?.filename)])
      photo[keyOf(file)] = made.id
    }
  }

  /* forms: the three forms of the website, kept when they are there (with their messages) */
  const forms = { visit: 0, message: 0, job: 0 }
  for (const [key, form] of Object.entries(FORMS) as [
    keyof typeof FORMS,
    { title: string; button: ReturnType<typeof b>; fields: ReturnType<typeof field>[] },
  ][]) {
    const { docs } = await payload.find({
      collection: 'forms',
      where: { title: { equals: form.title } },
      limit: 1,
      depth: 0,
    })
    const same =
      docs[0] &&
      docs[0].fields?.map((f) => ('name' in f ? f.name : '')).join() ===
        form.fields.map((f) => f.name).join()
    if (same) {
      forms[key] = docs[0].id
      continue
    }
    log(`${docs[0] ? 'renew' : 'add'} form "${form.title}"`)
    if (!write) continue
    const data = {
      title: form.title,
      confirmationType: 'message' as const,
      confirmationMessage: thanks('Thank you.') as unknown as Form['confirmationMessage'],
      submitButtonLabel: form.button.en as string,
      fields: say(form.fields, 'en') as Form['fields'],
    }
    const made = docs[0]
      ? await payload.update({ collection: 'forms', id: docs[0].id, data, ...only })
      : await payload.create({ collection: 'forms', data, ...only })
    const saved = await payload.findByID({ collection: 'forms', id: made.id, depth: 0 })
    await payload.update({
      collection: 'forms',
      id: made.id,
      locale: 'bn',
      data: {
        submitButtonLabel: form.button.bn as string,
        confirmationMessage: thanks('ধন্যবাদ।') as unknown as Form['confirmationMessage'],
        fields: withIds(say(form.fields, 'bn'), saved.fields) as Form['fields'],
      },
      ...only,
    })
    forms[key] = made.id
  }

  /* pages */
  const kit: Kit = { photo, forms }
  for (const def of PAGES) {
    const { docs } = await payload.find({
      collection: 'pages',
      where: { slug: { equals: def.slug } },
      limit: 1,
      depth: 0,
      draft: true,
    })
    if (docs[0] && !again(def.slug)) {
      console.log(`page /${def.slug} is there, left alone`)
      continue
    }
    log(`${docs[0] ? 'write again' : 'add'} page /${def.slug}`)
    if (!write) continue
    const blocks = def.layout(kit)
    const data = (l: 'en' | 'bn', layout: unknown) => ({
      title: say(def.title, 'en') as string, // the name in the admin, the same in both languages
      layout: layout as Page['layout'],
      meta: say(def.meta, l) as Page['meta'],
      _status: 'published' as const,
    })
    const fixed = {
      slug: def.slug,
      hero: { type: 'none' as const },
      homeDesign: 'stone' as const,
      demo: false,
    }
    const first = { ...data('en', say(blocks, 'en')), ...fixed }
    const page = docs[0]
      ? await payload.update({ collection: 'pages', id: docs[0].id, data: first, ...only })
      : await payload.create({ collection: 'pages', data: first, ...only })
    const saved = await payload.findByID({ collection: 'pages', id: page.id, depth: 0 })
    await payload.update({
      collection: 'pages',
      id: page.id,
      locale: 'bn',
      data: data('bn', withIds(say(blocks, 'bn'), saved.layout)),
      ...only,
    })
  }

  /* articles */
  for (const [i, def] of POSTS.entries()) {
    const { docs } = await payload.find({
      collection: 'posts',
      where: { slug: { equals: def.slug } },
      limit: 1,
      depth: 0,
      draft: true,
    })
    if (docs[0] && !again(def.slug)) {
      console.log(`article ${def.slug} is there, left alone`)
      continue
    }
    log(`${docs[0] ? 'write again' : 'add'} article ${def.slug}`)
    if (!write) continue
    const data = (l: 'en' | 'bn') => ({
      title: say(def.title, l) as string,
      content: say(def.content, l) as Post['content'],
      meta: { ...(say(def.meta, l) as object), image: photo[def.photo] } as Post['meta'],
      _status: 'published' as const,
    })
    const first = {
      ...data('en'),
      slug: def.slug,
      heroImage: photo[def.photo],
      // one after the other, so that the list keeps this order
      publishedAt: new Date(Date.UTC(2026, 11, 30, 6, 30 - i * 10)).toISOString(),
    }
    const post = docs[0]
      ? await payload.update({ collection: 'posts', id: docs[0].id, data: first, ...only })
      : await payload.create({ collection: 'posts', data: first, ...only })
    await payload.update({
      collection: 'posts',
      id: post.id,
      locale: 'bn',
      data: data('bn'),
      ...only,
    })
  }

  /* header and footer */
  for (const [slug, content] of [
    ['header', header(photo)],
    ['footer', footer],
  ] as const) {
    const now = await payload.findGlobal({ slug, depth: 0 })
    if (JSON.stringify(now).includes('/plots-and-prices') && !again(slug)) {
      console.log(`${slug} is there, left alone`)
      continue
    }
    log(`write ${slug}`)
    if (!write) continue
    const saved = await payload.updateGlobal({
      slug,
      data: say(content, 'en') as never,
      depth: 0,
      ...only,
    })
    await payload.updateGlobal({
      slug,
      locale: 'bn',
      data: withIds(say(content, 'bn'), saved) as never,
      ...only,
    })
  }
  console.log(write ? 'Done.' : 'Nothing was changed. Add "-- --write" to do it.')
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
