/**
 * Pushpodhara: more demo pages (copied from Dhaka Western Valley Phase 11), all made of the reusable
 * page blocks: Book a site visit, Installment calculator, Buyer's guide, After-sales service,
 * Plot owner stories, Privacy policy and Terms & conditions — plus the "Service request" form.
 * Texts are a starting point: the owner edits them in the admin.
 */
import { img, l } from './seed-data'

export const SERVICE_FORM_TITLE = 'Service request'

/** After-sales form: plot owners ask for help (registry, mutation, boundary), the team calls back. */
export const serviceForm = {
  title: SERVICE_FORM_TITLE,
  submitButtonLabel: 'Send request',
  confirmation: 'Thank you — the service team will call you within 48 hours.',
  fields: [
    { blockType: 'text', name: 'name', label: 'Full name', required: true, width: 50 },
    { blockType: 'text', name: 'phone', label: 'Phone', required: true, width: 50 },
    { blockType: 'text', name: 'property', label: 'Project', required: false, width: 50 },
    { blockType: 'text', name: 'unit', label: 'Plot number', required: false, width: 50 },
    {
      blockType: 'select',
      name: 'issue',
      label: 'What do you need help with?',
      required: false,
      width: 100,
      options: [
        'Registry date',
        'Mutation (namjari)',
        'Boundary pillars / plot demarcation',
        'Installment & receipts',
        'Power / water connection',
        'Something else',
      ].map((v) => ({ label: v, value: v })),
    },
    {
      blockType: 'select',
      name: 'urgency',
      label: 'How urgent is it?',
      required: false,
      width: 100,
      options: [
        { label: 'Urgent (Within 24 hours)', value: 'Urgent' },
        { label: 'Normal (Within 48 hours)', value: 'Normal' },
        { label: 'Can wait (This week)', value: 'Can wait' },
      ],
    },
    {
      blockType: 'textarea',
      name: 'message',
      label: 'Tell us more',
      required: true,
      width: 100,
    },
  ],
}

const pairs = (rows: string[][]) =>
  rows.map(([t, tb, x, xb]) => ({ title: l(t, tb), text: l(x, xb) }))

/* ------------------------------------------------------------------ */
/* Rich text (Lexical) helpers for the policy pages                     */
/* ------------------------------------------------------------------ */

const text = (t: string, bold = false) => ({
  type: 'text',
  text: t,
  format: bold ? 1 : 0,
  style: '',
  mode: 'normal',
  detail: 0,
  version: 1,
})
const base = { format: '', indent: 0, version: 1, direction: 'ltr' }
const P = (t: string) => ({ type: 'paragraph', textFormat: 0, ...base, children: [text(t)] })
const H = (t: string) => ({ type: 'heading', tag: 'h2', ...base, children: [text(t)] })
const UL = (items: string[]) => ({
  type: 'list',
  listType: 'bullet',
  tag: 'ul',
  start: 1,
  ...base,
  children: items.map((t, i) => ({ type: 'listitem', value: i + 1, ...base, children: [text(t)] })),
})
const doc = (nodes: unknown[]) => ({ root: { type: 'root', ...base, children: nodes } })

/** English text; the Bangla version starts with a short note and shows the English text. */
const legal = (nodes: unknown[]) =>
  l(
    doc(nodes) as never,
    doc([P('বাংলা সংস্করণ শিগগিরই আসছে। ততক্ষণ নিচের ইংরেজি সংস্করণটি প্রযোজ্য।'), ...nodes]) as never,
  )

type Ids = { greenValley: number; lakeView: number; riverside: number }
type Forms = { visit: number | null; service: number | null }

/* ------------------------------------------------------------------ */
/* Book a site visit                                                    */
/* ------------------------------------------------------------------ */

const bookVisitPage = (forms: Forms) => ({
  title: 'Book a site visit',
  slug: 'book-a-visit',
  hero: { type: 'none' },
  meta: {
    title: 'Book a site visit',
    description:
      'Book a free site visit with pickup inside Dhaka, or a live video tour on WhatsApp. A relationship manager confirms within 2 hours.',
  },
  layout: [
    {
      blockType: 'geHero',
      breadcrumb: l('Book a visit', 'ভিজিট বুক করুন'),
      heading: l('See it in person.\nWe’ll *pick you up*.', 'নিজের চোখে দেখুন।\nআমরা *নিয়ে যাব*।'),
      text: l(
        'Free pickup inside Dhaka, or a live video tour on WhatsApp. **No booking pressure** — bring your family and your lawyer.',
        'ঢাকার ভেতরে ফ্রি পিকআপ, অথবা হোয়াটসঅ্যাপে লাইভ ভিডিও ট্যুর। **বুকিংয়ের কোনো চাপ নেই** — পরিবার ও আইনজীবী সাথে আনুন।',
      ),
    },
    {
      blockType: 'geVisitForm',
      form: forms.visit,
      anchor: 'visit',
      eyebrow: l('Schedule a visit', 'ভিজিটের সময় ঠিক করুন'),
      heading: l('Pick a day. We do the rest.', 'একটি দিন বেছে নিন। বাকিটা আমাদের।'),
      points: pairs([
        [
          'Confirmed within 2 hours',
          '২ ঘণ্টার মধ্যে নিশ্চিত',
          'A relationship manager calls to confirm.',
          'একজন রিলেশনশিপ ম্যানেজার কল করে নিশ্চিত করবেন।',
        ],
        [
          'Free pickup inside Dhaka',
          'ঢাকার ভেতরে ফ্রি পিকআপ',
          'Car from your home to the site and back.',
          'বাসা থেকে সাইটে গাড়িতে আনা-নেওয়া।',
        ],
        [
          'Video tour from abroad',
          'বিদেশ থেকে ভিডিও ট্যুর',
          'Live on WhatsApp, in your time zone.',
          'আপনার সময় অনুযায়ী হোয়াটসঅ্যাপে লাইভ।',
        ],
      ]),
      phoneLabel: l('Rather talk now?', 'এখনই কথা বলতে চান?'),
      phone: '+880 1700-000000',
      phoneNote: l('Sat–Thu, 10am–7pm', 'শনি–বৃহস্পতি, সকাল ১০টা–সন্ধ্যা ৭টা'),
      submitLabel: l('Confirm my visit', 'ভিজিট নিশ্চিত করুন'),
      successTitle: l('Visit requested, {name}.', 'ভিজিটের অনুরোধ পেয়েছি, {name}।'),
      successText: l(
        'Your relationship manager will call you within 2 hours to confirm. A WhatsApp confirmation follows.',
        'আপনার রিলেশনশিপ ম্যানেজার ২ ঘণ্টার মধ্যে কল করে নিশ্চিত করবেন। হোয়াটসঅ্যাপেও জানানো হবে।',
      ),
    },
    {
      blockType: 'geSteps',
      style: 'cards',
      background: 'paper',
      heading: l('What happens on the day', 'ভিজিটের দিন যা হয়'),
      steps: pairs([
        [
          'We pick you up',
          'আমরা আপনাকে নিয়ে যাই',
          'A car comes to your home at the time you chose — inside Dhaka, at no cost.',
          'আপনার বেছে নেওয়া সময়ে গাড়ি আপনার বাসায় যায় — ঢাকার ভেতরে, বিনা খরচে।',
        ],
        [
          'You see everything',
          'আপনি সব দেখেন',
          'The site, your plot and its boundary pillars, the roads and the neighbourhood — at your own pace.',
          'সাইট, আপনার প্লট ও সীমানা খুঁটি, রাস্তা ও এলাকা — নিজের মতো করে।',
        ],
        [
          'You get the papers',
          'আপনি কাগজ পান',
          'Price sheet and the land document file to take home and check with your lawyer.',
          'দামের তালিকা ও জমির কাগজের ফাইল — বাসায় নিয়ে আইনজীবীর সাথে যাচাই করুন।',
        ],
      ]),
    },
    {
      blockType: 'geProjects',
      eyebrow: l('You can visit', 'যা দেখতে পারেন'),
      heading: l('Our land projects', 'আমাদের ভূমি প্রকল্প'),
      link: { label: l('All projects →', 'সব প্রকল্প →'), url: '/projects' },
      count: 6,
      showTypeFilter: false,
    },
    {
      blockType: 'geAccordion',
      heading: l('Before your visit', 'ভিজিটের আগে'),
      numbered: false,
      openFirst: true,
      background: 'white',
      items: pairs([
        [
          'Is the pickup really free?',
          'পিকআপ কি সত্যিই ফ্রি?',
          'Yes. Pickup and drop inside Dhaka are free, and there is no obligation to book.',
          'হ্যাঁ। ঢাকার ভেতরে আনা-নেওয়া ফ্রি, বুকিংয়ের কোনো বাধ্যবাধকতা নেই।',
        ],
        [
          'Can I visit on Friday?',
          'শুক্রবার কি ভিজিট করা যায়?',
          'Yes — Friday is our busiest visit day. Site offices are open from 9am to 6pm.',
          'হ্যাঁ — শুক্রবারই সবচেয়ে বেশি ভিজিট হয়। সাইট অফিস সকাল ৯টা থেকে সন্ধ্যা ৬টা খোলা।',
        ],
        [
          'How long does a visit take?',
          'একটি ভিজিটে কত সময় লাগে?',
          'Plan for about half a day, including the drive from Dhaka.',
          'ঢাকা থেকে যাতায়াতসহ প্রায় অর্ধেক দিন ধরে রাখুন।',
        ],
        [
          'I live abroad. Can I still “visit”?',
          'আমি বিদেশে থাকি। কি “ভিজিট” করতে পারব?',
          'Yes — choose “Video tour”. We walk the site live on WhatsApp at a time that suits you.',
          'হ্যাঁ — “ভিডিও ট্যুর” বেছে নিন। আপনার সুবিধামতো সময়ে হোয়াটসঅ্যাপে লাইভ সাইট দেখানো হবে।',
        ],
      ]),
    },
  ],
})

/* ------------------------------------------------------------------ */
/* Installment calculator (Western Valley: plot installments, not a home loan)  */
/* ------------------------------------------------------------------ */

const emiPage = () => ({
  title: 'Installment calculator',
  slug: 'installment-calculator',
  hero: { type: 'none' },
  meta: {
    title: 'Installment calculator',
    description:
      'Work out the booking money and the monthly installment for a Western Valley plot — up to 48 months, no interest from us.',
  },
  layout: [
    {
      blockType: 'geHero',
      breadcrumb: l('Installment calculator', 'কিস্তি ক্যালকুলেটর'),
      heading: l('Know your\n*monthly number*.', 'জেনে নিন আপনার\n*মাসিক কিস্তি*।'),
      text: l(
        'Pick the plot size and the number of months. The numbers are an estimate — your price sheet has the exact plot price.',
        'প্লটের মাপ আর কত মাস তা বেছে নিন। এটি একটি আনুমানিক হিসাব — প্রাইস শিটে প্লটের সঠিক দাম থাকে।',
      ),
    },
    {
      blockType: 'geEmi',
      mode: 'installment',
      eyebrow: l('Installment plan', 'কিস্তির পরিকল্পনা'),
      heading: l('Work out your installment.', 'আপনার কিস্তি হিসাব করুন।'),
      text: l(
        'Booking money and down payment first, then equal monthly installments with no interest from us.',
        'প্রথমে বুকিং মানি ও ডাউন পেমেন্ট, তারপর সমান মাসিক কিস্তি — আমাদের কোনো সুদ নেই।',
      ),
      points: [
        ['10% booking money, 20% down payment', '১০% বুকিং মানি, ২০% ডাউন পেমেন্ট'],
        ['24, 36 or 48 months', '২৪, ৩৬ বা ৪৮ মাস'],
        ['5% discount for one-time payment', 'এককালীন পরিশোধে ৫% ছাড়'],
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
        'Indicative only — North Valley price per katha. Prices differ by project and plot (corner plots +10%).',
        'শুধু ধারণার জন্য — নর্থ ভ্যালির কাঠাপ্রতি দাম। প্রকল্প ও প্লট অনুযায়ী দাম ভিন্ন (কর্নার প্লট +১০%)।',
      ),
      link: { label: l('Get a price sheet', 'প্রাইস শিট নিন'), url: '/contact' },
    },
    {
      blockType: 'geSteps',
      style: 'line',
      background: 'grey',
      heading: l('How paying for a plot works', 'প্লটের টাকা যেভাবে পরিশোধ করবেন'),
      text: l(
        'Every payment gets a receipt, and the price per katha is fixed in the agreement.',
        'প্রতিটি পরিশোধের রসিদ পাবেন, আর কাঠাপ্রতি দাম চুক্তিতে নির্দিষ্ট।',
      ),
      steps: pairs([
        ['Book your plot', 'প্লট বুক করুন', 'Pay 10% booking money and sign the fixed-price agreement.', '১০% বুকিং মানি দিন ও নির্দিষ্ট দামের চুক্তি করুন।'],
        ['Down payment', 'ডাউন পেমেন্ট', 'Pay 20% within 30 days of booking.', 'বুকিংয়ের ৩০ দিনের মধ্যে ২০% পরিশোধ করুন।'],
        ['Monthly installments', 'মাসিক কিস্তি', 'The rest in 24, 36 or 48 equal months — bank transfer or cheque.', 'বাকি টাকা ২৪, ৩৬ বা ৪৮টি সমান মাসিক কিস্তিতে — ব্যাংক ট্রান্সফার বা চেক।'],
        ['Registry', 'রেজিস্ট্রি', 'The deed is registered in your name the month you finish paying.', 'পরিশোধ শেষের মাসেই আপনার নামে দলিল রেজিস্ট্রি।'],
      ]),
    },
    {
      blockType: 'geAccordion',
      heading: l('Installment questions', 'কিস্তি নিয়ে প্রশ্ন'),
      numbered: false,
      openFirst: true,
      background: 'white',
      items: pairs([
        [
          'Is there any interest on the installments?',
          'কিস্তিতে কি সুদ আছে?',
          'No. Up to 48 months, the price per katha stays the same — no interest from us.',
          'না। ৪৮ মাস পর্যন্ত কাঠাপ্রতি দাম একই থাকে — আমাদের কোনো সুদ নেই।',
        ],
        [
          'What if I miss an installment?',
          'কিস্তি দিতে দেরি হলে কী হবে?',
          'Talk to your relationship manager. A short delay can be moved to the end of the plan.',
          'আপনার রিলেশনশিপ ম্যানেজারের সাথে কথা বলুন। অল্প দেরি হলে কিস্তি শেষে সরানো যায়।',
        ],
        [
          'Can I pay from abroad?',
          'বিদেশ থেকে কি পরিশোধ করা যায়?',
          'Yes. NRB buyers pay by bank remittance; the NRB desk sends every receipt by email.',
          'হ্যাঁ। প্রবাসীরা ব্যাংক রেমিট্যান্সে পরিশোধ করেন; এনআরবি ডেস্ক প্রতিটি রসিদ ইমেইলে পাঠায়।',
        ],
        [
          'Can I get a bank loan for land?',
          'জমির জন্য কি ব্যাংক ঋণ পাওয়া যায়?',
          'Some banks give land-purchase loans. We share the papers your bank asks for.',
          'কিছু ব্যাংক জমি কেনার ঋণ দেয়। ব্যাংক যে কাগজ চায় আমরা তা দিই।',
        ],
      ]),
    },
    {
      blockType: 'geCtaBand',
      style: 'gold',
      heading: l('Want a payment plan made for you?', 'আপনার জন্য একটি পেমেন্ট প্ল্যান চান?'),
      text: l(
        'Tell us your budget. A relationship manager prepares a plan with the plot, booking and installments.',
        'আপনার বাজেট জানান। একজন রিলেশনশিপ ম্যানেজার প্লট, বুকিং ও কিস্তিসহ একটি প্ল্যান বানিয়ে দেবেন।',
      ),
      links: [
        { label: l('Book a site visit', 'সাইট ভিজিট বুক করুন'), url: '/book-a-visit', style: 'solid' },
        { label: l('Contact us', 'যোগাযোগ করুন'), url: '/contact', style: 'outline' },
      ],
    },
  ],
})

/* ------------------------------------------------------------------ */
/* Buyer's guide                                                        */
/* ------------------------------------------------------------------ */

const buyersGuidePage = () => ({
  title: 'Buyer’s guide',
  slug: 'buyers-guide',
  hero: { type: 'none' },
  meta: {
    title: 'Buyer’s guide — buying land around Dhaka',
    description:
      'The steps, the land documents to check and the costs besides the price when you buy a plot of land around Dhaka.',
  },
  layout: [
    {
      blockType: 'geHero',
      breadcrumb: l('Buyer’s guide', 'ক্রেতার গাইড'),
      heading: l('Buying land around Dhaka,\n*step by step*.', 'ঢাকার আশপাশে জমি কেনা,\n*ধাপে ধাপে*।'),
      text: l(
        'What to check, what to sign and what to pay — in plain words. Keep this page open when you talk to any developer, including us.',
        'কী যাচাই করবেন, কী সই করবেন, কী দেবেন — সহজ কথায়। যেকোনো ডেভেলপারের সাথে কথা বলার সময় এই পাতাটি খোলা রাখুন, আমাদের সাথেও।',
      ),
    },
    {
      blockType: 'geSteps',
      style: 'line',
      background: 'grey',
      heading: l('The buying steps', 'কেনার ধাপগুলো'),
      steps: pairs([
        [
          'Shortlist',
          'বাছাই',
          'Compare projects, plot sizes and the real price per katha online.',
          'অনলাইনে প্রকল্প, প্লটের মাপ ও কাঠাপ্রতি আসল দাম তুলনা করুন।',
        ],
        [
          'Visit',
          'ভিজিট',
          'Stand on the plot, see its boundary pillars and the road in front.',
          'প্লটে দাঁড়ান, সীমানা খুঁটি ও সামনের রাস্তা দেখুন।',
        ],
        [
          'Check papers',
          'কাগজ যাচাই',
          'Your lawyer checks the land documents before you pay.',
          'টাকা দেওয়ার আগে আপনার আইনজীবী জমির কাগজ যাচাই করেন।',
        ],
        [
          'Book',
          'বুকিং',
          'Pay booking money and sign a fixed-price agreement.',
          'বুকিং মানি দিন ও নির্দিষ্ট দামের চুক্তি করুন।',
        ],
        [
          'Pay instalments',
          'কিস্তি',
          'Follow the payment schedule; get a receipt for every payment.',
          'কিস্তির তালিকা মেনে চলুন; প্রতিটি টাকার রসিদ নিন।',
        ],
        [
          'Registry & mutation',
          'রেজিস্ট্রি ও নামজারি',
          'The deed is registered in your name, then the mutation is done.',
          'আপনার নামে দলিল রেজিস্ট্রি, তারপর নামজারি।',
        ],
      ]),
    },
    {
      blockType: 'geAccordion',
      heading: l('Documents to check before you pay', 'টাকা দেওয়ার আগে যে কাগজ যাচাই করবেন'),
      intro: l(
        'Ask for copies of all of these. A good developer shares them before booking.',
        'এগুলোর সব কপি চেয়ে নিন। ভালো ডেভেলপার বুকিংয়ের আগেই দেখায়।',
      ),
      numbered: true,
      openFirst: true,
      background: 'paper',
      items: pairs([
        [
          'Khatian (CS, SA, RS, BS)',
          'খতিয়ান (সিএস, এসএ, আরএস, বিএস)',
          'The record-of-rights from each land survey. The owner’s name should follow a clear line from survey to survey.',
          'প্রতিটি জরিপের মালিকানার রেকর্ড। এক জরিপ থেকে আরেক জরিপে মালিকের নাম পরিষ্কারভাবে মিলতে হবে।',
        ],
        [
          'Title deeds (dolil) and chain',
          'দলিল ও মালিকানার ধারাবাহিকতা',
          'All past sale deeds, ideally covering 25 years, showing how the land came to the current owner.',
          'আগের সব বিক্রয় দলিল, সম্ভব হলে ২৫ বছরের, যাতে দেখা যায় জমি কীভাবে বর্তমান মালিকের কাছে এসেছে।',
        ],
        [
          'Mutation (namjari) and DCR',
          'নামজারি ও ডিসিআর',
          'Proof that the land office recorded the current owner, with the fee receipt (DCR).',
          'ভূমি অফিস বর্তমান মালিকের নাম রেকর্ড করেছে তার প্রমাণ, ফি-র রসিদসহ (ডিসিআর)।',
        ],
        [
          'Land development tax receipts',
          'ভূমি উন্নয়ন কর রসিদ',
          'Up-to-date tax receipts show there are no unpaid dues on the land.',
          'হালনাগাদ রসিদ দেখায় জমির কোনো বকেয়া কর নেই।',
        ],
        [
          'Layout approval and plot map',
          'লে-আউট অনুমোদন ও প্লট নকশা',
          'The approved layout plan with your plot number, size and the road in front of it.',
          'আপনার প্লট নম্বর, মাপ ও সামনের রাস্তাসহ অনুমোদিত লে-আউট।',
        ],
        [
          'Non-encumbrance certificate',
          'দায়মুক্তি সনদ',
          'Shows the land is not mortgaged or under a court case.',
          'দেখায় জমি বন্ধক বা মামলার আওতায় নেই।',
        ],
      ]),
    },
    {
      blockType: 'geFeaturePanel',
      eyebrow: l('Costs besides the price', 'দামের বাইরের খরচ'),
      heading: l('Know every cost before you sign.', 'সই করার আগে সব খরচ জেনে নিন।'),
      image: img('aerial'),
      imagePosition: 'right',
      rows: [
        [
          'Registration fee & stamp duty',
          'রেজিস্ট্রেশন ফি ও স্ট্যাম্প ডিউটি',
          'Set by the government',
          'সরকার নির্ধারিত',
        ],
        [
          'Local government & source tax',
          'স্থানীয় সরকার ও উৎস কর',
          'Set by the government',
          'সরকার নির্ধারিত',
        ],
        ['Mutation (namjari) fee', 'নামজারি ফি', 'Paid at the land office', 'ভূমি অফিসে দিতে হয়'],
        [
          'Corner plot premium',
          'কর্নার প্লটের বাড়তি দাম',
          '+10%, written in the price sheet',
          '+১০%, প্রাইস শিটে লেখা',
        ],
        [
          'Power & water connection',
          'বিদ্যুৎ ও পানির সংযোগ',
          'Should be in the price sheet',
          'প্রাইস শিটে থাকা উচিত',
        ],
      ].map(([a, ab, b, bb]) => ({ label: l(a, ab), value: l(b, bb) })),
    },
    {
      blockType: 'geAccordion',
      heading: l('Words you will hear', 'যে শব্দগুলো শুনবেন'),
      numbered: false,
      openFirst: false,
      background: 'white',
      items: pairs([
        [
          'Mouza and dag number',
          'মৌজা ও দাগ নম্বর',
          'The survey area (mouza) and the plot number (dag) that identify a piece of land on the map.',
          'জরিপ এলাকা (মৌজা) ও প্লট নম্বর (দাগ), যা দিয়ে নকশায় জমি চেনা যায়।',
        ],
        [
          'Porcha',
          'পর্চা',
          'A certified copy of a khatian, issued by the land office.',
          'ভূমি অফিস থেকে দেওয়া খতিয়ানের সত্যায়িত কপি।',
        ],
        [
          'Power of attorney',
          'পাওয়ার অব অ্যাটর্নি',
          'A document that lets someone sign for you — common for buyers living abroad.',
          'যে কাগজে অন্য কেউ আপনার হয়ে সই করতে পারেন — বিদেশে থাকা ক্রেতাদের জন্য প্রচলিত।',
        ],
        [
          'Joint venture (JV)',
          'জয়েন্ট ভেঞ্চার',
          'A landowner gives land, a developer builds, and both share the flats — common if you build on your plot later.',
          'জমির মালিক জমি দেন, ডেভেলপার ভবন বানান, দুজন ফ্ল্যাট ভাগ করেন — পরে নিজের প্লটে বাড়ি বানাতে প্রচলিত।',
        ],
        [
          'REHAB',
          'রিহ্যাব',
          'Real Estate & Housing Association of Bangladesh, the developers’ trade body.',
          'রিয়েল এস্টেট অ্যান্ড হাউজিং অ্যাসোসিয়েশন অব বাংলাদেশ, ডেভেলপারদের সংগঠন।',
        ],
      ]),
    },
    {
      blockType: 'geCtaBand',
      style: 'navy',
      heading: l('Questions about a document?', 'কোনো কাগজ নিয়ে প্রশ্ন আছে?'),
      text: l(
        'Our legal team explains any paper in our files, in Bangla or English.',
        'আমাদের আইন বিভাগ আমাদের ফাইলের যেকোনো কাগজ বাংলা বা ইংরেজিতে বুঝিয়ে দেয়।',
      ),
      links: [{ label: l('Ask us', 'জিজ্ঞেস করুন'), url: '/contact', style: 'gold' }],
    },
  ],
})

/* ------------------------------------------------------------------ */
/* After-sales service                                                  */
/* ------------------------------------------------------------------ */

const afterSalesPage = (forms: Forms) => ({
  title: 'After-sales service',
  slug: 'after-sales',
  hero: { type: 'none' },
  meta: {
    title: 'After-sales service',
    description:
      'Western Valley plot owners: registry, mutation, boundary demarcation and installment receipts — reach the after-sales team. Most requests are answered within 48 hours.',
  },
  layout: [
    {
      blockType: 'geHero',
      breadcrumb: l('After-sales', 'বিক্রয়-পরবর্তী সেবা'),
      heading: l(
        'Already a plot owner?\nWe’re *still here*.',
        'ইতিমধ্যে প্লট মালিক?\nআমরা *এখনও পাশে আছি*।',
      ),
      text: l(
        'Registry, **mutation (namjari)**, boundary pillars and receipts — one team helps you until the land is fully in your name.',
        'রেজিস্ট্রি, **নামজারি**, সীমানা খুঁটি ও রসিদ — জমি পুরোপুরি আপনার নামে না হওয়া পর্যন্ত একটি দল পাশে থাকে।',
      ),
    },
    {
      blockType: 'geContactCards',
      mobileBar: false,
      cards: [
        {
          style: 'navy',
          icon: 'phone',
          label: l('Call after-sales', 'বিক্রয়-পরবর্তী সেবায় কল'),
          value: l('+880 1700-000002', '+৮৮০ ১৭০০-০০০০০২'),
          url: 'tel:+8801700000002',
        },
        {
          style: 'green',
          icon: 'whatsapp',
          label: l('WhatsApp', 'হোয়াটসঅ্যাপ'),
          value: l('Send a photo of your papers', 'কাগজের ছবি পাঠান'),
          url: 'https://wa.me/8801700000002',
        },
        {
          style: 'white',
          icon: 'email',
          label: l('Email', 'ইমেইল'),
          value: l('care@dhakawesternvalley.com', 'care@dhakawesternvalley.com'),
          url: 'mailto:care@dhakawesternvalley.com',
        },
      ],
    },
    {
      blockType: 'geVisitForm',
      form: forms.service,
      anchor: 'request',
      eyebrow: l('Service request', 'সার্ভিস অনুরোধ'),
      heading: l('Tell us what you need.', 'কী দরকার জানান।'),
      points: pairs([
        [
          'A call within 48 hours',
          '৪৮ ঘণ্টার মধ্যে কল',
          'Registry dates and boundary questions: within 24 hours.',
          'রেজিস্ট্রির তারিখ ও সীমানার প্রশ্ন: ২৪ ঘণ্টার মধ্যে।',
        ],
        [
          'One person for your file',
          'আপনার ফাইলে একজন',
          'The same officer follows your request to the end.',
          'একই কর্মকর্তা শেষ পর্যন্ত আপনার অনুরোধ দেখেন।',
        ],
        [
          'Plot shown again, free',
          'আবার প্লট দেখানো, ফ্রি',
          'Our surveyor re-checks your boundary pillars any time.',
          'আমাদের সার্ভেয়ার যেকোনো সময় আপনার সীমানা খুঁটি আবার দেখিয়ে দেন।',
        ],
      ]),
      phoneLabel: l('Need help now?', 'এখনই সাহায্য দরকার?'),
      phone: '+880 1700-000002',
      phoneNote: l('Sat–Thu, 10am–7pm', 'শনি–বৃহস্পতি, সকাল ১০টা–সন্ধ্যা ৭টা'),
      submitLabel: l('Send request', 'অনুরোধ পাঠান'),
      successTitle: l('Request received, {name}.', 'অনুরোধ পেয়েছি, {name}।'),
      successText: l(
        'The after-sales team will call you. Keep your reference number.',
        'বিক্রয়-পরবর্তী সেবা দল আপনাকে কল করবে। রেফারেন্স নম্বরটি রেখে দিন।',
      ),
    },
    {
      blockType: 'geCompare',
      eyebrow: l('What we do for you', 'আমরা যা করে দিই'),
      heading: l('From last installment to land in your name.', 'শেষ কিস্তি থেকে আপনার নামে জমি পর্যন্ত।'),
      text: l(
        'Counted from the month you finish paying.',
        'পরিশোধ শেষের মাস থেকে গণনা।',
      ),
      colA: l('What we do', 'আমরা যা করি'),
      colB: l('When', 'কখন'),
      rows: [
        ['Registry', 'রেজিস্ট্রি', 'Deed prepared and registered at the sub-registry office', 'দলিল তৈরি ও সাব-রেজিস্ট্রি অফিসে রেজিস্ট্রি', 'Same month', 'একই মাসে'],
        ['Mutation', 'নামজারি', 'Namjari filed at the land office, DCR handed to you', 'ভূমি অফিসে নামজারি, ডিসিআর আপনার হাতে', 'Within 3 months', '৩ মাসের মধ্যে'],
        ['Plot handover', 'প্লট হস্তান্তর', 'Boundary pillars checked and handover letter signed', 'সীমানা খুঁটি যাচাই ও হস্তান্তরপত্রে সই', 'On request', 'অনুরোধে'],
        ['Building plan help', 'নকশা অনুমোদনে সাহায্য', 'Papers you need to apply for your house design approval', 'বাড়ির নকশা অনুমোদনের জন্য যে কাগজ লাগে', 'Any time', 'যেকোনো সময়'],
      ].map(([a, ab, b, bb, c, cb]) => ({ label: l(a, ab), a: l(b, bb), b: l(c, cb) })),
    },
    {
      blockType: 'geSteps',
      style: 'cards',
      background: 'paper',
      heading: l('How a request is handled', 'অনুরোধ যেভাবে সমাধান হয়'),
      steps: pairs([
        ['You tell us', 'আপনি জানান', 'Use the form, WhatsApp a photo or call after-sales.', 'ফর্ম পূরণ করুন, হোয়াটসঅ্যাপে ছবি পাঠান বা কল করুন।'],
        ['We prepare it', 'আমরা প্রস্তুত করি', 'Papers, dates or a surveyor visit — planned with you.', 'কাগজ, তারিখ বা সার্ভেয়ারের ভিজিট — আপনার সাথে ঠিক করে।'],
        ['Done and signed', 'সম্পন্ন ও স্বাক্ষর', 'You get the papers in hand and sign the receipt.', 'কাগজ হাতে পান ও রসিদে সই করেন।'],
      ]),
    },
    {
      blockType: 'geAccordion',
      heading: l('Plot owner questions', 'প্লট মালিকদের প্রশ্ন'),
      numbered: false,
      openFirst: true,
      background: 'white',
      items: pairs([
        [
          'Who pays the registry costs?',
          'রেজিস্ট্রির খরচ কে দেয়?',
          'Government fees, stamp duty and taxes are paid by the buyer. We give you a written estimate early.',
          'সরকারি ফি, স্ট্যাম্প ডিউটি ও কর ক্রেতা দেন। আমরা আগেই লিখিত হিসাব দিই।',
        ],
        [
          'Can someone else do the registry for me?',
          'আমার হয়ে কি অন্য কেউ রেজিস্ট্রি করতে পারেন?',
          'Yes, with a registered power of attorney — common for buyers living abroad.',
          'হ্যাঁ, রেজিস্টার্ড পাওয়ার অব অ্যাটর্নি দিয়ে — বিদেশে থাকা ক্রেতাদের জন্য প্রচলিত।',
        ],
        [
          'Can I sell my plot later?',
          'পরে কি প্লট বিক্রি করতে পারব?',
          'Yes, after the registry and mutation are done. We can help you find a buyer.',
          'হ্যাঁ, রেজিস্ট্রি ও নামজারি হওয়ার পর। আমরা ক্রেতা খুঁজতে সাহায্য করতে পারি।',
        ],
      ]),
    },
  ],
})

/* ------------------------------------------------------------------ */
/* Plot owner stories                                                   */
/* ------------------------------------------------------------------ */

const storiesPage = () => ({
  title: 'Plot owner stories',
  slug: 'plot-owner-stories',
  hero: { type: 'none' },
  meta: {
    title: 'Plot owner stories',
    description: 'Families who bought a Western Valley plot, in their own words.',
  },
  layout: [
    {
      blockType: 'geHero',
      breadcrumb: l('Plot owner stories', 'প্লট মালিকদের গল্প'),
      heading: l('1,800 families.\nHere are *a few*.', '১,৮০০ পরিবার।\nতাদের *কয়েকজন*।'),
      text: l(
        'Buyers from Dhaka and from 18 countries abroad — in their own words.',
        'ঢাকা ও বিদেশের ১৮টি দেশের ক্রেতা — তাদের নিজেদের কথায়।',
      ),
      image: img('family'),
      sideImage: img('aerial'),
    },
    {
      blockType: 'geTestimonials',
      heading: l('In their words', 'তাদের কথায়'),
      items: [
        [
          'They showed us every land paper before we paid a taka — and the boundary pillars of our plot on the same day.',
          'এক টাকা দেওয়ার আগেই জমির সব কাগজ দেখিয়েছে — আর সেদিনই আমাদের প্লটের সীমানা খুঁটি।',
          'Farhana & Rezaul Karim',
          'North Valley · 5 katha',
        ],
        [
          'We booked from Dubai, saw the plot on the site tour and visited only once — to sign.',
          'দুবাই থেকে বুক করেছি, সাইট ট্যুরে প্লট দেখেছি, এসেছি শুধু একবার — সই করতে।',
          'Rafiqul Islam',
          'NRB buyer from Dubai · North Valley',
        ],
        [
          'Clean title, clear boundaries and roads already built. It’s the first plot purchase in my family that didn’t come with a court case.',
          'পরিষ্কার মালিকানা, স্পষ্ট সীমানা আর রাস্তা আগেই তৈরি। আমাদের পরিবারে এটাই প্রথম প্লট কেনা যাতে মামলা হয়নি।',
          'Dr. Nasreen Akter',
          'Lakeside · 3 katha',
        ],
        [
          'The price per katha in the agreement is the price we paid. The registry was done the month after our last installment.',
          'চুক্তিতে কাঠাপ্রতি যে দাম, সেটাই দিয়েছি। শেষ কিস্তির পরের মাসেই রেজিস্ট্রি হয়ে গেছে।',
          'Mahbub Islam',
          'North Valley · corner plot',
        ],
      ].map(([q, qb, n, m]) => ({ quote: l(q, qb), name: l(n, n), meta: l(m, m) })),
    },
    {
      blockType: 'geStats',
      style: 'light',
      items: [
        ['1,800', '১,৮০০', '+', 'families own a plot', 'পরিবারের নিজের প্লট'],
        ['18', '১৮', '', 'countries our buyers live in', 'দেশে আমাদের ক্রেতারা থাকেন'],
        ['100', '১০০', '%', 'mutation done before registry', 'রেজিস্ট্রির আগেই নামজারি'],
        ['0', '০', '', 'title disputes, ever', 'মালিকানা বিরোধ, কখনো নয়'],
      ].map(([v, vb, s, t, tb]) => ({ value: l(v, vb), suffix: l(s, s), label: l(t, tb) })),
    },
    {
      blockType: 'geImageText',
      image: img('aerial'),
      imagePosition: 'left',
      eyebrow: l('Registry day · North Valley', 'রেজিস্ট্রির দিন · নর্থ ভ্যালি'),
      heading: l('“We stood on our plot, then signed the deed.”', '“প্লটে দাঁড়িয়েছি, তারপর দলিলে সই করেছি।”'),
      text: l(
        'The Karims walked their 5 katha plot with our surveyor, counted all four boundary pillars and signed the deed at the sub-registry office the same afternoon.',
        'করিম পরিবার আমাদের সার্ভেয়ারের সাথে ৫ কাঠার প্লট ঘুরে দেখেছেন, চারটি সীমানা খুঁটি গুনেছেন, আর সেদিন বিকেলেই সাব-রেজিস্ট্রি অফিসে দলিলে সই করেছেন।',
      ),
    },
    {
      blockType: 'geImageText',
      image: img('masterplan'),
      imagePosition: 'right',
      eyebrow: l('Bought from Dubai · North Valley', 'দুবাই থেকে কেনা · নর্থ ভ্যালি'),
      heading: l('“I came home only once — to sign.”', '“দেশে এসেছি শুধু একবার — সই করতে।”'),
      text: l(
        'Rafiqul chose his plot on the 360° site tour, paid by bank remittance and gave his brother power of attorney for the mutation.',
        'রফিকুল ৩৬০° সাইট ট্যুরে প্লট বেছে নিয়েছেন, ব্যাংক রেমিট্যান্সে পরিশোধ করেছেন আর নামজারির জন্য ভাইকে পাওয়ার অব অ্যাটর্নি দিয়েছেন।',
      ),
    },
    {
      blockType: 'geCtaBand',
      style: 'gold',
      heading: l('Become our next story.', 'আমাদের পরের গল্প হোন।'),
      text: l(
        'See the land in person — we pick you up for free inside Dhaka.',
        'নিজের চোখে জমি দেখুন — ঢাকার ভেতরে বিনা খরচে নিয়ে যাই।',
      ),
      links: [
        { label: l('Book a site visit', 'সাইট ভিজিট বুক করুন'), url: '/book-a-visit', style: 'solid' },
      ],
    },
  ],
})

/* ------------------------------------------------------------------ */
/* Privacy policy and Terms                                             */
/* ------------------------------------------------------------------ */

const legalHero = (crumbEn: string, crumbBn: string, en: string, bn: string) => ({
  blockType: 'geHero',
  breadcrumb: l(crumbEn, crumbBn),
  heading: l(crumbEn, crumbBn),
  text: l(en, bn),
})

const privacyPage = () => ({
  title: 'Privacy policy',
  slug: 'privacy-policy',
  hero: { type: 'none' },
  meta: {
    title: 'Privacy policy',
    description: 'How Dhaka Western Valley collects, uses and protects the information you share with us.',
  },
  layout: [
    legalHero(
      'Privacy policy',
      'গোপনীয়তা নীতি',
      'How we collect, use and protect the information you share with us.',
      'আপনি যে তথ্য দেন তা আমরা কীভাবে সংগ্রহ, ব্যবহার ও সুরক্ষা করি।',
    ),
    {
      blockType: 'geText',
      note: l('Last updated: 23 November 2026', 'সর্বশেষ হালনাগাদ: ২৩ নভেম্বর ২০২৬'),
      content: legal([
        P(
          'This policy explains what information Dhaka Western Valley (“we”, “us”) collects through this website and how we use it. Please read it together with our Terms & conditions.',
        ),
        H('What we collect'),
        UL([
          'Details you type into our forms: your name, phone number, email, the project you are interested in and your message.',
          'Visit and service requests: the date, time and type of visit, your plot number and the problem you report.',
          'Basic technical data from your browser, such as pages visited, used to keep the site working and secure.',
        ]),
        H('How we use it'),
        UL([
          'To call, message or email you about your enquiry, visit or service request.',
          'To prepare price sheets, payment plans and documents you ask for.',
          'To improve the website and our service.',
        ]),
        P(
          'We do not sell your information. We never share your number with other companies for their marketing.',
        ),
        H('Who can see it'),
        P(
          'Only our staff who handle sales, after-sales and customer care, and the service providers who host this website for us. If the law requires it, we may share information with the authorities.',
        ),
        H('How long we keep it'),
        P(
          'We keep enquiries for as long as we need them to serve you, and buyer records for as long as the law requires.',
        ),
        H('Your choices'),
        UL([
          'Ask us what information we hold about you.',
          'Ask us to correct or delete your details.',
          'Ask us to stop calling or messaging you.',
        ]),
        P('Write to info@dhakawesternvalley.com or call +880 1700-000000.'),
        H('Changes'),
        P('We may update this policy. The date at the top shows the latest version.'),
      ]),
    },
  ],
})

const termsPage = () => ({
  title: 'Terms & conditions',
  slug: 'terms',
  hero: { type: 'none' },
  meta: {
    title: 'Terms & conditions',
    description: 'The terms for using the Dhaka Western Valley website.',
  },
  layout: [
    legalHero(
      'Terms & conditions',
      'শর্তাবলি',
      'The rules for using this website. Your purchase itself is governed by your sale agreement.',
      'এই ওয়েবসাইট ব্যবহারের নিয়ম। আপনার কেনাকাটা নিজে বিক্রয় চুক্তি অনুযায়ী পরিচালিত হয়।',
    ),
    {
      blockType: 'geText',
      note: l('Last updated: 23 November 2026', 'সর্বশেষ হালনাগাদ: ২৩ নভেম্বর ২০২৬'),
      content: legal([
        P(
          'By using this website you agree to these terms. If you do not agree, please do not use the site.',
        ),
        H('Information on this website'),
        UL([
          'Prices, availability, sizes, handover dates and images are shown in good faith but can change without notice.',
          'Images and 3D views may be artist’s impressions. The approved drawings and your sale agreement are the final reference.',
          'Calculators (installments, EMI) give estimates only. Your price sheet and your agreement decide the actual amounts.',
        ]),
        H('Bookings and payments'),
        P(
          'Nothing on this website is a binding offer. A plot is only reserved when you sign a booking form and pay the booking money at our office or through our official bank account. We never ask for payments to personal accounts.',
        ),
        H('Holding a plot online'),
        P(
          'A “hold” request made on this website asks us to keep a unit for you for a short time. It becomes valid only when our team confirms it to you.',
        ),
        H('Your use of the website'),
        UL([
          'Give true information in our forms.',
          'Do not copy our content, images or documents for commercial use without our written permission.',
          'Do not try to break, overload or misuse the website.',
        ]),
        H('Links to other websites'),
        P('We are not responsible for the content of websites we link to, such as maps or banks.'),
        H('Law'),
        P('These terms are governed by the laws of Bangladesh. Courts in Dhaka have jurisdiction.'),
        H('Contact'),
        P('Questions about these terms: info@dhakawesternvalley.com, +880 1700-000000.'),
      ]),
    },
  ],
})

export const morePages = (_ids: Ids, forms: Forms) => [
  bookVisitPage(forms),
  emiPage(),
  buyersGuidePage(),
  afterSalesPage(forms),
  storiesPage(),
  privacyPage(),
  termsPage(),
]
