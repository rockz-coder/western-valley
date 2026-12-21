/**
 * Pushpodhara: demo content for `npm run seed` (English + Bangla). Land only: one Land
 * template, three katha sizes and three detailed projects (North Valley, Lakeside, Hillview).
 * `l(en, bn)` marks a translated text; the seed writes English first, then Bangla.
 */

export type L = { __l: true; en: string; bn: string }
export const l = (en: string, bn: string): L => ({ __l: true, en, bn })

/**
 * Demo images. `file` is looked for in `.seed-images/` (design photos, git-ignored);
 * if it is missing, `fallback` from the template's own seed images is used.
 */
export const demoImages = {
  aerial: {
    file: 'aerial.jpg',
    fallback: 'image-hero1.webp',
    alt: 'Demo · aerial view of plots and roads',
  },
  masterplan: {
    file: 'masterplan.jpg',
    fallback: 'image-post2.webp',
    alt: 'Demo · township master plan',
  },
  towers: {
    file: 'towers.jpg',
    fallback: 'image-post1.webp',
    alt: 'Demo · lakeside apartment towers',
  },
  villa: { file: 'villa.jpg', fallback: 'image-post3.webp', alt: 'Demo · villa at dusk' },
  interior: {
    file: 'interior.jpg',
    fallback: 'image-post2.webp',
    alt: 'Demo · apartment interior',
  },
  tower: { file: 'tower.jpg', fallback: 'image-post1.webp', alt: 'Demo · tower at sunset' },
  family: { file: 'family.jpg', fallback: 'image-post3.webp', alt: 'Demo · a family at home' },
  // Pushpodhara: two more land photos (Unsplash, free licence) for galleries and cards
  fields: {
    file: 'fields.jpg',
    fallback: 'image-hero1.webp',
    alt: 'Demo · green fields divided into plots',
  },
  landfill: {
    file: 'landfill.jpg',
    fallback: 'image-hero1.webp',
    alt: 'Demo · land being prepared for plots',
  },
} as const
export type ImageKey = keyof typeof demoImages

type Img = { __img: ImageKey }
export const img = (key: ImageKey): Img => ({ __img: key })
/** A reference to a demo gallery tag, replaced by its id when seeding. */
export const tagRef = (key: string) => ({ __tag: key })
/** The demo PDF (used for paperwork View buttons and checklists). */
export const demoPdf = { __pdf: true }

export const demoGalleryTags = [
  { key: 'aerial', title: l('Aerial', 'আকাশ থেকে'), sortOrder: 10 },
  { key: 'exterior', title: l('Plots & roads', 'প্লট ও রাস্তা'), sortOrder: 20 },
  { key: 'interior', title: l('Sample homes', 'নমুনা বাড়ি'), sortOrder: 30 },
  { key: 'construction', title: l('Development', 'উন্নয়ন কাজ'), sortOrder: 40 },
  { key: 'handover', title: l('Handover', 'হস্তান্তর'), sortOrder: 50 },
] as const

/** A reference to a demo category, replaced by its id when seeding. */
export const catRef = (key: string) => ({ __cat: key })

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

export const demoCategories = [
  {
    key: 'land-3',
    baseType: 'land',
    title: l('3 Katha Plot', '৩ কাঠা প্লট'),
    chipLabel: l('3K', '৩K'),
    sizeSq: 2160,
    facing: l('South', 'দক্ষিণ'),
    roadFt: 25,
    price: 2850000,
    cornerPremium: false,
    status: 'available',
  },
  {
    key: 'land-5',
    baseType: 'land',
    title: l('5 Katha Plot', '৫ কাঠা প্লট'),
    chipLabel: l('5K', '৫K'),
    sizeSq: 3600,
    facing: l('North', 'উত্তর'),
    roadFt: 40,
    price: 4750000,
    cornerPremium: false,
    status: 'available',
  },
  {
    key: 'land-10',
    baseType: 'land',
    title: l('10 Katha Plot', '১০ কাঠা প্লট'),
    chipLabel: l('10K', '১০K'),
    sizeSq: 7200,
    facing: l('East', 'পূর্ব'),
    roadFt: 40,
    price: 9500000,
    cornerPremium: false,
    status: 'available',
  },
] as const
export type CategoryKey = (typeof demoCategories)[number]['key']

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

const paperworkItems = (kind: 'land' | 'flat' | 'hotel' = 'land') => [
  {
    title:
      kind === 'land'
        ? l('RAJUK layout approval', 'রাজউক লে-আউট অনুমোদন')
        : l('RAJUK building approval', 'রাজউক ভবন নকশা অনুমোদন'),
    description: l('Ref [____]', 'রেফ [____]'),
    status: 'verified',
    file: demoPdf,
  },
  {
    title: l('CS · SA · RS · BS khatian', 'সিএস · এসএ · আরএস · বিএস খতিয়ান'),
    status: 'verified',
    file: demoPdf,
  },
  {
    title: l('25-year title chain', '২৫ বছরের মালিকানা ধারাবাহিকতা'),
    description: l('Verified by [Law firm]', '[আইন প্রতিষ্ঠান] কর্তৃক যাচাইকৃত'),
    status: 'verified',
    file: demoPdf,
  },
  { title: l('Mutation & DCR', 'নামজারি ও ডিসিআর'), status: 'verified', file: demoPdf },
  kind === 'land'
    ? {
        title: l('Soil test report', 'মাটি পরীক্ষার রিপোর্ট'),
        description: l('All 6 blocks', '৬টি ব্লকেরই'),
        status: 'verified',
        file: demoPdf,
      }
    : {
        title: l('Structural design (BNBC)', 'কাঠামোগত নকশা (বিএনবিসি)'),
        description: l('Signed by the structural engineer', 'কাঠামো প্রকৌশলীর স্বাক্ষরসহ'),
        status: 'verified',
        file: demoPdf,
      },
  {
    title: l('Non-encumbrance certificate', 'দায়মুক্তি সনদ'),
    description: l('No liens or loans', 'কোনো দায় বা ঋণ নেই'),
    status: 'verified',
    file: demoPdf,
  },
]

const paymentPlans = (unit: string, unitBn: string) => [
  {
    label: l('One-time payment', 'এককালীন পরিশোধ'),
    title: l('5% discount', '৫% ছাড়'),
    months: 2,
    bookingPercent: 10,
    adjustment: 'discount',
    adjustmentPercent: 5,
    description: l(
      'Full payment within 60 days of booking. Registry right after.',
      'বুকিংয়ের ৬০ দিনের মধ্যে সম্পূর্ণ পরিশোধ। এরপরই রেজিস্ট্রি।',
    ),
  },
  {
    label: l('Short plan', 'স্বল্প মেয়াদি'),
    title: l('24 months', '২৪ মাস'),
    months: 24,
    bookingPercent: 10,
    adjustment: 'none',
    description: l(
      `10% booking, 20% down, the rest of the ${unit} price in 24 interest-free installments.`,
      `১০% বুকিং, ২০% ডাউন পেমেন্ট, ${unitBn}র বাকি দাম ২৪টি সুদমুক্ত কিস্তিতে।`,
    ),
  },
  {
    label: l('Most chosen', 'সবচেয়ে জনপ্রিয়'),
    title: l('48 months', '৪৮ মাস'),
    months: 48,
    bookingPercent: 10,
    adjustment: 'none',
    highlighted: true,
    description: l(
      `10% booking, 20% down, the rest of the ${unit} price in 48 monthly installments — no interest from us.`,
      `১০% বুকিং, ২০% ডাউন পেমেন্ট, ${unitBn}র বাকি দাম ৪৮টি মাসিক কিস্তিতে — আমাদের কোনো সুদ নেই।`,
    ),
  },
]

const stats = [
  { value: '15', label: l('years', 'বছর') },
  { value: '6', label: l('land projects', 'ভূমি প্রকল্প') },
  { value: '1,800+', label: l('plot owners', 'প্লট মালিক') },
]

/* ------------------------------------------------------------------ */
/* LAND template (North Valley design)                                 */
/* ------------------------------------------------------------------ */

/**
 * Demo 3D tour (a public Matterport sample space) until the owner uploads their own.
 * Owner: every land project uses the SAME open-space tour for now; change the link per
 * property in its Page Sections (Virtual tour) when real tours are made.
 */
// Owner's choice (2026-12-22): Matterport "J&G Lawn & Garden – O'Hara Landscape" (outdoor, Pro3)
export const DEMO_TOUR_LAND = 'https://my.matterport.com/show/?m=y6AcARyqVDm'

export const landTour = {
  blockType: 'virtualTour',
  enabled: true,
  heading: l('Walk the land in 360°', 'জমিটি ৩৬০°-তে ঘুরে দেখুন'),
  text: l(
    'Stand at the main gate, walk the main road and look at the open plots from every side — from your phone or laptop, before you visit.',
    'প্রধান ফটকে দাঁড়ান, মূল রাস্তা ধরে হাঁটুন, খোলা প্লটগুলো সব দিক থেকে দেখুন — ভিজিটের আগেই, ফোন বা ল্যাপটপ থেকে।',
  ),
  tourUrl: DEMO_TOUR_LAND,
  buttonLabel: l('Start the site tour', 'সাইট ট্যুর শুরু করুন'),
  rooms: [
    ['Main gate', 'প্রধান ফটক'],
    ['Main road', 'প্রধান সড়ক'],
    ['Open plots', 'খোলা প্লট'],
    ['Drone view', 'ড্রোন ভিউ'],
  ].map(([en, bn]) => ({ label: l(en, bn) })),
}

export const landSections = [
  landTour,
  {
    blockType: 'masterPlan',
    enabled: true,
    heading: l('Master plan', 'মাস্টার প্ল্যান'),
    image: img('masterplan'),
    caption: l(
      'Master plan with six blocks around a central lake',
      'কেন্দ্রীয় লেকের চারপাশে ছয় ব্লকের মাস্টার প্ল্যান',
    ),
    hotspots: [
      {
        marker: '1',
        label: l('Central lake park', 'কেন্দ্রীয় লেক পার্ক'),
        x: 46,
        y: 46,
        note: l(
          '3 acres with a jogging loop, open to all residents.',
          '৩ একরের পার্ক ও জগিং ট্র্যাক, সব বাসিন্দার জন্য উন্মুক্ত।',
        ),
      },
      {
        marker: 'A',
        label: l('Block A · lakeside', 'ব্লক এ · লেকের পাশে'),
        x: 30,
        y: 22,
        note: l(
          '5 & 10 katha plots on the 40-ft avenue. ৳9.5 Lakh / katha.',
          '৪০ ফুট অ্যাভিনিউতে ৫ ও ১০ কাঠার প্লট। ৳৯.৫ লাখ / কাঠা।',
        ),
      },
      {
        marker: 'D',
        label: l('Block D · family block', 'ব্লক ডি · পারিবারিক ব্লক'),
        x: 70,
        y: 76,
        note: l(
          'Beside the school plot and mosque. ৳9 Lakh / katha.',
          'স্কুল প্লট ও মসজিদের পাশে। ৳৯ লাখ / কাঠা।',
        ),
      },
      {
        marker: '2',
        label: l('Main gate & shops', 'প্রধান ফটক ও দোকান'),
        x: 20,
        y: 82,
        note: l(
          'Gated entry, security post and commercial strip.',
          'নিরাপত্তাসহ প্রবেশপথ ও বাণিজ্যিক সারি।',
        ),
      },
    ],
    brochureLabel: l('Download brochure (PDF)', 'ব্রোশিওর ডাউনলোড (পিডিএফ)'),
    brochureText: l(
      '32 pages: master plan, plot price list, documents and payment plans. We’ll send it to your WhatsApp too.',
      '৩২ পৃষ্ঠা: মাস্টার প্ল্যান, প্লটের মূল্যতালিকা, কাগজপত্র ও পেমেন্ট প্ল্যান। আপনার হোয়াটসঅ্যাপেও পাঠানো হবে।',
    ),
  },
  {
    blockType: 'plotLayouts',
    enabled: true,
    heading: l('Plot layouts', 'প্লট লে-আউট'),
    items: [
      {
        tabLabel: l('3 katha', '৩ কাঠা'),
        frontFt: 36,
        depthFt: 60,
        buildable: l('≈ 1,300 sqft / floor', '≈ ১,৩০০ বর্গফুট / তলা'),
        roadLabel: l('25 ft road', '২৫ ফুট রাস্তা'),
        size: l('2,160 sqft', '২,১৬০ বর্গফুট'),
        home: l('4–5 storey family home', '৪–৫ তলা পারিবারিক বাড়ি'),
        far: l('FAR 2.75 · 60% coverage', 'এফএআর ২.৭৫ · ৬০% কভারেজ'),
        category: catRef('land-3'),
      },
      {
        tabLabel: l('5 katha', '৫ কাঠা'),
        frontFt: 50,
        depthFt: 72,
        buildable: l('≈ 2,100 sqft / floor', '≈ ২,১০০ বর্গফুট / তলা'),
        roadLabel: l('40 ft avenue', '৪০ ফুট অ্যাভিনিউ'),
        size: l('3,600 sqft', '৩,৬০০ বর্গফুট'),
        home: l('6-storey or duplex villa', '৬ তলা বা ডুপ্লেক্স ভিলা'),
        far: l('FAR 3.0 · 60% coverage', 'এফএআর ৩.০ · ৬০% কভারেজ'),
        category: catRef('land-5'),
      },
      {
        tabLabel: l('10 katha', '১০ কাঠা'),
        frontFt: 80,
        depthFt: 90,
        buildable: l('≈ 4,300 sqft / floor', '≈ ৪,৩০০ বর্গফুট / তলা'),
        roadLabel: l('40 ft avenue', '৪০ ফুট অ্যাভিনিউ'),
        size: l('7,200 sqft', '৭,২০০ বর্গফুট'),
        home: l('Villa with garden or 8-storey', 'বাগানসহ ভিলা বা ৮ তলা'),
        far: l('FAR 3.25 · 55% coverage', 'এফএআর ৩.২৫ · ৫৫% কভারেজ'),
        category: catRef('land-10'),
      },
    ],
  },
  {
    blockType: 'gallery',
    enabled: true,
    heading: l('Gallery', 'গ্যালারি'),
    images: [
      {
        image: img('aerial'),
        caption: l('Aerial view of plots and roads', 'প্লট ও রাস্তার আকাশ থেকে দৃশ্য'),
        tag: tagRef('aerial'),
        size: 'large',
      },
      {
        image: img('masterplan'),
        caption: l('Master plan rendering', 'মাস্টার প্ল্যানের রেন্ডারিং'),
        tag: tagRef('aerial'),
        size: 'normal',
      },
      {
        image: img('fields'),
        caption: l('Lake park and road layout', 'লেক পার্ক ও রাস্তার নকশা'),
        tag: tagRef('exterior'),
        size: 'normal',
      },
      {
        image: img('villa'),
        caption: l('Sample villa built on a 10 katha plot', '১০ কাঠা প্লটে নির্মিত নমুনা ভিলা'),
        tag: tagRef('exterior'),
        size: 'normal',
      },
      {
        image: img('family'),
        caption: l('A family on site visit day', 'সাইট ভিজিটের দিনে একটি পরিবার'),
        tag: tagRef('handover'),
        size: 'wide',
      },
      {
        image: img('landfill'),
        caption: l('Demarcated plots ready for handover', 'হস্তান্তরের জন্য প্রস্তুত সীমানা চিহ্নিত প্লট'),
        tag: tagRef('handover'),
        size: 'normal',
      },
    ],
    videoTitle: l('Fly over the township', 'টাউনশিপের উপর দিয়ে উড়ে দেখুন'),
    videoText: l(
      'A 3-minute drone film shot in October 2026, plus a 360° walk of the lake park.',
      'অক্টোবর ২০২৬-এ ধারণ করা ৩ মিনিটের ড্রোন ভিডিও ও লেক পার্কের ৩৬০° ভ্রমণ।',
    ),
    videoUrl: 'https://www.youtube.com/',
    tourUrl: 'https://www.google.com/maps',
    videoPoster: img('aerial'),
  },
  {
    blockType: 'constructionProgress',
    enabled: true,
    heading: l('Land development', 'ভূমি উন্নয়ন অগ্রগতি'),
    overallPercent: 80,
    statusNote: l('ahead of schedule', 'নির্ধারিত সময়ের আগে'),
    stages: [
      {
        title: l('Main avenue paving complete', 'প্রধান অ্যাভিনিউ পাকা সম্পন্ন'),
        status: 'inProgress',
        date: '2026-10-22T00:00:00.000Z',
        text: l(
          'All 40-ft roads paved; street lights energised in Blocks A–C. Lake park planting 60% done.',
          'সব ৪০ ফুট রাস্তা পাকা; ব্লক এ–সি-তে রাস্তার বাতি চালু। লেক পার্কে গাছ লাগানো ৬০% সম্পন্ন।',
        ),
        photo: img('aerial'),
      },
      {
        title: l('Underground utilities laid', 'ভূগর্ভস্থ ইউটিলিটি স্থাপন'),
        status: 'done',
        date: '2026-06-01T00:00:00.000Z',
        text: l(
          'DESCO-approved electricity and water lines installed before paving — no road cutting later.',
          'রাস্তা পাকার আগেই ডেসকো অনুমোদিত বিদ্যুৎ ও পানির লাইন — পরে রাস্তা কাটতে হবে না।',
        ),
        photo: img('landfill'),
      },
      {
        title: l('Land filling & compaction', 'মাটি ভরাট ও কম্প্যাকশন'),
        status: 'done',
        date: '2025-08-01T00:00:00.000Z',
        text: l(
          'Filled to 2 ft above the highest recorded flood level, with soil-test reports for every block.',
          'সর্বোচ্চ বন্যার স্তরের ২ ফুট উপরে ভরাট, প্রতিটি ব্লকের মাটি পরীক্ষার রিপোর্টসহ।',
        ),
      },
      {
        title: l('Plot handover & registration', 'প্লট হস্তান্তর ও রেজিস্ট্রেশন'),
        status: 'upcoming',
        date: '2027-06-01T00:00:00.000Z',
        text: l(
          'Boundary pillars, demarcation certificate and registered deed for every plot.',
          'প্রতিটি প্লটে সীমানা খুঁটি, সীমানা সনদ ও রেজিস্ট্রি দলিল।',
        ),
      },
    ],
  },
  {
    blockType: 'location',
    enabled: true,
    heading: l('Location & neighbourhood', 'অবস্থান ও আশপাশ'),
    address: l('Hemayetpur, Savar, Dhaka', 'হেমায়েতপুর, সাভার, ঢাকা'),
    latitude: 23.7925,
    longitude: 90.26,
    nearbyPlaces: [
      {
        name: l('Dhaka–Aricha highway', 'ঢাকা–আরিচা মহাসড়ক'),
        distance: l('0.8 km', '০.৮ কিমি'),
        note: l('Road · 2 min drive', 'সড়ক · ২ মিনিট'),
      },
      {
        name: l('Amin Bazar bridge', 'আমিন বাজার সেতু'),
        distance: l('6 km', '৬ কিমি'),
        note: l('Road · 15 min drive', 'সড়ক · ১৫ মিনিট'),
      },
      {
        name: l('Enam Medical College Hospital', 'এনাম মেডিকেল কলেজ হাসপাতাল'),
        distance: l('9 km', '৯ কিমি'),
        note: l('Health · 20 min drive', 'স্বাস্থ্য · ২০ মিনিট'),
      },
      {
        name: l('Gabtoli bus terminal', 'গাবতলী বাস টার্মিনাল'),
        distance: l('10 km', '১০ কিমি'),
        note: l('City · 25 min drive', 'শহর · ২৫ মিনিট'),
      },
      {
        name: l('Savar EPZ', 'সাভার ইপিজেড'),
        distance: l('12 km', '১২ কিমি'),
        note: l('Work · 20 min drive', 'কর্মস্থল · ২০ মিনিট'),
      },
    ],
  },
  {
    blockType: 'paperwork',
    enabled: true,
    heading: l('The paperwork, out in the open.', 'সব কাগজপত্র, খোলামেলা।'),
    eyebrow: l('Specifications & legal', 'স্পেসিফিকেশন ও আইনি'),
    checklist: demoPdf,
    checklistLabel: l('Buyer’s checklist (PDF)', 'ক্রেতার চেকলিস্ট (পিডিএফ)'),
    items: paperworkItems('land'),
  },
  {
    blockType: 'paymentPlans',
    enabled: true,
    heading: l('Payment plans', 'পেমেন্ট প্ল্যান'),
    plans: paymentPlans('plot', 'প্লট'),
    note: l(
      'Land loans available from Northbridge Bank, Delta Home Finance and Riverline Bank (placeholder partners).',
      'নর্থব্রিজ ব্যাংক, ডেল্টা হোম ফাইন্যান্স ও রিভারলাইন ব্যাংক থেকে জমি ঋণ পাওয়া যায় (উদাহরণ)।',
    ),
  },
  {
    blockType: 'whyBuy',
    enabled: true,
    heading: l('Why buy a plot now', 'কেন এখনই প্লট কিনবেন'),
    points: [
      {
        text: l(
          'Land around Dhaka is limited — planned plots next to new highways keep rising in value.',
          'ঢাকার আশপাশে জমি সীমিত — নতুন মহাসড়কের পাশের পরিকল্পিত প্লটের দাম বাড়তেই থাকে।',
        ),
      },
      {
        text: l(
          'Pay in up to 48 monthly installments and build whenever you are ready.',
          '৪৮টি পর্যন্ত মাসিক কিস্তিতে পরিশোধ করুন, প্রস্তুত হলেই বাড়ি বানান।',
        ),
      },
      {
        text: l(
          'Ready infrastructure means you can build immediately — no waiting for roads.',
          'প্রস্তুত অবকাঠামো, তাই এখনই নির্মাণ শুরু করা যায় — রাস্তার অপেক্ষা নেই।',
        ),
      },
      {
        text: l(
          'Price-trend data: [add verified land-price figures for the area].',
          'মূল্যপ্রবণতা: [এলাকার যাচাইকৃত জমির দাম যোগ করুন]।',
        ),
      },
    ],
    testimonial: {
      label: l('From our plot owners', 'আমাদের প্লট মালিকদের কথা'),
      quote: l(
        'Clean title, clear boundaries and roads already built. The first plot in my family that didn’t come with a court case.',
        'পরিষ্কার মালিকানা, স্পষ্ট সীমানা আর তৈরি রাস্তা। আমাদের পরিবারের প্রথম প্লট যেটা নিয়ে কোনো মামলা হয়নি।',
      ),
      name: l('Dr. Nasreen Akter', 'ডা. নাসরীন আক্তার'),
      role: l('5 katha, Block A', '৫ কাঠা, ব্লক এ'),
    },
    stats,
  },
  {
    blockType: 'holdPlot',
    enabled: true,
    heading: l('Hold a plot for 72 hours, free.', '৭২ ঘণ্টার জন্য প্লট ধরে রাখুন, বিনামূল্যে।'),
    text: l(
      'Leave your name and phone. We keep the plot for you while you visit.',
      'নাম ও ফোন নম্বর দিন। আপনি দেখতে আসা পর্যন্ত প্লটটি রাখা হবে।',
    ),
    holdHours: 72,
    buttonLabel: l('Hold this plot', 'প্লটটি ধরে রাখুন'),
  },
  {
    blockType: 'faq',
    enabled: true,
    heading: l('FAQ', 'সাধারণ প্রশ্ন'),
    items: [
      {
        question: l('When can I start building my house?', 'কখন বাড়ি নির্মাণ শুরু করতে পারব?'),
        answer: l(
          'As soon as your plot is registered in your name. Utilities are already underground, so you only need your building plan approved.',
          'প্লট আপনার নামে রেজিস্ট্রি হওয়ার পরপরই। ইউটিলিটি লাইন আগেই মাটির নিচে বসানো, তাই শুধু ভবনের নকশা অনুমোদন লাগবে।',
        ),
      },
      {
        question: l('Is the corner premium negotiable?', 'কর্নার প্রিমিয়াম কি আলোচনাসাপেক্ষ?'),
        answer: l(
          'The 10% corner premium is fixed across all buyers. You can choose a non-corner plot in the same block instead.',
          '১০% কর্নার প্রিমিয়াম সবার জন্য নির্দিষ্ট। চাইলে একই ব্লকে নন-কর্নার প্লট বেছে নিতে পারেন।',
        ),
      },
      {
        question: l(
          'Can I see the land documents before booking?',
          'বুকিংয়ের আগে কি জমির কাগজপত্র দেখা যাবে?',
        ),
        answer: l(
          'Yes. Every document listed above is shared with you and your lawyer before you pay booking money.',
          'হ্যাঁ। বুকিং মানি দেওয়ার আগেই উপরের সব কাগজ আপনাকে ও আপনার আইনজীবীকে দেখানো হয়।',
        ),
      },
      {
        question: l('What are the registration costs?', 'রেজিস্ট্রেশন খরচ কত?'),
        answer: l(
          'Government registration fees, stamp duty and taxes are paid by the buyer at registration. We give you a written estimate with your price sheet.',
          'সরকারি রেজিস্ট্রেশন ফি, স্ট্যাম্প ডিউটি ও কর ক্রেতা রেজিস্ট্রেশনের সময় দেন। মূল্যতালিকার সঙ্গে লিখিত হিসাব দেওয়া হয়।',
        ),
      },
    ],
  },
  {
    blockType: 'relatedProjects',
    enabled: true,
    heading: l('You may also like', 'আপনার আরও পছন্দ হতে পারে'),
    count: 3,
  },
]

export const demoTypes = [
  { slug: 'land', title: l('Land', 'জমি'), baseType: 'land', sections: landSections },
] as const

/* ------------------------------------------------------------------ */
/* Properties                                                          */
/* ------------------------------------------------------------------ */

export const greenValleyDetails = {
  title: l('North Valley', 'নর্থ ভ্যালি'),
  cardLabel: l('Phase 1 · Ready plots', 'ফেজ ১ · রেডি প্লট'),
  projectStatus: 'ready',
  location: l(
    'Phase 1, Hemayetpur, Savar · 60 ft boulevard',
    'ফেজ ১, হেমায়েতপুর, সাভার · ৬০ ফুট বুলেভার্ড',
  ),
  startingPrice: l('৳9.5 Lakh / katha', '৳৯.৫ লাখ / কাঠা'),
  plotSizes: l('3 – 10 katha', '৩ – ১০ কাঠা'),
  plotHandover: l('Ready now (since March 2026)', 'এখনই প্রস্তুত (মার্চ ২০২৬ থেকে)'),
  heroBadges: [
    { text: l('Ready plots · register and build now', 'রেডি প্লট · এখনই রেজিস্ট্রি ও নির্মাণ') },
    { text: l('Mutation done', 'নামজারি সম্পন্ন') },
    { text: l('Residential plots', 'আবাসিক প্লট') },
  ],
  secondSection: {
    title: l(
      'Land you can build a family home on — with the roads, drains and paperwork already done.',
      'পরিবারের জন্য বাড়ি বানানোর জমি — রাস্তা, ড্রেন আর কাগজপত্র সব প্রস্তুত।',
    ),
    text: l(
      'North Valley is Phase 1 of Dhaka Western Valley at Hemayetpur, Savar: 120 plots on 42 bigha, planned around a 3-acre park. Plots come with an approved layout, boundary pillars, underground electricity and water, 40-ft and 25-ft paved roads and a single, clean title. You can start building the day your plot is registered.',
      'নর্থ ভ্যালি সাভারের হেমায়েতপুরে ঢাকা ওয়েস্টার্ন ভ্যালির ফেজ ১: ৪২ বিঘায় ১২০টি প্লট, ৩ একরের পার্ক ঘিরে পরিকল্পিত। অনুমোদিত লে-আউট, সীমানা খুঁটি, ভূগর্ভস্থ বিদ্যুৎ ও পানি, ৪০ ও ২৫ ফুট পাকা রাস্তা আর পরিষ্কার মালিকানা। প্লট রেজিস্ট্রির দিন থেকেই বাড়ি বানানো শুরু করতে পারবেন।',
    ),
    facts: [
      { label: l('Land area', 'জমির পরিমাণ'), value: l('42 bigha', '৪২ বিঘা') },
      { label: l('Total plots', 'মোট প্লট'), value: l('120 in 4 blocks', '৪ ব্লকে ১২০টি') },
      { label: l('Main road', 'প্রধান সড়ক'), value: l('40 ft avenue', '৪০ ফুট অ্যাভিনিউ') },
      { label: l('Open space', 'খোলা জায়গা'), value: l('38%', '৩৮%') },
      { label: l('Utilities', 'ইউটিলিটি'), value: l('Underground', 'ভূগর্ভস্থ') },
      { label: l('Approval', 'অনুমোদন'), value: l('Layout [No. ___]', 'লে-আউট [নং ___]') },
    ],
    amenities: [
      l('Lake park & jogging track', 'লেক পার্ক ও জগিং ট্র্যাক'),
      l('Gated entry, 24/7 guards', 'গেটেড প্রবেশ, ২৪/৭ নিরাপত্তা'),
      l('CCTV on every road', 'প্রতিটি রাস্তায় সিসিটিভি'),
      l('Mosque', 'মসজিদ'),
      l('School plot', 'স্কুল প্লট'),
      l('Community centre', 'কমিউনিটি সেন্টার'),
      l('Shops & clinic strip', 'দোকান ও ক্লিনিক'),
      l('Kids’ playground', 'শিশুদের খেলার মাঠ'),
      l('Street lighting', 'রাস্তার বাতি'),
      l('Storm drainage', 'বৃষ্টির পানি নিষ্কাশন'),
    ].map((text) => ({ text })),
  },
}

/** North Valley's own Gallery (replaces the Land template gallery for this property only). */
export const greenValleyGallery = {
  blockType: 'gallery',
  enabled: true,
  heading: l('North Valley gallery', 'নর্থ ভ্যালি গ্যালারি'),
  images: [
    {
      image: img('aerial'),
      caption: l('North Valley from above', 'উপর থেকে নর্থ ভ্যালি'),
      tag: tagRef('aerial'),
      size: 'large',
    },
    {
      image: img('masterplan'),
      caption: l('Master plan rendering', 'মাস্টার প্ল্যানের রেন্ডারিং'),
      tag: tagRef('aerial'),
      size: 'normal',
    },
    {
      image: img('landfill'),
      caption: l('Road paving, Oct 2026', 'রাস্তা পাকা, অক্টোবর ২০২৬'),
      tag: tagRef('construction'),
      size: 'normal',
    },
    {
      image: img('fields'),
      caption: l('Lake park and road layout', 'লেক পার্ক ও রাস্তার নকশা'),
      tag: tagRef('exterior'),
      size: 'normal',
    },
    {
      image: img('villa'),
      caption: l('Sample villa on a 10 katha plot', '১০ কাঠা প্লটে নমুনা ভিলা'),
      tag: tagRef('exterior'),
      size: 'normal',
    },
    {
      image: img('family'),
      caption: l('A family on site visit day', 'সাইট ভিজিটের দিনে একটি পরিবার'),
      tag: tagRef('handover'),
      size: 'wide',
    },
    {
      image: img('fields'),
      caption: l('Demarcated plots ready for handover', 'হস্তান্তরের জন্য প্রস্তুত প্লট'),
      tag: tagRef('handover'),
      size: 'normal',
    },
  ],
  videoTitle: l('Fly over North Valley', 'নর্থ ভ্যালির উপর দিয়ে উড়ে দেখুন'),
  videoText: l(
    'A 3-minute drone film shot in October 2026, plus a 360° walk of the lake park.',
    'অক্টোবর ২০২৬-এ ধারণ করা ৩ মিনিটের ড্রোন ভিডিও ও লেক পার্কের ৩৬০° ভ্রমণ।',
  ),
  videoUrl: 'https://www.youtube.com/',
  tourUrl: 'https://www.google.com/maps',
  videoPoster: img('aerial'),
}

/* ------------------------------------------------------------------ */
/* Lakeside (Phase 2, under development) and Hillview (Phase 3, launching)  */
/* ------------------------------------------------------------------ */

const locationBlock = (
  address: L,
  latitude: number,
  longitude: number,
  places: [string, string, string, string, string, string][],
) => ({
  blockType: 'location',
  enabled: true,
  heading: l('Location & neighbourhood', 'অবস্থান ও আশপাশ'),
  address,
  latitude,
  longitude,
  nearbyPlaces: places.map(([en, bnName, d, dBn, note, noteBn]) => ({
    name: l(en, bnName),
    distance: l(d, dBn),
    note: l(note, noteBn),
  })),
})

export const lakeViewDetails = {
  title: l('Lakeside', 'লেকসাইড'),
  cardLabel: l('Phase 2 · Lakeside plots', 'ফেজ ২ · লেকপাড়ের প্লট'),
  projectStatus: 'construction',
  location: l(
    'Phase 2, Hemayetpur, Savar · plots around a 12-bigha lake',
    'ফেজ ২, হেমায়েতপুর, সাভার · ১২ বিঘার লেক ঘিরে প্লট',
  ),
  startingPrice: l('৳7.2 Lakh / katha', '৳৭.২ লাখ / কাঠা'),
  plotSizes: l('3 – 5 katha', '৩ – ৫ কাঠা'),
  plotHandover: l('June 2027', 'জুন ২০২৭'),
  heroBadges: [
    { text: l('Roads being paved · 70%', 'রাস্তা পাকা হচ্ছে · ৭০%') },
    { text: l('Lakeside', 'লেকপাড়') },
    { text: l('Residential plots', 'আবাসিক প্লট') },
  ],
  secondSection: {
    title: l(
      'Plots around a 12-bigha lake, two minutes from the highway.',
      '১২ বিঘার লেকের চারপাশে প্লট, মহাসড়ক থেকে দুই মিনিট।',
    ),
    text: l(
      'Lakeside is Phase 2 of Dhaka Western Valley: 120 plots on 30 bigha around a 12-bigha lake and a 1.2 km walking track. Land filling and boundary pillars are done; the 30-ft roads and drains are being built now. Book at today’s price and pay while the work finishes.',
      'লেকসাইড ঢাকা ওয়েস্টার্ন ভ্যালির ফেজ ২: ৩০ বিঘায় ১২ বিঘার লেক ও ১.২ কিমি হাঁটার পথ ঘিরে ১২০টি প্লট। মাটি ভরাট ও সীমানা খুঁটি সম্পন্ন; ৩০ ফুট রাস্তা ও ড্রেনের কাজ এখন চলছে। আজকের দামে বুক করুন, কাজ শেষ হতে হতে পরিশোধ করুন।',
    ),
    facts: [
      { label: l('Land area', 'জমির পরিমাণ'), value: l('30 bigha', '৩০ বিঘা') },
      { label: l('Total plots', 'মোট প্লট'), value: l('120 in 4 blocks', '৪ ব্লকে ১২০টি') },
      { label: l('Roads', 'রাস্তা'), value: l('30 ft', '৩০ ফুট') },
      { label: l('Handover', 'হস্তান্তর'), value: l('June 2027', 'জুন ২০২৭') },
    ],
    amenities: [
      l('Lake & walking track', 'লেক ও হাঁটার পথ'),
      l('Gated entry', 'গেটেড প্রবেশ'),
      l('Mosque plot', 'মসজিদ প্লট'),
      l('Playground', 'খেলার মাঠ'),
      l('Street lighting', 'রাস্তার বাতি'),
      l('Drainage', 'পানি নিষ্কাশন'),
    ].map((text) => ({ text })),
  },
}

export const lakeViewSections = [
  {
    blockType: 'constructionProgress',
    enabled: true,
    heading: l('Land development', 'ভূমি উন্নয়ন অগ্রগতি'),
    overallPercent: 70,
    statusNote: l('on schedule', 'নির্ধারিত সময়ে'),
    stages: [
      {
        title: l('Land filling & pillars', 'মাটি ভরাট ও সীমানা খুঁটি'),
        status: 'done',
        date: '2026-03-01T00:00:00.000Z',
        text: l(
          'Filled above the flood line; boundary pillars set for all 120 plots.',
          'বন্যার স্তরের উপরে ভরাট; ১২০টি প্লটেই সীমানা খুঁটি বসানো হয়েছে।',
        ),
        photo: img('aerial'),
      },
      {
        title: l('Roads & drains', 'রাস্তা ও ড্রেন'),
        status: 'inProgress',
        date: '2026-10-01T00:00:00.000Z',
        text: l(
          '30-ft roads being paved; side drains 60% done.',
          '৩০ ফুট রাস্তা পাকা হচ্ছে; পাশের ড্রেন ৬০% সম্পন্ন।',
        ),
        photo: img('landfill'),
      },
      {
        title: l('Power line & handover', 'বিদ্যুৎ লাইন ও হস্তান্তর'),
        status: 'upcoming',
        date: '2027-06-01T00:00:00.000Z',
        text: l(
          'Electricity to every plot, then plot handover and registry.',
          'প্রতিটি প্লটে বিদ্যুৎ, এরপর প্লট হস্তান্তর ও রেজিস্ট্রি।',
        ),
      },
    ],
  },
  locationBlock(
    l('Phase 2, Hemayetpur, Savar, Dhaka', 'ফেজ ২, হেমায়েতপুর, সাভার, ঢাকা'),
    23.7885,
    90.255,
    [
      ['Dhaka–Aricha highway', 'ঢাকা–আরিচা মহাসড়ক', '0.8 km', '০.৮ কিমি', 'Road · 2 min drive', 'সড়ক · ২ মিনিট'],
      ['Amin Bazar bridge', 'আমিন বাজার সেতু', '6 km', '৬ কিমি', 'Road · 15 min drive', 'সড়ক · ১৫ মিনিট'],
      ['Enam Medical College Hospital', 'এনাম মেডিকেল কলেজ হাসপাতাল', '9 km', '৯ কিমি', 'Health · 20 min drive', 'স্বাস্থ্য · ২০ মিনিট'],
      ['Gabtoli bus terminal', 'গাবতলী বাস টার্মিনাল', '10 km', '১০ কিমি', 'City · 25 min drive', 'শহর · ২৫ মিনিট'],
    ],
  ),
]

export const riversideDetails = {
  title: l('Hillview', 'হিলভিউ'),
  cardLabel: l('Savar · Launching price', 'সাভার · উদ্বোধনী মূল্য'),
  projectStatus: 'upcoming',
  location: l(
    'Savar · five minutes from the Dhaka–Aricha highway',
    'সাভার · ঢাকা–আরিচা মহাসড়ক থেকে পাঁচ মিনিট',
  ),
  startingPrice: l('৳6.8 Lakh / katha', '৳৬.৮ লাখ / কাঠা'),
  plotSizes: l('5 – 10 katha', '৫ – ১০ কাঠা'),
  plotHandover: l('December 2028', 'ডিসেম্বর ২০২৮'),
  heroBadges: [
    { text: l('Launching price · pre-booking', 'উদ্বোধনী মূল্য · প্রি-বুকিং') },
    { text: l('Highest land in the valley', 'ভ্যালির সবচেয়ে উঁচু জমি') },
    { text: l('Residential plots', 'আবাসিক প্লট') },
  ],
  secondSection: {
    title: l(
      'Book at the launching price, on the highest land in the valley.',
      'ভ্যালির সবচেয়ে উঁচু জমিতে, উদ্বোধনী মূল্যে বুক করুন।',
    ),
    text: l(
      'Hillview is Phase 3 of Dhaka Western Valley: 60 plots of 5 and 10 katha with 25-ft roads, five minutes from the Dhaka–Aricha highway. Pre-booking is open at the launching price; land filling starts in 2026.',
      'হিলভিউ ঢাকা ওয়েস্টার্ন ভ্যালির ফেজ ৩: ২৫ ফুট রাস্তাসহ ৫ ও ১০ কাঠার ৬০টি প্লট, ঢাকা–আরিচা মহাসড়ক থেকে পাঁচ মিনিট। উদ্বোধনী মূল্যে প্রি-বুকিং চলছে; মাটি ভরাট শুরু ২০২৬ সালে।',
    ),
    facts: [
      { label: l('Land area', 'জমির পরিমাণ'), value: l('28 bigha', '২৮ বিঘা') },
      { label: l('Total plots', 'মোট প্লট'), value: l('60 in 2 blocks', '২ ব্লকে ৬০টি') },
      { label: l('Roads', 'রাস্তা'), value: l('25 ft', '২৫ ফুট') },
      { label: l('Booking', 'বুকিং'), value: l('Open in 2026', '২০২৬ সালে চালু') },
    ],
    amenities: [
      l('Hill-top view', 'উঁচু জমির দৃশ্য'),
      l('Gated entry', 'গেটেড প্রবেশ'),
      l('Park', 'পার্ক'),
      l('Mosque plot', 'মসজিদ প্লট'),
      l('Shops strip', 'দোকানের সারি'),
    ].map((text) => ({ text })),
  },
}

export const riversideSections = [
  {
    blockType: 'constructionProgress',
    enabled: true,
    heading: l('Land development', 'ভূমি উন্নয়ন অগ্রগতি'),
    overallPercent: 10,
    statusNote: l('pre-booking open', 'প্রি-বুকিং চলছে'),
    stages: [
      {
        title: l('Land bought & papers checked', 'জমি ক্রয় ও কাগজ যাচাই'),
        status: 'done',
        date: '2026-01-01T00:00:00.000Z',
      },
      {
        title: l('Layout approval', 'লে-আউট অনুমোদন'),
        status: 'inProgress',
        date: '2026-09-01T00:00:00.000Z',
      },
      {
        title: l('Land filling & roads', 'মাটি ভরাট ও রাস্তা'),
        status: 'upcoming',
        date: '2027-06-01T00:00:00.000Z',
      },
      {
        title: l('Plot handover', 'প্লট হস্তান্তর'),
        status: 'upcoming',
        date: '2028-12-01T00:00:00.000Z',
      },
    ],
  },
  locationBlock(
    l('Phase 3, Hemayetpur, Savar, Dhaka', 'ফেজ ৩, হেমায়েতপুর, সাভার, ঢাকা'),
    23.7965,
    90.249,
    [
      ['Dhaka–Aricha highway', 'ঢাকা–আরিচা মহাসড়ক', '0.8 km', '০.৮ কিমি', 'Road · 2 min drive', 'সড়ক · ২ মিনিট'],
      ['Amin Bazar bridge', 'আমিন বাজার সেতু', '6 km', '৬ কিমি', 'Road · 15 min drive', 'সড়ক · ১৫ মিনিট'],
      ['Enam Medical College Hospital', 'এনাম মেডিকেল কলেজ হাসপাতাল', '9 km', '৯ কিমি', 'Health · 20 min drive', 'স্বাস্থ্য · ২০ মিনিট'],
      ['Gabtoli bus terminal', 'গাবতলী বাস টার্মিনাল', '10 km', '১০ কিমি', 'City · 25 min drive', 'শহর · ২৫ মিনিট'],
    ],
  ),
]
