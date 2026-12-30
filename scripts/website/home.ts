import { b, type Kit } from './tools'

/* Western Valley: the Home page (3D town, facts, site, plan, prices, bridge, papers, questions, visit). */

export const homeLayout = ({ photo, forms }: Kit) => [
  {
    blockType: 'geStoneTown',
    heading: b('Your own ground,\njust *across the river.*', 'তুরাগের ওপারে,\n*নিজের একখণ্ড জমি।*'),
    text: b(
      'Dhaka Western Valley is a planned town on the west bank of the Turag, opposite Mirpur. Plots from 3 katha to 1 bigha, paid over as long as seven years.',
      'মিরপুরের উল্টো দিকে, তুরাগের পশ্চিম পাড়ে গড়ে উঠছে পরিকল্পিত শহর ঢাকা ওয়েস্টার্ন ভ্যালি। প্লট ৩ কাঠা থেকে ১ বিঘা, দাম শোধ করা যায় সাত বছর পর্যন্ত।',
    ),
    buttons: [
      { label: b('Visit the land', 'সাইট দেখতে চাই'), url: '#visit', style: 'solid' },
      {
        label: b('See plots and prices', 'প্লট ও দাম দেখুন'),
        url: '/plots-and-prices',
        style: 'outline',
      },
    ],
    stops: [
      {
        view: 'river',
        heading: b('Water runs\n*through the plan.*', 'শহরের ভেতর দিয়ে\n*বয়ে যায় পানি।*'),
        text: b(
          'The Turag bends along the eastern edge and canals cross the town. The master plan keeps them as water, with green along the banks.',
          'পূর্ব পাশে তুরাগের বাঁক, আর শহরের ভেতরে খাল। মাস্টারপ্ল্যানে এগুলো পানি হিসেবেই আছে, দুই পাড়ে সবুজ।',
        ),
      },
      {
        view: 'bridge',
        heading: b('Mirpur will be\n*one bridge away.*', 'এক সেতু পেরোলেই\n*মিরপুর।*'),
        text: b(
          'The planned Kaundia bridge crosses the Turag from Nababerbagh in Mirpur to North Kaundia, close to the project. Its planned length is 407.5 metres.',
          'পরিকল্পিত কাউন্দিয়া সেতু মিরপুরের নবাবেরবাগ থেকে তুরাগ পেরিয়ে প্রকল্পের কাছে উত্তর কাউন্দিয়ায় নামবে। পরিকল্পিত দৈর্ঘ্য ৪০৭.৫ মিটার।',
        ),
      },
      {
        view: 'circle',
        heading: b('Business gets\n*its own circle.*', 'ব্যবসার জন্য\n*আলাদা বৃত্ত।*'),
        text: b(
          'Shops and offices stand in rings around one centre in Phase 1. Work is close, and the streets with homes stay quiet.',
          'ফেজ ১-এ একটি কেন্দ্র ঘিরে গোল হয়ে থাকবে দোকান আর অফিস। কাজ থাকবে কাছে, বাড়ির রাস্তাগুলো থাকবে নিরিবিলি।',
        ),
      },
      {
        view: 'duplex',
        heading: b('Houses\n*beside the lake.*', 'লেকের পাড়ে\n*নিজের বাড়ি।*'),
        text: b(
          'Three zones are drawn for duplex homes on 5 katha plots. An island in the lake is kept for condominiums.',
          'ডুপ্লেক্স বাড়ির জন্য আছে তিনটি জোন, প্রতিটি প্লট ৫ কাঠা। লেকের মাঝের দ্বীপটি রাখা হয়েছে কন্ডোমিনিয়ামের জন্য।',
        ),
      },
      {
        view: 'plots',
        heading: b('One of these\n*can be yours.*', 'এর একটি\n*হতে পারে আপনার।*'),
        text: b(
          'Every plot in this town is a plot on the drawing, in its place and its shape. The golden one is only an example.',
          'এই শহরের প্রতিটি প্লট নকশার একেকটি প্লট, নিজের জায়গায়, নিজের আকারে। সোনালি প্লটটি শুধু উদাহরণ।',
        ),
      },
    ],
    note: b(
      'Plots, roads and water follow the master plan of 17 March 2024. Houses, trees and boats are only an idea of how it could look.',
      'প্লট, রাস্তা ও পানি ১৭ মার্চ ২০২৪-এর মাস্টারপ্ল্যান অনুযায়ী। বাড়ি, গাছ ও নৌকা কেবল ধারণা দেওয়ার জন্য।',
    ),
  },
  {
    blockType: 'geStoneFacts',
    heading: b(
      'A town drawn whole,\nbefore *the first brick.*',
      'প্রথম ইটের আগেই\n*পুরো শহরের নকশা।*',
    ),
    text: b(
      'Roads, water, schools, mosques, parks and shops all have their place on one sheet. You choose a plot and already know what will stand around it.',
      'রাস্তা, পানি, স্কুল, মসজিদ, পার্ক, দোকান: সবকিছুর জায়গা একটি নকশায় ঠিক করা। প্লট বাছার সময়ই জানবেন আশপাশে কী হবে।',
    ),
    facts: [
      {
        value: b('9,500', '9,500'),
        label: b('bigha of land in the plan, roughly', 'বিঘার মতো জমি নিয়ে পরিকল্পনা'),
      },
      {
        value: b('19,000', '19,000'),
        label: b('plots or so, in two phases', 'টির মতো প্লট, দুই ফেজে'),
      },
      {
        value: b('100 ft', '100 ফুট'),
        label: b('is the width of the largest main road', 'চওড়া সবচেয়ে বড় প্রধান সড়ক'),
      },
      {
        value: b('2028', '2028'),
        label: b(
          'is the aim for the first 200 plots of Phase 2',
          'সালে ফেজ ২-এর প্রথম ২০০ প্লট বুঝিয়ে দেওয়ার লক্ষ্য',
        ),
      },
    ],
  },
  {
    blockType: 'geStoneSite',
    heading: b('The land is\n*rising now.*', 'জমি উঁচু হচ্ছে,\n*এখনই।*'),
    text: b(
      'River sand comes in through long pipes and lifts the ground, layer by layer. Every photo and film on this wall was taken at the site.',
      'লম্বা পাইপ দিয়ে নদীর বালু এসে স্তরে স্তরে জমি উঁচু করছে। দেয়ালের প্রতিটি ছবি ও ভিডিও সাইটেই তোলা।',
    ),
    photos: [
      { film: '/film/site-pour.mp4', tall: true, text: b('River sand arrives', 'আসছে নদীর বালু') },
      { image: photo['site-sunset'], text: b('Work goes on until sunset', 'কাজ চলে সূর্যাস্ত পর্যন্ত') },
      {
        film: '/film/site-blue-pipe.mp4',
        text: b('Water runs off, sand stays', 'পানি সরে যায়, বালু থেকে যায়'),
      },
      {
        image: photo['site-pipe-field'],
        text: b('New ground beside the rice fields', 'ধানখেতের পাশে নতুন জমি'),
      },
      { film: '/film/site-mouth.mp4', tall: true, text: b('The mouth of the pipe', 'পাইপের মুখ') },
      {
        image: photo['site-evening-road'],
        text: b('The sand road in the evening', 'সন্ধ্যায় বালুর রাস্তা'),
      },
      { image: photo['site-bamboo'], text: b('The pipe rests on bamboo', 'বাঁশের খুঁটিতে পাইপ') },
      {
        image: photo['site-way-in'],
        text: b('The way in, on fresh sand', 'নতুন বালুর ওপর দিয়ে ঢোকার পথ'),
      },
      { image: photo['site-sand-wall'], text: b('A wall of fresh sand', 'নতুন বালুর দেয়াল') },
      { film: '/film/site-evening.mp4', text: b('Evening shift at the pipe', 'সন্ধ্যায় পাইপের কাজ') },
      {
        image: photo['site-green-edge'],
        text: b('Filling next to open fields', 'খোলা মাঠের পাশে ভরাট'),
      },
      { image: photo['site-pour-hill'], text: b('Layer upon layer', 'স্তরের ওপর স্তর') },
      { image: photo['site-pipe-mouth'], text: b('Seen from above', 'ওপর থেকে') },
      {
        image: photo['site-raised'],
        text: b('Raised land, marked with poles', 'খুঁটি দিয়ে চিহ্নিত ভরাট জমি'),
      },
      {
        film: '/film/site-water.mp4',
        tall: true,
        text: b('The edge of the filled land', 'ভরাট জমির কিনারা'),
      },
    ],
    stepsHeading: b('How river sand *becomes a street*', 'নদীর বালু যেভাবে *রাস্তা হয়*'),
    steps: [
      {
        image: photo['site-pipe-field'],
        title: b('Sand comes by pipe', 'পাইপে আসে বালু'),
        text: b(
          'Sand and river water are pumped over the fields to the low land.',
          'মাঠের ওপর দিয়ে বালু আর নদীর পানি পাম্প করে আনা হয় নিচু জমিতে।',
        ),
      },
      {
        image: photo['site-sand-wall'],
        title: b('The ground comes up', 'জমি উঁচু হয়'),
        text: b(
          'The water runs off and the sand stays, one layer over the other.',
          'পানি সরে যায়, বালু থেকে যায়। এক স্তরের ওপর জমে আরেক স্তর।',
        ),
      },
      {
        image: photo['site-way-in'],
        title: b('Ways are marked', 'পথ চিহ্নিত হয়'),
        text: b(
          'The sand is levelled and poles show the lines. Cars already drive in here.',
          'বালু সমান করে খুঁটি দিয়ে সীমানা দেখানো হয়। এখানে এখনই গাড়ি চলে।',
        ),
      },
      {
        image: photo['idea-street'],
        title: b('Then the streets', 'এরপর রাস্তা'),
        text: b(
          'Roads, drains and plots come next. This picture is an idea of it, not a photo.',
          'এরপর রাস্তা, ড্রেন আর প্লট। এই ছবিটি ধারণামাত্র, তোলা ছবি নয়।',
        ),
      },
    ],
    link: { label: b('All photos and films', 'সব ছবি ও ভিডিও'), url: '/site-today' },
  },
  {
    blockType: 'geStonePlan',
    heading: b('Read the plan\n*yourself.*', 'নকশাটা\n*নিজেই দেখুন।*'),
    text: b(
      'Pull the line: on one side the drawing, on the other the town made from it. Then open the drawing and find the road in front of your plot.',
      'মাঝের দাগটি টানুন: এক পাশে নকশা, অন্য পাশে সেই নকশার শহর। তারপর নকশা খুলে প্লটের সামনের রাস্তাটা খুঁজে নিন।',
    ),
    image: photo['master-plan'],
    caption: b(
      'Master plan, 17 March 2024. The company can change details.',
      'মাস্টারপ্ল্যান, ১৭ মার্চ ২০২৪। খুঁটিনাটি বদলাতে পারে।',
    ),
    items: [
      { title: b('Main roads', 'প্রধান সড়ক'), text: b('80 and 100 feet wide', '80 ও 100 ফুট চওড়া') },
      {
        title: b('Schools and college', 'স্কুল ও কলেজ'),
        text: b('Education plots inside the blocks', 'ব্লকের ভেতরেই শিক্ষার প্লট'),
      },
      {
        title: b('Hospital and clinic', 'হাসপাতাল ও ক্লিনিক'),
        text: b('With their own plots', 'আলাদা প্লট রাখা আছে'),
      },
      { title: b('Mosques', 'মসজিদ'), text: b('Spread over both phases', 'দুই ফেজেই ছড়িয়ে আছে') },
      {
        title: b('Community centre', 'কমিউনিটি সেন্টার'),
        text: b('For weddings and gatherings', 'বিয়ে ও অনুষ্ঠানের জন্য'),
      },
      { title: b('Amusement park', 'বিনোদন পার্ক'), text: b('About 605 katha', 'প্রায় 605 কাঠা') },
      { title: b('Graveyard', 'কবরস্থান'), text: b('About 86 bigha', 'প্রায় 86 বিঘা') },
    ],
    link: { label: b('Find a plot size on the plan', 'প্ল্যানে প্লটের মাপ খুঁজুন'), url: '/master-plan' },
  },
  {
    blockType: 'geStonePrices',
    heading: b('What would\n*your plot* cost?', '*আপনার প্লটের*\nদাম কত হবে?'),
    text: b(
      'Choose a size and a place. You see the full price and the monthly payment at once.',
      'মাপ আর অবস্থান বেছে নিন। পুরো দাম আর মাসিক কিস্তি সঙ্গে সঙ্গে দেখতে পাবেন।',
    ),
    rows: [
      { kind: 'home', place: b('Corner', 'কর্নার'), phase1: 22, phase2: 20 },
      { kind: 'home', place: b('South facing', 'দক্ষিণমুখী'), phase1: 21, phase2: 19 },
      { kind: 'home', place: b('Other sides', 'অন্য দিক'), phase1: 20, phase2: 18 },
      { kind: 'shop', place: b('Corner', 'কর্নার'), phase1: 28, phase2: 26 },
      { kind: 'shop', place: b('Other sides', 'অন্য দিক'), phase1: 27, phase2: 25 },
    ],
    booking: 20000,
    months: '36, 60, 84',
    note: b(
      'Price list of July 2026, for information. The company can change prices, and not every size is free in every place. Our sales office confirms the price of your plot in writing.',
      'জুলাই ২০২৬-এর মূল্যতালিকা, ধারণার জন্য। কোম্পানি দাম বদলাতে পারে, আর সব জায়গায় সব মাপ খালি না-ও থাকতে পারে। আপনার প্লটের দাম সেলস অফিস লিখিতভাবে জানাবে।',
    ),
    link: { label: b('Ask for this plot', 'এই প্লট নিয়ে কথা বলুন'), url: '#visit' },
  },
  {
    blockType: 'geStoneBridge',
    heading: b('The bridge\n*changes the map.*', 'সেতু হলে\n*বদলে যাবে পথ।*'),
    text: b(
      'Today the river stands between the land and Mirpur. When the Kaundia bridge opens, the airport and the metro come within minutes.',
      'আজ জমি আর মিরপুরের মাঝখানে নদী। কাউন্দিয়া সেতু চালু হলে বিমানবন্দর আর মেট্রো হবে কয়েক মিনিটের পথ।',
    ),
    film: '/film/kaundia-bridge.mp4',
    image: photo['bridge'],
    filmText: b(
      'Design film of the bridge. The finished bridge can look different.',
      'সেতুর নকশার ভিডিও। তৈরি সেতু দেখতে অন্য রকম হতে পারে।',
    ),
    places: [
      {
        name: b('Uttara metro station', 'উত্তরা মেট্রো স্টেশন'),
        time: b('5 to 10 min', '5 থেকে 10 মিনিট'),
        minutes: 8,
      },
      { name: b('Amin Bazar', 'আমিনবাজার'), time: b('10 min', '10 মিনিট'), minutes: 10 },
      { name: b('Savar bus stand', 'সাভার বাসস্ট্যান্ড'), time: b('10 min', '10 মিনিট'), minutes: 10 },
      { name: b('Airport', 'বিমানবন্দর'), time: b('10 to 15 min', '10 থেকে 15 মিনিট'), minutes: 13 },
      {
        name: b('Jahangirnagar University', 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয়'),
        time: b('20 min', '20 মিনিট'),
        minutes: 20,
      },
    ],
    note: b(
      'Times are the company’s own estimate by car, after the bridge has opened. Traffic changes them.',
      'সময়গুলো কোম্পানির নিজস্ব হিসাব: সেতু চালুর পর, গাড়িতে। যানজটে কমবেশি হবে।',
    ),
    link: { label: b('More about the location', 'অবস্থান নিয়ে আরও'), url: '/location' },
  },
  {
    blockType: 'geStonePapers',
    heading: b('Good land stands on\n*good papers.*', 'ভালো জমির ভিত্তি\n*ভালো কাগজ।*'),
    text: b(
      'Ask us for these before you pay, and take them to your own lawyer. Take the time you need.',
      'টাকা দেওয়ার আগে এগুলো আমাদের কাছে চেয়ে নিন, নিজের আইনজীবীকে দেখান। তাড়াহুড়ার কিছু নেই।',
    ),
    items: [
      {
        title: b('The chain of ownership', 'মালিকানার ধারাবাহিকতা'),
        text: b(
          'Deeds and record of rights (CS, SA, RS, BS) for the land of your plot',
          'আপনার প্লটের জমির দলিল ও খতিয়ান (সিএস, এসএ, আরএস, বিএস)',
        ),
      },
      {
        title: b('Mutation and land tax', 'নামজারি ও খাজনা'),
        text: b(
          'Mutation in the company’s name and the latest tax receipt',
          'কোম্পানির নামে নামজারি এবং সর্বশেষ খাজনার রসিদ',
        ),
      },
      {
        title: b('Approval of the project', 'প্রকল্পের অনুমোদন'),
        text: b(
          'What RAJUK and other offices have approved for your phase, as of today',
          'আপনার ফেজের জন্য রাজউক ও অন্যান্য দপ্তরের অনুমোদন আজ কোন পর্যায়ে',
        ),
      },
      {
        title: b('Your agreement', 'আপনার চুক্তিপত্র'),
        text: b(
          'Plot number, size, full price, installments and handover, in writing',
          'প্লট নম্বর, মাপ, পুরো দাম, কিস্তি ও হস্তান্তর, সব লিখিত',
        ),
      },
    ],
    note: b(
      'The developer is registered with RAJUK: RAJUK/DC/REDMR-001262/24. This is the registration of the company, not the approval of a plot.',
      'ডেভেলপার প্রতিষ্ঠান রাজউকে নিবন্ধিত: RAJUK/DC/REDMR-001262/24। এটি কোম্পানির নিবন্ধন, প্লটের অনুমোদন নয়।',
    ),
    stepsHeading: b('From first visit *to your name*', 'প্রথম দেখা থেকে *আপনার নামে*'),
    steps: [
      {
        title: b('See the land', 'জমি দেখুন'),
        text: b(
          'Tell us a day. We take you to the site and show the block.',
          'একটি দিন বলুন। সাইটে নিয়ে গিয়ে ব্লকটি দেখাব।',
        ),
      },
      {
        title: b('Check the papers', 'কাগজ যাচাই করুন'),
        text: b('Copies for you and your lawyer.', 'আপনার ও আপনার আইনজীবীর জন্য কপি।'),
      },
      {
        title: b('Book the plot', 'প্লট বুক করুন'),
        text: b(
          '৳ 20,000 per katha, then the down payment.',
          'প্রতি কাঠা 20,000 টাকা, এরপর ডাউন পেমেন্ট।',
        ),
      },
      {
        title: b('Pay every month', 'মাসে মাসে শোধ করুন'),
        text: b('36, 60 or 84 installments.', '36, 60 বা 84 কিস্তিতে।'),
      },
      {
        title: b('Register it', 'রেজিস্ট্রি করুন'),
        text: b('The process can start when 60% is paid.', '60% শোধ হলে প্রক্রিয়া শুরু করা যায়।'),
      },
    ],
    link: { label: b('Papers and buying in detail', 'কাগজপত্র ও কেনার নিয়ম'), url: '/how-to-buy' },
  },
  {
    blockType: 'geAccordion',
    heading: b('Asked by\n*almost everyone*', 'প্রায় সবাই\n*যা জানতে চান*'),
    items: [
      {
        title: b('Where exactly is Dhaka Western Valley?', 'ঢাকা ওয়েস্টার্ন ভ্যালি ঠিক কোথায়?'),
        text: b(
          'On the west bank of the Turag in Savar, across the water from Mirpur Botanical Garden and the zoo. The land lies in the mouzas Bongaon, Kumarkhuda, North Kaundia and South Kaundia.',
          'সাভারে, তুরাগের পশ্চিম পাড়ে, মিরপুর বোটানিক্যাল গার্ডেন ও চিড়িয়াখানার উল্টো দিকে। জমি বনগাঁও, কুমারখোদা, উত্তর কাউন্দিয়া ও দক্ষিণ কাউন্দিয়া মৌজায়।',
        ),
      },
      {
        title: b('What is the smallest amount to start with?', 'সবচেয়ে কম কত টাকায় শুরু করা যায়?'),
        text: b(
          'Booking costs ৳ 20,000 per katha, so ৳ 60,000 for a 3 katha plot. The down payment is 1 to 2 lakh taka per katha, and the rest goes into 36, 60 or 84 monthly installments.',
          'বুকিং প্রতি কাঠা ২০,০০০ টাকা, অর্থাৎ ৩ কাঠার প্লটে ৬০,০০০ টাকা। ডাউন পেমেন্ট প্রতি কাঠা ১ থেকে ২ লাখ টাকা, বাকিটা ৩৬, ৬০ বা ৮৪ মাসিক কিস্তিতে।',
        ),
      },
      {
        title: b(
          'When can I register the plot in my name?',
          'প্লট কবে নিজের নামে রেজিস্ট্রি করা যাবে?',
        ),
        text: b(
          'The registration process can start when 60% of the price is paid. The rest can then be paid within 24 months. Ask for this to be written in your agreement.',
          'দামের ৬০% শোধ হলে রেজিস্ট্রির প্রক্রিয়া শুরু করা যায়। বাকি টাকা এরপর ২৪ মাসের মধ্যে দেওয়া যায়। বিষয়টি চুক্তিপত্রে লিখিয়ে নিন।',
        ),
      },
      {
        title: b('Is there a discount if I pay faster?', 'তাড়াতাড়ি শোধ করলে ছাড় আছে?'),
        text: b(
          'Yes, on certain conditions. The discount depends on the plot and on how you pay, so ask the sales office for a written offer.',
          'হ্যাঁ, কিছু শর্তে। ছাড় নির্ভর করে প্লট আর পরিশোধের ধরনের ওপর, তাই সেলস অফিস থেকে লিখিত প্রস্তাব নিন।',
        ),
      },
      {
        title: b('Which universities are close?', 'কাছাকাছি কোন কোন বিশ্ববিদ্যালয় আছে?'),
        text: b(
          'MIST, BUP, BUBT and BUFT are on the Mirpur and Uttara side, Daffodil and City University on the Savar side. The company counts a dozen and more within 3 to 5 kilometres.',
          'মিরপুর ও উত্তরার দিকে এমআইএসটি, বিইউপি, বিইউবিটি ও বিইউএফটি, সাভারের দিকে ড্যাফোডিল ও সিটি ইউনিভার্সিটি। কোম্পানির হিসাবে ৩ থেকে ৫ কিলোমিটারের মধ্যে এক ডজনের বেশি।',
        ),
      },
    ],
  },
  {
    blockType: 'geStoneVisit',
    heading: b('Come and stand\n*on it.*', 'আসুন, জমিতে\n*দাঁড়িয়ে দেখুন।*'),
    text: b(
      'Leave your number. We call you, agree on a day, and walk the land with you.',
      'নম্বরটি দিন। আমরা ফোন করে দিন ঠিক করব, তারপর একসঙ্গে জমি ঘুরে দেখব।',
    ),
    form: forms.visit,
    phone: '01324 736 400',
    look: 'evening',
    thanks: b(
      'Our sales office will call you to fix the visit.',
      'ভিজিটের সময় ঠিক করতে আমাদের সেলস অফিস থেকে ফোন করা হবে।',
    ),
  },
]
