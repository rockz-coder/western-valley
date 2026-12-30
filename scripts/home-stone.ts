/**
 * Western Valley: the page /home-3 (and /bn/home-3) with the home design "The town across the river",
 * its texts in English and Bangla, its photos (project-sources/western-valley-files) and its form.
 *
 *   npm run home:stone                 save the page as a DRAFT
 *   npm run home:stone -- --publish    publish it
 *   npm run home:stone -- --refresh    write the texts of this file over the page that is there
 *
 * Other pages are not changed. Without --refresh a page that is there is left alone.
 */
import config from '@payload-config'
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'

import type { Form, Page } from '@/payload-types'

const publish = process.argv.includes('--publish')
const refresh = process.argv.includes('--refresh')
const SLUG = 'home-3'
const FILES = path.resolve('project-sources/western-valley-files')
const ctx = () => ({ disableRevalidate: true })

type Lang = 'en' | 'bn'
/** a text in both languages */
class L {
  constructor(
    public en: string,
    public bn: string,
  ) {}
}
const l = (en: string, bn: string) => new L(en, bn)
const say = (v: unknown, lang: Lang): unknown =>
  v instanceof L
    ? v[lang]
    : Array.isArray(v)
      ? v.map((x) => say(x, lang))
      : v && typeof v === 'object'
        ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, say(x, lang)]))
        : v
/** the Bangla rows get the ids of the saved English rows, so both are the same row */
const withIds = (text: unknown, saved: unknown): unknown => {
  if (Array.isArray(text) && Array.isArray(saved)) return text.map((x, i) => withIds(x, saved[i]))
  if (text && typeof text === 'object' && saved && typeof saved === 'object') {
    const old = saved as Record<string, unknown>
    const next = Object.fromEntries(Object.entries(text).map(([k, x]) => [k, withIds(x, old[k])]))
    return 'id' in old ? { ...next, id: old.id } : next
  }
  return text
}

const PICTURES = {
  'wv-site-sunset.jpg': l(
    'Sand being pumped onto the land of Dhaka Western Valley at sunset',
    'সূর্যাস্তের আলোয় ঢাকা ওয়েস্টার্ন ভ্যালির জমিতে বালু ভরাট',
  ),
  'wv-site-pipe.jpg': l(
    'River sand pouring from a pipe beside green rice fields at the site',
    'সবুজ ধানখেতের পাশে পাইপ দিয়ে নদীর বালু পড়ছে',
  ),
  'wv-site-road.jpg': l('A sand road into the raised land', 'ভরাট জমির ভেতরে বালুর রাস্তা'),
  'wv-site-raised.jpg': l('Wide raised land with marking poles', 'খুঁটি বসানো চওড়া ভরাট জমি'),
  'wv-site-fill.jpg': l('Sand pouring down a high wall of fresh sand', 'নতুন বালুর উঁচু দেয়াল বেয়ে বালু পড়ছে'),
  'g02.jpg': l('Dark river sand falling from a pipe onto a white sand hill', 'সাদা বালুর ঢিবির ওপর পাইপ থেকে পড়ছে নদীর বালু'),
  'g27.jpg': l('Evening sun over the wide sand road of the site', 'সাইটের চওড়া বালুর রাস্তায় সন্ধ্যার সূর্য'),
  'g31.jpg': l('A long pipe on bamboo stands, water running over the sand', 'বাঁশের খুঁটির ওপর লম্বা পাইপ, বালুর ওপর দিয়ে নামছে পানি'),
  'g32.jpg': l('The red mouth of the sand pipe from above', 'ওপর থেকে দেখা বালুর পাইপের লাল মুখ'),
  'wv-town-street.jpg': l('Idea picture: streets with trees, houses and free plots', 'ধারণাচিত্র: গাছঘেরা রাস্তা, বাড়ি ও খালি প্লট'),
  'wv-site-field.jpg': l('Sand filling next to the fields', 'মাঠের পাশে বালু ভরাটের কাজ'),
  'bridge-poster.jpg': l(
    'Design picture of the red arch bridge over the Turag',
    'তুরাগের ওপর লাল আর্চ সেতুর নকশার ছবি',
  ),
  'wv-master-plan.jpg': l(
    'Master plan of Dhaka Western Valley with all plots, roads, canals and parks',
    'ঢাকা ওয়েস্টার্ন ভ্যালির মাস্টারপ্ল্যান: সব প্লট, রাস্তা, খাল ও পার্ক',
  ),
} as const
type Pic = Record<keyof typeof PICTURES, number>

const FORM_TITLE = 'Visit the land (home page)'
const formFields = [
  { blockType: 'text', name: 'name', label: l('Your name', 'আপনার নাম'), required: true, width: 50 },
  { blockType: 'text', name: 'phone', label: l('Mobile number', 'মোবাইল নম্বর'), required: true, width: 50 },
  {
    blockType: 'select',
    name: 'size',
    label: l('Which size are you thinking of?', 'কোন মাপের প্লট ভাবছেন?'),
    required: false,
    width: 100,
    options: [
      { label: l('Not sure yet', 'এখনো ঠিক করিনি'), value: 'Not sure yet' },
      { label: l('3 to 5 katha', '৩ থেকে ৫ কাঠা'), value: '3 to 5 katha' },
      { label: l('6 to 10 katha', '৬ থেকে ১০ কাঠা'), value: '6 to 10 katha' },
      { label: l('1 bigha', '১ বিঘা'), value: '1 bigha' },
      { label: l('Commercial', 'বাণিজ্যিক'), value: 'Commercial' },
    ],
  },
  { blockType: 'text', name: 'date', label: l('A day that suits you', 'কোন দিন সুবিধা?'), required: false, width: 100 },
  { blockType: 'textarea', name: 'message', label: l('Anything we should know?', 'আর কিছু জানাতে চান?'), required: false, width: 100 },
]

const layout = (pic: Pic, form: number) => [
  {
    blockType: 'geStoneTown',
    heading: l('Your own ground,\njust *across the river.*', 'তুরাগের ওপারে,\n*নিজের একখণ্ড জমি।*'),
    text: l(
      'Dhaka Western Valley is a planned town on the west bank of the Turag, opposite Mirpur. Plots from 3 katha to 1 bigha, paid over as long as seven years.',
      'মিরপুরের উল্টো দিকে, তুরাগের পশ্চিম পাড়ে গড়ে উঠছে পরিকল্পিত শহর ঢাকা ওয়েস্টার্ন ভ্যালি। প্লট ৩ কাঠা থেকে ১ বিঘা, দাম শোধ করা যায় সাত বছর পর্যন্ত।',
    ),
    buttons: [
      { label: l('Visit the land', 'সাইট দেখতে চাই'), url: '#visit', style: 'solid' },
      { label: l('See plots and prices', 'প্লট ও দাম দেখুন'), url: '#prices', style: 'outline' },
    ],
    stops: [
      {
        view: 'river',
        heading: l('Water runs\n*through the plan.*', 'শহরের ভেতর দিয়ে\n*বয়ে যায় পানি।*'),
        text: l(
          'The Turag bends along the eastern edge and canals cross the town. The master plan keeps them as water, with green along the banks.',
          'পূর্ব পাশে তুরাগের বাঁক, আর শহরের ভেতরে খাল। মাস্টারপ্ল্যানে এগুলো পানি হিসেবেই আছে, দুই পাড়ে সবুজ।',
        ),
      },
      {
        view: 'bridge',
        heading: l('Mirpur will be\n*one bridge away.*', 'এক সেতু পেরোলেই\n*মিরপুর।*'),
        text: l(
          'The planned Kaundia bridge crosses the Turag from Nababerbagh in Mirpur to North Kaundia, close to the project. Its planned length is 407.5 metres.',
          'পরিকল্পিত কাউন্দিয়া সেতু মিরপুরের নবাবেরবাগ থেকে তুরাগ পেরিয়ে প্রকল্পের কাছে উত্তর কাউন্দিয়ায় নামবে। পরিকল্পিত দৈর্ঘ্য ৪০৭.৫ মিটার।',
        ),
      },
      {
        view: 'circle',
        heading: l('Business gets\n*its own circle.*', 'ব্যবসার জন্য\n*আলাদা বৃত্ত।*'),
        text: l(
          'Shops and offices stand in rings around one centre in Phase 1. Work is close, and the streets with homes stay quiet.',
          'ফেজ ১-এ একটি কেন্দ্র ঘিরে গোল হয়ে থাকবে দোকান আর অফিস। কাজ থাকবে কাছে, বাড়ির রাস্তাগুলো থাকবে নিরিবিলি।',
        ),
      },
      {
        view: 'duplex',
        heading: l('Houses\n*beside the lake.*', 'লেকের পাড়ে\n*নিজের বাড়ি।*'),
        text: l(
          'Three zones are drawn for duplex homes on 5 katha plots. An island in the lake is kept for condominiums.',
          'ডুপ্লেক্স বাড়ির জন্য আছে তিনটি জোন, প্রতিটি প্লট ৫ কাঠা। লেকের মাঝের দ্বীপটি রাখা হয়েছে কন্ডোমিনিয়ামের জন্য।',
        ),
      },
      {
        view: 'plots',
        heading: l('One of these\n*can be yours.*', 'এর একটি\n*হতে পারে আপনার।*'),
        text: l(
          'Every plot in this town is a plot on the drawing, in its place and its shape. The golden one is only an example.',
          'এই শহরের প্রতিটি প্লট নকশার একেকটি প্লট, নিজের জায়গায়, নিজের আকারে। সোনালি প্লটটি শুধু উদাহরণ।',
        ),
      },
    ],
    note: l(
      'Plots, roads and water follow the master plan of 17 March 2024. Houses, trees and boats are only an idea of how it could look.',
      'প্লট, রাস্তা ও পানি ১৭ মার্চ ২০২৪-এর মাস্টারপ্ল্যান অনুযায়ী। বাড়ি, গাছ ও নৌকা কেবল ধারণা দেওয়ার জন্য।',
    ),
  },
  {
    blockType: 'geStoneFacts',
    heading: l('A town drawn whole,\nbefore *the first brick.*', 'প্রথম ইটের আগেই\n*পুরো শহরের নকশা।*'),
    text: l(
      'Roads, water, schools, mosques, parks and shops all have their place on one sheet. You choose a plot and already know what will stand around it.',
      'রাস্তা, পানি, স্কুল, মসজিদ, পার্ক, দোকান: সবকিছুর জায়গা একটি নকশায় ঠিক করা। প্লট বাছার সময়ই জানবেন আশপাশে কী হবে।',
    ),
    facts: [
      { value: l('9,500', '9,500'), label: l('bigha of land in the plan, roughly', 'বিঘার মতো জমি নিয়ে পরিকল্পনা') },
      { value: l('19,000', '19,000'), label: l('plots or so, in two phases', 'টির মতো প্লট, দুই ফেজে') },
      { value: l('100 ft', '100 ফুট'), label: l('is the width of the largest main road', 'চওড়া সবচেয়ে বড় প্রধান সড়ক') },
      { value: l('2028', '2028'), label: l('is the aim for the first 200 plots of Phase 2', 'সালে ফেজ ২-এর প্রথম ২০০ প্লট বুঝিয়ে দেওয়ার লক্ষ্য') },
    ],
  },
  {
    blockType: 'geStonePrices',
    heading: l('What would\n*your plot* cost?', '*আপনার প্লটের*\nদাম কত হবে?'),
    text: l(
      'Choose a size and a place. You see the full price and the monthly payment at once.',
      'মাপ আর অবস্থান বেছে নিন। পুরো দাম আর মাসিক কিস্তি সঙ্গে সঙ্গে দেখতে পাবেন।',
    ),
    rows: [
      { kind: 'home', place: l('Corner', 'কর্নার'), phase1: 22, phase2: 20 },
      { kind: 'home', place: l('South facing', 'দক্ষিণমুখী'), phase1: 21, phase2: 19 },
      { kind: 'home', place: l('Other sides', 'অন্য দিক'), phase1: 20, phase2: 18 },
      { kind: 'shop', place: l('Corner', 'কর্নার'), phase1: 28, phase2: 26 },
      { kind: 'shop', place: l('Other sides', 'অন্য দিক'), phase1: 27, phase2: 25 },
    ],
    booking: 20000,
    months: '36, 60, 84',
    note: l(
      'Price list of July 2026, for information. The company can change prices, and not every size is free in every place. Our sales office confirms the price of your plot in writing.',
      'জুলাই ২০২৬-এর মূল্যতালিকা, ধারণার জন্য। কোম্পানি দাম বদলাতে পারে, আর সব জায়গায় সব মাপ খালি না-ও থাকতে পারে। আপনার প্লটের দাম সেলস অফিস লিখিতভাবে জানাবে।',
    ),
    link: { label: l('Ask for this plot', 'এই প্লট নিয়ে কথা বলুন'), url: '#visit' },
  },
  {
    blockType: 'geStoneSite',
    heading: l('The land is\n*rising now.*', 'জমি উঁচু হচ্ছে,\n*এখনই।*'),
    text: l(
      'River sand comes in through long pipes and lifts the ground, layer by layer. Every photo and film on this wall was taken at the site.',
      'লম্বা পাইপ দিয়ে নদীর বালু এসে স্তরে স্তরে জমি উঁচু করছে। দেয়ালের প্রতিটি ছবি ও ভিডিও সাইটেই তোলা।',
    ),
    photos: [
      { film: '/film/site-pour.mp4', tall: true, text: l('River sand arrives', 'আসছে নদীর বালু') },
      { image: pic['wv-site-sunset.jpg'], text: l('Work goes on until sunset', 'কাজ চলে সূর্যাস্ত পর্যন্ত') },
      { film: '/film/site-blue-pipe.mp4', text: l('Water runs off, sand stays', 'পানি সরে যায়, বালু থেকে যায়') },
      { image: pic['wv-site-pipe.jpg'], text: l('New ground beside the rice fields', 'ধানখেতের পাশে নতুন জমি') },
      { film: '/film/site-mouth.mp4', tall: true, text: l('The mouth of the pipe', 'পাইপের মুখ') },
      { image: pic['g27.jpg'], text: l('The sand road in the evening', 'সন্ধ্যায় বালুর রাস্তা') },
      { image: pic['g31.jpg'], text: l('The pipe rests on bamboo', 'বাঁশের খুঁটিতে পাইপ') },
      { image: pic['wv-site-road.jpg'], text: l('The way in, on fresh sand', 'নতুন বালুর ওপর দিয়ে ঢোকার পথ') },
      { image: pic['wv-site-fill.jpg'], text: l('A wall of fresh sand', 'নতুন বালুর দেয়াল') },
      { film: '/film/site-evening.mp4', text: l('Evening shift at the pipe', 'সন্ধ্যায় পাইপের কাজ') },
      { image: pic['wv-site-field.jpg'], text: l('Filling next to open fields', 'খোলা মাঠের পাশে ভরাট') },
      { image: pic['g02.jpg'], text: l('Layer upon layer', 'স্তরের ওপর স্তর') },
      { image: pic['g32.jpg'], text: l('Seen from above', 'ওপর থেকে') },
      { image: pic['wv-site-raised.jpg'], text: l('Raised land, marked with poles', 'খুঁটি দিয়ে চিহ্নিত ভরাট জমি') },
      { film: '/film/site-water.mp4', tall: true, text: l('The edge of the filled land', 'ভরাট জমির কিনারা') },
    ],
    stepsHeading: l('How river sand *becomes a street*', 'নদীর বালু যেভাবে *রাস্তা হয়*'),
    steps: [
      { image: pic['wv-site-pipe.jpg'], title: l('Sand comes by pipe', 'পাইপে আসে বালু'), text: l('Sand and river water are pumped over the fields to the low land.', 'মাঠের ওপর দিয়ে বালু আর নদীর পানি পাম্প করে আনা হয় নিচু জমিতে।') },
      { image: pic['wv-site-fill.jpg'], title: l('The ground comes up', 'জমি উঁচু হয়'), text: l('The water runs off and the sand stays, one layer over the other.', 'পানি সরে যায়, বালু থেকে যায়। এক স্তরের ওপর জমে আরেক স্তর।') },
      { image: pic['wv-site-road.jpg'], title: l('Ways are marked', 'পথ চিহ্নিত হয়'), text: l('The sand is levelled and poles show the lines. Cars already drive in here.', 'বালু সমান করে খুঁটি দিয়ে সীমানা দেখানো হয়। এখানে এখনই গাড়ি চলে।') },
      { image: pic['wv-town-street.jpg'], title: l('Then the streets', 'এরপর রাস্তা'), text: l('Roads, drains and plots come next. This picture is an idea of it, not a photo.', 'এরপর রাস্তা, ড্রেন আর প্লট। এই ছবিটি ধারণামাত্র, তোলা ছবি নয়।') },
    ],
  },
  {
    blockType: 'geStoneBridge',
    heading: l('The bridge\n*changes the map.*', 'সেতু হলে\n*বদলে যাবে পথ।*'),
    text: l(
      'Today the river stands between the land and Mirpur. When the Kaundia bridge opens, the airport and the metro come within minutes.',
      'আজ জমি আর মিরপুরের মাঝখানে নদী। কাউন্দিয়া সেতু চালু হলে বিমানবন্দর আর মেট্রো হবে কয়েক মিনিটের পথ।',
    ),
    film: '/film/kaundia-bridge.mp4',
    image: pic['bridge-poster.jpg'],
    filmText: l('Design film of the bridge. The finished bridge can look different.', 'সেতুর নকশার ভিডিও। তৈরি সেতু দেখতে অন্য রকম হতে পারে।'),
    places: [
      { name: l('Uttara metro station', 'উত্তরা মেট্রো স্টেশন'), time: l('5 to 10 min', '5 থেকে 10 মিনিট'), minutes: 8 },
      { name: l('Amin Bazar', 'আমিনবাজার'), time: l('10 min', '10 মিনিট'), minutes: 10 },
      { name: l('Savar bus stand', 'সাভার বাসস্ট্যান্ড'), time: l('10 min', '10 মিনিট'), minutes: 10 },
      { name: l('Airport', 'বিমানবন্দর'), time: l('10 to 15 min', '10 থেকে 15 মিনিট'), minutes: 13 },
      { name: l('Jahangirnagar University', 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয়'), time: l('20 min', '20 মিনিট'), minutes: 20 },
    ],
    note: l(
      'Times are the company’s own estimate by car, after the bridge has opened. Traffic changes them.',
      'সময়গুলো কোম্পানির নিজস্ব হিসাব: সেতু চালুর পর, গাড়িতে। যানজটে কমবেশি হবে।',
    ),
  },
  {
    blockType: 'geStonePlan',
    heading: l('Read the plan\n*yourself.*', 'নকশাটা\n*নিজেই দেখুন।*'),
    text: l(
      'Pull the line: on one side the drawing, on the other the town made from it. Then open the drawing and find the road in front of your plot.',
      'মাঝের দাগটি টানুন: এক পাশে নকশা, অন্য পাশে সেই নকশার শহর। তারপর নকশা খুলে প্লটের সামনের রাস্তাটা খুঁজে নিন।',
    ),
    image: pic['wv-master-plan.jpg'],
    caption: l('Master plan, 17 March 2024. The company can change details.', 'মাস্টারপ্ল্যান, ১৭ মার্চ ২০২৪। খুঁটিনাটি বদলাতে পারে।'),
    items: [
      { title: l('Main roads', 'প্রধান সড়ক'), text: l('80 and 100 feet wide', '80 ও 100 ফুট চওড়া') },
      { title: l('Schools and college', 'স্কুল ও কলেজ'), text: l('Education plots inside the blocks', 'ব্লকের ভেতরেই শিক্ষার প্লট') },
      { title: l('Hospital and clinic', 'হাসপাতাল ও ক্লিনিক'), text: l('With their own plots', 'আলাদা প্লট রাখা আছে') },
      { title: l('Mosques', 'মসজিদ'), text: l('Spread over both phases', 'দুই ফেজেই ছড়িয়ে আছে') },
      { title: l('Community centre', 'কমিউনিটি সেন্টার'), text: l('For weddings and gatherings', 'বিয়ে ও অনুষ্ঠানের জন্য') },
      { title: l('Amusement park', 'বিনোদন পার্ক'), text: l('About 605 katha', 'প্রায় 605 কাঠা') },
      { title: l('Graveyard', 'কবরস্থান'), text: l('About 86 bigha', 'প্রায় 86 বিঘা') },
    ],
  },
  {
    blockType: 'geStonePapers',
    heading: l('Good land stands on\n*good papers.*', 'ভালো জমির ভিত্তি\n*ভালো কাগজ।*'),
    text: l(
      'Ask us for these before you pay, and take them to your own lawyer. Take the time you need.',
      'টাকা দেওয়ার আগে এগুলো আমাদের কাছে চেয়ে নিন, নিজের আইনজীবীকে দেখান। তাড়াহুড়ার কিছু নেই।',
    ),
    items: [
      { title: l('The chain of ownership', 'মালিকানার ধারাবাহিকতা'), text: l('Deeds and record of rights (CS, SA, RS, BS) for the land of your plot', 'আপনার প্লটের জমির দলিল ও খতিয়ান (সিএস, এসএ, আরএস, বিএস)') },
      { title: l('Mutation and land tax', 'নামজারি ও খাজনা'), text: l('Mutation in the company’s name and the latest tax receipt', 'কোম্পানির নামে নামজারি এবং সর্বশেষ খাজনার রসিদ') },
      { title: l('Approval of the project', 'প্রকল্পের অনুমোদন'), text: l('What RAJUK and other offices have approved for your phase, as of today', 'আপনার ফেজের জন্য রাজউক ও অন্যান্য দপ্তরের অনুমোদন আজ কোন পর্যায়ে') },
      { title: l('Your agreement', 'আপনার চুক্তিপত্র'), text: l('Plot number, size, full price, installments and handover, in writing', 'প্লট নম্বর, মাপ, পুরো দাম, কিস্তি ও হস্তান্তর, সব লিখিত') },
    ],
    note: l(
      'The developer is registered with RAJUK: RAJUK/DC/REDMR-001262/24. This is the registration of the company, not the approval of a plot.',
      'ডেভেলপার প্রতিষ্ঠান রাজউকে নিবন্ধিত: RAJUK/DC/REDMR-001262/24। এটি কোম্পানির নিবন্ধন, প্লটের অনুমোদন নয়।',
    ),
    stepsHeading: l('From first visit *to your name*', 'প্রথম দেখা থেকে *আপনার নামে*'),
    steps: [
      { title: l('See the land', 'জমি দেখুন'), text: l('Tell us a day. We take you to the site and show the block.', 'একটি দিন বলুন। সাইটে নিয়ে গিয়ে ব্লকটি দেখাব।') },
      { title: l('Check the papers', 'কাগজ যাচাই করুন'), text: l('Copies for you and your lawyer.', 'আপনার ও আপনার আইনজীবীর জন্য কপি।') },
      { title: l('Book the plot', 'প্লট বুক করুন'), text: l('৳ 20,000 per katha, then the down payment.', 'প্রতি কাঠা 20,000 টাকা, এরপর ডাউন পেমেন্ট।') },
      { title: l('Pay every month', 'মাসে মাসে শোধ করুন'), text: l('36, 60 or 84 installments.', '36, 60 বা 84 কিস্তিতে।') },
      { title: l('Register it', 'রেজিস্ট্রি করুন'), text: l('The process can start when 60% is paid.', '60% শোধ হলে প্রক্রিয়া শুরু করা যায়।') },
    ],
  },
  {
    blockType: 'geAccordion',
    heading: l('Asked by\n*almost everyone*', 'প্রায় সবাই\n*যা জানতে চান*'),
    items: [
      {
        title: l('Where exactly is Dhaka Western Valley?', 'ঢাকা ওয়েস্টার্ন ভ্যালি ঠিক কোথায়?'),
        text: l(
          'On the west bank of the Turag in Savar, across the water from Mirpur Botanical Garden and the zoo. The land lies in the mouzas Bongaon, Kumarkhuda, North Kaundia and South Kaundia.',
          'সাভারে, তুরাগের পশ্চিম পাড়ে, মিরপুর বোটানিক্যাল গার্ডেন ও চিড়িয়াখানার উল্টো দিকে। জমি বনগাঁও, কুমারখোদা, উত্তর কাউন্দিয়া ও দক্ষিণ কাউন্দিয়া মৌজায়।',
        ),
      },
      {
        title: l('What is the smallest amount to start with?', 'সবচেয়ে কম কত টাকায় শুরু করা যায়?'),
        text: l(
          'Booking costs ৳ 20,000 per katha, so ৳ 60,000 for a 3 katha plot. The down payment is 1 to 2 lakh taka per katha, and the rest goes into 36, 60 or 84 monthly installments.',
          'বুকিং প্রতি কাঠা ২০,০০০ টাকা, অর্থাৎ ৩ কাঠার প্লটে ৬০,০০০ টাকা। ডাউন পেমেন্ট প্রতি কাঠা ১ থেকে ২ লাখ টাকা, বাকিটা ৩৬, ৬০ বা ৮৪ মাসিক কিস্তিতে।',
        ),
      },
      {
        title: l('When can I register the plot in my name?', 'প্লট কবে নিজের নামে রেজিস্ট্রি করা যাবে?'),
        text: l(
          'The registration process can start when 60% of the price is paid. The rest can then be paid within 24 months. Ask for this to be written in your agreement.',
          'দামের ৬০% শোধ হলে রেজিস্ট্রির প্রক্রিয়া শুরু করা যায়। বাকি টাকা এরপর ২৪ মাসের মধ্যে দেওয়া যায়। বিষয়টি চুক্তিপত্রে লিখিয়ে নিন।',
        ),
      },
      {
        title: l('Is there a discount if I pay faster?', 'তাড়াতাড়ি শোধ করলে ছাড় আছে?'),
        text: l(
          'Yes, on certain conditions. The discount depends on the plot and on how you pay, so ask the sales office for a written offer.',
          'হ্যাঁ, কিছু শর্তে। ছাড় নির্ভর করে প্লট আর পরিশোধের ধরনের ওপর, তাই সেলস অফিস থেকে লিখিত প্রস্তাব নিন।',
        ),
      },
      {
        title: l('Which universities are close?', 'কাছাকাছি কোন কোন বিশ্ববিদ্যালয় আছে?'),
        text: l(
          'MIST, BUP, BUBT and BUFT are on the Mirpur and Uttara side, Daffodil and City University on the Savar side. The company counts a dozen and more within 3 to 5 kilometres.',
          'মিরপুর ও উত্তরার দিকে এমআইএসটি, বিইউপি, বিইউবিটি ও বিইউএফটি, সাভারের দিকে ড্যাফোডিল ও সিটি ইউনিভার্সিটি। কোম্পানির হিসাবে ৩ থেকে ৫ কিলোমিটারের মধ্যে এক ডজনের বেশি।',
        ),
      },
    ],
  },
  {
    blockType: 'geStoneVisit',
    heading: l('Come and stand\n*on it.*', 'আসুন, জমিতে\n*দাঁড়িয়ে দেখুন।*'),
    text: l(
      'Leave your number. We call you, agree on a day, and walk the land with you.',
      'নম্বরটি দিন। আমরা ফোন করে দিন ঠিক করব, তারপর একসঙ্গে জমি ঘুরে দেখব।',
    ),
    image: null,
    imageText: null,
    form,
    offices: [
      {
        name: l('Head office', 'প্রধান কার্যালয়'),
        address: l(
          'L K Tower-2 (Level 11), 59 & 61 Gulshan South Avenue, Gulshan-1, Dhaka 1212',
          'এল কে টাওয়ার-২ (লেভেল ১১), ৫৯ ও ৬১ গুলশান সাউথ অ্যাভিনিউ, গুলশান-১, ঢাকা ১২১২',
        ),
      },
      {
        name: l('Sales office', 'সেলস অফিস'),
        address: l(
          'Hosaf Shopping Complex (Level 3 & 4), 6/9 Outer Circular Road, Malibagh Moor, Dhaka 1217',
          'হোসাফ শপিং কমপ্লেক্স (লেভেল ৩ ও ৪), ৬/৯ আউটার সার্কুলার রোড, মালিবাগ মোড়, ঢাকা ১২১৭',
        ),
      },
    ],
    phone: '01324 736 400',
    phone2: '02-222 229663',
    email: 'info@dhakawesternvalleybd.com',
  },
]

const META = {
  title: l('Dhaka Western Valley: plots on the Turag, opposite Mirpur', 'ঢাকা ওয়েস্টার্ন ভ্যালি: তুরাগের পাড়ে প্লট, মিরপুরের ওপারে'),
  description: l(
    'Residential and commercial plots from 3 katha to 1 bigha in Savar, across the river from Mirpur. See the master plan in 3D, prices and installments.',
    'সাভারে, মিরপুরের নদীর ওপারে ৩ কাঠা থেকে ১ বিঘার আবাসিক ও বাণিজ্যিক প্লট। দেখুন থ্রিডি মাস্টারপ্ল্যান, দাম ও কিস্তি।',
  ),
}
const TITLE = l('Home 3', 'হোম ৩')

const run = async () => {
  const payload = await getPayload({ config })
  const [old] = (
    await payload.find({
      collection: 'pages',
      where: { slug: { equals: SLUG } },
      depth: 0,
      limit: 1,
      draft: true,
    })
  ).docs
  if (old && !refresh) {
    if (publish && old._status !== 'published') {
      await payload.update({ collection: 'pages', id: old.id, context: ctx(), data: { _status: 'published' } })
      console.log('Home 3 was a draft, now it is published.')
    } else console.log('Home 3 is already there, nothing changed.')
    process.exit(0)
  }

  // photos: used again when they are already in Media
  const pic = {} as Pic
  for (const [file, alt] of Object.entries(PICTURES) as [keyof typeof PICTURES, L][]) {
    const found = await payload.find({
      collection: 'media',
      where: { filename: { equals: file } },
      limit: 1,
      depth: 0,
    })
    if (found.docs[0]) {
      pic[file] = found.docs[0].id
      // (the alt text of Media has one language only)
      if (found.docs[0].alt !== alt.en)
        await payload.update({ collection: 'media', id: found.docs[0].id, data: { alt: alt.en }, context: ctx() })
      continue
    }
    const filePath = path.join(FILES, file)
    if (!fs.existsSync(filePath)) throw new Error(`Picture not found: ${filePath}`)
    const doc = await payload.create({ collection: 'media', data: { alt: alt.en }, filePath, context: ctx() })
    pic[file] = doc.id
    console.log(`  photo ${doc.filename}`)
  }

  // the form
  let form = (
    await payload.find({ collection: 'forms', where: { title: { equals: FORM_TITLE } }, limit: 1, depth: 0 })
  ).docs[0]
  if (!form) {
    const words = l('Thank you. Our sales office will call you.', 'ধন্যবাদ। আমাদের সেলস অফিস আপনাকে ফোন করবে।')
    const button = l('Ask for a visit', 'ভিজিটের অনুরোধ পাঠান')
    const message = (lang: Lang) =>
      ({
        root: {
          type: 'root',
          format: '',
          indent: 0,
          version: 1,
          direction: 'ltr',
          children: [
            {
              type: 'paragraph',
              format: '',
              indent: 0,
              version: 1,
              direction: 'ltr',
              textFormat: 0,
              children: [{ type: 'text', text: words[lang], format: 0, detail: 0, mode: 'normal', style: '', version: 1 }],
            },
          ],
        },
      }) as Form['confirmationMessage']
    form = await payload.create({
      collection: 'forms',
      depth: 0,
      data: {
        title: FORM_TITLE,
        submitButtonLabel: button.en,
        confirmationType: 'message',
        confirmationMessage: message('en'),
        fields: say(formFields, 'en') as Form['fields'],
      },
    })
    await payload.update({
      collection: 'forms',
      id: form.id,
      locale: 'bn',
      data: {
        submitButtonLabel: button.bn,
        confirmationMessage: message('bn'),
        fields: withIds(say(formFields, 'bn'), form.fields) as Form['fields'],
      },
    })
    console.log('  form', FORM_TITLE)
  }

  const words = layout(pic, form.id)
  const status = publish ? ('published' as const) : ('draft' as const)
  const data = (lang: Lang, saved?: unknown) => ({
    title: TITLE[lang],
    layout: (saved ? withIds(say(words, lang), saved) : say(words, lang)) as Page['layout'],
    meta: say(META, lang) as Page['meta'],
    _status: status,
  })
  const page = old
    ? await payload.update({
        collection: 'pages',
        id: old.id,
        depth: 0,
        context: ctx(),
        draft: !publish,
        data: { ...data('en'), homeDesign: 'stone' },
      })
    : await payload.create({
        collection: 'pages',
        depth: 0,
        context: ctx(),
        draft: !publish,
        data: { ...data('en'), slug: SLUG, hero: { type: 'none' }, homeDesign: 'stone' },
      })
  await payload.update({
    collection: 'pages',
    id: page.id,
    context: ctx(),
    draft: !publish,
    locale: 'bn',
    data: data('bn', page.layout),
  })
  console.log(`Home 3 is saved as a ${publish ? 'published page' : 'draft'}: /${SLUG}`)
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
