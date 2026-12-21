/**
 * Goldeneye: fixed labels of the property page.
 * The word for one box follows the base type: plot (land), apartment (flat), room (hotel).
 * Pushpodhara: Bangla copy in `bnStrings` (same keys) — `getPropertyStrings(baseType, 'bn')`.
 */
import type { Locale } from '@/i18n'
import type { BaseType } from '@/lib/property/constants'

const UNIT: Record<BaseType, { one: string; many: string }> = {
  land: { one: 'plot', many: 'plots' },
  flat: { one: 'apartment', many: 'apartments' },
  hotel: { one: 'room', many: 'rooms' },
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const enStrings = (baseType: BaseType | null | undefined) => {
  const u = UNIT[baseType || 'land'] // Pushpodhara: land only
  const One = cap(u.one)
  const Many = cap(u.many)
  return {
    unit: u.one,
    units: u.many,
    home: 'Home',
    projects: 'Projects',
    explorePlots: `Explore ${u.many}`,
    requestCallback: 'Request a callback',
    startingPrice: 'Starting price',
    plotSizes: `${One} sizes`,
    availability: 'Availability',
    ofPlots: (total: number) => ` of ${total} ${u.many}`,
    plotHandover: 'Handover',
    nav: {
      overview: 'Overview',
      plots: Many,
      calc: 'Calculator',
      virtualTour: '3D tour',
      masterPlan: 'Master plan',
      plotLayouts: 'Layouts',
      gallery: 'Gallery',
      constructionProgress: 'Progress',
      location: 'Location',
      paperwork: 'Documents',
      paymentPlans: 'Payment',
      faq: 'FAQ',
    } as Record<string, string>,
    amenities: 'Amenities',
    plotExplorer: `${One} explorer`,
    pickYourPlot: `Pick your ${u.one}.`,
    availableIn: (tab: string) => ` available in ${tab}`,
    all: 'All',
    road: 'Road',
    status: { available: 'Available', reserved: 'Reserved', sold: 'Sold' },
    selected: 'Selected',
    corner: 'Corner',
    cornerPlus: (pct: number) => `Corner (+${pct}%)`,
    selectedPlot: `Selected ${u.one}`,
    size: 'Size',
    facing: 'Facing',
    roadWidth: 'Road',
    plotPrice: `${One} price`,
    bookingMoney: (amount: string, pct: number) => `Booking money ${amount} (${pct}%)`,
    enquire: 'Enquire',
    instalments: 'Instalments',
    priceAndInstalments: 'Price & instalments',
    paidYourWay: (code: string) => `${One} ${code}, paid your way.`,
    plotSize: `${One} size`,
    cornerPremium: 'Corner premium',
    downPayment: 'Down payment',
    instalmentPeriod: 'Instalment period',
    months: (n: number) => `${n} months`,
    calcNote:
      'Interest-free developer instalments. Registration and stamp duty are paid separately to the government.',
    monthlyInstalment: 'Monthly instalment',
    totalPrice: 'Total price',
    bookingAtSigning: (pct: number) => `Booking (${pct}%, at signing)`,
    downWithin30: 'Down payment (within 30 days)',
    balanceOver: (n: number) => `Balance over ${n} months`,
    priceOnRequest: 'Price on request',

    /* enquiry card */
    interested: `Interested in ${u.one === 'apartment' ? 'an' : 'a'} ${u.one}?`,
    interestedText: 'A relationship manager will call within 2 hours.',
    soldLeft: (sold: number, total: number, left: number) =>
      `${sold} of ${total} ${u.many} sold · ${left} left`,
    fullName: 'Full name',
    yourName: 'Your name',
    phone: 'Phone',
    phonePlaceholder: '01XXX-XXXXXX',
    message: 'Message',
    optional: '(optional)',
    enquiryMessage: (code: string, title: string) =>
      `I’m interested in ${u.one} ${code}${title ? ` (${title})` : ''}.`,
    enquiryThanks: (code: string) =>
      code
        ? `Thank you — we’ll call you about ${u.one} ${code} shortly.`
        : 'Thank you — we’ll call you shortly.',
    call: 'Call',
    whatsapp: 'WhatsApp',
    bookVisit: 'Prefer a site visit? Book one →',
    sending: 'Sending…',
    formError: 'Sorry, something went wrong. Please call or WhatsApp us.',
    phoneError: 'Please enter a valid Bangladeshi mobile number (01XXX-XXXXXX).',
    nameError: 'Please enter your name.',

    /* sections */
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    area: 'Area',
    typicalHome: 'Typical home',
    farCoverage: 'FAR / ground coverage',
    availableNow: 'Available now',
    countUnits: (n: number) => `${n} ${n === 1 ? u.one : u.many}`,
    buildableArea: 'Buildable area',
    openPhoto: (alt: string) => `Open photo: ${alt}`,
    photoViewer: 'Photo viewer',
    close: 'Close',
    previous: 'Previous',
    next: 'Next',
    watchFilm: 'Watch film',
    tour360: '360° tour',
    complete: 'complete',
    now: 'Now',
    target: 'Target',
    latestUpdates: 'Latest site updates',
    getDirections: 'Get directions ↗',
    view: 'View',
    paperworkStatus: {
      verified: '✓ Verified',
      inProcess: '… In process',
      notAvailable: '— Not available',
    } as Record<string, string>,
    remain: (n: number) => `Only ${n} ${n === 1 ? u.one : u.many} remain`,
    hold: (code: string) => (code ? `Hold ${code}` : `Hold a ${u.one}`),
    holdThanks: (code: string, hours: number) =>
      `Thanks — ${code ? `${u.one} ${code}` : `your ${u.one}`} is on hold for ${hours} hours. We’ll call you shortly.`,
    name: 'Name',
    brochureTitle: (title: string) => `Get the ${title} brochure`,
    brochureFallback:
      'Master plan, price list, documents and payment plans. We’ll send it to your WhatsApp too.',
    phoneWhatsapp: 'Phone / WhatsApp',
    downloadPdf: 'Download PDF',
    brochureThanks: 'Thank you! Your download is starting.',
    brochureThanksNoFile: 'Thank you! We’ll send the brochure to your WhatsApp shortly.',
    from: 'From',
  }
}

export type PropertyStrings = ReturnType<typeof enStrings>

const BN_UNIT: Record<BaseType, string> = { land: 'প্লট', flat: 'ফ্ল্যাট', hotel: 'রুম' }

/** Pushpodhara: Bangla labels (numbers are turned into Bangla digits on screen). */
const bnStrings = (baseType: BaseType | null | undefined): PropertyStrings => {
  const u = BN_UNIT[baseType || 'land']
  return {
    unit: u,
    units: u,
    home: 'হোম',
    projects: 'প্রকল্প',
    explorePlots: `${u} দেখুন`,
    requestCallback: 'কলব্যাক চান',
    startingPrice: 'শুরুর দাম',
    plotSizes: `${u}ের মাপ`,
    availability: 'খালি আছে',
    ofPlots: (total: number) => ` / মোট ${total}টি ${u}`,
    plotHandover: 'হস্তান্তর',
    nav: {
      overview: 'সংক্ষেপে',
      plots: u,
      calc: 'ক্যালকুলেটর',
      virtualTour: 'থ্রিডি ট্যুর',
      masterPlan: 'মাস্টার প্ল্যান',
      plotLayouts: 'লেআউট',
      gallery: 'গ্যালারি',
      constructionProgress: 'অগ্রগতি',
      location: 'লোকেশন',
      paperwork: 'কাগজপত্র',
      paymentPlans: 'পেমেন্ট',
      faq: 'প্রশ্নোত্তর',
    } as Record<string, string>,
    amenities: 'সুবিধাসমূহ',
    plotExplorer: `${u} এক্সপ্লোরার`,
    pickYourPlot: `আপনার ${u} বেছে নিন।`,
    availableIn: (tab: string) => ` খালি আছে — ${tab}`,
    all: 'সব',
    road: 'রাস্তা',
    status: { available: 'খালি', reserved: 'বুকড', sold: 'বিক্রি হয়েছে' },
    selected: 'বাছাই করা',
    corner: 'কর্নার',
    cornerPlus: (pct: number) => `কর্নার (+${pct}%)`,
    selectedPlot: `বাছাই করা ${u}`,
    size: 'মাপ',
    facing: 'মুখ',
    roadWidth: 'রাস্তা',
    plotPrice: `${u}ের দাম`,
    bookingMoney: (amount: string, pct: number) => `বুকিং মানি ${amount} (${pct}%)`,
    enquire: 'জানতে চাই',
    instalments: 'কিস্তি',
    priceAndInstalments: 'দাম ও কিস্তি',
    paidYourWay: (code: string) => `${u} ${code}, আপনার সুবিধামতো কিস্তিতে।`,
    plotSize: `${u}ের মাপ`,
    cornerPremium: 'কর্নার প্রিমিয়াম',
    downPayment: 'ডাউন পেমেন্ট',
    instalmentPeriod: 'কিস্তির মেয়াদ',
    months: (n: number) => `${n} মাস`,
    calcNote:
      'ডেভেলপারের কিস্তিতে কোনো সুদ নেই। রেজিস্ট্রেশন ও স্ট্যাম্প ডিউটি সরকারকে আলাদাভাবে দিতে হয়।',
    monthlyInstalment: 'মাসিক কিস্তি',
    totalPrice: 'মোট দাম',
    bookingAtSigning: (pct: number) => `বুকিং (${pct}%, চুক্তির সময়)`,
    downWithin30: 'ডাউন পেমেন্ট (৩০ দিনের মধ্যে)',
    balanceOver: (n: number) => `বাকি টাকা ${n} মাসে`,
    priceOnRequest: 'দাম জানতে যোগাযোগ করুন',

    /* enquiry card */
    interested: `${u} কিনতে আগ্রহী?`,
    interestedText: 'আমাদের প্রতিনিধি ২ ঘণ্টার মধ্যে আপনাকে কল করবেন।',
    soldLeft: (sold: number, total: number, left: number) =>
      `${total}টির মধ্যে ${sold}টি ${u} বিক্রি হয়েছে · বাকি ${left}টি`,
    fullName: 'পুরো নাম',
    yourName: 'আপনার নাম',
    phone: 'ফোন',
    phonePlaceholder: '01XXX-XXXXXX',
    message: 'বার্তা',
    optional: '(ঐচ্ছিক)',
    enquiryMessage: (code: string, title: string) =>
      `আমি ${u} ${code}${title ? ` (${title})` : ''} কিনতে আগ্রহী।`,
    enquiryThanks: (code: string) =>
      code
        ? `ধন্যবাদ — ${u} ${code} নিয়ে আমরা শিগগিরই আপনাকে কল করব।`
        : 'ধন্যবাদ — আমরা শিগগিরই আপনাকে কল করব।',
    call: 'কল করুন',
    whatsapp: 'হোয়াটসঅ্যাপ',
    bookVisit: 'সরাসরি জমি দেখতে চান? ভিজিট বুক করুন →',
    sending: 'পাঠানো হচ্ছে…',
    formError: 'দুঃখিত, একটি সমস্যা হয়েছে। অনুগ্রহ করে কল বা হোয়াটসঅ্যাপ করুন।',
    phoneError: 'সঠিক বাংলাদেশি মোবাইল নম্বর লিখুন (01XXX-XXXXXX)।',
    nameError: 'অনুগ্রহ করে আপনার নাম লিখুন।',

    /* sections */
    zoomIn: 'বড় করুন',
    zoomOut: 'ছোট করুন',
    area: 'আয়তন',
    typicalHome: 'সাধারণ বাড়ি',
    farCoverage: 'FAR / গ্রাউন্ড কভারেজ',
    availableNow: 'এখন খালি',
    countUnits: (n: number) => `${n}টি ${u}`,
    buildableArea: 'নির্মাণযোগ্য আয়তন',
    openPhoto: (alt: string) => `ছবি খুলুন: ${alt}`,
    photoViewer: 'ছবি দেখুন',
    close: 'বন্ধ করুন',
    previous: 'আগেরটি',
    next: 'পরেরটি',
    watchFilm: 'ভিডিও দেখুন',
    tour360: '৩৬০° ট্যুর',
    complete: 'সম্পন্ন',
    now: 'এখন',
    target: 'লক্ষ্য',
    latestUpdates: 'সাইটের সর্বশেষ খবর',
    getDirections: 'পথ দেখুন ↗',
    view: 'দেখুন',
    paperworkStatus: {
      verified: '✓ যাচাই করা',
      inProcess: '… প্রক্রিয়াধীন',
      notAvailable: '— নেই',
    } as Record<string, string>,
    remain: (n: number) => `মাত্র ${n}টি ${u} বাকি`,
    hold: (code: string) => (code ? `${code} হোল্ড করুন` : `একটি ${u} হোল্ড করুন`),
    holdThanks: (code: string, hours: number) =>
      `ধন্যবাদ — ${code ? `${u} ${code}` : `আপনার ${u}`} ${hours} ঘণ্টার জন্য হোল্ড করা হলো। আমরা শিগগিরই কল করব।`,
    name: 'নাম',
    brochureTitle: (title: string) => `${title}-এর ব্রোশিওর নিন`,
    brochureFallback:
      'মাস্টার প্ল্যান, দামের তালিকা, কাগজপত্র ও পেমেন্ট প্ল্যান। আপনার হোয়াটসঅ্যাপেও পাঠিয়ে দেব।',
    phoneWhatsapp: 'ফোন / হোয়াটসঅ্যাপ',
    downloadPdf: 'PDF ডাউনলোড',
    brochureThanks: 'ধন্যবাদ! ডাউনলোড শুরু হচ্ছে।',
    brochureThanksNoFile: 'ধন্যবাদ! শিগগিরই আপনার হোয়াটসঅ্যাপে ব্রোশিওর পাঠাব।',
    from: 'শুরু',
  }
}

export const getPropertyStrings = (
  baseType: BaseType | null | undefined,
  locale: Locale = 'en',
): PropertyStrings => (locale === 'bn' ? bnStrings(baseType) : enStrings(baseType))

/** English labels for land (kept for places that do not know the base type). */
export const propertyStrings = getPropertyStrings('flat')
