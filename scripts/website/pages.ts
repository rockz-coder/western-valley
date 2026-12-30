import { homeLayout } from './home'
import { b, type Both, type Kit, richBoth } from './tools'

/*
 * Western Valley: the texts of all pages, English and Bangla. Facts come from the project papers of
 * the company (master plan of 17 March 2024, price list of July 2026, flyer); the words are our own.
 * Open points for the client are listed in docs/PROGRESS.md.
 */

export const PHONE = '01324 736 400'
export const EMAIL = 'info@dhakawesternvalleybd.com'
export const OFFICES = {
  head: b(
    'L K Tower-2 (Level 11), 59 & 61 Gulshan South Avenue, Gulshan-1, Dhaka 1212',
    'এল কে টাওয়ার-২ (লেভেল ১১), ৫৯ ও ৬১ গুলশান সাউথ অ্যাভিনিউ, গুলশান-১, ঢাকা ১২১২',
  ),
  sales: b(
    'Hosaf Shopping Complex (Level 3 & 4), 6/9 Outer Circular Road, Malibagh Moor, Dhaka 1217',
    'হোসাফ শপিং কমপ্লেক্স (লেভেল ৩ ও ৪), ৬/৯ আউটার সার্কুলার রোড, মালিবাগ মোড়, ঢাকা ১২১৭',
  ),
}

type PageDef = {
  slug: string
  title: Both
  meta: { title: Both; description: Both }
  layout: (kit: Kit) => object[]
}

const visitButton = {
  label: b('Visit the land', 'সাইট দেখতে চাই'),
  url: '/contact#visit',
  style: 'solid',
}

/** the short form at the end of a page */
const visit = (kit: Kit, heading?: Both, text?: Both) => ({
  blockType: 'geStoneVisit',
  heading: heading || b('See it before\n*you decide.*', 'আগে দেখুন,\n*পরে সিদ্ধান্ত।*'),
  text:
    text ||
    b(
      'Our car takes you to the land and back, free of charge. Leave your number and we agree on a day.',
      'আমাদের গাড়িতে সাইটে যাবেন, ফিরবেন, কোনো খরচ নেই। নম্বর দিন, ফোন করে দিন ঠিক করব।',
    ),
  form: kit.forms.visit,
  phone: PHONE,
  look: 'evening',
  thanks: b(
    'Our sales office will call you to fix the visit.',
    'ভিজিটের সময় ঠিক করতে আমাদের সেলস অফিস থেকে ফোন করা হবে।',
  ),
})

/** large pictures that lead to other pages */
const NEXT = {
  town: [
    'town-lake',
    b('The town', 'শহরটি'),
    b('Homes, lake, schools, business', 'বাড়ি, লেক, স্কুল, ব্যবসা'),
    '/the-town',
  ],
  plan: [
    'town-plan',
    b('Master plan', 'মাস্টারপ্ল্যান'),
    b('Find your plot size on it', 'নিজের মাপের প্লট খুঁজুন'),
    '/master-plan',
  ],
  prices: [
    'town-road',
    b('Plots and prices', 'প্লট ও দাম'),
    b('Work out your installment', 'কিস্তির হিসাব করুন'),
    '/plots-and-prices',
  ],
  location: [
    'town-bridge',
    b('Location', 'অবস্থান'),
    b('The bridge, the roads, the map', 'সেতু, রাস্তা ও ম্যাপ'),
    '/location',
  ],
  today: [
    'site-sunset',
    b('The site today', 'সাইট এখন'),
    b('Photos and films from the land', 'জমির ছবি ও ভিডিও'),
    '/site-today',
  ],
  buy: [
    'town-corner',
    b('How to buy', 'কেনার নিয়ম'),
    b('Papers first, then five steps', 'আগে কাগজ, তারপর পাঁচ ধাপ'),
    '/how-to-buy',
  ],
} as const
const next = ({ photo }: Kit, ...keys: (keyof typeof NEXT)[]) => ({
  blockType: 'geStoneNext',
  heading: b('Go on *from here*', 'এরপর *দেখুন*'),
  items: keys.map((k) => {
    const [image, title, text, url] = NEXT[k]
    return { image: photo[image], title, text, url }
  }),
})

export const PAGES: PageDef[] = [
  {
    slug: 'home',
    title: b('Home', 'হোম'),
    meta: {
      title: b(
        'Dhaka Western Valley: plots on the Turag, opposite Mirpur',
        'ঢাকা ওয়েস্টার্ন ভ্যালি: তুরাগের পাড়ে প্লট, মিরপুরের ওপারে',
      ),
      description: b(
        'Residential and commercial plots from 3 katha to 1 bigha in Savar, across the river from Mirpur. See the master plan in 3D, prices and installments.',
        'সাভারে, মিরপুরের নদীর ওপারে ৩ কাঠা থেকে ১ বিঘার আবাসিক ও বাণিজ্যিক প্লট। দেখুন থ্রিডি মাস্টারপ্ল্যান, দাম ও কিস্তি।',
      ),
    },
    layout: homeLayout,
  },

  /* ---------------- the town ---------------- */
  {
    slug: 'the-town',
    title: b('The town', 'শহরটি'),
    meta: {
      title: b('The town: homes, lake, schools and business', 'শহরটি: বাড়ি, লেক, স্কুল ও ব্যবসা'),
      description: b(
        'What is planned in Dhaka Western Valley: residential streets, duplex zones at the lake, a commercial circle, schools, mosques, parks and roads up to 100 feet.',
        'ঢাকা ওয়েস্টার্ন ভ্যালিতে কী কী থাকছে: আবাসিক রাস্তা, লেকের পাড়ে ডুপ্লেক্স জোন, বাণিজ্যিক বৃত্ত, স্কুল, মসজিদ, পার্ক ও ১০০ ফুট পর্যন্ত চওড়া সড়ক।',
      ),
    },
    layout: (kit) => [
      {
        blockType: 'geStoneTop',
        heading: b('A whole town,\nnot *a row of plots.*', 'শুধু প্লট নয়,\n*আস্ত একটি শহর।*'),
        text: b(
          'School, bazaar, mosque and playground are drawn into the plan together with the homes. Take a walk through it.',
          'বাড়ির সঙ্গে একই নকশায় আছে স্কুল, বাজার, মসজিদ আর খেলার মাঠ। চলুন, ঘুরে দেখি।',
        ),
        buttons: [
          {
            label: b('Open the master plan', 'মাস্টারপ্ল্যান দেখুন'),
            url: '/master-plan',
            style: 'solid',
          },
          { label: b('Plots and prices', 'প্লট ও দাম'), url: '/plots-and-prices', style: 'outline' },
        ],
        image: kit.photo['town-town'],
      },
      {
        blockType: 'geStoneZones',
        heading: b('Seven places,\n*one walk*', 'এক ঘোরায়\n*সাতটি জায়গা*'),
        text: b(
          'Choose a place and look around. The pictures come from our 3D town, built on the real drawing.',
          'একটি জায়গা বেছে নিন, চারপাশ দেখুন। ছবিগুলো আসল নকশা থেকে বানানো থ্রিডি শহরের।',
        ),
        items: [
          {
            image: kit.photo['town-corner'],
            title: b('Home streets', 'বাড়ির রাস্তা'),
            text: b(
              'Plots of 3, 5, 6, 7.5 and 10 katha and of 1 bigha lie in straight blocks. Roads inside the blocks are 30 to 80 feet wide.',
              '৩, ৫, ৬, ৭.৫ ও ১০ কাঠা আর ১ বিঘার প্লট, সোজা সোজা ব্লকে সাজানো। ব্লকের ভেতরের রাস্তা ৩০ থেকে ৮০ ফুট।',
            ),
          },
          {
            image: kit.photo['town-lake'],
            title: b('Duplex zone', 'ডুপ্লেক্স জোন'),
            text: b(
              'Low houses with a garden near the water. Three zones are kept for them, so no tower is planned next door.',
              'পানির ধারে বাগানসহ নিচু বাড়ি। তিনটি জোন শুধু এগুলোর জন্য, পাশের প্লটে টাওয়ারের পরিকল্পনা নেই।',
            ),
          },
          {
            image: kit.photo['town-circle'],
            title: b('Commercial circle', 'বাণিজ্যিক বৃত্ত'),
            text: b(
              'Offices, shops and hotels stand in rings around one centre. Smaller shops sit on the corners of the blocks.',
              'এক কেন্দ্র ঘিরে গোল হয়ে অফিস, দোকান ও হোটেল। ছোট দোকান থাকবে ব্লকের মোড়ে মোড়ে।',
            ),
          },
          {
            image: kit.photo['town-canal'],
            title: b('Canals', 'খাল'),
            text: b(
              'Water stays water in this plan. The canals carry the rain away and bring air into the streets.',
              'এই নকশায় পানি পানিই থাকছে। খাল বৃষ্টির পানি সরাবে, রাস্তায় আনবে বাতাস।',
            ),
          },
          {
            image: kit.photo['town-island'],
            title: b('Schools', 'স্কুল'),
            text: b(
              'Education has large plots of its own beside the canal, from nursery school to college and university.',
              'খালের পাশে শিক্ষার জন্য বড় বড় আলাদা প্লট। নার্সারি থেকে কলেজ, বিশ্ববিদ্যালয় পর্যন্ত।',
            ),
          },
          {
            image: kit.photo['town-school'],
            title: b('Mosque and park', 'মসজিদ ও পার্ক'),
            text: b(
              'Mosques are spread over both phases, many of them in the green. Every part of the town has a park within reach.',
              'দুই ফেজেই ছড়িয়ে আছে মসজিদ, অনেকগুলো সবুজের মাঝে। শহরের সব অংশেই কাছাকাছি পার্ক রাখা হয়েছে।',
            ),
          },
          {
            image: kit.photo['town-riverside'],
            title: b('River side', 'নদীর পাড়'),
            text: b(
              'The eastern edge follows the Turag. The road runs along the bank, with trees on both sides.',
              'পূর্ব সীমানা চলেছে তুরাগের সঙ্গে সঙ্গে। পাড় ধরে রাস্তা, দুই পাশে গাছ।',
            ),
          },
        ],
        note: b(
          'Roads, water and plots follow the master plan. Buildings, trees and boats are an idea of how it could look.',
          'রাস্তা, পানি ও প্লট মাস্টারপ্ল্যান অনুযায়ী। বাড়ি, গাছ ও নৌকা কেবল ধারণা দেওয়ার জন্য।',
        ),
      },
      {
        blockType: 'geStoneList',
        look: 'columns',
        heading: b('Daily life\n*has its place.*', 'রোজকার সবকিছু\n*হাতের কাছে।*'),
        text: b(
          'Each of these has a plot reserved on the drawing or is part of the company’s plan for the town.',
          'এগুলোর প্রতিটির জন্য নকশায় জায়গা রাখা, অথবা শহর নিয়ে কোম্পানির পরিকল্পনায় আছে।',
        ),
        items: [
          {
            title: b('Schools', 'স্কুল'),
            text: b(
              'Nursery, primary and high school, day care',
              'নার্সারি, প্রাইমারি ও হাই স্কুল, ডে-কেয়ার',
            ),
          },
          {
            title: b('College and university', 'কলেজ ও বিশ্ববিদ্যালয়'),
            text: b('Education plots beside the canal', 'খালের পাশে শিক্ষার প্লট'),
          },
          {
            title: b('Madrasa', 'মাদ্রাসা'),
            text: b('Bangla and English medium', 'বাংলা ও ইংরেজি মাধ্যম'),
          },
          { title: b('Mosques', 'মসজিদ'), text: b('In both phases', 'দুই ফেজেই') },
          {
            title: b('Hospital and clinic', 'হাসপাতাল ও ক্লিনিক'),
            text: b('On their own plots', 'আলাদা প্লটে'),
          },
          {
            title: b('Shopping mall and market', 'শপিং মল ও মার্কেট'),
            text: b('With a kacha bazar for fresh food', 'তাজা বাজারের জন্য কাঁচাবাজারসহ'),
          },
          {
            title: b('Community centre and club', 'কমিউনিটি সেন্টার ও ক্লাব'),
            text: b('For weddings, meetings and feasts', 'বিয়ে, সভা ও দাওয়াতের জন্য'),
          },
          {
            title: b('Playgrounds and gym', 'খেলার মাঠ ও জিম'),
            text: b('For children and for grown-ups', 'ছোট-বড় সবার জন্য'),
          },
          {
            title: b('Amusement park', 'বিনোদন পার্ক'),
            text: b('About 605 katha on the plan', 'প্ল্যানে প্রায় ৬০৫ কাঠা'),
          },
          {
            title: b('Cinema café', 'সিনে-ক্যাফে'),
            text: b('For an evening out without leaving town', 'শহর না ছেড়েই সন্ধ্যার আড্ডা'),
          },
          {
            title: b('Security', 'নিরাপত্তা'),
            text: b('Guards and a police box', 'পাহারা ও পুলিশ বক্স'),
          },
          {
            title: b('Graveyard', 'কবরস্থান'),
            text: b('About 86 bigha, at the edge of the town', 'শহরের এক প্রান্তে প্রায় ৮৬ বিঘা'),
          },
        ],
        note: b(
          'This is the plan of the company. When each of them opens depends on how the town grows; ask for the current state.',
          'এটি কোম্পানির পরিকল্পনা। কোনটি কবে চালু হবে, তা নির্ভর করে শহর কত দূর এগোয় তার ওপর। এখনকার অবস্থা জেনে নিন।',
        ),
      },
      {
        blockType: 'geStoneStory',
        side: 'left',
        heading: b('Pipes and wires\n*come first.*', 'আগে পাইপ,\n*তারপর বাড়ি।*'),
        text: b(
          'A town works because of the things nobody looks at. The plan keeps plots for sewage treatment, for power, water and gas, for the bank and post office, the filling station and the fire service.\n\nMain roads are 80 and 100 feet wide, so buses, ambulances and fire engines get through.',
          'যা কেউ খেয়াল করে না, শহর চলে তার জোরেই। নকশায় জায়গা রাখা আছে পয়োবর্জ্য শোধনাগার, বিদ্যুৎ, পানি ও গ্যাসের জন্য। আছে ব্যাংক, পোস্ট অফিস, ফিলিং স্টেশন ও ফায়ার সার্ভিসের প্লট।\n\nপ্রধান সড়ক ৮০ ও ১০০ ফুট চওড়া। বাস, অ্যাম্বুলেন্স, দমকলের গাড়ি সহজেই চলতে পারবে।',
        ),
        image: kit.photo['idea-street'],
        caption: b('Idea picture, not a photo', 'ধারণাচিত্র, তোলা ছবি নয়'),
      },
      {
        blockType: 'geStoneList',
        look: 'rows',
        heading: b('Built in\n*two phases*', 'গড়ে উঠছে\n*দুই ফেজে*'),
        text: b(
          'Phase 1 holds the commercial circle and lies closer to the bridge. Phase 2 costs less a katha today.',
          'ফেজ ১-এ আছে বাণিজ্যিক বৃত্ত, সেতুও কাছে। ফেজ ২-এ এখন কাঠাপ্রতি দাম কম।',
        ),
        items: [
          {
            title: b('Phase 1', 'ফেজ ১'),
            text: b(
              'Homes from 20 lakh taka a katha, business plots from 27 lakh.',
              'বাড়ির প্লট কাঠাপ্রতি ২০ লাখ টাকা থেকে, ব্যবসার প্লট ২৭ লাখ থেকে।',
            ),
          },
          {
            title: b('Phase 2', 'ফেজ ২'),
            text: b(
              'Homes from 18 lakh taka a katha, business plots from 25 lakh. The aim is to hand over the first 200 plots in 2028.',
              'বাড়ির প্লট কাঠাপ্রতি ১৮ লাখ টাকা থেকে, ব্যবসার প্লট ২৫ লাখ থেকে। প্রথম ২০০ প্লট ২০২৮ সালে বুঝিয়ে দেওয়ার লক্ষ্য।',
            ),
          },
          {
            title: b('The land now', 'জমি এখন'),
            text: b(
              'Sand is being pumped in and the ground is coming up. You can see it on our photos, or with your own eyes.',
              'বালু ফেলা হচ্ছে, জমি উঁচু হচ্ছে। ছবিতে দেখুন, অথবা নিজের চোখে।',
            ),
          },
        ],
        link: { label: b('See the site today', 'সাইট এখন কেমন'), url: '/site-today' },
      },
      next(kit, 'plan', 'prices'),
    ],
  },

  /* ---------------- master plan ---------------- */
  {
    slug: 'master-plan',
    title: b('Master plan', 'মাস্টারপ্ল্যান'),
    meta: {
      title: b('Master plan: find your plot size on the map', 'মাস্টারপ্ল্যান: নিজের মাপের প্লট খুঁজুন'),
      description: b(
        'The master plan of Dhaka Western Valley. Light up plots from 3 katha to 1 bigha, parks, schools and canals, compare the drawing with the 3D town and download it.',
        'ঢাকা ওয়েস্টার্ন ভ্যালির মাস্টারপ্ল্যান। ৩ কাঠা থেকে ১ বিঘার প্লট, পার্ক, স্কুল ও খাল আলাদা করে দেখুন, থ্রিডি শহরের সঙ্গে মিলিয়ে নিন, ডাউনলোড করুন।',
      ),
    },
    layout: (kit) => [
      {
        blockType: 'geStoneTop',
        heading: b('Every plot,\n*on one sheet*', 'এক পাতায়\n*সব প্লট*'),
        text: b(
          'Before you talk about money, find out where you would live. This is the drawing we build from.',
          'দামের কথার আগে জেনে নিন, থাকবেন কোথায়। এই নকশা ধরেই কাজ চলছে।',
        ),
        buttons: [
          { label: b('Find a plot size', 'প্লটের মাপ খুঁজুন'), url: '#finder', style: 'solid' },
          { label: b('Download the plan', 'নকশা ডাউনলোড'), url: '#downloads', style: 'outline' },
        ],
        image: kit.photo['town-plan'],
      },
      {
        blockType: 'geStoneLayers',
        heading: b('Where are the\n*5 katha plots?*', '৫ কাঠার প্লট\n*কোথায় কোথায়?*'),
        text: b(
          'Choose a size and all its plots light up. Click on the map to come closer.',
          'একটি মাপ বেছে নিন, সেই মাপের সব প্লট জ্বলে উঠবে। কাছে গিয়ে দেখতে ম্যাপে ক্লিক করুন।',
        ),
        note: b(
          'Shapes are taken from the drawing of 17 March 2024. The map shows where a size lies, not which plots are still free.',
          'আকারগুলো ১৭ মার্চ ২০২৪-এর নকশা থেকে নেওয়া। কোন মাপ কোথায়, ম্যাপে তা-ই দেখা যায়; কোন প্লট এখনো খালি, তা নয়।',
        ),
      },
      {
        blockType: 'geStonePlan',
        heading: b('From lines\n*to streets*', 'রেখা থেকে\n*রাস্তা*'),
        text: b(
          'Pull the handle across. The town on the right stands on exactly the same lines as the drawing on the left.',
          'মাঝের হাতলটি টানুন। বাঁয়ের নকশা আর ডানের শহর একই রেখার ওপর দাঁড়িয়ে।',
        ),
        image: kit.photo['master-plan'],
        caption: b(
          'Master plan, 17 March 2024. The company can change details.',
          'মাস্টারপ্ল্যান, ১৭ মার্চ ২০২৪। খুঁটিনাটি বদলাতে পারে।',
        ),
        items: [
          {
            title: b('Look for the road', 'রাস্তাটা দেখুন'),
            text: b(
              'Its width is written on it: 30, 40, 60, 80 or 100 feet',
              'গায়েই লেখা কত চওড়া: ৩০, ৪০, ৬০, ৮০ বা ১০০ ফুট',
            ),
          },
          {
            title: b('Find north', 'উত্তর কোন দিকে'),
            text: b(
              'Then you know where a south-facing plot lies',
              'তাহলেই বুঝবেন দক্ষিণমুখী প্লট কোনটি',
            ),
          },
          {
            title: b('Check the corners', 'মোড়গুলো দেখুন'),
            text: b(
              'Two open sides, more light, a higher price',
              'দুই পাশ খোলা, আলো বেশি, দামও বেশি',
            ),
          },
          {
            title: b('See the neighbours', 'পাশে কী আছে'),
            text: b('Park, shop, school or water', 'পার্ক, দোকান, স্কুল নাকি পানি'),
          },
          {
            title: b('Note the number', 'নম্বর লিখে নিন'),
            text: b(
              'Block, road and plot number belong in your agreement',
              'ব্লক, রাস্তা ও প্লট নম্বর চুক্তিপত্রে থাকতে হবে',
            ),
          },
        ],
      },
      {
        blockType: 'geStoneFiles',
        heading: b('Take it *home*', 'নকশা *সঙ্গে রাখুন*'),
        text: b(
          'Open it large or save it, and show it to your family or your engineer.',
          'বড় করে দেখুন বা নামিয়ে রাখুন, পরিবার কিংবা নিজের ইঞ্জিনিয়ারকে দেখান।',
        ),
        items: [
          {
            image: kit.photo['master-plan'],
            title: b('Master plan', 'মাস্টারপ্ল্যান'),
            text: b(
              'The complete drawing with blocks, roads and plot numbers.',
              'ব্লক, রাস্তা ও প্লট নম্বরসহ পুরো নকশা।',
            ),
          },
          {
            image: kit.photo['town-plan'],
            title: b('The town from above', 'ওপর থেকে শহর'),
            text: b(
              'Our 3D town, made from the drawing. An idea picture.',
              'নকশা থেকে বানানো থ্রিডি শহর। এটি ধারণাচিত্র।',
            ),
          },
        ],
      },
      next(kit, 'prices', 'today'),
    ],
  },

  /* ---------------- plots and prices ---------------- */
  {
    slug: 'plots-and-prices',
    title: b('Plots and prices', 'প্লট ও দাম'),
    meta: {
      title: b('Plots and prices: 3 katha to 1 bigha', 'প্লট ও দাম: ৩ কাঠা থেকে ১ বিঘা'),
      description: b(
        'Plot sizes, price per katha for Phase 1 and Phase 2, and a calculator for booking money, down payment and 36, 60 or 84 installments.',
        'প্লটের মাপ, ফেজ ১ ও ফেজ ২-এ কাঠাপ্রতি দাম, আর বুকিং, ডাউন পেমেন্ট ও ৩৬, ৬০ বা ৮৪ কিস্তির হিসাব।',
      ),
    },
    layout: (kit) => [
      {
        blockType: 'geStoneTop',
        heading: b('Know the price\nbefore *you call.*', 'ফোন করার আগেই\n*দাম জেনে নিন।*'),
        text: b(
          'Sizes, the full price list and your monthly payment, all open on this page.',
          'প্লটের মাপ, পুরো মূল্যতালিকা আর মাসিক কিস্তি, সব এই পাতাতেই।',
        ),
        buttons: [
          { label: b('Work out my price', 'আমার প্লটের হিসাব'), url: '#prices', style: 'solid' },
          { label: b('Price list', 'মূল্যতালিকা'), url: '#price-list', style: 'outline' },
        ],
        image: kit.photo['town-road'],
      },
      {
        blockType: 'geStoneSizes',
        heading: b('Six plots\n*on one street*', 'এক রাস্তায়\n*ছয় মাপের প্লট*'),
        text: b(
          'All drawn to the same scale, with the road in front. This is how much wider 10 katha is than 3.',
          'সব একই স্কেলে আঁকা, সামনে রাস্তা। ৩ কাঠার পাশে ১০ কাঠা কতটা চওড়া, দেখেই বোঝা যায়।',
        ),
        items: [
          { katha: '3', text: b('A house for one family', 'এক পরিবারের বাড়ি') },
          { katha: '5', text: b('Also the size of the duplex plots', 'ডুপ্লেক্স প্লটও এই মাপের') },
          { katha: '6', text: b('Room for a garden or parking', 'বাগান বা গাড়ি রাখার জায়গা') },
          { katha: '7.5', text: b('A deep plot, quiet at the back', 'লম্বা প্লট, পেছনটা নিরিবিলি') },
          {
            katha: '10',
            text: b('For two brothers or a building with flats', 'দুই ভাইয়ের জন্য, কিংবা ফ্ল্যাটবাড়ি'),
          },
          {
            katha: '20',
            text: b('One bigha, for a large house or a building', 'এক বিঘা, বড় বাড়ি বা ভবনের জন্য'),
          },
        ],
        note: b(
          'Depth and width come from the legend of the master plan. 1 katha = 720 square feet. What you may build is decided by the building rules, so ask an engineer first.',
          'দৈর্ঘ্য ও প্রস্থ মাস্টারপ্ল্যানের তালিকা থেকে নেওয়া। ১ কাঠা = ৭২০ বর্গফুট। কতটুকু নির্মাণ করা যাবে, তা ঠিক করে ইমারত বিধিমালা; আগে ইঞ্জিনিয়ারের সঙ্গে কথা বলুন।',
        ),
      },
      {
        blockType: 'geStonePrices',
        heading: b('Your plot,\n*your month*', 'আপনার প্লট,\n*মাসে কত?*'),
        text: b(
          'Change the size, the place or the number of months, and see what it does to the payment.',
          'মাপ, অবস্থান বা মাসের সংখ্যা বদলে দেখুন, কিস্তি কতটা বদলায়।',
        ),
        link: { label: b('Ask for this plot', 'এই প্লট নিয়ে কথা বলুন'), url: '#visit' },
      },
      {
        blockType: 'geStoneTable',
        heading: b('Price per katha,\n*July 2026*', 'কাঠাপ্রতি দাম,\n*জুলাই ২০২৬*'),
        text: b(
          'A corner costs more because two sides are open. South-facing plots get the breeze in summer.',
          'কর্নার প্লটের দুই পাশ খোলা, তাই দাম একটু বেশি। দক্ষিণমুখী প্লটে গরমকালে বাতাস মেলে।',
        ),
        note: b(
          'The company can change prices. The price that counts is the one written in your agreement.',
          'কোম্পানি দাম বদলাতে পারে। চুক্তিপত্রে যে দাম লেখা থাকবে, সেটিই চূড়ান্ত।',
        ),
      },
      {
        blockType: 'geStoneList',
        look: 'rows',
        heading: b('Money to plan\n*beside the price*', 'দামের বাইরেও\n*যা লাগবে*'),
        text: b(
          'Buyers often forget these. Ask for each amount in writing, so nothing surprises you later.',
          'অনেকেই এগুলো ভুলে যান। প্রতিটির অঙ্ক লিখিত নিন, পরে যেন অবাক হতে না হয়।',
        ),
        items: [
          {
            title: b('Registration', 'রেজিস্ট্রি'),
            text: b(
              'Government fees and taxes for the deed. They change, so ask for today’s rate.',
              'দলিলের সরকারি ফি ও কর। হার বদলায়, তাই এখনকার হার জেনে নিন।',
            ),
          },
          {
            title: b('Mutation', 'নামজারি'),
            text: b(
              'Putting the land in your name at the land office, after the deed.',
              'দলিলের পর ভূমি অফিসে জমি নিজের নামে করা।',
            ),
          },
          {
            title: b('Electricity, water and gas', 'বিদ্যুৎ, পানি ও গ্যাস'),
            text: b(
              'Ask who pays for the lines up to your plot, and who for the connection.',
              'প্লট পর্যন্ত লাইনের খরচ কার, সংযোগের খরচ কার, জিজ্ঞেস করে নিন।',
            ),
          },
          {
            title: b('Late payment', 'কিস্তিতে দেরি'),
            text: b(
              'Ask what happens when an installment comes late, and whether you can pay early.',
              'কিস্তি দিতে দেরি হলে কী হয়, আর আগে শোধ করা যায় কি না, জেনে রাখুন।',
            ),
          },
        ],
        link: {
          label: b('Read the guide', 'গাইডটি পড়ুন'),
          url: '/blog/costs-beside-the-plot-price',
        },
      },
      {
        blockType: 'geAccordion',
        heading: b('About *paying*', 'টাকা নিয়ে *প্রশ্ন*'),
        items: [
          {
            title: b('How much do I need on the first day?', 'প্রথম দিন কত টাকা লাগবে?'),
            text: b(
              'The booking money: ৳ 20,000 per katha. For 5 katha that is ৳ 1,00,000. The down payment of 1 to 2 lakh taka per katha follows.',
              'বুকিং মানি: প্রতি কাঠা ২০,০০০ টাকা। ৫ কাঠায় ১,০০,০০০ টাকা। এরপর ডাউন পেমেন্ট, প্রতি কাঠা ১ থেকে ২ লাখ টাকা।',
            ),
          },
          {
            title: b('Can I pay in less than 36 months?', '৩৬ মাসের কমে শোধ করা যায়?'),
            text: b(
              'Yes. If you pay everything at once or in a short time, ask the sales office for the discount and its conditions.',
              'হ্যাঁ। একবারে বা অল্প সময়ে শোধ করলে ছাড় ও তার শর্ত সেলস অফিস থেকে জেনে নিন।',
            ),
          },
          {
            title: b('Is there interest on the installments?', 'কিস্তিতে কি সুদ আছে?'),
            text: b(
              'The calculator divides the price into equal parts and adds nothing. Your agreement is what counts, so read it for charges before you sign.',
              'এই হিসাবে দামকে সমান ভাগ করা হয়েছে, বাড়তি কিছু যোগ করা হয়নি। চুক্তিপত্রই চূড়ান্ত, তাই সই করার আগে কোনো চার্জ আছে কি না পড়ে নিন।',
            ),
          },
        ],
      },
      {
        ...visit(
          kit,
          b('Ask for the\n*free plots.*', 'খালি প্লটের\n*তালিকা চান?*'),
          b(
            'Tell us your size. We call you with the plots that are free today.',
            'কোন মাপ চান জানান। আজ কোন কোন প্লট খালি আছে, ফোনে বলব।',
          ),
        ),
        look: 'plain',
      },
    ],
  },

  /* ---------------- location ---------------- */
  {
    slug: 'location',
    title: b('Location', 'অবস্থান'),
    meta: {
      title: b('Location: across the Turag from Mirpur', 'অবস্থান: মিরপুরের ওপারে, তুরাগের পাড়ে'),
      description: b(
        'Dhaka Western Valley lies in Savar on the west bank of the Turag, opposite the Botanical Garden. Travel times, the Kaundia bridge, universities and the map.',
        'ঢাকা ওয়েস্টার্ন ভ্যালি সাভারে, তুরাগের পশ্চিম পাড়ে, বোটানিক্যাল গার্ডেনের উল্টো দিকে। যাতায়াতের সময়, কাউন্দিয়া সেতু, বিশ্ববিদ্যালয় ও ম্যাপ।',
      ),
    },
    layout: (kit) => [
      {
        blockType: 'geStoneTop',
        heading: b('One river\n*from Mirpur*', 'মিরপুর থেকে\n*এক নদী দূরে*'),
        text: b(
          'The land lies on the west bank of the Turag in Savar. The Botanical Garden of Mirpur is on the other side of the water.',
          'সাভারে, তুরাগের পশ্চিম পাড়ে এই জমি। নদীর ওপারেই মিরপুরের বোটানিক্যাল গার্ডেন।',
        ),
        buttons: [
          { label: b('Open the map', 'ম্যাপ দেখুন'), url: '#map', style: 'solid' },
          { label: b('Visit the land', 'সাইট দেখতে চাই'), url: '/contact#visit', style: 'outline' },
        ],
        image: kit.photo['town-bridge'],
      },
      {
        blockType: 'geStoneBridge',
        heading: b('Minutes,\n*not hours*', 'ঘণ্টা নয়,\n*কয়েক মিনিট*'),
        text: b(
          'This is how far everything will be once cars can cross the river. Today you go around by Gabtoli or take a boat.',
          'নদীর ওপর গাড়ি চললে কোথায় যেতে কত সময় লাগবে, তার হিসাব। এখন যেতে হয় গাবতলী ঘুরে, নয়তো নৌকায়।',
        ),
        film: '/film/kaundia-bridge.mp4',
        image: kit.photo['bridge'],
        filmText: b(
          'Design film of the bridge. The finished bridge can look different.',
          'সেতুর নকশার ভিডিও। তৈরি সেতু দেখতে অন্য রকম হতে পারে।',
        ),
        places: [
          {
            name: b('Uttara metro station', 'উত্তরা মেট্রো স্টেশন'),
            time: b('5 to 10 min', '৫ থেকে ১০ মিনিট'),
            minutes: 8,
          },
          { name: b('Amin Bazar', 'আমিনবাজার'), time: b('10 min', '১০ মিনিট'), minutes: 10 },
          {
            name: b('Savar bus stand', 'সাভার বাসস্ট্যান্ড'),
            time: b('10 min', '১০ মিনিট'),
            minutes: 10,
          },
          {
            name: b('Airport', 'বিমানবন্দর'),
            time: b('10 to 15 min', '১০ থেকে ১৫ মিনিট'),
            minutes: 13,
          },
          {
            name: b('Jahangirnagar University', 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয়'),
            time: b('20 min', '২০ মিনিট'),
            minutes: 20,
          },
        ],
        note: b(
          'Times are the company’s own estimate by car, after the bridge has opened. Traffic changes them.',
          'সময়গুলো কোম্পানির নিজস্ব হিসাব: সেতু চালুর পর, গাড়িতে। যানজটে কমবেশি হবে।',
        ),
      },
      {
        blockType: 'geStoneStory',
        heading: b('What the bridge\n*letter says*', 'সেতুর চিঠিতে\n*যা আছে*'),
        text: b(
          'RAJUK has written to LGED about a bridge of 407.5 metres between Nababerbagh in Mirpur and North Kaundia. It has no objection, under conditions.\n\nLGED still needs the consent of other offices. On the west side the approach road must stand on pillars, because the detailed area plan marks the land there as water, farmland and flood-flow area.\n\nThe letter is about the bridge only. It does not approve a housing project. Ask us how your own plot is marked in the area plan.',
          'মিরপুরের নবাবেরবাগ থেকে উত্তর কাউন্দিয়া পর্যন্ত ৪০৭.৫ মিটার সেতু নিয়ে এলজিইডিকে চিঠি দিয়েছে রাজউক। কিছু শর্তে তাদের আপত্তি নেই।\n\nএলজিইডিকে আরও কয়েকটি দপ্তরের অনাপত্তি নিতে হবে। পশ্চিম পাড়ের সংযোগ সড়ক হতে হবে খুঁটির ওপর, কারণ ড্যাপে সেখানকার জমি জলাশয়, কৃষি ও বন্যাপ্রবাহ এলাকা হিসেবে চিহ্নিত।\n\nচিঠিটি শুধু সেতু নিয়ে, আবাসন প্রকল্পের অনুমোদন নয়। আপনার প্লটের জমি ড্যাপে কীভাবে চিহ্নিত, আমাদের কাছে জেনে নিন।',
        ),
        image: kit.photo['paper-bridge-letter'],
        caption: b('Letter of RAJUK to LGED', 'এলজিইডিকে লেখা রাজউকের চিঠি'),
        link: { label: b('Open the papers', 'কাগজপত্র দেখুন'), url: '/how-to-buy#downloads' },
      },
      {
        blockType: 'geStoneList',
        look: 'columns',
        heading: b('What lies *around*', 'চারপাশে *কী আছে*'),
        items: [
          {
            title: b('East, across the river', 'পূর্বে, নদীর ওপারে'),
            text: b(
              'Mirpur with the Botanical Garden, the zoo and the embankment road.',
              'মিরপুর: বোটানিক্যাল গার্ডেন, চিড়িয়াখানা ও বেড়িবাঁধ সড়ক।',
            ),
          },
          {
            title: b('North-east', 'উত্তর-পূর্বে'),
            text: b(
              'Uttara with the metro line, and the airport behind it.',
              'উত্তরা ও মেট্রোরেল, তারপর বিমানবন্দর।',
            ),
          },
          {
            title: b('South', 'দক্ষিণে'),
            text: b('Amin Bazar and the Dhaka–Aricha highway.', 'আমিনবাজার ও ঢাকা–আরিচা মহাসড়ক।'),
          },
          {
            title: b('West', 'পশ্চিমে'),
            text: b(
              'Savar town, Jahangirnagar University and the factories of Ashulia.',
              'সাভার শহর, জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ও আশুলিয়ার কারখানা।',
            ),
          },
          {
            title: b('Universities towards Mirpur and Uttara', 'মিরপুর ও উত্তরার দিকের বিশ্ববিদ্যালয়'),
            text: b(
              'MIST, BUP, BUBT, BUFT, IUBAT, Uttara, Shanto-Mariam, World and European University',
              'এমআইএসটি, বিইউপি, বিইউবিটি, বিইউএফটি, আইইউবিএটি, উত্তরা, শান্ত-মারিয়াম, ওয়ার্ল্ড ও ইউরোপিয়ান ইউনিভার্সিটি',
            ),
          },
          {
            title: b('Universities towards Savar', 'সাভারের দিকের বিশ্ববিদ্যালয়'),
            text: b(
              'Jahangirnagar, Daffodil, City, Eastern and Asian University',
              'জাহাঙ্গীরনগর, ড্যাফোডিল, সিটি, ইস্টার্ন ও এশিয়ান ইউনিভার্সিটি',
            ),
          },
        ],
      },
      {
        blockType: 'geStoneMap',
        heading: b('Find it *yourself*', 'নিজেই *খুঁজে নিন*'),
        text: b(
          'The project has its own point on Google Maps, in Bongaon Union, Savar. The mouzas are Bongaon, Kumarkhuda, North Kaundia and South Kaundia.',
          'গুগল ম্যাপে প্রকল্পটি আলাদা করে দেখানো আছে: সাভারের বনগাঁও ইউনিয়নে। মৌজা বনগাঁও, কুমারখোদা, উত্তর কাউন্দিয়া ও দক্ষিণ কাউন্দিয়া।',
        ),
        image: kit.photo['town-riverside'],
        place: '23.8179509, 90.3114309',
        zoom: 13,
      },
      next(kit, 'today', 'town'),
    ],
  },

  /* ---------------- the site today ---------------- */
  {
    slug: 'site-today',
    title: b('The site today', 'সাইট এখন'),
    meta: {
      title: b('The site today: photos and films', 'সাইট এখন: ছবি ও ভিডিও'),
      description: b(
        'Photos and films from the land of Dhaka Western Valley: sand filling from the river, the first sand road and the raised ground.',
        'ঢাকা ওয়েস্টার্ন ভ্যালির জমির ছবি ও ভিডিও: নদীর বালু দিয়ে ভরাট, প্রথম বালুর রাস্তা ও উঁচু হওয়া জমি।',
      ),
    },
    layout: (kit) => {
      const p = (name: string, en: string, bn: string) => ({
        image: kit.photo[name],
        text: b(en, bn),
      })
      const f = (name: string, en: string, bn: string, tall = false) => ({
        film: `/film/${name}.mp4`,
        tall,
        text: b(en, bn),
      })
      return [
        {
          blockType: 'geStoneTop',
          heading: b('No model,\n*just the land*', 'মডেল নয়,\n*আসল জমি*'),
          text: b(
            'Sand, water, pipes and people. Nothing on this page is drawn or made up.',
            'বালু, পানি, পাইপ আর মানুষ। এই পাতার ছবি ও ভিডিওগুলো সাইট থেকে তোলা।',
          ),
          buttons: [visitButton],
          image: kit.photo['site-sunset'],
        },
        {
          blockType: 'geStoneGallery',
          heading: b('Look *closely*', 'কাছ থেকে *দেখুন*'),
          text: b('Click a picture to see it large.', 'বড় করে দেখতে ছবিতে ক্লিক করুন।'),
          photos: [
            f('site-walk', 'One minute around the land', 'এক মিনিটে জমি ঘুরে দেখা'),
            p('site-raised-wide', 'Raised land up to the horizon', 'দিগন্ত পর্যন্ত ভরাট জমি'),
            p('site-pour-field', 'River sand beside the rice', 'ধানখেতের পাশে নদীর বালু'),
            p('site-long-pipe', 'The pipe line at sunset', 'সূর্যাস্তে পাইপলাইন'),
            f('site-pour', 'River sand arrives', 'আসছে নদীর বালু', true),
            p('site-road-wide', 'The sand road at the entrance', 'ঢোকার মুখে বালুর রাস্তা'),
            p('site-team', 'On the raised land', 'ভরাট জমির ওপর'),
            p('site-pour-hill', 'Layer upon layer', 'স্তরের ওপর স্তর'),
            p('site-evening-pipe', 'Walking along the pipe', 'পাইপ ধরে হাঁটা'),
            f('site-blue-pipe', 'Water runs off, sand stays', 'পানি সরে যায়, বালু থেকে যায়'),
            p('site-sand-wall', 'A wall of fresh sand', 'নতুন বালুর দেয়াল'),
            p('site-way-in', 'The way in', 'ঢোকার পথ'),
            p('site-visitors', 'Visitors on the land', 'সাইটে দর্শনার্থী'),
            p('site-green-edge', 'Where the filling meets the fields', 'ভরাট যেখানে মাঠে মেশে'),
            f('site-mouth', 'The mouth of the pipe', 'পাইপের মুখ', true),
            p('site-evening-road', 'The sand road in the evening', 'সন্ধ্যায় বালুর রাস্তা'),
            p('site-pipe-walk', 'Checking the line', 'লাইন দেখে নেওয়া'),
            p('site-bamboo', 'The pipe rests on bamboo', 'বাঁশের খুঁটিতে পাইপ'),
            p('site-raised', 'Raised land, marked with poles', 'খুঁটি দিয়ে চিহ্নিত ভরাট জমি'),
            f('site-evening', 'Evening shift at the pipe', 'সন্ধ্যায় পাইপের কাজ'),
            p('site-pipe-people', 'Watching the sand come out', 'বালু পড়া দেখছেন সবাই'),
            p('site-pipe-mouth', 'Seen from above', 'ওপর থেকে'),
            p('site-evening-check', 'Before the sun goes down', 'সূর্য ডোবার আগে'),
            p('site-pipe-field', 'New ground beside the fields', 'মাঠের পাশে নতুন জমি'),
            p('site-sand-wall-far', 'Water finds its way out', 'পানি বেরিয়ে যাচ্ছে'),
            f('site-water', 'The edge of the filled land', 'ভরাট জমির কিনারা', true),
          ],
        },
        {
          blockType: 'geStoneSite',
          stepsHeading: b('How river sand *becomes a street*', 'নদীর বালু যেভাবে *রাস্তা হয়*'),
          steps: [
            {
              image: kit.photo['site-pour-field'],
              title: b('Sand comes by pipe', 'পাইপে আসে বালু'),
              text: b(
                'Sand and river water are pumped over the fields to the low land.',
                'মাঠের ওপর দিয়ে বালু আর নদীর পানি পাম্প করে আনা হয় নিচু জমিতে।',
              ),
            },
            {
              image: kit.photo['site-sand-wall'],
              title: b('The ground comes up', 'জমি উঁচু হয়'),
              text: b(
                'The water runs off and the sand stays, one layer over the other.',
                'পানি সরে যায়, বালু থেকে যায়। এক স্তরের ওপর জমে আরেক স্তর।',
              ),
            },
            {
              image: kit.photo['site-way-in'],
              title: b('Ways are marked', 'পথ চিহ্নিত হয়'),
              text: b(
                'The sand is levelled and poles show the lines.',
                'বালু সমান করে খুঁটি দিয়ে সীমানা দেখানো হয়।',
              ),
            },
            {
              image: kit.photo['idea-street'],
              title: b('Then the streets', 'এরপর রাস্তা'),
              text: b(
                'Roads, drains and plots come next. This picture is an idea of it, not a photo.',
                'এরপর রাস্তা, ড্রেন আর প্লট। এই ছবিটি ধারণামাত্র, তোলা ছবি নয়।',
              ),
            },
          ],
        },
        {
          blockType: 'geStoneList',
          look: 'rows',
          heading: b('On your visit,\n*look for this*', 'সাইটে গিয়ে\n*যা যা দেখবেন*'),
          text: b(
            'Take your time and take your own photos. Bring someone who knows about land.',
            'সময় নিয়ে দেখুন, নিজে ছবি তুলুন। জমি বোঝেন, এমন কাউকে সঙ্গে আনুন।',
          ),
          items: [
            {
              title: b('The place of your block', 'আপনার ব্লকের জায়গা'),
              text: b(
                'Ask us to walk with you to the spot on the plan.',
                'প্ল্যানে যেখানে আপনার ব্লক, ঠিক সেখানে নিয়ে যেতে বলুন।',
              ),
            },
            {
              title: b('The height of the ground', 'জমির উচ্চতা'),
              text: b(
                'Compare the filled land with the fields and the river beside it.',
                'ভরাট জমি পাশের মাঠ আর নদীর চেয়ে কত উঁচু, মিলিয়ে দেখুন।',
              ),
            },
            {
              title: b('The way there', 'যাওয়ার পথ'),
              text: b(
                'Which road do you use today, and which one is planned?',
                'এখন কোন রাস্তায় যেতে হয়, আর কোন রাস্তার পরিকল্পনা আছে?',
              ),
            },
            {
              title: b('The rainy season', 'বর্ষাকাল'),
              text: b(
                'Ask how high the water stood last year. If you can, come back in the monsoon.',
                'গত বছর পানি কত দূর উঠেছিল, জিজ্ঞেস করুন। পারলে বর্ষায় আরেকবার আসুন।',
              ),
            },
          ],
        },
        visit(kit),
      ]
    },
  },

  /* ---------------- how to buy ---------------- */
  {
    slug: 'how-to-buy',
    title: b('How to buy', 'কেনার নিয়ম'),
    meta: {
      title: b('How to buy: papers and five steps', 'কেনার নিয়ম: কাগজপত্র ও পাঁচ ধাপ'),
      description: b(
        'Which papers to check before you buy a plot in Dhaka Western Valley, what to bring for the booking and how it goes on to registration and mutation.',
        'ঢাকা ওয়েস্টার্ন ভ্যালিতে প্লট কেনার আগে কোন কাগজ দেখবেন, বুকিংয়ে কী আনবেন, তারপর রেজিস্ট্রি ও নামজারি কীভাবে হয়।',
      ),
    },
    layout: (kit) => [
      {
        blockType: 'geStoneTop',
        heading: b('Papers first,\n*money second*', 'আগে কাগজ,\n*পরে টাকা*'),
        text: b(
          'Land is bought once in a life. Here is what to read, what to bring and what happens next.',
          'জমি কেনা জীবনে একবারের সিদ্ধান্ত। কী পড়বেন, কী আনবেন, তারপর কী হবে, সব এখানে।',
        ),
        buttons: [
          { label: b('The five steps', 'পাঁচটি ধাপ'), url: '#steps', style: 'solid' },
          { label: b('Open the papers', 'কাগজপত্র দেখুন'), url: '#downloads', style: 'outline' },
        ],
        image: kit.photo['town-corner'],
      },
      {
        blockType: 'geStonePapers',
        heading: b('Ask for these,\n*then ask a lawyer*', 'এগুলো চেয়ে নিন,\n*উকিলকে দেখান*'),
        text: b(
          'You get copies from us. Let your own lawyer compare them with the records at the land office.',
          'আমাদের কাছ থেকে কপি নিন। নিজের আইনজীবীকে দিয়ে ভূমি অফিসের রেকর্ডের সঙ্গে মিলিয়ে দেখুন।',
        ),
        items: [
          {
            title: b('Records of rights', 'খতিয়ান ও পর্চা'),
            text: b(
              'CS, SA, RS and BS records with the plot (dag) numbers of the land under your block.',
              'আপনার ব্লকের জমির দাগ নম্বরসহ সিএস, এসএ, আরএস ও বিএস খতিয়ান।',
            ),
          },
          {
            title: b('Deeds of the company', 'কোম্পানির দলিল'),
            text: b(
              'How the land came from the earlier owners to the company, without a gap.',
              'আগের মালিকদের কাছ থেকে জমি কীভাবে কোম্পানির হলো, মাঝে কোনো ফাঁক ছাড়া।',
            ),
          },
          {
            title: b('Mutation and tax receipt', 'নামজারি ও খাজনার রসিদ'),
            text: b(
              'In the company’s name, with the receipt of the latest year.',
              'কোম্পানির নামে নামজারি এবং সর্বশেষ বছরের রসিদ।',
            ),
          },
          {
            title: b('Land use in the area plan', 'ড্যাপে জমির ব্যবহার'),
            text: b(
              'How the land is marked in the detailed area plan of RAJUK, and what that allows.',
              'রাজউকের ড্যাপে জমিটি কীভাবে চিহ্নিত, আর তাতে কী কী করা যায়।',
            ),
          },
          {
            title: b('Approvals', 'অনুমোদন'),
            text: b(
              'What RAJUK, the district office and the environment department have approved so far, with date and number.',
              'রাজউক, জেলা প্রশাসন ও পরিবেশ অধিদপ্তর এ পর্যন্ত কী অনুমোদন দিয়েছে, তারিখ ও নম্বরসহ।',
            ),
          },
          {
            title: b('Your agreement', 'আপনার চুক্তিপত্র'),
            text: b(
              'Block, road and plot number, size, full price, installments, handover date and what happens if one side is late.',
              'ব্লক, রাস্তা ও প্লট নম্বর, মাপ, পুরো দাম, কিস্তি, হস্তান্তরের তারিখ, আর কোনো পক্ষের দেরি হলে কী হবে।',
            ),
          },
        ],
        note: b(
          'The developer is registered with RAJUK: RAJUK/DC/REDMR-001262/24. This is the registration of the company, not the approval of a plot.',
          'ডেভেলপার প্রতিষ্ঠান রাজউকে নিবন্ধিত: RAJUK/DC/REDMR-001262/24। এটি কোম্পানির নিবন্ধন, প্লটের অনুমোদন নয়।',
        ),
        stepsHeading: b('Five steps *to your name*', 'আপনার নামে জমি, *পাঁচ ধাপে*'),
        steps: [
          {
            title: b('Visit', 'দেখা'),
            text: b(
              'We drive you to the land. You choose a block and a plot on the plan.',
              'আমরা গাড়িতে সাইটে নিয়ে যাব। প্ল্যান দেখে ব্লক ও প্লট বাছবেন।',
            ),
          },
          {
            title: b('Check', 'যাচাই'),
            text: b(
              'You take the copies to your lawyer. There is no rush.',
              'কাগজের কপি নিয়ে আইনজীবীকে দেখান। তাড়া নেই।',
            ),
          },
          {
            title: b('Book', 'বুকিং'),
            text: b(
              'Fill in the form. Bring two photos, a copy of your ID card and ৳ 20,000 per katha.',
              'ফরম পূরণ করুন। সঙ্গে আনুন ২ কপি ছবি, জাতীয় পরিচয়পত্রের কপি ও প্রতি কাঠা ২০,০০০ টাকা।',
            ),
          },
          {
            title: b('Pay', 'পরিশোধ'),
            text: b(
              'Down payment, then 36, 60 or 84 installments. Keep every receipt.',
              'ডাউন পেমেন্ট, তারপর ৩৬, ৬০ বা ৮৪ কিস্তি। প্রতিটি রসিদ রেখে দিন।',
            ),
          },
          {
            title: b('Register', 'রেজিস্ট্রি'),
            text: b(
              'Possible from 60% paid. Then mutation puts the land in your name.',
              '৬০% শোধ হলেই করা যায়। তারপর নামজারি করে জমি আপনার নামে।',
            ),
          },
        ],
      },
      {
        blockType: 'geStoneFiles',
        heading: b('Open them *here*', 'এখানেই *খুলে দেখুন*'),
        text: b(
          'Papers about your own plot come from the sales office, because they belong to one block and not to the whole project.',
          'আপনার প্লটের কাগজ পাবেন সেলস অফিসে, কারণ সেগুলো একেকটি ব্লকের, পুরো প্রকল্পের নয়।',
        ),
        items: [
          {
            image: kit.photo['master-plan'],
            title: b('Master plan', 'মাস্টারপ্ল্যান'),
            text: b(
              'Drawing of 17 March 2024 with blocks, roads and plot numbers.',
              '১৭ মার্চ ২০২৪-এর নকশা: ব্লক, রাস্তা ও প্লট নম্বর।',
            ),
          },
          {
            image: kit.photo['paper-bridge-letter'],
            title: b('RAJUK letter about the bridge', 'সেতু নিয়ে রাজউকের চিঠি'),
            text: b(
              'No objection to the Kaundia bridge, with conditions. It is about the bridge, not about plots.',
              'শর্তসাপেক্ষে কাউন্দিয়া সেতুতে অনাপত্তি। চিঠিটি সেতু নিয়ে, প্লট নিয়ে নয়।',
            ),
          },
        ],
      },
      {
        blockType: 'geStoneStory',
        side: 'left',
        heading: b('You live\n*abroad?*', 'বিদেশে\n*থাকেন?*'),
        text: b(
          'Choose on the plan, see the site by video call and let someone you trust sign for you with a power of attorney. Our guide explains the way step by step.',
          'প্ল্যান দেখে প্লট বাছুন, ভিডিও কলে সাইট দেখুন, আর বিশ্বস্ত কাউকে পাওয়ার অব অ্যাটর্নি দিয়ে সই করতে দিন। ধাপগুলো আমাদের গাইডে লেখা আছে।',
        ),
        image: kit.photo['town-riverside'],
        link: {
          label: b('Buying from abroad', 'বিদেশ থেকে কেনা'),
          url: '/blog/buying-a-plot-from-abroad',
        },
      },
      visit(kit),
    ],
  },

  /* ---------------- about ---------------- */
  {
    slug: 'about',
    title: b('About us', 'আমাদের সম্পর্কে'),
    meta: {
      title: b('About us: Goldeneye Consortium Ltd.', 'আমাদের সম্পর্কে: গোল্ডেনআই কনসোর্টিয়াম লিমিটেড'),
      description: b(
        'Dhaka Western Valley is a project of Goldeneye Consortium Ltd. (GCL). Who we are, what we do for buyers and where our offices are.',
        'ঢাকা ওয়েস্টার্ন ভ্যালি গোল্ডেনআই কনসোর্টিয়াম লিমিটেডের (জিসিএল) প্রকল্প। আমরা কারা, ক্রেতাদের জন্য কী করি, অফিস কোথায়।',
      ),
    },
    layout: (kit) => [
      {
        blockType: 'geStoneTop',
        heading: b('The people\n*behind the plan*', 'নকশার পেছনের\n*মানুষেরা*'),
        text: b(
          'Dhaka Western Valley is a project of Goldeneye Consortium Ltd., in short GCL.',
          'ঢাকা ওয়েস্টার্ন ভ্যালি গোল্ডেনআই কনসোর্টিয়াম লিমিটেডের, সংক্ষেপে জিসিএলের একটি প্রকল্প।',
        ),
        image: kit.photo['town-civic'],
      },
      {
        blockType: 'geStoneStory',
        heading: b('Dhaka needs\n*room to breathe.*', 'ঢাকার দরকার\n*একটু খোলা জায়গা।*'),
        text: b(
          'Mirpur is full. Across the river there is still space, and a chance to do it in the right order: first the plan, then the ground, then roads and drains, and only then houses.\n\nThat order is slower than selling fields. It is also the reason why schools, water and parks have their place before the first family moves in.',
          'মিরপুরে আর জায়গা নেই। নদীর ওপারে আছে, আছে ঠিক নিয়মে এগোনোর সুযোগও: আগে নকশা, তারপর জমি ভরাট, তারপর রাস্তা ও ড্রেন, সবশেষে বাড়ি।\n\nমাঠ কেটে প্লট বেচার চেয়ে এ পথে সময় বেশি লাগে। কিন্তু এ জন্যই প্রথম পরিবার আসার আগেই ঠিক হয়ে আছে স্কুল, পানি আর পার্কের জায়গা।',
        ),
        image: kit.photo['site-team'],
        caption: b('On the site', 'সাইটে'),
      },
      {
        blockType: 'geStonePeople',
        items: [
          {
            image: kit.photo['daud-ibrahim'],
            name: b('Md. Daud Ibrahim', 'মো. দাউদ ইব্রাহিম'),
            role: b('Director, Goldeneye Consortium Ltd.', 'পরিচালক, গোল্ডেনআই কনসোর্টিয়াম লিমিটেড'),
            text: b(
              'In front of the master plan that hangs in our office. Come by and look at it with us.',
              'পেছনে অফিসের দেয়ালে টানানো মাস্টারপ্ল্যান। আসুন, একসঙ্গে দেখি।',
            ),
          },
        ],
      },
      {
        blockType: 'geStoneList',
        look: 'columns',
        heading: b('What we do\n*for buyers*', 'ক্রেতার জন্য\n*আমরা যা করি*'),
        items: [
          {
            title: b('Residential plots', 'আবাসিক প্লট'),
            text: b('From 3 katha to 1 bigha, in both phases', '৩ কাঠা থেকে ১ বিঘা, দুই ফেজেই'),
          },
          {
            title: b('Commercial plots', 'বাণিজ্যিক প্লট'),
            text: b('In the commercial circle and on the corners', 'বাণিজ্যিক বৃত্তে ও ব্লকের মোড়ে'),
          },
          {
            title: b('Duplex and condominium zones', 'ডুপ্লেক্স ও কন্ডোমিনিয়াম জোন'),
            text: b('Kept apart from the normal blocks', 'সাধারণ ব্লক থেকে আলাদা রাখা'),
          },
          {
            title: b('Installments', 'কিস্তি'),
            text: b('36, 60 or 84 months', '৩৬, ৬০ বা ৮৪ মাসে'),
          },
          {
            title: b('Help with papers', 'কাগজপত্রে সহায়তা'),
            text: b(
              'Copies for your lawyer, registration and mutation',
              'আইনজীবীর জন্য কপি, রেজিস্ট্রি ও নামজারি',
            ),
          },
          {
            title: b('Free site visit', 'বিনা খরচে সাইট ভিজিট'),
            text: b('In our car, with your family', 'আমাদের গাড়িতে, পরিবার নিয়ে'),
          },
        ],
        link: {
          label: b('Website of the company', 'কোম্পানির ওয়েবসাইট'),
          url: 'https://gcl-property.vercel.app',
        },
      },
      offices(b('Two offices\n*in Dhaka*', 'ঢাকায়\n*দুটি অফিস*')),
      next(kit, 'today', 'buy'),
    ],
  },

  /* ---------------- questions ---------------- */
  {
    slug: 'questions',
    title: b('Questions', 'প্রশ্ন ও উত্তর'),
    meta: {
      title: b('Questions and answers', 'প্রশ্ন ও উত্তর'),
      description: b(
        'Answers about Dhaka Western Valley: place and roads, sizes and building, papers and approval, payment and registration.',
        'ঢাকা ওয়েস্টার্ন ভ্যালি নিয়ে প্রশ্নের উত্তর: অবস্থান ও রাস্তা, মাপ ও নির্মাণ, কাগজ ও অনুমোদন, টাকা ও রেজিস্ট্রি।',
      ),
    },
    layout: (kit) => [
      {
        blockType: 'geStoneTop',
        heading: b('Ask *anything*', 'যা জানতে চান, *জিজ্ঞেস করুন*'),
        text: b(
          'Short answers to the questions we hear most. For the rest, call us.',
          'সবচেয়ে বেশি শোনা প্রশ্নগুলোর ছোট উত্তর। বাকিটা ফোনে।',
        ),
        buttons: [
          {
            label: b('Call 01324 736 400', 'ফোন করুন ০১৩২৪ ৭৩৬ ৪০০'),
            url: 'tel:01324736400',
            style: 'solid',
          },
        ],
      },
      {
        blockType: 'geAccordion',
        heading: b('Place *and road*', 'অবস্থান *ও রাস্তা*'),
        items: [
          {
            title: b('How do I get there today?', 'এখন কীভাবে যাওয়া যায়?'),
            text: b(
              'By road over Amin Bazar and Savar, or by boat from the Mirpur side. On a site visit our car takes you there.',
              'আমিনবাজার ও সাভার হয়ে গাড়িতে, নয়তো মিরপুর থেকে নৌকায়। সাইট ভিজিটে আমাদের গাড়িই নিয়ে যাবে।',
            ),
          },
          {
            title: b('Is the bridge being built?', 'সেতুর কাজ কি চলছে?'),
            text: b(
              'It is a project of LGED. RAJUK has written that it has no objection, under conditions. We do not know the opening date and will not promise one.',
              'এটি এলজিইডির প্রকল্প। শর্তসাপেক্ষে রাজউক অনাপত্তির চিঠি দিয়েছে। কবে চালু হবে আমরা জানি না, তাই কোনো তারিখের কথা দিচ্ছি না।',
            ),
          },
          {
            title: b('How wide are the roads?', 'রাস্তা কত চওড়া?'),
            text: b(
              'Main roads are 80 and 100 feet, roads inside the blocks 30 to 80 feet. The width stands on every road of the master plan.',
              'প্রধান সড়ক ৮০ ও ১০০ ফুট, ব্লকের ভেতরের রাস্তা ৩০ থেকে ৮০ ফুট। মাস্টারপ্ল্যানে প্রতিটি রাস্তার গায়ে মাপ লেখা আছে।',
            ),
          },
          {
            title: b('Does the land go under water in the monsoon?', 'বর্ষায় কি জমি ডুবে যায়?'),
            text: b(
              'Low land at the Turag does flood, that is why it is being filled with sand. Ask for the height of your block, and look at it in the rainy season too.',
              'তুরাগের পাড়ের নিচু জমিতে বর্ষায় পানি ওঠে, সে জন্যই বালু দিয়ে ভরাট চলছে। আপনার ব্লক কতটা উঁচু হবে জেনে নিন, বর্ষাতেও একবার দেখে যান।',
            ),
          },
        ],
      },
      {
        blockType: 'geAccordion',
        heading: b('Plot *and house*', 'প্লট *ও বাড়ি*'),
        items: [
          {
            title: b('Which sizes can I buy?', 'কোন কোন মাপের প্লট আছে?'),
            text: b(
              'The plan shows 3, 5, 6, 7.5 and 10 katha and 1 bigha (20 katha). Duplex plots have 5 katha.',
              'নকশায় আছে ৩, ৫, ৬, ৭.৫ ও ১০ কাঠা এবং ১ বিঘা (২০ কাঠা)। ডুপ্লেক্স প্লট ৫ কাঠার।',
            ),
          },
          {
            title: b('When can I build?', 'কবে বাড়ি করতে পারব?'),
            text: b(
              'After handover of your plot and with a building permit. For the first 200 plots of Phase 2 the aim is 2028. Let the date for your plot be written in the agreement.',
              'প্লট বুঝে পাওয়ার পর, নির্মাণের অনুমতি নিয়ে। ফেজ ২-এর প্রথম ২০০ প্লটের লক্ষ্য ২০২৮। আপনার প্লটের তারিখ চুক্তিপত্রে লিখিয়ে নিন।',
            ),
          },
          {
            title: b('Is filled land strong enough for a house?', 'ভরাট জমিতে কি বাড়ি করা নিরাপদ?'),
            text: b(
              'Sand has to settle first, and every building needs a soil test and the right foundation. Your engineer decides that for your plot.',
              'আগে বালু বসতে দিতে হয়। আর যেকোনো ভবনের আগে মাটি পরীক্ষা ও ঠিকঠাক ভিত্তি দরকার। আপনার প্লটে কী লাগবে, তা ঠিক করবেন ইঞ্জিনিয়ার।',
            ),
          },
          {
            title: b('Can I sell my plot later?', 'পরে কি প্লট বিক্রি করা যাবে?'),
            text: b(
              'After registration the land is yours. Before that, a transfer needs the consent of the company; ask for the rule and the fee.',
              'রেজিস্ট্রির পর জমি আপনার। তার আগে হস্তান্তরে কোম্পানির সম্মতি লাগে; নিয়ম ও ফি জেনে নিন।',
            ),
          },
        ],
      },
      {
        blockType: 'geAccordion',
        heading: b('Papers *and money*', 'কাগজ *ও টাকা*'),
        items: [
          {
            title: b('Is the project approved by RAJUK?', 'প্রকল্পটি কি রাজউক অনুমোদিত?'),
            text: b(
              'The company is registered with RAJUK as a developer. That is not the approval of the project. Ask the sales office which approvals exist today and look at them on paper.',
              'ডেভেলপার হিসেবে কোম্পানিটি রাজউকে নিবন্ধিত। এটি প্রকল্পের অনুমোদন নয়। আজ পর্যন্ত কোন কোন অনুমোদন আছে, সেলস অফিসে জেনে কাগজে দেখে নিন।',
            ),
          },
          {
            title: b('What do I bring for the booking?', 'বুকিং দিতে কী কী লাগে?'),
            text: b(
              'Two photos, a copy of your national ID card and the booking money of ৳ 20,000 per katha.',
              '২ কপি ছবি, জাতীয় পরিচয়পত্রের কপি আর বুকিং মানি, প্রতি কাঠা ২০,০০০ টাকা।',
            ),
          },
          {
            title: b('When do I get the deed?', 'দলিল কবে পাব?'),
            text: b(
              'Registration can start when 60% of the price is paid. The rest can follow within 24 months.',
              'দামের ৬০% শোধ হলে রেজিস্ট্রি শুরু করা যায়। বাকিটা ২৪ মাসের মধ্যে।',
            ),
          },
          {
            title: b('What if I change my mind?', 'মত বদলালে কী হবে?'),
            text: b(
              'That depends on your agreement. Read the part about cancelling and refund before you sign, and ask us to explain it.',
              'তা নির্ভর করে চুক্তিপত্রের ওপর। সই করার আগে বাতিল ও টাকা ফেরতের অংশটি পড়ে নিন, বুঝিয়ে দিতে বলুন।',
            ),
          },
        ],
      },
      {
        blockType: 'geStoneVisit',
        heading: b('Your question\n*is not here?*', 'আপনার প্রশ্নটি\n*এখানে নেই?*'),
        text: b(
          'Write to us. We answer by phone or email.',
          'লিখে পাঠান। ফোনে বা ইমেইলে উত্তর দেব।',
        ),
        form: kit.forms.message,
        phone: PHONE,
        look: 'plain',
        thanks: b(
          'We have your message and will answer soon.',
          'আপনার বার্তা পেয়েছি, শিগগিরই উত্তর দেব।',
        ),
      },
    ],
  },

  /* ---------------- careers ---------------- */
  {
    slug: 'careers',
    title: b('Careers', 'ক্যারিয়ার'),
    meta: {
      title: b('Careers: work with us', 'ক্যারিয়ার: আমাদের সঙ্গে কাজ'),
      description: b(
        'Work on a new town near Dhaka. Tell Goldeneye Consortium Ltd. what you do and we call you when a post fits.',
        'ঢাকার কাছে নতুন এক শহর গড়ার কাজে যোগ দিন। আপনি কী কাজ করেন জানান, মানানসই পদ হলে ফোন করব।',
      ),
    },
    layout: (kit) => [
      {
        blockType: 'geStoneTop',
        heading: b('Help us build\n*a town*', 'শহর গড়ার কাজে\n*আসুন*'),
        text: b(
          'Not many people can say: that street was my work.',
          '“ওই রাস্তাটা আমার কাজ” এ কথা বলার সুযোগ কজনের হয়?',
        ),
        buttons: [
          { label: b('Send your details', 'আপনার তথ্য পাঠান'), url: '#visit', style: 'solid' },
        ],
        image: kit.photo['site-long-pipe'],
      },
      {
        blockType: 'geStoneList',
        look: 'rows',
        heading: b('Work there\n*is plenty of*', 'কাজের\n*অভাব নেই*'),
        text: b(
          'These are the fields we work in. Posts open and close, so send your details even if you see none today.',
          'এসব ক্ষেত্রে আমরা কাজ করি। পদ খালি হয়, আবার পূরণও হয়; আজ না থাকলেও তথ্য পাঠিয়ে রাখুন।',
        ),
        items: [
          {
            title: b('Sales and customer care', 'বিক্রয় ও গ্রাহকসেবা'),
            text: b(
              'You show people the land and answer honestly.',
              'মানুষকে জমি দেখাবেন, সৎভাবে উত্তর দেবেন।',
            ),
          },
          {
            title: b('Site and engineering', 'সাইট ও প্রকৌশল'),
            text: b('Filling, survey, roads and drains.', 'ভরাট, জরিপ, রাস্তা ও ড্রেন।'),
          },
          {
            title: b('Land and legal', 'ভূমি ও আইন'),
            text: b(
              'Records, deeds, registration and mutation.',
              'খতিয়ান, দলিল, রেজিস্ট্রি ও নামজারি।',
            ),
          },
          {
            title: b('Office and accounts', 'অফিস ও হিসাব'),
            text: b('Installments, receipts and good order.', 'কিস্তি, রসিদ আর গোছানো কাজ।'),
          },
        ],
        note: b(
          'We never ask for money for a job. If somebody does so in our name, please call us.',
          'চাকরির জন্য আমরা কখনো টাকা চাই না। আমাদের নামে কেউ চাইলে দয়া করে ফোন করে জানান।',
        ),
      },
      {
        blockType: 'geStoneVisit',
        heading: b('Tell us\n*what you do.*', 'আপনি কী\n*কাজ করেন?*'),
        text: b(
          'A few lines are enough. We ask for your CV when a post fits you.',
          'কয়েক লাইন লিখলেই হবে। মানানসই পদ হলে সিভি চেয়ে নেব।',
        ),
        form: kit.forms.job,
        look: 'plain',
        thanks: b(
          'We keep your details and call you when a post fits.',
          'তথ্য রেখে দিলাম, মানানসই পদ হলে ফোন করব।',
        ),
      },
    ],
  },

  /* ---------------- contact ---------------- */
  {
    slug: 'contact',
    title: b('Contact', 'যোগাযোগ'),
    meta: {
      title: b('Contact: offices, phone, site visit', 'যোগাযোগ: অফিস, ফোন, সাইট ভিজিট'),
      description: b(
        'Phone, email and offices of Dhaka Western Valley in Gulshan and Malibagh. Ask for a free visit to the land.',
        'ঢাকা ওয়েস্টার্ন ভ্যালির ফোন, ইমেইল এবং গুলশান ও মালিবাগ অফিস। বিনা খরচে সাইট দেখতে চাইলে জানান।',
      ),
    },
    layout: (kit) => [
      {
        blockType: 'geStoneTop',
        heading: b('Call, write\nor *come by*', 'ফোন করুন, লিখুন,\n*চলে আসুন*'),
        text: b(
          'Our sales office answers questions about plots, prices and papers.',
          'প্লট, দাম ও কাগজপত্র নিয়ে উত্তর দেবে আমাদের সেলস অফিস।',
        ),
        buttons: [
          {
            label: b('Call 01324 736 400', 'ফোন করুন ০১৩২৪ ৭৩৬ ৪০০'),
            url: 'tel:01324736400',
            style: 'solid',
          },
          { label: b('Ask for a visit', 'সাইট দেখতে চাই'), url: '#visit', style: 'outline' },
        ],
        image: kit.photo['town-evening'],
      },
      offices(b('Our *offices*', 'আমাদের *অফিস*')),
      {
        ...visit(
          kit,
          b('Free visit\n*to the land*', 'বিনা খরচে\n*সাইট ভিজিট*'),
          b(
            'Choose a day and bring your family. We call you to agree on the time and the place where our car picks you up.',
            'একটি দিন বেছে নিন, পরিবার নিয়ে আসুন। কখন, কোথা থেকে গাড়িতে তুলব, ফোনে ঠিক করব।',
          ),
        ),
        look: 'plain',
      },
    ],
  },

  /* ---------------- privacy and terms ---------------- */
  {
    slug: 'privacy-policy',
    title: b('Privacy', 'গোপনীয়তা'),
    meta: {
      title: b('Privacy', 'গোপনীয়তা'),
      description: b(
        'What this website does with your name and phone number.',
        'এই ওয়েবসাইট আপনার নাম ও ফোন নম্বর দিয়ে কী করে।',
      ),
    },
    layout: () => [
      {
        blockType: 'geStoneTop',
        heading: b('Your data', 'আপনার তথ্য'),
        text: b('In plain words.', 'সহজ কথায়।'),
      },
      {
        blockType: 'geText',
        content: richBoth(
          `## What we ask for
When you send a form we get what you wrote in it: your name, phone number, email if you give it, the plot size you think of and your message.

## What we use it for
We use it to call you back, to agree on a site visit, to answer your question or to look at your job request. We do not sell it and we do not give it to other companies for advertising.

## Who can see it
Only people of our sales and office team who need it for their work, and the companies that run this website’s servers for us.

## How long we keep it
As long as we are in touch with you, and after that as long as the law asks for it. When you want us to delete your details, call or write to us.

## Cookies and other services
The website stores your language, so that you see the same language on your next visit. The map of Google loads only after you press the button for it; then the rules of Google apply.

## Your questions
Write to [info@dhakawesternvalleybd.com](mailto:info@dhakawesternvalleybd.com) or call 01324 736 400.`,
          `## আমরা কী তথ্য নিই
ফরম পাঠালে আপনি যা লেখেন তা আমরা পাই: নাম, ফোন নম্বর, দিলে ইমেইল, কোন মাপের প্লট ভাবছেন আর আপনার বার্তা।

## কী কাজে লাগে
আপনাকে ফোন করতে, সাইট ভিজিট ঠিক করতে, প্রশ্নের উত্তর দিতে বা চাকরির আবেদন দেখতে। আমরা এই তথ্য বিক্রি করি না, বিজ্ঞাপনের জন্য অন্য কোম্পানিকেও দিই না।

## কে দেখতে পায়
কাজের জন্য যাদের দরকার, শুধু আমাদের সেলস ও অফিসের সেই কর্মীরা, আর যেসব প্রতিষ্ঠান আমাদের হয়ে ওয়েবসাইটের সার্ভার চালায়।

## কত দিন রাখি
যত দিন আপনার সঙ্গে যোগাযোগ থাকে, আর তারপর আইনে যত দিন রাখতে বলে। তথ্য মুছে ফেলতে চাইলে ফোন করুন বা লিখুন।

## কুকি ও অন্য সেবা
আপনি কোন ভাষায় পড়ছেন, ওয়েবসাইট তা মনে রাখে, যাতে পরের বার একই ভাষা পান। গুগল ম্যাপ চালু হয় শুধু বোতাম চাপলে; তখন গুগলের নিয়ম প্রযোজ্য।

## প্রশ্ন থাকলে
লিখুন [info@dhakawesternvalleybd.com](mailto:info@dhakawesternvalleybd.com) ঠিকানায়, অথবা ফোন করুন ০১৩২৪ ৭৩৬ ৪০০ নম্বরে।`,
        ),
      },
    ],
  },
  {
    slug: 'terms',
    title: b('Terms of use', 'ব্যবহারের শর্ত'),
    meta: {
      title: b('Terms of use', 'ব্যবহারের শর্ত'),
      description: b(
        'What the prices, pictures and plans on this website mean.',
        'এই ওয়েবসাইটের দাম, ছবি ও নকশার মানে কী।',
      ),
    },
    layout: () => [
      {
        blockType: 'geStoneTop',
        heading: b('Fair *and clear*', 'স্পষ্ট *কথা*'),
        text: b('How to read this website.', 'এই ওয়েবসাইট কীভাবে পড়বেন।'),
      },
      {
        blockType: 'geText',
        content: richBoth(
          `## Prices
Prices on this website are the price list of July 2026. The company can change them. An offer is only binding when it is written and signed.

## The calculator
It divides the price into equal parts and shows about what you would pay each month. Registration costs, taxes and connection costs are not included.

## Pictures
Photos and films from the site show the land on the day they were taken. The 3D town, the bridge film and idea pictures show how it could look. Finished roads, buildings and planting can be different.

## Plan and dates
The master plan has the date 17 March 2024. Details can change when the authorities or the work on the land ask for it. Dates are aims; your agreement holds the date that counts for you.

## Your agreement
Nothing on this website replaces the agreement between you and the company. Read it with a lawyer before you sign.

## Texts and pictures
They belong to Goldeneye Consortium Ltd. or are used with permission. Please ask before you use them somewhere else.`,
          `## দাম
এই ওয়েবসাইটের দাম জুলাই ২০২৬-এর মূল্যতালিকা থেকে নেওয়া। কোম্পানি দাম বদলাতে পারে। লিখিত ও স্বাক্ষরিত প্রস্তাবই শুধু কার্যকর।

## কিস্তির হিসাব
দামকে সমান ভাগ করে মাসে মোটামুটি কত পড়বে তা দেখায়। রেজিস্ট্রি, কর ও সংযোগের খরচ এতে ধরা নেই।

## ছবি
সাইটের ছবি ও ভিডিওতে জমির সেই দিনের অবস্থা দেখা যায়, যেদিন তা তোলা। থ্রিডি শহর, সেতুর ভিডিও ও ধারণাচিত্র দেখায় জায়গাটি কেমন হতে পারে। তৈরি রাস্তা, ভবন ও গাছপালা অন্য রকম হতে পারে।

## নকশা ও তারিখ
মাস্টারপ্ল্যানটি ১৭ মার্চ ২০২৪-এর। কর্তৃপক্ষের নির্দেশে বা কাজের প্রয়োজনে খুঁটিনাটি বদলাতে পারে। তারিখগুলো লক্ষ্যমাত্রা; আপনার জন্য যে তারিখ প্রযোজ্য, তা চুক্তিপত্রে থাকবে।

## আপনার চুক্তিপত্র
এই ওয়েবসাইটের কোনো কথা আপনার ও কোম্পানির চুক্তির বিকল্প নয়। সই করার আগে আইনজীবীকে নিয়ে পড়ুন।

## লেখা ও ছবি
এগুলো গোল্ডেনআই কনসোর্টিয়াম লিমিটেডের, অথবা অনুমতি নিয়ে ব্যবহার করা। অন্য কোথাও ব্যবহারের আগে জেনে নিন।`,
        ),
      },
    ],
  },
]

function offices(heading: Both) {
  return {
    blockType: 'geStoneOffices',
    heading,
    text: b(
      'Call before you come, then the right person has time for you.',
      'আসার আগে একবার ফোন করুন, তাহলে ঠিক মানুষটি আপনার জন্য সময় রাখবেন।',
    ),
    items: [
      { name: b('Sales office', 'সেলস অফিস'), address: OFFICES.sales, phone: PHONE, email: EMAIL },
      {
        name: b('Head office', 'প্রধান কার্যালয়'),
        address: OFFICES.head,
        phone: '02-222 229663',
        email: '',
      },
    ],
  }
}
