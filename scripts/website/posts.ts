import { b, type Both, richBoth } from './tools'

/* Western Valley: the first guides (Admin → Posts). */

type PostDef = {
  slug: string
  /** picture: key of photos.ts */
  photo: string
  title: Both
  meta: { title: Both; description: Both }
  content: Both
}

export const POSTS: PostDef[] = [
  {
    slug: 'river-sand-to-building-ground',
    photo: 'site-pour-field',
    title: b('How river sand becomes building ground', 'নদীর বালু যেভাবে বাড়ির জমি হয়'),
    meta: {
      title: b('How river sand becomes building ground', 'নদীর বালু যেভাবে বাড়ির জমি হয়'),
      description: b(
        'Filling, settling, soil test: what happens to low land before a house can stand on it, and what to ask as a buyer.',
        'ভরাট, বসে যাওয়া, মাটি পরীক্ষা: নিচু জমিতে বাড়ি ওঠার আগে কী কী হয়, আর ক্রেতা হিসেবে কী জিজ্ঞেস করবেন।',
      ),
    },
    content: richBoth(
      `Much of the land around Dhaka lies low. In the rainy season the rivers come up and the fields turn into water. Whoever wants to build there has to lift the ground first.

## Filling
A dredger takes sand from the river bed and pushes it through a pipe, mixed with a lot of water. On the land the water runs off and the sand stays. Layer after layer the ground comes up. This is the picture you see on [our site today](/site-today).

## Settling
Fresh sand is loose, and the soft soil under it gives way under the weight. So the ground sinks a little over the following months. How long this takes depends on the soil below and on how high the filling is. Roads and drains are better built after the ground has become calm.

## The soil test
Before you build, an engineer drills a few holes on your plot and looks at the soil in each depth. The result says which foundation your house needs. On filled land this is often a foundation on piles that stand in the firm soil below. Never skip this test to save money.

## Ask the seller
- When was my block filled, and how high above the old ground?
- Is the level higher than the last big flood?
- Was the sand compacted, and is there a test report?
- Where does the rain water go?

Good answers come with a paper. If you only get words, ask again.`,
      `ঢাকার চারপাশের অনেক জমিই নিচু। বর্ষায় নদীর পানি বাড়ে, মাঠ হয়ে যায় বিল। এমন জায়গায় বাড়ি করতে হলে আগে জমি উঁচু করতে হয়।

## ভরাট
ড্রেজার নদীর তলা থেকে বালু তুলে প্রচুর পানির সঙ্গে পাইপ দিয়ে পাঠায়। জমিতে পৌঁছে পানি সরে যায়, বালু থেকে যায়। এভাবে স্তরে স্তরে জমি উঁচু হয়। [আমাদের সাইটে এখন](/site-today) এই কাজই দেখতে পাবেন।

## বসে যাওয়া
নতুন বালু আলগা থাকে, আর নিচের নরম মাটি ওজনে একটু দেবে যায়। তাই পরের কয়েক মাসে জমি কিছুটা নিচে নামে। কত দিন লাগবে, তা নির্ভর করে নিচের মাটি আর ভরাটের উচ্চতার ওপর। জমি স্থির হওয়ার পর রাস্তা ও ড্রেন করাই ভালো।

## মাটি পরীক্ষা
বাড়ি করার আগে ইঞ্জিনিয়ার প্লটে কয়েকটি গর্ত করে কোন গভীরতায় কেমন মাটি তা দেখেন। তা থেকেই ঠিক হয় ভিত্তি কেমন হবে। ভরাট জমিতে অনেক সময় পাইলের ওপর ভিত্তি লাগে, যা নিচের শক্ত মাটিতে গিয়ে দাঁড়ায়। টাকা বাঁচাতে এই পরীক্ষা বাদ দেবেন না।

## বিক্রেতাকে জিজ্ঞেস করুন
- আমার ব্লক কবে ভরাট হয়েছে, আগের জমি থেকে কত উঁচু?
- সর্বশেষ বড় বন্যার পানির চেয়ে কি উঁচু?
- বালু কি দৃঢ় করা হয়েছে, পরীক্ষার রিপোর্ট আছে?
- বৃষ্টির পানি কোথায় যাবে?

ভালো উত্তরের সঙ্গে কাগজ থাকে। শুধু মুখের কথা পেলে আবার জিজ্ঞেস করুন।`,
    ),
  },
  {
    slug: 'choose-a-plot-on-a-plan',
    photo: 'town-corner',
    title: b('How to choose a plot when there is only a plan', 'শুধু নকশা দেখে প্লট বাছবেন কীভাবে'),
    meta: {
      title: b('How to choose a plot when there is only a plan', 'শুধু নকশা দেখে প্লট বাছবেন কীভাবে'),
      description: b(
        'Corner or quiet side road, south or north, near the park or near the bazaar: how to read a master plan and pick the plot that fits your life.',
        'কর্নার নাকি নিরিবিলি রাস্তা, দক্ষিণ নাকি উত্তর, পার্কের পাশে নাকি বাজারের কাছে: মাস্টারপ্ল্যান পড়ে নিজের মতো প্লট বাছাই।',
      ),
    },
    content: richBoth(
      `In a new town there are no houses yet to compare. There is only a drawing. But a drawing tells you a lot, if you know where to look.

## Start with the road
The road in front decides how you live. A wide main road is good for a shop and noisy for a bedroom. A road of 30 or 40 feet inside a block is calmer. Look also at where the road leads: a through road gets traffic, a side road does not.

## Then the side
In Dhaka the summer wind comes from the south. A plot with the road on its south side keeps that side open for good, so rooms get air. That is why south-facing plots cost more. On a north-facing plot a good architect can still bring in light and wind with a small yard.

## Corner or middle
A corner has two open sides. You get more light and can place the gate where you like. You also have two roads and a longer wall. For a shop or a building with flats this is worth the price. For a quiet family house it may not be.

## Look at the neighbours
- A park or a canal in front will stay open.
- A school is handy, and loud at noon.
- A market is a help, if it is two streets away.
- A mosque close by is a blessing for many families.

## Size last
Many buyers start with the size. Do it the other way round: find two or three good places, then see which size you can pay for there. Our [plan finder](/master-plan) shows where each size lies, and the [calculator](/plots-and-prices) shows the monthly payment.

## Before you say yes
Write down block, road and plot number. Go to the site and stand on that spot. Then ask for these three numbers in your agreement.`,
      `নতুন শহরে তুলনা করার মতো বাড়ি থাকে না, থাকে শুধু নকশা। তবে কোথায় তাকাতে হবে জানলে নকশাই অনেক কিছু বলে দেয়।

## শুরু করুন রাস্তা দিয়ে
সামনের রাস্তাই ঠিক করে দেয় জীবন কেমন হবে। চওড়া প্রধান সড়ক দোকানের জন্য ভালো, শোবার ঘরের জন্য কোলাহলের। ব্লকের ভেতরের ৩০ বা ৪০ ফুটের রাস্তা অনেক শান্ত। রাস্তাটি কোথায় গেছে, সেটাও দেখুন: এপার-ওপার রাস্তায় গাড়ি বেশি, পাশের রাস্তায় কম।

## তারপর দিক
ঢাকায় গরমের বাতাস আসে দক্ষিণ থেকে। প্লটের দক্ষিণে রাস্তা থাকলে সেই পাশ সব সময় খোলা থাকে, ঘরে বাতাস আসে। এ জন্যই দক্ষিণমুখী প্লটের দাম বেশি। উত্তরমুখী প্লটেও ভালো স্থপতি ছোট উঠান রেখে আলো-বাতাস আনতে পারেন।

## কর্নার নাকি মাঝখানে
কর্নার প্লটের দুই পাশ খোলা। আলো বেশি, গেট কোন দিকে হবে তা নিজের ইচ্ছা। আবার রাস্তা দুটি, দেয়ালও লম্বা। দোকান বা ফ্ল্যাটবাড়ির জন্য বাড়তি দামটা কাজে লাগে। নিরিবিলি পারিবারিক বাড়ির জন্য না-ও লাগতে পারে।

## পাশে কী আছে দেখুন
- সামনে পার্ক বা খাল থাকলে জায়গাটা খোলা থাকবে।
- স্কুল কাছে থাকা সুবিধার, তবে দুপুরে হইচই হয়।
- বাজার দুই রাস্তা দূরে হলে ভালো।
- কাছে মসজিদ অনেক পরিবারেরই চাওয়া।

## মাপ সবার শেষে
অনেকে মাপ দিয়ে শুরু করেন। উল্টোটা করুন: আগে দু-তিনটি ভালো জায়গা বাছুন, তারপর দেখুন সেখানে কোন মাপ সাধ্যে কুলায়। কোন মাপ কোথায় আছে, দেখাবে [প্ল্যান](/master-plan); মাসে কত পড়বে, বলবে [দামের হিসাব](/plots-and-prices)।

## হ্যাঁ বলার আগে
ব্লক, রাস্তা ও প্লট নম্বর লিখে নিন। সাইটে গিয়ে ঠিক সেই জায়গায় দাঁড়ান। তারপর চুক্তিপত্রে এই তিনটি নম্বর আছে কি না দেখুন।`,
    ),
  },
  {
    slug: 'buying-a-plot-from-abroad',
    photo: 'town-riverside',
    title: b('Buying a plot while you live abroad', 'বিদেশে থেকে দেশে প্লট কেনা'),
    meta: {
      title: b('Buying a plot while you live abroad', 'বিদেশে থেকে দেশে প্লট কেনা'),
      description: b(
        'Power of attorney, payments through the bank, papers by email: a calm way to buy land in Bangladesh from another country.',
        'পাওয়ার অব অ্যাটর্নি, ব্যাংকে টাকা পাঠানো, ইমেইলে কাগজ: বিদেশে থেকে নিশ্চিন্তে দেশে জমি কেনার উপায়।',
      ),
    },
    content: richBoth(
      `You work in Korea, Italy or the Gulf and want a place at home. You cannot fly in for every signature. That is no reason to buy blindly.

## See it, even from far away
Ask for a video call from the site, not from the office. Let the person walk to your block and turn the camera around. Compare what you see with the master plan on your own screen.

## Get the papers first
Ask for scans of the records, deeds, mutation and tax receipt. Send them to a lawyer whom you choose yourself, not to one the seller suggests. A family member can compare them with the records at the land office.

## Somebody signs for you
With a power of attorney you give one person the right to act for you.

- Give it for this one plot and for named tasks, not for everything you own.
- Choose a person you trust, and tell a second one about it.
- Sign it at the Bangladesh embassy or consulate in your country. They tell you which papers to bring.
- In Bangladesh it has to be stamped and registered before it can be used. Your lawyer knows the current rule and the time limit.

## Pay so that it can be proved
Pay through a bank, from your own account to the account of the company, never to a private person. Keep the transfer slips. They prove your payments, and they show that the money came from abroad when you want to sell one day.

## Keep one folder
Agreement, receipts, transfer slips, letters: keep all of it as scans in one place, and give a copy to a person you trust.

You can start with a message to us. [Write or call](/contact), and tell us which time of the day suits you where you live.`,
      `আপনি কাজ করেন কোরিয়া, ইতালি বা মধ্যপ্রাচ্যে, আর দেশে একটু জায়গা চান। প্রতিটি সইয়ের জন্য দেশে আসা সম্ভব নয়। তাই বলে না দেখে কিনতে হবে, তা-ও নয়।

## দূর থেকেও দেখুন
অফিস থেকে নয়, সাইট থেকে ভিডিও কল করতে বলুন। আপনার ব্লকে হেঁটে গিয়ে চারপাশে ক্যামেরা ঘোরাতে বলুন। নিজের স্ক্রিনে মাস্টারপ্ল্যান খুলে মিলিয়ে নিন।

## আগে কাগজ নিন
খতিয়ান, দলিল, নামজারি ও খাজনার রসিদের স্ক্যান চেয়ে নিন। দেখাবেন নিজের বাছাই করা আইনজীবীকে, বিক্রেতার বলে দেওয়া কাউকে নয়। পরিবারের কেউ ভূমি অফিসে গিয়ে রেকর্ডের সঙ্গে মিলিয়ে দেখতে পারেন।

## আপনার হয়ে সই করবেন কেউ
পাওয়ার অব অ্যাটর্নি দিয়ে একজনকে আপনার হয়ে কাজ করার অধিকার দেওয়া যায়।

- শুধু এই প্লট আর নির্দিষ্ট কাজের জন্য দিন, সব সম্পত্তির জন্য নয়।
- বিশ্বস্ত একজনকে বাছুন, আরেকজনকে জানিয়ে রাখুন।
- যে দেশে আছেন, সেখানকার বাংলাদেশ দূতাবাস বা কনস্যুলেটে সই করুন। কী কী কাগজ লাগবে, তারাই বলে দেবে।
- দেশে ব্যবহারের আগে এতে স্ট্যাম্প ও নিবন্ধন লাগে। এখনকার নিয়ম ও সময়সীমা আইনজীবীর কাছে জেনে নিন।

## প্রমাণ থাকে, এমনভাবে টাকা দিন
ব্যাংকের মাধ্যমে নিজের অ্যাকাউন্ট থেকে কোম্পানির অ্যাকাউন্টে টাকা দিন, কোনো ব্যক্তির নামে নয়। ট্রান্সফারের স্লিপ রেখে দিন। এতে টাকা দেওয়ার প্রমাণ থাকে, আর কোনো দিন বিক্রি করলে দেখানো যায় টাকা বিদেশ থেকে এসেছিল।

## এক জায়গায় রাখুন
চুক্তিপত্র, রসিদ, স্লিপ, চিঠি: সব স্ক্যান করে এক ফোল্ডারে রাখুন, বিশ্বস্ত একজনের কাছেও এক কপি দিন।

শুরু করতে পারেন আমাদের একটি বার্তা পাঠিয়ে। [লিখুন বা ফোন করুন](/contact), আপনার ওখানকার কোন সময়ে কথা বলা সুবিধা, জানিয়ে দিন।`,
    ),
  },
  {
    slug: 'costs-beside-the-plot-price',
    photo: 'town-road',
    title: b('What does a plot cost beside its price?', 'প্লটের দামের বাইরে আর কী খরচ?'),
    meta: {
      title: b('What does a plot cost beside its price?', 'প্লটের দামের বাইরে আর কী খরচ?'),
      description: b(
        'Registration, mutation, lawyer, connections, wall: a list of the costs that come after the price per katha, and what to ask about each.',
        'রেজিস্ট্রি, নামজারি, আইনজীবী, সংযোগ, দেয়াল: কাঠাপ্রতি দামের পর যেসব খরচ আসে তার তালিকা, আর কোনটিতে কী জিজ্ঞেস করবেন।',
      ),
    },
    content: richBoth(
      `The price per katha is the big number. It is not the last one. With this list you can put the rest into your plan before you book.

## When you buy
- **Your lawyer.** Agree on the fee before the work begins.
- **Registration.** Stamp duty, fees and taxes for the deed. The government sets the rates and changes them now and then, so ask for the rate of today.
- **Mutation.** A fee at the land office to put the land in your name. The official fee is small; pay it against a receipt.

## While you pay installments
- **Land tax.** After mutation you pay it every year. Keep each receipt.
- **Charges for being late.** They are written in the agreement. Know them before you need them.

## Before you build
- **Wall and gate.** A longer plot or a corner needs more wall.
- **Soil test.** Every house needs one, on filled land even more.
- **Design and permit.** Architect, engineer and the fees of the authority.
- **Electricity, water and gas.** Ask who pays for the line to your plot and who for the connection to your house.

## Three questions for the seller
1. Which of these costs are already in the price?
2. Which ones do I pay to the company, and which to an office of the government?
3. Can you write that into the agreement?

Do this before the booking, and the price per katha becomes a number you can trust. The payments to us are on the page [Plots and prices](/plots-and-prices).`,
      `কাঠাপ্রতি দামটাই বড় অঙ্ক, তবে শেষ অঙ্ক নয়। বুকিংয়ের আগেই এই তালিকা ধরে বাকি খরচগুলো হিসাবে রাখুন।

## কেনার সময়
- **আইনজীবী।** কাজ শুরুর আগেই ফি ঠিক করে নিন।
- **রেজিস্ট্রি।** দলিলের স্ট্যাম্প শুল্ক, ফি ও কর। সরকার হার ঠিক করে, মাঝেমধ্যে বদলায়; তাই এখনকার হার জেনে নিন।
- **নামজারি।** জমি নিজের নামে করতে ভূমি অফিসের ফি। সরকারি ফি খুব বেশি নয়; রসিদ নিয়ে দিন।

## কিস্তি চলার সময়
- **ভূমি উন্নয়ন কর।** নামজারির পর প্রতিবছর দিতে হয়। রসিদ রেখে দিন।
- **দেরির চার্জ।** চুক্তিপত্রে লেখা থাকে। দরকার পড়ার আগেই জেনে রাখুন।

## বাড়ি করার আগে
- **দেয়াল ও গেট।** লম্বা বা কর্নার প্লটে দেয়াল বেশি লাগে।
- **মাটি পরীক্ষা।** সব বাড়িতেই লাগে, ভরাট জমিতে আরও বেশি জরুরি।
- **নকশা ও অনুমতি।** স্থপতি, ইঞ্জিনিয়ার ও কর্তৃপক্ষের ফি।
- **বিদ্যুৎ, পানি ও গ্যাস।** প্লট পর্যন্ত লাইনের খরচ কার, আর বাড়ির সংযোগের খরচ কার, জেনে নিন।

## বিক্রেতার কাছে তিনটি প্রশ্ন
1. এসব খরচের কোনগুলো দামের মধ্যেই ধরা আছে?
2. কোনগুলো কোম্পানিকে দেব, আর কোনগুলো সরকারি অফিসে?
3. এটা কি চুক্তিপত্রে লিখে দেবেন?

বুকিংয়ের আগে এটুকু করলে কাঠাপ্রতি দামের ওপর ভরসা করা যায়। আমাদের কাছে কী কী দিতে হয়, দেখুন [প্লট ও দাম](/plots-and-prices) পাতায়।`,
    ),
  },
]
