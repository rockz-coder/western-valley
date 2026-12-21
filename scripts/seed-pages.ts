/**
 * Pushpodhara: demo About and Contact pages (Pages collection), built only from the
 * reusable "ge…" page blocks. Land company text (copied from the Pushpo Homes pages).
 */
import { img, l } from './seed-data'

export const CONTACT_FORM_TITLE = 'Contact message'

type Ids = { greenValley: number; lakeView: number; riverside: number }

const row4 = (rows: string[][]) => rows.map(([t, tb, x, xb]) => ({ title: l(t, tb), text: l(x, xb) }))

export const aboutPage = (ids: Ids) => ({
  title: 'About us',
  slug: 'about',
  hero: { type: 'none' },
  meta: {
    title: 'About us',
    description:
      'Fifteen years of planned residential land around Dhaka. Our story, values, team and land projects.',
  },
  layout: [
    {
      blockType: 'geHero',
      breadcrumb: l('About', 'আমাদের কথা'),
      heading: l(
        'Fifteen years\nselling land with\n*clean papers.*',
        'পনেরো বছর ধরে\nজমি বিক্রি\n*পরিষ্কার কাগজে।*',
      ),
      text: l(
        'Dhaka Western Valley is a planned town of residential plots at Hemayetpur, Savar, west of Dhaka. We buy only land with a clean title, build the roads and drains first, and show every document before you pay.',
        'ঢাকা ওয়েস্টার্ন ভ্যালি ঢাকার পশ্চিমে, সাভারের হেমায়েতপুরে আবাসিক প্লটের একটি পরিকল্পিত শহর। আমরা শুধু পরিষ্কার মালিকানার জমি কিনি, আগে রাস্তা ও ড্রেন বানাই, আর টাকা দেওয়ার আগেই সব কাগজ দেখাই।',
      ),
      image: img('aerial'),
      sideImage: img('family'),
    },
    {
      blockType: 'geTimeline',
      eyebrow: l('Our story', 'আমাদের গল্প'),
      heading: l(
        'From 12 plots in Savar to six land projects around Dhaka.',
        'সাভারের ১২টি প্লট থেকে ঢাকার চারপাশে ছয়টি ভূমি প্রকল্প।',
      ),
      items: [
        ['2010', '২০১০', 'Founded with 12 plots', '১২টি প্লট দিয়ে শুরু', 'Our first project in Savar: 12 plots, one 20-ft road, every deed registered on time.', 'সাভারে প্রথম প্রকল্প: ১২টি প্লট, একটি ২০ ফুট রাস্তা, প্রতিটি দলিল সময়মতো রেজিস্ট্রি।'],
        ['2014', '২০১৪', 'First planned project', 'প্রথম পরিকল্পিত প্রকল্প', 'A 60-plot project with a mosque plot, a park and drains built before the first sale.', 'মসজিদ প্লট, পার্ক ও ড্রেনসহ ৬০ প্লটের প্রকল্প — প্রথম বিক্রির আগেই ড্রেন তৈরি।'],
        ['2017', '২০১৭', 'Joined REHAB', 'রিহ্যাব সদস্যপদ', 'We began sharing every land document with buyers and their lawyers before booking.', 'বুকিংয়ের আগেই ক্রেতা ও তাঁদের আইনজীবীকে সব জমির কাগজ দেখানো শুরু করি।'],
        ['2020', '২০২০', '1,000 plot owners', '১,০০০ প্লট মালিক', 'Video site tours started during the lockdown — and stayed. Half our buyers now book after a tour.', 'লকডাউনে ভিডিও সাইট ট্যুর শুরু — এখনো চলছে। অর্ধেক ক্রেতা এখন ট্যুর দেখেই বুক করেন।'],
        ['2024', '২০২৪', 'North Valley launched', 'নর্থ ভ্যালি চালু', 'Phase 1 of the valley at Hemayetpur, Savar: 42 bigha around a 3-acre park.', 'হেমায়েতপুর, সাভারে ভ্যালির ফেজ ১: ৩ একরের পার্ক ঘিরে ৪২ বিঘা।'],
        ['2026', '২০২৬', 'North Valley ready, Hillview launched', 'নর্থ ভ্যালি প্রস্তুত, হিলভিউ চালু', 'North Valley plots ready to register; Lakeside roads being paved; Hillview open for pre-booking.', 'নর্থ ভ্যালির প্লট রেজিস্ট্রির জন্য প্রস্তুত; লেকসাইডের রাস্তা পাকা হচ্ছে; হিলভিউতে প্রি-বুকিং চলছে।'],
      ].map(([y, yb, t, tb, x, xb]) => ({ year: l(y, yb), title: l(t, tb), text: l(x, xb) })),
    },
    {
      blockType: 'geCards',
      cards: [
        {
          label: l('Vision', 'ভিশন'),
          style: 'sand',
          text: l(
            'Every family in Dhaka owning a plot of land they can build on without fear.',
            'ঢাকার প্রতিটি পরিবারের নিজের এক টুকরো জমি — যেখানে নিশ্চিন্তে বাড়ি বানানো যায়।',
          ),
        },
        {
          label: l('Mission', 'মিশন'),
          style: 'white',
          text: l(
            'Sell only legally clean, planned land — with roads, drains and papers ready — and register it on time.',
            'শুধু আইনগতভাবে পরিষ্কার, পরিকল্পিত জমি বিক্রি করা — রাস্তা, ড্রেন ও কাগজ প্রস্তুত রেখে — আর সময়মতো রেজিস্ট্রি করা।',
          ),
        },
      ],
    },
    {
      blockType: 'geAccordion',
      heading: l('What we hold to', 'যা আমরা মেনে চলি'),
      numbered: true,
      openFirst: true,
      background: 'paper',
      items: row4([
        ['Show the paper', 'কাগজ দেখান', 'If a buyer can’t verify it, we don’t say it. Documents first, sales talk second.', 'ক্রেতা যাচাই করতে না পারলে আমরা তা বলি না। আগে কাগজ, পরে বিক্রির কথা।'],
        ['Price is a promise', 'দাম একটি প্রতিশ্রুতি', 'The price per katha in the agreement is the price you pay. No surprise charges.', 'চুক্তিতে কাঠাপ্রতি যে দাম, আপনি সেটাই দেবেন। কোনো চমক খরচ নেই।'],
        ['Roads before sales', 'আগে রাস্তা, পরে বিক্রি', 'Land filling, roads and drains are planned and started before plots are sold.', 'প্লট বিক্রির আগেই মাটি ভরাট, রাস্তা ও ড্রেনের পরিকল্পনা ও কাজ শুরু।'],
        ['Answer the phone', 'ফোন ধরুন', 'Every buyer has a named relationship manager until the deed is in their hand.', 'দলিল হাতে পাওয়া পর্যন্ত প্রত্যেক ক্রেতার জন্য নির্দিষ্ট রিলেশনশিপ ম্যানেজার।'],
        ['Leave room to breathe', 'খোলা জায়গা রাখুন', 'Parks, a mosque, a school plot and wide roads in every project.', 'প্রতিটি প্রকল্পে পার্ক, মসজিদ, স্কুল প্লট ও চওড়া রাস্তা।'],
      ]),
    },
    {
      blockType: 'geStats',
      style: 'light',
      items: [
        ['15', '১৫', '', 'years selling land', 'বছর জমি বিক্রি'],
        ['6', '৬', '', 'land projects', 'ভূমি প্রকল্প'],
        ['1,800', '১,৮০০', '+', 'families own a plot', 'পরিবারের নিজের প্লট'],
        ['420', '৪২০', '', 'bigha planned', 'বিঘা পরিকল্পিত'],
        ['0', '০', '', 'title disputes, ever', 'মালিকানা বিরোধ, কখনো নয়'],
      ].map(([v, vb, s, t, tb]) => ({ value: l(v, vb), suffix: l(s, s), label: l(t, tb) })),
    },
    {
      blockType: 'geTeam',
      eyebrow: l('Leadership', 'নেতৃত্ব'),
      leader: {
        name: l('Md. Abdul Karim', 'মো. আবদুল করিম'),
        role: l('Founder & Chairman', 'প্রতিষ্ঠাতা ও চেয়ারম্যান'),
        quote: l(
          'Land is the one thing a family buys for its grandchildren. It has to be clean.',
          'জমি এমন জিনিস যা একটি পরিবার নাতি-নাতনিদের জন্য কেনে। তাই সেটা পরিষ্কার হতেই হবে।',
        ),
        text: l(
          'When I started Western Valley, almost every buyer I met knew someone who had paid for land that turned out to have three owners, or a plot that was never shown on the ground. We decided the only way to be different was to be checkable: every document open, every boundary pillar shown, every deed registered on the date we promised.',
          'ওয়েস্টার্ন ভ্যালি শুরুর সময় প্রায় প্রত্যেক ক্রেতা এমন কাউকে চিনতেন যিনি এমন জমির টাকা দিয়েছেন যার তিনজন মালিক বেরিয়েছে, অথবা প্লট কখনো মাঠে দেখানো হয়নি। আমরা ঠিক করলাম আলাদা হওয়ার একমাত্র উপায় — যাচাইযোগ্য হওয়া: প্রতিটি কাগজ খোলা, প্রতিটি সীমানা খুঁটি দেখানো, প্রতিটি দলিল কথামতো তারিখে রেজিস্ট্রি।',
        ),
        signature: true,
      },
      members: [
        ['Nasrin Akter', 'নাসরিন আক্তার', 'Managing Director', 'ব্যবস্থাপনা পরিচালক', 'MBA, Dhaka University. Leads sales, finance and the NRB desk.', 'এমবিএ, ঢাকা বিশ্ববিদ্যালয়। বিক্রয়, অর্থ ও এনআরবি ডেস্কের দায়িত্বে।'],
        ['Engr. Habibur Rahman', 'প্রকৌ. হাবিবুর রহমান', 'Director, Land Development', 'পরিচালক, ভূমি উন্নয়ন', 'Civil engineer. Runs land filling, roads and drains on every project.', 'সিভিল ইঞ্জিনিয়ার। প্রতিটি প্রকল্পে মাটি ভরাট, রাস্তা ও ড্রেনের দায়িত্বে।'],
        ['Adv. Shirin Sultana', 'অ্যাড. শিরিন সুলতানা', 'Head of Legal', 'আইন বিভাগের প্রধান', 'Supreme Court advocate. Checks the title of every piece of land we buy.', 'সুপ্রিম কোর্টের আইনজীবী। আমাদের কেনা প্রতিটি জমির মালিকানা যাচাই করেন।'],
        ['Kamrul Hasan', 'কামরুল হাসান', 'Head of Survey', 'জরিপ প্রধান', 'Licensed surveyor. Sets the boundary pillars and shows buyers their plot.', 'লাইসেন্সপ্রাপ্ত সার্ভেয়ার। সীমানা খুঁটি বসান ও ক্রেতাকে প্লট দেখান।'],
        ['Tahmina Begum', 'তাহমিনা বেগম', 'Head of Registry & After-Sales', 'রেজিস্ট্রি ও বিক্রয়-পরবর্তী সেবা প্রধান', 'Handles mutation, registry and handover papers for every owner.', 'প্রত্যেক মালিকের নামজারি, রেজিস্ট্রি ও হস্তান্তরের কাগজ দেখেন।'],
        ['Shafiqul Alam', 'শফিকুল আলম', 'Head of NRB Relations', 'এনআরবি রিলেশনস প্রধান', 'Has guided buyers from 18 countries through video tours and power-of-attorney deals.', '১৮টি দেশের ক্রেতাকে ভিডিও ট্যুর ও পাওয়ার অব অ্যাটর্নির মাধ্যমে সহায়তা করেছেন।'],
      ].map(([n, nb, r, rb, b, bb]) => ({ name: l(n, nb), role: l(r, rb), bio: l(b, bb) })),
    },
    {
      blockType: 'geSteps',
      heading: l('How we make a plot ready', 'যেভাবে একটি প্লট প্রস্তুত হয়'),
      text: l(
        'Six steps. A project doesn’t move to the next one until it passes the last.',
        'ছয়টি ধাপ। আগের ধাপ পার না হলে প্রকল্প পরের ধাপে যায় না।',
      ),
      style: 'line',
      background: 'grey',
      steps: row4([
        ['Land buying', 'জমি ক্রয়', 'Only land with a single owner line and no pending cases.', 'শুধু একক মালিকানার, মামলামুক্ত জমি।'],
        ['Legal check', 'আইনি যাচাই', 'An outside law firm checks 25 years of title, khatian and mutation.', 'বাইরের ল ফার্ম ২৫ বছরের মালিকানা, খতিয়ান ও নামজারি যাচাই করে।'],
        ['Layout & approval', 'লে-আউট ও অনুমোদন', 'Roads, parks and plots planned, layout approved before launch.', 'রাস্তা, পার্ক ও প্লটের পরিকল্পনা, চালুর আগে লে-আউট অনুমোদন।'],
        ['Land development', 'ভূমি উন্নয়ন', 'Land filling above the flood line, roads, drains and power line.', 'বন্যার স্তরের উপরে ভরাট, রাস্তা, ড্রেন ও বিদ্যুৎ লাইন।'],
        ['Plot handover', 'প্লট হস্তান্তর', 'Boundary pillars set and the plot shown to you on the ground.', 'সীমানা খুঁটি বসানো ও মাঠে আপনাকে প্লট দেখানো।'],
        ['Registry & mutation', 'রেজিস্ট্রি ও নামজারি', 'Deed registered in your name, mutation done with you.', 'আপনার নামে দলিল রেজিস্ট্রি, আপনার সাথে নামজারি।'],
      ]),
    },
    {
      blockType: 'geFeaturePanel',
      eyebrow: l('Land quality', 'জমির মান'),
      heading: l(
        'Ready to build on, not just a field with a sign.',
        'বাড়ি বানানোর জন্য প্রস্তুত, শুধু সাইনবোর্ডওয়ালা মাঠ নয়।',
      ),
      image: img('masterplan'),
      imagePosition: 'right',
      rows: [
        ['Land filling', 'মাটি ভরাট', '2 ft above the highest flood level', 'সর্বোচ্চ বন্যার স্তরের ২ ফুট উপরে'],
        ['Soil test', 'মাটি পরীক্ষা', 'Report for every block', 'প্রতিটি ব্লকের রিপোর্ট'],
        ['Roads', 'রাস্তা', '25–40 ft, paved, with side drains', '২৫–৪০ ফুট, পাকা, পাশে ড্রেন'],
        ['Utilities', 'ইউটিলিটি', 'Power and water line to every plot', 'প্রতিটি প্লটে বিদ্যুৎ ও পানির লাইন'],
        ['Boundary', 'সীমানা', 'Concrete pillars at every corner', 'প্রতিটি কোণে কংক্রিটের খুঁটি'],
      ].map(([a, ab, b, bb]) => ({ label: l(a, ab), value: l(b, bb) })),
    },
    {
      blockType: 'gePortfolio',
      heading: l('Our land projects', 'আমাদের ভূমি প্রকল্প'),
      showFilter: true,
      items: [
        { property: ids.greenValley, status: 'completed', year: '2026' },
        { property: ids.lakeView, status: 'ongoing', year: '2027' },
        { property: ids.riverside, status: 'upcoming', year: '2028' },
        { name: l('Shapla Plots', 'শাপলা প্লটস'), location: l('Savar', 'সাভার'), status: 'completed', year: '2012' },
        { name: l('Bokul Model Town', 'বকুল মডেল টাউন'), location: l('Ashulia', 'আশুলিয়া'), status: 'completed', year: '2016' },
        { name: l('Kadam Housing', 'কদম হাউজিং'), location: l('Savar', 'সাভার'), status: 'completed', year: '2021' },
      ],
    },
    {
      blockType: 'geRecognition',
      heading: l('Recognition & affiliations', 'স্বীকৃতি ও সদস্যপদ'),
      awards: [
        ['REHAB member', 'রিহ্যাব সদস্য', 'Membership no. [0000]', 'সদস্য নং [০০০০]'],
        ['Trade licence', 'ট্রেড লাইসেন্স', 'Dhaka North City Corporation [no.]', 'ঢাকা উত্তর সিটি কর্পোরেশন [নং]'],
        ['Best Land Project — North Valley', 'সেরা ভূমি প্রকল্প — নর্থ ভ্যালি', 'Dhaka Property Awards · 2025 (example)', 'ঢাকা প্রপার্টি অ্যাওয়ার্ডস · ২০২৫ (উদাহরণ)'],
      ].map(([t, tb, m, mb]) => ({ title: l(t, tb), meta: l(m, mb) })),
      partnersHeading: l('Partner banks', 'অংশীদার ব্যাংক'),
      partners: ['Northbridge Bank', 'Delta Home Finance', 'Riverline Bank'].map((n) => ({ name: l(n, n) })),
      quotes: [
        [
          'A land seller that shows you the boundary pillars before taking a taka.',
          'এক টাকা নেওয়ার আগেই সীমানা খুঁটি দেখায় — এমন জমি বিক্রেতা।',
          'Dhaka Business Review · 2025 (example)',
        ],
      ].map(([q, qb, s]) => ({ quote: l(q, qb), source: l(s, s) })),
    },
    {
      blockType: 'geImageText',
      image: img('family'),
      imagePosition: 'left',
      eyebrow: l('Community', 'সমাজে আমাদের অবদান'),
      heading: l('Good neighbours before the first house.', 'প্রথম বাড়ির আগেই ভালো প্রতিবেশী।'),
      stats: [
        ['3', '৩', 'mosque plots given to the community', 'মসজিদ প্লট সমাজকে দেওয়া'],
        ['5,000', '৫,০০০', 'trees planted along our roads', 'আমাদের রাস্তার পাশে গাছ লাগানো'],
        ['2', '২', 'village roads rebuilt near our projects', 'প্রকল্পের কাছে গ্রামের রাস্তা সংস্কার'],
      ].map(([v, vb, t, tb]) => ({ value: l(v, vb), label: l(t, tb) })),
    },
    {
      blockType: 'geCtaBand',
      style: 'gold',
      eyebrow: l('Come and see', 'এসে দেখুন'),
      heading: l('Stand on the land before you decide.', 'সিদ্ধান্তের আগে জমিতে দাঁড়ান।'),
      text: l(
        'Free pickup from Dhaka, every day of the week. See the plots, the papers and the price list.',
        'সপ্তাহের প্রতিদিন ঢাকা থেকে ফ্রি পিকআপ। প্লট, কাগজ ও মূল্যতালিকা দেখুন।',
      ),
      links: [{ label: l('Book a site visit', 'সাইট ভিজিট বুক করুন'), url: '/book-a-visit', style: 'solid' }],
    },
  ],
})

export const contactPage = (formId: number | null) => ({
  title: 'Contact',
  slug: 'contact',
  hero: { type: 'none' },
  meta: {
    title: 'Contact us',
    description:
      'Call, WhatsApp or visit Dhaka Western Valley in Uttara, Dhaka. Sat–Thu, 10am to 7pm. Free pickup for site visits.',
  },
  layout: [
    {
      blockType: 'geHero',
      breadcrumb: l('Contact', 'যোগাযোগ'),
      heading: l('Talk to a\nreal person*.*', 'কথা বলুন\nএকজন মানুষের সাথে*।*'),
      text: l(
        'Sat–Thu, 10am to 7pm. Average reply time on WhatsApp: **11 minutes**.',
        'শনি–বৃহস্পতি, সকাল ১০টা থেকে সন্ধ্যা ৭টা। হোয়াটসঅ্যাপে গড় উত্তর: **১১ মিনিট**।',
      ),
    },
    {
      blockType: 'geContactCards',
      mobileBar: true,
      cards: [
        {
          style: 'navy',
          icon: 'phone',
          label: l('Call sales', 'বিক্রয়ে কল করুন'),
          value: l('+880 1700-000000', '+৮৮০ ১৭০০-০০০০০০'),
          url: 'tel:+8801700000000',
          barLabel: l('Call', 'কল'),
        },
        {
          style: 'green',
          icon: 'whatsapp',
          label: l('WhatsApp', 'হোয়াটসঅ্যাপ'),
          value: l('Chat now', 'এখনই চ্যাট করুন'),
          url: 'https://wa.me/8801700000000',
          barLabel: l('WhatsApp', 'হোয়াটসঅ্যাপ'),
        },
        {
          style: 'white',
          icon: 'email',
          label: l('Email', 'ইমেইল'),
          value: l('info@dhakawesternvalley.com', 'info@dhakawesternvalley.com'),
          url: 'mailto:info@dhakawesternvalley.com',
        },
        {
          style: 'sand',
          icon: 'calendar',
          label: l('Free pickup', 'ফ্রি পিকআপ'),
          value: l('Book a site visit →', 'সাইট ভিজিট বুক করুন →'),
          url: '/projects',
          barLabel: l('Book visit', 'ভিজিট বুক'),
        },
      ],
    },
    {
      blockType: 'geContactForm',
      form: formId,
      heading: l('Send us a message', 'আমাদের বার্তা পাঠান'),
      submitLabel: l('Send message', 'বার্তা পাঠান'),
      note: l(
        'We never share your number. You can ask us to delete your details at any time.',
        'আমরা কখনো আপনার নম্বর শেয়ার করি না। যেকোনো সময় আপনার তথ্য মুছে ফেলতে বলতে পারেন।',
      ),
      successTitle: l('Message received.', 'বার্তা পেয়েছি।'),
      successText: l(
        'A relationship manager will contact you at the time you chose. You’ll get a WhatsApp confirmation too.',
        'আপনার বেছে নেওয়া সময়ে একজন রিলেশনশিপ ম্যানেজার যোগাযোগ করবেন। হোয়াটসঅ্যাপেও নিশ্চিতকরণ পাবেন।',
      ),
      offices: [
        {
          tab: l('Head office', 'প্রধান কার্যালয়'),
          name: l('Head office, Uttara', 'প্রধান কার্যালয়, উত্তরা'),
          address: l(
            'House 12, Road 7, Sector 4, Uttara, Dhaka 1230',
            'বাড়ি ১২, রোড ৭, সেক্টর ৪, উত্তরা, ঢাকা ১২৩০',
          ),
          hours: l('Sat–Thu, 10:00am – 7:00pm', 'শনি–বৃহস্পতি, সকাল ১০টা – সন্ধ্যা ৭টা'),
          phone: '+880 1700-000000',
          directionsUrl: 'https://maps.google.com/?q=Sector+4+Uttara+Dhaka',
        },
        {
          tab: l('North Valley site', 'নর্থ ভ্যালি সাইট'),
          name: l('North Valley site office', 'নর্থ ভ্যালি সাইট অফিস'),
          address: l('Main gate, Dhaka Western Valley, Hemayetpur, Savar', 'প্রধান ফটক, ঢাকা ওয়েস্টার্ন ভ্যালি, হেমায়েতপুর, সাভার'),
          hours: l('Daily, 10:00am – 8:00pm', 'প্রতিদিন, সকাল ১০টা – রাত ৮টা'),
          phone: '+880 1700-000003',
          directionsUrl: 'https://maps.google.com/?q=Hemayetpur+Savar',
        },
        {
          tab: l('Lakeside site', 'লেকসাইড সাইট'),
          name: l('Lakeside site office', 'লেকসাইড সাইট অফিস'),
          address: l(
            'Lake gate, Phase 2, Hemayetpur, Savar',
            'লেক গেট, ফেজ ২, হেমায়েতপুর, সাভার',
          ),
          hours: l('Daily, 9:00am – 6:00pm', 'প্রতিদিন, সকাল ৯টা – সন্ধ্যা ৬টা'),
          phone: '+880 1700-000004',
          directionsUrl: 'https://maps.google.com/?q=Hemayetpur+Savar',
        },
      ],
    },
    {
      blockType: 'geDesks',
      heading: l('Reach the right desk directly', 'সরাসরি সঠিক ডেস্কে যোগাযোগ করুন'),
      desks: [
        {
          name: l('Sales', 'বিক্রয়'),
          text: l('Prices, availability, site visits', 'দাম, প্রাপ্যতা, সাইট ভিজিট'),
          phone: '+880 1700-000000',
          email: 'sales@dhakawesternvalley.com',
        },
        {
          name: l('NRB desk', 'এনআরবি ডেস্ক'),
          text: l('Video visits, PoA, remittance', 'ভিডিও ভিজিট, পাওয়ার অব অ্যাটর্নি, রেমিট্যান্স'),
          phone: '+880 1700-000001',
          whatsapp: true,
          email: 'nrb@dhakawesternvalley.com',
        },
        {
          name: l('After-sales', 'বিক্রয়-পরবর্তী সেবা'),
          text: l('Registry, mutation & plot handover', 'রেজিস্ট্রি, নামজারি ও প্লট হস্তান্তর'),
          phone: '+880 1700-000002',
          email: 'care@dhakawesternvalley.com',
        },
      ],
    },
    {
      blockType: 'geSteps',
      heading: l('What happens after you contact us', 'যোগাযোগের পর যা হয়'),
      style: 'cards',
      background: 'paper',
      steps: [
        [
          'A call within 2 hours',
          '২ ঘণ্টার মধ্যে কল',
          'Your named relationship manager calls to understand your budget, family and timeline.',
          'আপনার নির্দিষ্ট রিলেশনশিপ ম্যানেজার আপনার বাজেট, পরিবার ও সময় বুঝতে কল করবেন।',
        ],
        [
          'A shortlist and documents',
          'শর্টলিস্ট ও কাগজপত্র',
          'Within a day, you get 2–3 matching plots with price sheets and land documents on WhatsApp.',
          'এক দিনের মধ্যে হোয়াটসঅ্যাপে ২–৩টি মানানসই অপশন, দামের তালিকা ও জমির কাগজ পাবেন।',
        ],
        [
          'A visit, on your terms',
          'আপনার সুবিধামতো ভিজিট',
          'On-site with free pickup or by live video. No booking pressure — ever.',
          'ফ্রি পিকআপসহ সাইটে অথবা লাইভ ভিডিওতে। বুকিংয়ের কোনো চাপ নেই — কখনোই।',
        ],
      ].map(([t, tb, x, xb]) => ({ title: l(t, tb), text: l(x, xb) })),
    },
    {
      blockType: 'geAccordion',
      heading: l('Before you reach out', 'যোগাযোগের আগে'),
      numbered: false,
      openFirst: false,
      background: 'white',
      items: [
        [
          'Do you charge for site visits or pickup?',
          'সাইট ভিজিট বা পিকআপের জন্য কি টাকা লাগে?',
          'No. Pickup inside Dhaka and the visit itself are free, with no obligation to book.',
          'না। ঢাকার ভেতরে পিকআপ ও ভিজিট দুটোই ফ্রি, বুকিংয়ের কোনো বাধ্যবাধকতা নেই।',
        ],
        [
          'Can I visit the head office on Friday?',
          'শুক্রবার কি প্রধান কার্যালয়ে আসা যায়?',
          'The head office is closed on Fridays, but our site offices are open on Fridays for site visits — Friday is our busiest visit day.',
          'শুক্রবার প্রধান কার্যালয় বন্ধ, তবে সাইট ভিজিটের জন্য সাইট অফিস খোলা — শুক্রবারই সবচেয়ে বেশি ভিজিট হয়।',
        ],
        [
          'I’m abroad — what’s the best way to reach you?',
          'আমি বিদেশে — কীভাবে যোগাযোগ করব?',
          'WhatsApp the NRB desk. We schedule calls in your time zone, including weekends.',
          'এনআরবি ডেস্কে হোয়াটসঅ্যাপ করুন। আমরা আপনার সময় অনুযায়ী কল ঠিক করি, ছুটির দিনেও।',
        ],
        [
          'I already own a Western Valley plot. Who helps with registry or mutation?',
          'আমার ওয়েস্টার্ন ভ্যালির প্লট আছে। রেজিস্ট্রি বা নামজারিতে কে সাহায্য করবে?',
          'Contact after-sales directly. They book your registry date and handle the mutation papers with you.',
          'সরাসরি বিক্রয়-পরবর্তী সেবায় যোগাযোগ করুন। তাঁরা রেজিস্ট্রির তারিখ ঠিক করেন ও নামজারির কাগজ আপনার সাথে সম্পন্ন করেন।',
        ],
      ].map(([t, tb, x, xb]) => ({ title: l(t, tb), text: l(x, xb) })),
    },
    {
      blockType: 'geCtaBand',
      style: 'plain',
      heading: l('Follow the land work.', 'জমির কাজ দেখুন।'),
      text: l(
        'Weekly site videos and handover days on our channels.',
        'আমাদের চ্যানেলে প্রতি সপ্তাহের সাইট ভিডিও ও হস্তান্তরের দিন।',
      ),
      links: [
        { label: l('Facebook', 'ফেসবুক'), url: 'https://facebook.com', style: 'outline' },
        { label: l('YouTube', 'ইউটিউব'), url: 'https://youtube.com', style: 'outline' },
        { label: l('Instagram', 'ইনস্টাগ্রাম'), url: 'https://instagram.com', style: 'outline' },
        { label: l('Book a site visit', 'সাইট ভিজিট বুক করুন'), url: '/book-a-visit', style: 'gold' },
      ],
    },
  ],
})

/** The Form Builder form used by the contact page (created once, not demo content). */
export const contactForm = {
  title: CONTACT_FORM_TITLE,
  submitButtonLabel: 'Send message',
  confirmation: 'Thank you — we will contact you soon.',
  fields: [
    { blockType: 'text', name: 'name', label: 'Full name', required: true, width: 50 },
    { blockType: 'text', name: 'phone', label: 'Phone', required: true, width: 50 },
    { blockType: 'email', name: 'email', label: 'Email', required: false, width: 50 },
    { blockType: 'text', name: 'property', label: 'Project', required: false, width: 50 },
    {
      blockType: 'select',
      name: 'interest',
      label: 'I’m interested in',
      required: false,
      width: 100,
      options: ['Ready plot', 'Plot under development', 'Launching project', 'NRB purchase', 'Registry / after-sales'].map((v) => ({
        label: v,
        value: v,
      })),
    },
    {
      blockType: 'select',
      name: 'contactTime',
      label: 'Best time to contact you',
      required: false,
      width: 100,
      options: [
        ['Morning (10am – 1pm)', 'Morning'],
        ['Afternoon (1pm – 4pm)', 'Afternoon'],
        ['Evening (4pm – 7pm)', 'Evening'],
        ['WhatsApp only (No calls)', 'WhatsApp only'],
      ].map(([label, value]) => ({ label, value })),
    },
    { blockType: 'textarea', name: 'message', label: 'Message', required: false, width: 100 },
  ],
}
