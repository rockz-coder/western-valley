import type { Block, Field } from 'payload'

import { buttonsField, headingField, plainText, simpleLink, textField } from './fields'

/*
 * Western Valley: the sections of the website, design "The town across the river"
 * (Pages → Content). Front end: src/components/relief.
 */

const picture = (name = 'image', label = 'Picture', required = false): Field => ({
  name,
  type: 'upload',
  relationTo: 'media',
  label,
  required,
})
const row = (...fields: Field[]): Field => ({ type: 'row', fields })
const list = (
  name: string,
  label: string,
  max: number,
  fields: Field[],
  description?: string,
): Field => ({
  name,
  type: 'array',
  label,
  maxRows: max,
  admin: { initCollapsed: true, description },
  fields,
})

const items = (label: string, max: number): Field => ({
  name: 'items',
  type: 'array',
  label,
  maxRows: max,
  admin: { initCollapsed: true },
  fields: [
    plainText('title', 'Title', { required: true }),
    textField('text', 'Text', undefined, 2),
  ],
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
      admin: {
        initCollapsed: true,
        description:
          'Write the prices on the Home page only. Empty here = the list of the Home page is used.',
      },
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
    {
      name: 'photos',
      type: 'array',
      label: 'Wall of photos and films (they move while the visitor scrolls)',
      maxRows: 24,
      admin: {
        initCollapsed: true,
        description: 'Choose a photo, or write the address of a film.',
      },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Photo' },
        plainText(
          'film',
          'or film (address of an mp4 file; a jpg with the same name is its first picture)',
          {
            localized: false,
            placeholder: '/film/site-pour.mp4',
          },
        ),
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
    simpleLink('link', 'Button'),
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
    simpleLink('link', 'Button'),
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
    simpleLink('link', 'Button'),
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
    simpleLink('link', 'Button'),
  ],
}

function headingField2(name: string, label: string): Field {
  return { ...headingField(), name, label }
}

/* ---------------- 8. Visit ---------------- */
export const GeStoneVisitBlock: Block = {
  slug: 'geStoneVisit',
  interfaceName: 'GeStoneVisitBlock',
  labels: { singular: 'Form (visit, message, job)', plural: 'Forms (visit, message, job)' },
  fields: [
    headingField(),
    textField('text', 'Text'),
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      label: 'Form',
      admin: { description: 'Messages arrive in Form Submissions.' },
    },
    plainText('phone', 'Phone (large)', { localized: false }),
    {
      name: 'look',
      type: 'select',
      label: 'Look',
      defaultValue: 'evening',
      options: [
        { label: 'Evening picture of the town', value: 'evening' },
        { label: 'Light, without picture', value: 'plain' },
      ],
    },
    plainText('thanks', 'Words after the form is sent'),
  ],
}

/* ================= sections of the other pages ================= */

/* ---------------- Top of a page ---------------- */
export const GeStoneTopBlock: Block = {
  slug: 'geStoneTop',
  interfaceName: 'GeStoneTopBlock',
  labels: { singular: 'Top of the page', plural: 'Tops of the page' },
  fields: [
    headingField(undefined, true),
    textField('text', 'Text'),
    buttonsField('buttons', 'Buttons (the first one is the main button)'),
    picture('image', 'Picture (empty = a quiet top without picture)'),
  ],
}

/* ---------------- A walk through the town ---------------- */
export const GeStoneZonesBlock: Block = {
  slug: 'geStoneZones',
  interfaceName: 'GeStoneZonesBlock',
  labels: {
    singular: 'Parts of the town (large pictures)',
    plural: 'Parts of the town (large pictures)',
  },
  fields: [
    headingField(),
    textField('text', 'Text'),
    list('items', 'Parts', 9, [
      picture('image', 'Picture', true),
      plainText('title', 'Name', { required: true }),
      textField('text', 'Text', undefined, 3),
    ]),
    plainText('note', 'Small note'),
  ],
}

/* ---------------- The plan, layer by layer ---------------- */
export const GeStoneLayersBlock: Block = {
  slug: 'geStoneLayers',
  interfaceName: 'GeStoneLayersBlock',
  labels: { singular: 'Plan finder (lights up plots)', plural: 'Plan finders (light up plots)' },
  fields: [
    headingField(),
    textField('text', 'Text'),
    textField('note', 'Small note', undefined, 2),
  ],
}

/* ---------------- Heading with a list ---------------- */
export const GeStoneListBlock: Block = {
  slug: 'geStoneList',
  interfaceName: 'GeStoneListBlock',
  labels: { singular: 'Heading with a list', plural: 'Headings with a list' },
  fields: [
    headingField(),
    textField('text', 'Text'),
    picture('image', 'Picture (optional)'),
    {
      name: 'look',
      type: 'select',
      label: 'Look',
      defaultValue: 'rows',
      options: [
        { label: 'Rows beside the heading', value: 'rows' },
        { label: 'Three columns under the heading', value: 'columns' },
      ],
    },
    items('List', 16),
    textField('note', 'Small note', undefined, 2),
    simpleLink('link', 'Button'),
  ],
}

/* ---------------- Plot sizes on one street ---------------- */
export const GeStoneSizesBlock: Block = {
  slug: 'geStoneSizes',
  interfaceName: 'GeStoneSizesBlock',
  labels: { singular: 'Plot sizes (drawn to scale)', plural: 'Plot sizes (drawn to scale)' },
  fields: [
    headingField(),
    textField('text', 'Text'),
    list(
      'items',
      'Words under each size',
      6,
      [
        {
          name: 'katha',
          type: 'select',
          label: 'Size',
          required: true,
          options: ['3', '5', '6', '7.5', '10', '20'].map((v) => ({
            label: `${v} katha`,
            value: v,
          })),
        },
        textField('text', 'Text', undefined, 2),
      ],
      'The feet come from the master plan (src/components/relief/plan.ts).',
    ),
    textField('note', 'Small note', undefined, 2),
  ],
}

/* ---------------- Price list ---------------- */
export const GeStoneTableBlock: Block = {
  slug: 'geStoneTable',
  interfaceName: 'GeStoneTableBlock',
  labels: { singular: 'Price list (table)', plural: 'Price lists (table)' },
  fields: [
    headingField(),
    {
      ...textField('text', 'Text'),
      admin: {
        rows: 3,
        description: 'The prices come from the Home page → "Plot prices (calculator)".',
      },
    } as Field,
    textField('note', 'Small note', undefined, 2),
  ],
}

/* ---------------- Photos and films with a filter ---------------- */
export const GeStoneGalleryBlock: Block = {
  slug: 'geStoneGallery',
  interfaceName: 'GeStoneGalleryBlock',
  labels: { singular: 'Gallery (photos + films)', plural: 'Galleries (photos + films)' },
  fields: [
    headingField(),
    textField('text', 'Text'),
    list(
      'photos',
      'Photos and films',
      80,
      [
        picture('image', 'Photo'),
        plainText(
          'film',
          'or film (address of an mp4 file; a jpg with the same name is its first picture)',
          {
            localized: false,
            placeholder: '/film/site-pour.mp4',
          },
        ),
        { name: 'tall', type: 'checkbox', label: 'The film is taller than wide' },
        plainText('text', 'Words on the picture'),
      ],
      'New photos from the site: add them at the top.',
    ),
  ],
}

/* ---------------- Picture and text ---------------- */
export const GeStoneStoryBlock: Block = {
  slug: 'geStoneStory',
  interfaceName: 'GeStoneStoryBlock',
  labels: { singular: 'Picture + text', plural: 'Pictures + text' },
  fields: [
    headingField(),
    textField('text', 'Text', undefined, 6),
    picture(),
    plainText('caption', 'Words under the picture'),
    {
      name: 'side',
      type: 'select',
      label: 'Picture',
      defaultValue: 'right',
      options: [
        { label: 'Right of the text', value: 'right' },
        { label: 'Left of the text', value: 'left' },
      ],
    },
    simpleLink('link', 'Button'),
  ],
}

/* ---------------- Papers to open and download ---------------- */
export const GeStoneFilesBlock: Block = {
  slug: 'geStoneFiles',
  interfaceName: 'GeStoneFilesBlock',
  labels: {
    singular: 'Drawings and papers (open + download)',
    plural: 'Drawings and papers (open + download)',
  },
  fields: [
    headingField(),
    textField('text', 'Text'),
    list('items', 'Papers', 12, [
      picture('image', 'Picture of the paper', true),
      plainText('title', 'Name', { required: true }),
      textField('text', 'What it is', undefined, 3),
    ]),
  ],
}

/* ---------------- Map ---------------- */
export const GeStoneMapBlock: Block = {
  slug: 'geStoneMap',
  interfaceName: 'GeStoneMapBlock',
  labels: { singular: 'Google map', plural: 'Google maps' },
  fields: [
    headingField(),
    textField('text', 'Text'),
    picture('image', 'Picture before the map is opened'),
    row(
      plainText('place', 'Place for Google Maps (coordinates or address)', {
        required: true,
        width: '70%',
        localized: false,
        placeholder: '23.8179509, 90.3114309',
      }),
      { name: 'zoom', type: 'number', label: 'Zoom', defaultValue: 13, admin: { width: '30%' } },
    ),
  ],
}

/* ---------------- Offices ---------------- */
export const GeStoneOfficesBlock: Block = {
  slug: 'geStoneOffices',
  interfaceName: 'GeStoneOfficesBlock',
  labels: { singular: 'Offices', plural: 'Offices' },
  fields: [
    headingField(),
    textField('text', 'Text'),
    list('items', 'Offices', 6, [
      plainText('name', 'Name', { required: true }),
      textField('address', 'Address', undefined, 2),
      row(
        plainText('phone', 'Phone', { width: '50%', localized: false }),
        plainText('email', 'Email', { width: '50%', localized: false }),
      ),
    ]),
  ],
}

/* ---------------- People ---------------- */
export const GeStonePeopleBlock: Block = {
  slug: 'geStonePeople',
  interfaceName: 'GeStonePeopleBlock',
  labels: { singular: 'People', plural: 'People' },
  fields: [
    headingField(),
    textField('text', 'Text'),
    list('items', 'People', 12, [
      picture('image', 'Photo'),
      plainText('name', 'Name', { required: true }),
      plainText('role', 'Role'),
      textField('text', 'Text', undefined, 3),
    ]),
  ],
}

/* ---------------- Where to go next ---------------- */
export const GeStoneNextBlock: Block = {
  slug: 'geStoneNext',
  interfaceName: 'GeStoneNextBlock',
  labels: { singular: 'Next pages (large pictures)', plural: 'Next pages (large pictures)' },
  fields: [
    headingField(),
    list('items', 'Pages', 3, [
      picture('image', 'Picture', true),
      row(
        plainText('title', 'Name', { required: true, width: '50%' }),
        plainText('url', 'Link', {
          required: true,
          width: '50%',
          localized: false,
          placeholder: '/location',
        }),
      ),
      plainText('text', 'Short text'),
    ]),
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
  GeStoneTopBlock,
  GeStoneZonesBlock,
  GeStoneLayersBlock,
  GeStoneListBlock,
  GeStoneSizesBlock,
  GeStoneTableBlock,
  GeStoneGalleryBlock,
  GeStoneStoryBlock,
  GeStoneFilesBlock,
  GeStoneMapBlock,
  GeStoneOfficesBlock,
  GeStonePeopleBlock,
  GeStoneNextBlock,
]

/** Only these can be added in Pages → Content: the sections of the website's design. */
export const SITE_BLOCKS = [...stoneBlocks.map((x) => x.slug), 'geAccordion', 'geText']
