/**
 * Pushpodhara: demo Home page (slug "home" = the website's "/") made of the reusable page
 * blocks, plus the "Site visit request" form. Text from the approved land home design
 * (project-sources/land-western-valley-home in the GCL folder).
 */
import { DEMO_TOUR_LAND, img, l } from './seed-data'

type Ids = { greenValley: number; lakeView: number; riverside: number }

export const VISIT_FORM_TITLE = 'Site visit request'

/** Enquiry form of the home page ("Book a site visit"): staff call the visitor back. */
export const visitForm = {
  title: VISIT_FORM_TITLE,
  submitButtonLabel: 'Confirm my visit',
  confirmation: 'Thank you — we will call you within 2 hours to confirm.',
  fields: [
    { blockType: 'text', name: 'name', label: 'Full name', required: true, width: 50 },
    { blockType: 'text', name: 'phone', label: 'Phone', required: true, width: 50 },
    { blockType: 'email', name: 'email', label: 'Email (optional)', required: false, width: 50 },
    { blockType: 'text', name: 'property', label: 'Project', required: false, width: 50 },
    {
      blockType: 'select',
      name: 'visitType',
      label: 'Visit type',
      required: false,
      width: 100,
      options: [
        { label: 'Site visit (Free pickup in Dhaka)', value: 'Site visit' },
        { label: 'Video tour (Live on WhatsApp)', value: 'Video tour' },
      ],
    },
    { blockType: 'text', name: 'date', label: 'Date', required: false, width: 100 },
    {
      blockType: 'select',
      name: 'time',
      label: 'Time',
      required: false,
      width: 100,
      options: ['10:00 am', '11:30 am', '2:00 pm', '3:30 pm', '5:00 pm'].map((t) => ({
        label: t,
        value: t,
      })),
    },
    {
      blockType: 'checkbox',
      name: 'consent',
      label: 'I agree to be contacted by Dhaka Western Valley about this visit by phone or WhatsApp.',
      required: true,
      defaultValue: false,
      width: 100,
    },
  ],
}

const pairs = (rows: string[][]) =>
  rows.map(([t, tb, x, xb]) => ({ title: l(t, tb), text: l(x, xb) }))

export const homePage = (ids: Ids, _visitFormId: number | null) => ({
  title: 'Home',
  slug: 'home',
  hero: { type: 'none' },
  meta: {
    title: 'Dhaka Western Valley — Land that grows with Dhaka | Plots at Hemayetpur, Savar',
    description:
      'Dhaka Western Valley: a planned town of residential plots at Hemayetpur, Savar — wide roads, clean papers, a live plot map and up to 48 months of installments.',
  },
  // Pushpodhara: same order as the approved land home design
  layout: [
    {
      blockType: 'geHomeHero',
      image: img('aerial'),
      eyebrow: l('Hemayetpur, Savar · west of Dhaka', 'হেমায়েতপুর, সাভার · ঢাকার পশ্চিমে'),
      heading: l('Land that grows with *Dhaka.*', 'ঢাকার সাথে বেড়ে ওঠা *জমি।*'),
      text: l(
        'A 350-bigha planned town of residential plots on the Dhaka–Aricha side. Wide roads, clear papers and a live plot map — choose your exact plot online.',
        'ঢাকা–আরিচা সড়কের পাশে ৩৫০ বিঘার পরিকল্পিত আবাসিক প্লটের শহর। চওড়া রাস্তা, পরিষ্কার কাগজ আর লাইভ প্লট ম্যাপ — অনলাইনেই বেছে নিন আপনার প্লট।',
      ),
      buttons: [
        {
          label: l('See available plots', 'খালি প্লট দেখুন'),
          url: '/projects',
          style: 'gold',
        },
        {
          label: l('Start the site tour', 'সাইট ট্যুর শুরু করুন'),
          url: '#site-tour',
          style: 'outline',
        },
      ],
      showSearch: false, // owner: search hidden on the home page for now
      locations: [
        ['Phase 1 — North Valley', 'ফেজ ১ — নর্থ ভ্যালি'],
        ['Phase 2 — Lakeside', 'ফেজ ২ — লেকসাইড'],
        ['Phase 3 — Hillview', 'ফেজ ৩ — হিলভিউ'],
      ].map(([en, bn]) => ({ label: l(en, bn) })),
      budgets: (
        [
          ['Up to ৳30 Lakh', '৳৩০ লাখ পর্যন্ত', 3_000_000],
          ['Up to ৳50 Lakh', '৳৫০ লাখ পর্যন্ত', 5_000_000],
          ['Up to ৳1 Crore', '৳১ কোটি পর্যন্ত', 10_000_000],
        ] as [string, string, number][]
      ).map(([en, bn, max]) => ({ label: l(en, bn), max })),
      searchLabel: l('Search', 'খুঁজুন'),
      featured: ids.greenValley,
      featuredLabel: l('Now selling · Phase 1', 'এখন বিক্রি চলছে · ফেজ ১'),
      featuredNote: l(
        'Hemayetpur, Savar · 60 ft boulevard',
        'হেমায়েতপুর, সাভার · ৬০ ফুট বুলেভার্ড',
      ),
    },
    {
      blockType: 'geStats',
      style: 'dark',
      items: [
        ['350', '৩৫০', '', 'Bigha of planned land', 'বিঘা পরিকল্পিত জমি'],
        ['1,200', '১,২০০', '', 'Residential plots', 'আবাসিক প্লট'],
        ['60', '৬০', ' ft', 'Main boulevard', 'প্রধান বুলেভার্ড'],
        ['25', '২৫', ' min', 'From Gabtoli', 'গাবতলী থেকে'],
        ['3', '৩', '', 'Phases · 2 open now', 'ফেজ · ২টি এখন চালু'],
      ].map(([v, vb, s, t, tb]) => ({
        value: l(v, vb),
        // Western Valley: Bangla units
        suffix: l(s, s === ' ft' ? ' ফুট' : s === ' min' ? ' মিনিট' : s),
        label: l(t, tb),
      })),
    },
    {
      blockType: 'geProjects',
      eyebrow: l('Phases & plots', 'ফেজ ও প্লট'),
      heading: l('Three ways into the *valley.*', 'ভ্যালিতে আসার *তিনটি* পথ।'),
      link: { label: l('See all plots', 'সব প্লট দেখুন'), url: '/projects' },
      properties: [ids.greenValley, ids.lakeView, ids.riverside], // the three main projects
      count: 6,
      showTypeFilter: false,
    },
    {
      blockType: 'geEmi',
      mode: 'installment',
      eyebrow: l('Price & payment', 'দাম ও পরিশোধ'),
      heading: l('Start with just *3 katha.*', 'শুরু করুন মাত্র *৩ কাঠা* দিয়ে।'),
      text: l(
        'Choose the size you want and see the full price, the down payment and the monthly installment — before you call anyone.',
        'যে মাপ চান বেছে নিন, দেখুন মোট দাম, ডাউন পেমেন্ট ও মাসিক কিস্তি — কাউকে ফোন করার আগেই।',
      ),
      points: [
        ['10% booking money, 20% down payment', '১০% বুকিং মানি, ২০% ডাউন পেমেন্ট'],
        ['Up to 48 months, no interest from us', '৪৮ মাস পর্যন্ত, আমাদের কোনো সুদ নেই'],
        ['Registry the month you finish paying', 'পরিশোধ শেষের মাসেই রেজিস্ট্রি'],
        ['Fixed price per katha, written in the deed', 'কাঠাপ্রতি নির্দিষ্ট দাম, দলিলে লেখা'],
      ].map(([en, bn]) => ({ text: l(en, bn) })),
      perKatha: 950_000,
      katha: 5,
      months: 48,
      bookingPercent: 10,
      minKatha: 3,
      maxKatha: 20,
      price: 4_750_000,
      down: 20,
      years: 10,
      rate: 10,
      note: l(
        'Indicative only — Phase 1 price per katha. Your price sheet has the exact plot price.',
        'শুধু ধারণার জন্য — ফেজ ১-এর কাঠাপ্রতি দাম। প্রাইস শিটে প্লটের সঠিক দাম থাকে।',
      ),
      link: {
        label: l('Send me the price list', 'আমাকে মূল্যতালিকা পাঠান'),
        url: '/contact',
      },
    },
    {
      blockType: 'geFlatSizes',
      eyebrow: l('Plot sizes', 'প্লটের মাপ'),
      heading: l('Pick the size, *build* your way.', 'মাপ বেছে নিন, *নিজের মতো* বানান।'),
      text: l(
        'From a first family house to a corner plot for a duplex with a garden. Every plot faces a paved road and has its boundary marked.',
        'প্রথম পারিবারিক বাড়ি থেকে বাগানসহ ডুপ্লেক্সের কর্নার প্লট। প্রতিটি প্লটের সামনে পাকা রাস্তা, সীমানা চিহ্নিত।',
      ),
      sizes: (
        [
          ['3', 'katha', 'কাঠা', 'First family house', 'প্রথম পারিবারিক বাড়ি', 'small', false,
            [['2,160', 'sqft land', 'বর্গফুট জমি'], ['25 ft', 'road', 'রাস্তা'], ['৳28L', 'from', 'থেকে']]],
          ['5', 'katha', 'কাঠা', 'Most chosen', 'সবচেয়ে পছন্দের', 'medium', true,
            [['3,600', 'sqft land', 'বর্গফুট জমি'], ['30 ft', 'road', 'রাস্তা'], ['৳47L', 'from', 'থেকে']]],
          ['10', 'katha', 'কাঠা', 'Duplex with a garden', 'বাগানসহ ডুপ্লেক্স', 'large', false,
            [['7,200', 'sqft land', 'বর্গফুট জমি'], ['40 ft', 'road', 'রাস্তা'], ['৳95L', 'from', 'থেকে']]],
          ['Corner', '5–10 katha', '৫–১০ কাঠা', 'Two roads · two sides open', 'দুই রাস্তা · দুই দিক খোলা', 'corner', false,
            [['2', 'roads', 'রাস্তা'], ['+10%', 'price', 'দাম'], ['12', 'left', 'বাকি']]],
        ] as [string, string, string, string, string, string, boolean, [string, string, string][]][]
      ).map(([size, unit, unitBn, tag, tagBn, plan, highlight, facts]) => ({
        size: size === 'Corner' ? l('Corner', 'কর্নার') : l(size, size.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])),
        unit: l(unit, unitBn),
        tag: l(tag, tagBn),
        plan,
        highlight,
        facts: facts.map(([value, label, labelBn]) => ({ value: l(value, value), label: l(label, labelBn) })),
        url: '/projects/north-valley#plots',
      })),
      perks: [
        ['Boundary pillars on every plot', 'প্রতিটি প্লটে সীমানা খুঁটি'],
        ['Mosque, school & park plots kept', 'মসজিদ, স্কুল ও পার্কের প্লট রাখা'],
        ['Power & water line to the plot', 'প্লট পর্যন্ত বিদ্যুৎ ও পানির লাইন'],
        ['24-hour security at the gate', 'ফটকে ২৪ ঘণ্টা নিরাপত্তা'],
      ].map(([en, bn]) => ({ text: l(en, bn) })),
    },
    {
      blockType: 'geSteps',
      style: 'promise',
      background: 'white',
      image: img('villa'),
      badgeValue: l('Build when ready', 'যখন খুশি বানান'),
      badgeText: l('no deadline to start building', 'নির্মাণ শুরুর কোনো সময়সীমা নেই'),
      eyebrow: l('Project facts', 'প্রকল্পের তথ্য'),
      heading: l(
        'A planned town on the *west side.*',
        'ঢাকার *পশ্চিমে* একটি পরিকল্পিত শহর।',
      ),
      steps: pairs([
        ['Address', 'ঠিকানা', 'Hemayetpur, Savar, Dhaka — beside the Dhaka–Aricha highway.', 'হেমায়েতপুর, সাভার, ঢাকা — ঢাকা–আরিচা মহাসড়কের পাশে।'],
        ['Land', 'জমি', '350 bigha · 3 phases · 1,200 residential plots.', '৩৫০ বিঘা · ৩টি ফেজ · ১,২০০ আবাসিক প্লট।'],
        ['Roads', 'রাস্তা', '60 ft boulevard, 25–40 ft inner roads, drains on both sides.', '৬০ ফুট বুলেভার্ড, ২৫–৪০ ফুট ভেতরের রাস্তা, দুই পাশে ড্রেন।'],
        ['Papers & utilities', 'কাগজ ও ইউটিলিটি', 'Approved layout plan; power and water lines to every plot.', 'অনুমোদিত লে-আউট; প্রতিটি প্লটে বিদ্যুৎ ও পানির লাইন।'],
      ]),
    },
    {
      blockType: 'geTracker',
      style: 'strip',
      eyebrow: l('360° site tour', '৩৬০° সাইট ট্যুর'),
      heading: l('Stand on the land *before* you travel.', 'যাওয়ার *আগেই* জমিতে দাঁড়ান।'),
      text: l(
        'Drag to look around. Jump between the main gate, the boulevard, the lake and the corner plots — then come and see it for real.',
        'টেনে চারপাশ দেখুন। প্রধান ফটক, বুলেভার্ড, লেক আর কর্নার প্লটে চলে যান — তারপর এসে নিজের চোখে দেখুন।',
      ),
      properties: [ids.lakeView], // the project under development
      tourEyebrow: l('360° site tour', '৩৬০° সাইট ট্যুর'),
      tourUrl: DEMO_TOUR_LAND, // owner: the same open-space tour for every project for now
      tourImage: img('aerial'),
      tourLabel: l('360° · Phase 1', '৩৬০° · ফেজ ১'),
      tourStops: [
        ['Main gate', 'প্রধান ফটক'],
        ['60 ft boulevard', '৬০ ফুট বুলেভার্ড'],
        ['Lakeside plots', 'লেকপাড়ের প্লট'],
        ['Drone view', 'ড্রোন ভিউ'],
      ].map(([en, bn]) => ({ label: l(en, bn) })),
      percentWord: l('ready', 'প্রস্তুত'),
      quote: l(
        'We booked from Dubai, saw the plot on the site tour and visited only once — to sign.',
        'দুবাই থেকে বুক করেছি, সাইট ট্যুরে প্লট দেখেছি, এসেছি শুধু একবার — সই করতে।',
      ),
      quoteBy: l('Rafiqul Islam · North Valley plot owner', 'রফিকুল ইসলাম · নর্থ ভ্যালির প্লট মালিক'),
    },
    {
      blockType: 'geCtaBand',
      style: 'banner',
      image: img('aerial'),
      eyebrow: l('Come and see it', 'এসে দেখে যান'),
      heading: l('Walk the valley *this weekend.*', 'এই *সপ্তাহান্তে* ভ্যালি ঘুরে দেখুন।'),
      text: l(
        'Free car from Gabtoli every Friday and Saturday. See your plot, the papers and the price list — no pressure, no payment.',
        'প্রতি শুক্র ও শনিবার গাবতলী থেকে ফ্রি গাড়ি। আপনার প্লট, কাগজপত্র ও মূল্যতালিকা দেখুন — কোনো চাপ নেই, কোনো টাকা নেই।',
      ),
      links: [
        { label: l('Book a site visit', 'সাইট ভিজিট বুক করুন'), url: '/book-a-visit', style: 'gold' },
        {
          label: l('Call +880 1700-000000', 'কল করুন +৮৮০ ১৭০০-০০০০০০'),
          url: 'tel:+8801700000000',
          style: 'outline',
        },
      ],
    },
  ],
})
