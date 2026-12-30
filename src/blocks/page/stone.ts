import type { Block, Field } from 'payload'

import { buttonsField, headingField, plainText, simpleLink, textField } from './fields'

/*
 * Western Valley: the sections of the home design "The town across the river"
 * (Pages → sidebar "Home page design"). Front end: src/components/relief.
 */

const items = (label: string, max: number): Field => ({
  name: 'items',
  type: 'array',
  label,
  maxRows: max,
  admin: { initCollapsed: true },
  fields: [plainText('title', 'Title', { required: true }), textField('text', 'Text', undefined, 2)],
})

/* ---------------- 1. The model of the town ---------------- */
export const GeStoneTownBlock: Block = {
  slug: 'geStoneTown',
  interfaceName: 'GeStoneTownBlock',
  labels: { singular: '3D town (first part)', plural: '3D towns (first part)' },
  fields: [
    headingField(undefined, true),
    textField('text', 'Text'),
    buttonsField('buttons', 'Buttons (the first one is the main button)'),
    {
      name: 'stops',
      type: 'array',
      label: 'Places on the model (the camera flies there while the visitor scrolls)',
      maxRows: 5,
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'view',
          type: 'select',
          label: 'Place',
          required: true,
          defaultValue: 'river',
          options: [
            { label: 'River and canals', value: 'river' },
            { label: 'Bridge', value: 'bridge' },
            { label: 'Commercial circle', value: 'circle' },
            { label: 'Duplex zones', value: 'duplex' },
            { label: 'Plots from close by', value: 'plots' },
          ],
        },
        headingField(undefined, true),
        textField('text', 'Text'),
      ],
    },
    plainText('note', 'Small note (what is real and what is an idea)'),
  ],
}

/* ---------------- 2. In short ---------------- */
export const GeStoneFactsBlock: Block = {
  slug: 'geStoneFacts',
  interfaceName: 'GeStoneFactsBlock',
  labels: { singular: 'In short (text + numbers)', plural: 'In short (text + numbers)' },
  fields: [
    headingField(),
    textField('text', 'Text', undefined, 4),
    {
      name: 'facts',
      type: 'array',
      label: 'Numbers',
      maxRows: 4,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            plainText('value', 'Number', { required: true, width: '40%', placeholder: '9,500' }),
            plainText('label', 'What it is', { required: true, width: '60%' }),
          ],
        },
      ],
    },
  ],
}

/* ---------------- 3. Prices ---------------- */
export const GeStonePricesBlock: Block = {
  slug: 'geStonePrices',
  interfaceName: 'GeStonePricesBlock',
  labels: { singular: 'Plot prices (calculator)', plural: 'Plot prices (calculator)' },
  fields: [
    headingField(),
    textField('text', 'Text'),
    {
      name: 'rows',
      type: 'array',
      label: 'Price list (lakh taka per katha)',
      minRows: 1,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'kind',
              type: 'select',
              label: 'Use',
              required: true,
              defaultValue: 'home',
              options: [
                { label: 'Residential', value: 'home' },
                { label: 'Commercial', value: 'shop' },
              ],
              admin: { width: '25%' },
            },
            plainText('place', 'Place of the plot', {
              required: true,
              width: '35%',
              placeholder: 'Corner plot',
            }),
            {
              name: 'phase1',
              type: 'number',
              label: 'Phase 1',
              required: true,
              admin: { width: '20%' },
            },
            {
              name: 'phase2',
              type: 'number',
              label: 'Phase 2',
              required: true,
              admin: { width: '20%' },
            },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'booking',
          type: 'number',
          label: 'Booking money per katha (৳)',
          defaultValue: 20000,
          admin: { width: '50%' },
        },
        plainText('months', 'Number of installments (with commas)', {
          width: '50%',
          localized: false,
          placeholder: '36, 60, 84',
        }),
      ],
    },
    textField('note', 'Note under the result', undefined, 2),
    simpleLink('link', 'Button'),
  ],
}

/* ---------------- 4. The site today ---------------- */
export const GeStoneSiteBlock: Block = {
  slug: 'geStoneSite',
  interfaceName: 'GeStoneSiteBlock',
  labels: { singular: 'The site today (photos + film)', plural: 'The site today (photos + film)' },
  fields: [
    headingField(),
    textField('text', 'Text'),
    // (kept from the first version of this design, not shown any more)
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Big photo', admin: { hidden: true } },
    { name: 'film', type: 'text', admin: { hidden: true } },
    { name: 'filmText', type: 'text', localized: true, admin: { hidden: true } },
    {
      name: 'photos',
      type: 'array',
      label: 'Wall of photos and films (they move while the visitor scrolls)',
      maxRows: 24,
      admin: { initCollapsed: true, description: 'Choose a photo, or write the address of a film.' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Photo' },
        plainText('film', 'or film (address of an mp4 file; a jpg with the same name is its first picture)', {
          localized: false,
          placeholder: '/film/site-pour.mp4',
        }),
        { name: 'tall', type: 'checkbox', label: 'The film is taller than wide' },
        plainText('text', 'Words on the picture'),
      ],
    },
    headingField2('stepsHeading', 'Heading of the steps'),
    {
      name: 'steps',
      type: 'array',
      label: 'How the land is made (steps with a photo)',
      maxRows: 5,
      admin: { initCollapsed: true },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Photo' },
        plainText('title', 'Title', { required: true }),
        textField('text', 'Text', undefined, 2),
      ],
    },
  ],
}

/* ---------------- 5. The bridge ---------------- */
export const GeStoneBridgeBlock: Block = {
  slug: 'geStoneBridge',
  interfaceName: 'GeStoneBridgeBlock',
  labels: { singular: 'Bridge film + travel times', plural: 'Bridge films + travel times' },
  fields: [
    headingField(),
    textField('text', 'Text'),
    plainText('film', 'Film (address of an mp4 file)', { localized: false }),
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Picture before the film starts' },
    plainText('filmText', 'Words on the film'),
    {
      name: 'places',
      type: 'array',
      label: 'Travel times',
      maxRows: 7,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            plainText('name', 'Place', { required: true, width: '50%' }),
            plainText('time', 'Time in words', {
              required: true,
              width: '30%',
              placeholder: '10 to 15 min',
            }),
            {
              name: 'minutes',
              type: 'number',
              label: 'Minutes (for the line)',
              required: true,
              admin: { width: '20%' },
            },
          ],
        },
      ],
    },
    textField('note', 'Small note', undefined, 2),
  ],
}

/* ---------------- 6. The master plan ---------------- */
export const GeStonePlanBlock: Block = {
  slug: 'geStonePlan',
  interfaceName: 'GeStonePlanBlock',
  labels: { singular: 'Master plan (zoom)', plural: 'Master plans (zoom)' },
  fields: [
    headingField(),
    textField('text', 'Text'),
    { name: 'image', type: 'upload', relationTo: 'media', label: 'The drawing' },
    plainText('caption', 'Words under the drawing'),
    items('What has its own place on the plan', 9),
  ],
}

/* ---------------- 7. Papers and buying ---------------- */
export const GeStonePapersBlock: Block = {
  slug: 'geStonePapers',
  interfaceName: 'GeStonePapersBlock',
  labels: { singular: 'Papers + how to buy', plural: 'Papers + how to buy' },
  fields: [
    headingField(),
    textField('text', 'Text'),
    items('Papers to ask for', 8),
    textField('note', 'Note (registration number)', undefined, 2),
    headingField2('stepsHeading', 'Heading of the steps'),
    {
      name: 'steps',
      type: 'array',
      label: 'Steps',
      maxRows: 6,
      admin: { initCollapsed: true },
      fields: [
        plainText('title', 'Title', { required: true }),
        textField('text', 'Text', undefined, 2),
      ],
    },
  ],
}

function headingField2(name: string, label: string): Field {
  return { ...headingField(), name, label }
}

/* ---------------- 8. Visit ---------------- */
export const GeStoneVisitBlock: Block = {
  slug: 'geStoneVisit',
  interfaceName: 'GeStoneVisitBlock',
  labels: { singular: 'Visit form + offices', plural: 'Visit forms + offices' },
  fields: [
    headingField(),
    textField('text', 'Text'),
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Picture' },
    plainText('imageText', 'Words under the picture'),
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      label: 'Form',
      admin: { description: 'Messages arrive in Form Submissions.' },
    },
    {
      name: 'offices',
      type: 'array',
      label: 'Offices',
      maxRows: 3,
      admin: { initCollapsed: true },
      fields: [
        plainText('name', 'Name', { required: true }),
        textField('address', 'Address', undefined, 2),
      ],
    },
    {
      type: 'row',
      fields: [
        plainText('phone', 'Phone', { width: '33%', localized: false }),
        plainText('phone2', 'Second phone', { width: '33%', localized: false }),
        plainText('email', 'Email', { width: '34%', localized: false }),
      ],
    },
  ],
}

export const stoneBlocks: Block[] = [
  GeStoneTownBlock,
  GeStoneFactsBlock,
  GeStonePricesBlock,
  GeStoneSiteBlock,
  GeStoneBridgeBlock,
  GeStonePlanBlock,
  GeStonePapersBlock,
  GeStoneVisitBlock,
]
