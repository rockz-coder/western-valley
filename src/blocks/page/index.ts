import type { Block } from 'payload'

import { FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'

import {
  BUTTON_LOOKS,
  backgroundField,
  buttonsField,
  eyebrowField,
  headingField,
  plainText,
  simpleLink,
  textField,
} from './fields'
import { goldeneyeHomeBlocks } from './home'
import { stoneBlocks } from './stone'

/*
 * Goldeneye: reusable page blocks (Pages → Content → Add Block).
 * Built from the About and Contact designs, but each block works on any page.
 * Front end: src/components/pageBlocks. All slugs start with "ge" so the
 * website knows they are full-width Goldeneye sections.
 */

/* ---------------- Page hero ---------------- */
export const GeHeroBlock: Block = {
  slug: 'geHero',
  interfaceName: 'GeHeroBlock',
  labels: { singular: 'Page hero', plural: 'Page heroes' },
  fields: [
    plainText('breadcrumb', 'Breadcrumb (current page name)', { placeholder: 'About' }),
    headingField('Seventeen years\nearning one word:\n*trust.*', true),
    textField('text', 'Text', undefined, 4),
    {
      type: 'row',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Big image (optional)',
          admin: { width: '50%' },
        },
        {
          name: 'sideImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Small image under the text (optional)',
          admin: { width: '50%' },
        },
      ],
    },
  ],
}

/* ---------------- Contact cards ---------------- */
export const GeContactCardsBlock: Block = {
  slug: 'geContactCards',
  interfaceName: 'GeContactCardsBlock',
  labels: { singular: 'Contact cards', plural: 'Contact cards' },
  fields: [
    {
      name: 'cards',
      type: 'array',
      label: 'Cards',
      minRows: 1,
      maxRows: 6,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'style',
              type: 'select',
              label: 'Colour',
              defaultValue: 'navy',
              admin: { width: '50%' },
              options: [
                { label: 'Navy', value: 'navy' },
                { label: 'Green (WhatsApp)', value: 'green' },
                { label: 'White', value: 'white' },
                { label: 'Sand', value: 'sand' },
              ],
            },
            {
              name: 'icon',
              type: 'select',
              label: 'Icon',
              defaultValue: 'phone',
              admin: { width: '50%' },
              options: [
                { label: 'Phone', value: 'phone' },
                { label: 'WhatsApp', value: 'whatsapp' },
                { label: 'Email', value: 'email' },
                { label: 'Calendar', value: 'calendar' },
                { label: 'Map pin', value: 'pin' },
              ],
            },
          ],
        },
        {
          type: 'row',
          fields: [
            plainText('label', 'Small text', {
              required: true,
              width: '50%',
              placeholder: 'Call sales',
            }),
            plainText('value', 'Big text', {
              required: true,
              width: '50%',
              placeholder: '+880 1700-000000',
            }),
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'url',
              type: 'text',
              label: 'Link',
              required: true,
              admin: { width: '50%', placeholder: 'tel:+8801700000000' },
            },
            plainText('barLabel', 'Phone bar text (optional)', {
              width: '50%',
              placeholder: 'Call',
            }),
          ],
        },
      ],
    },
    {
      name: 'mobileBar',
      type: 'checkbox',
      label: 'On phones, also show a bar at the bottom of the screen',
      defaultValue: false,
      admin: {
        description: 'The bar shows the cards that have a "Phone bar text" (up to 3).',
      },
    },
  ],
}

/* ---------------- Timeline ---------------- */
export const GeTimelineBlock: Block = {
  slug: 'geTimeline',
  interfaceName: 'GeTimelineBlock',
  labels: { singular: 'Timeline', plural: 'Timelines' },
  fields: [
    eyebrowField('Our story'),
    headingField('From one building in Mirpur to five addresses across Dhaka.'),
    {
      name: 'items',
      type: 'array',
      label: 'Milestones',
      minRows: 1,
      admin: {
        initCollapsed: true,
        description: 'Oldest first. The last one is selected at the start.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            plainText('year', 'Year', { required: true, width: '25%', placeholder: '2009' }),
            plainText('title', 'Title', { required: true, width: '75%' }),
          ],
        },
        textField('text', 'Text', undefined, 2),
      ],
    },
  ],
}

/* ---------------- Statement cards (vision / mission) ---------------- */
export const GeCardsBlock: Block = {
  slug: 'geCards',
  interfaceName: 'GeCardsBlock',
  labels: { singular: 'Statement cards', plural: 'Statement cards' },
  fields: [
    {
      name: 'cards',
      type: 'array',
      label: 'Cards',
      minRows: 1,
      maxRows: 4,
      fields: [
        {
          type: 'row',
          fields: [
            plainText('label', 'Small label', {
              required: true,
              width: '60%',
              placeholder: 'Vision',
            }),
            {
              name: 'style',
              type: 'select',
              label: 'Colour',
              defaultValue: 'sand',
              admin: { width: '40%' },
              options: [
                { label: 'Sand', value: 'sand' },
                { label: 'White', value: 'white' },
                { label: 'Navy', value: 'navy' },
              ],
            },
          ],
        },
        {
          name: 'text',
          type: 'textarea',
          label: 'Statement',
          localized: true,
          required: true,
          admin: { rows: 2 },
        },
      ],
    },
  ],
}

/* ---------------- Accordion list (values / FAQ) ---------------- */
export const GeAccordionBlock: Block = {
  slug: 'geAccordion',
  interfaceName: 'GeAccordionBlock',
  labels: { singular: 'List with heading (open / close)', plural: 'Lists with heading' },
  fields: [
    headingField('What we hold to'),
    textField('intro', 'Text under the heading (optional)', undefined, 2),
    {
      type: 'row',
      fields: [
        {
          name: 'numbered',
          type: 'checkbox',
          label: 'Show numbers (01, 02 …)',
          defaultValue: true,
          admin: { width: '33%' },
        },
        {
          name: 'openFirst',
          type: 'checkbox',
          label: 'First item open',
          defaultValue: true,
          admin: { width: '33%' },
        },
        { ...backgroundField('paper', ['paper', 'white']), admin: { width: '34%' } },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'Items',
      minRows: 1,
      admin: { initCollapsed: true },
      fields: [
        plainText('title', 'Title / question', { required: true }),
        textField('text', 'Text / answer', undefined, 3),
      ],
    },
  ],
}

/* ---------------- Numbers ---------------- */
export const GeStatsBlock: Block = {
  slug: 'geStats',
  interfaceName: 'GeStatsBlock',
  labels: { singular: 'Numbers', plural: 'Numbers' },
  fields: [
    {
      name: 'style',
      type: 'select',
      label: 'Style',
      defaultValue: 'light',
      options: [
        { label: 'White band, big numbers', value: 'light' },
        { label: 'Wine band, red numbers', value: 'dark' },
        { label: 'Wine band, very big numbers', value: 'big' },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'Numbers',
      minRows: 1,
      maxRows: 6,
      fields: [
        {
          type: 'row',
          fields: [
            plainText('value', 'Number', { required: true, width: '30%', placeholder: '2,500' }),
            plainText('suffix', 'Gold sign (optional)', { width: '20%', placeholder: '+' }),
            plainText('label', 'Text', {
              required: true,
              width: '50%',
              placeholder: 'families housed',
            }),
          ],
        },
      ],
    },
  ],
}

/* ---------------- Team ---------------- */
export const GeTeamBlock: Block = {
  slug: 'geTeam',
  interfaceName: 'GeTeamBlock',
  labels: { singular: 'Team', plural: 'Teams' },
  fields: [
    eyebrowField('Leadership'),
    {
      name: 'leader',
      type: 'group',
      label: 'Leader with quote (optional)',
      fields: [
        {
          type: 'row',
          fields: [
            plainText('name', 'Name', { width: '50%' }),
            plainText('role', 'Role', { width: '50%' }),
          ],
        },
        {
          name: 'photo',
          type: 'upload',
          relationTo: 'media',
          label: 'Portrait',
          admin: { description: 'If empty, the initials are shown.' },
        },
        {
          name: 'quote',
          type: 'textarea',
          label: 'Quote',
          localized: true,
          admin: { rows: 2 },
        },
        textField('text', 'Text', undefined, 4),
        {
          name: 'signature',
          type: 'checkbox',
          label: 'Show a signature line',
          defaultValue: true,
        },
      ],
    },
    {
      name: 'members',
      type: 'array',
      label: 'Team members',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            plainText('name', 'Name', { required: true, width: '50%' }),
            plainText('role', 'Role', { width: '50%' }),
          ],
        },
        {
          name: 'photo',
          type: 'upload',
          relationTo: 'media',
          label: 'Photo (optional)',
        },
        {
          name: 'bio',
          type: 'textarea',
          label: 'Short bio (shown on hover)',
          localized: true,
          admin: { rows: 2 },
        },
      ],
    },
  ],
}

/* ---------------- Steps ---------------- */
export const GeStepsBlock: Block = {
  slug: 'geSteps',
  interfaceName: 'GeStepsBlock',
  labels: { singular: 'Steps', plural: 'Steps' },
  fields: [
    headingField('How we build, from foundation to keys'),
    textField('text', 'Text next to the heading (optional)', undefined, 2),
    // Pushpo: used by the "Promise" look
    {
      type: 'collapsible',
      label: 'Image + badge (look "Promise" only)',
      admin: { initCollapsed: true, condition: (_, s) => s?.style === 'promise' },
      fields: [
        eyebrowField(),
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Tall image',
        },
        {
          type: 'row',
          fields: [
            plainText('badgeValue', 'Badge number', { width: '30%', placeholder: '11 of 12' }),
            plainText('badgeText', 'Badge text', {
              width: '70%',
              placeholder: 'projects handed over on time',
            }),
          ],
        },
      ],
    },
    simpleLink('link', 'Link next to the heading (optional)'),
    {
      type: 'row',
      fields: [
        {
          name: 'style',
          type: 'select',
          label: 'Style',
          defaultValue: 'line',
          admin: { width: '50%' },
          options: [
            { label: 'Columns on a line (01, 02 …)', value: 'line' },
            { label: 'White cards (1, 2 …)', value: 'cards' },
            { label: 'Big gold numbers in columns (01 …)', value: 'ledger' },
            { label: 'Journey: round numbers on a line', value: 'journey' },
            { label: 'Promise: tall image + italic numbers', value: 'promise' },
          ],
        },
        { ...backgroundField('grey'), admin: { width: '50%' } },
      ],
    },
    {
      name: 'steps',
      type: 'array',
      label: 'Steps',
      minRows: 1,
      maxRows: 8,
      admin: { initCollapsed: true },
      fields: [
        plainText('title', 'Title', { required: true }),
        textField('text', 'Text', undefined, 2),
      ],
    },
  ],
}

/* ---------------- Dark panel with a list ---------------- */
export const GeFeaturePanelBlock: Block = {
  slug: 'geFeaturePanel',
  interfaceName: 'GeFeaturePanelBlock',
  labels: { singular: 'Dark panel with list', plural: 'Dark panels with list' },
  fields: [
    eyebrowField('Quality & safety'),
    headingField('Engineered for Dhaka’s ground, not a brochure.'),
    {
      name: 'features',
      type: 'array',
      label: 'Features in a grid (optional, instead of the list)',
      maxRows: 8,
      admin: { initCollapsed: true },
      fields: [
        plainText('title', 'Title (gold)', { required: true }),
        {
          name: 'text',
          type: 'textarea',
          label: 'Text',
          localized: true,
          admin: { rows: 2 },
        },
      ],
    },
    buttonsField(),
    plainText('imageBadge', 'Small label on the image (optional)', {
      placeholder: 'Buyers in 23 countries',
    }),
    {
      name: 'rows',
      type: 'array',
      label: 'List',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            plainText('label', 'Left', {
              required: true,
              width: '50%',
              placeholder: 'Seismic design',
            }),
            plainText('value', 'Right (gold)', { width: '50%', placeholder: 'BNBC 2020, Zone 2' }),
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Image',
          admin: { width: '50%' },
        },
        {
          name: 'imagePosition',
          type: 'select',
          label: 'Image side',
          defaultValue: 'right',
          admin: { width: '50%' },
          options: [
            { label: 'Right', value: 'right' },
            { label: 'Left', value: 'left' },
          ],
        },
      ],
    },
  ],
}

/* ---------------- Portfolio ---------------- */
export const GePortfolioBlock: Block = {
  slug: 'gePortfolio',
  interfaceName: 'GePortfolioBlock',
  labels: { singular: 'Portfolio', plural: 'Portfolios' },
  fields: [
    headingField('Our portfolio'),
    {
      name: 'showFilter',
      type: 'checkbox',
      label: 'Show the All / Completed / Ongoing / Upcoming buttons',
      defaultValue: true,
    },
    {
      name: 'items',
      type: 'array',
      label: 'Projects',
      admin: {
        initCollapsed: true,
        description:
          'Pick a Property to use its name, image, location and page. Or type them for older projects that have no page.',
      },
      fields: [
        {
          name: 'property',
          type: 'relationship',
          relationTo: 'projects',
          label: 'Property (optional)',
        },
        {
          type: 'row',
          fields: [
            plainText('name', 'Name', { width: '50%', placeholder: 'North Valley' }),
            plainText('location', 'Area', { width: '50%', placeholder: 'Mirpur 10' }),
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'status',
              type: 'select',
              label: 'Status',
              required: true,
              defaultValue: 'completed',
              admin: { width: '34%' },
              options: [
                { label: 'Completed', value: 'completed' },
                { label: 'Ongoing', value: 'ongoing' },
                { label: 'Upcoming', value: 'upcoming' },
              ],
            },
            plainText('year', 'Year', { width: '33%', placeholder: '2010', localized: false }),
            {
              name: 'url',
              type: 'text',
              label: 'Link (optional)',
              admin: { width: '33%', placeholder: '/projects/…' },
            },
          ],
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Image (optional — else the property’s image)',
        },
      ],
    },
  ],
}

/* ---------------- Recognition ---------------- */
export const GeRecognitionBlock: Block = {
  slug: 'geRecognition',
  interfaceName: 'GeRecognitionBlock',
  labels: { singular: 'Awards, partners & press', plural: 'Awards, partners & press' },
  fields: [
    headingField('Recognition & affiliations'),
    {
      name: 'awards',
      type: 'array',
      label: 'Awards & memberships',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            plainText('title', 'Title', { required: true, width: '60%' }),
            plainText('meta', 'Who / when', {
              width: '40%',
              placeholder: 'Dhaka Property Awards · 2025',
            }),
          ],
        },
      ],
    },
    plainText('partnersHeading', 'Partners heading', { placeholder: 'Partner banks & finance' }),
    {
      name: 'partners',
      type: 'array',
      label: 'Partners',
      admin: { initCollapsed: true },
      fields: [
        plainText('name', 'Name', { required: true }),
        {
          name: 'logo',
          type: 'upload',
          relationTo: 'media',
          label: 'Logo (optional — else the name is shown)',
        },
      ],
    },
    {
      name: 'quotes',
      type: 'array',
      label: 'Press quotes',
      maxRows: 6,
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'quote',
          type: 'textarea',
          label: 'Quote',
          localized: true,
          required: true,
          admin: { rows: 2 },
        },
        plainText('source', 'Source', { placeholder: 'Dhaka Business Review · 2025' }),
      ],
    },
  ],
}

/* ---------------- Image with text ---------------- */
export const GeImageTextBlock: Block = {
  slug: 'geImageText',
  interfaceName: 'GeImageTextBlock',
  labels: { singular: 'Image with text', plural: 'Images with text' },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Image',
          admin: { width: '50%' },
        },
        {
          name: 'imagePosition',
          type: 'select',
          label: 'Image side',
          defaultValue: 'left',
          admin: { width: '50%' },
          options: [
            { label: 'Left', value: 'left' },
            { label: 'Right', value: 'right' },
          ],
        },
      ],
    },
    eyebrowField(),
    headingField(),
    textField('text', 'Text (optional)', undefined, 4),
    {
      name: 'stats',
      type: 'array',
      label: 'Small numbers (optional)',
      maxRows: 6,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            plainText('value', 'Number', { required: true, width: '30%', placeholder: '1,200' }),
            plainText('label', 'Text', { required: true, width: '70%' }),
          ],
        },
      ],
    },
    simpleLink('link', 'Button (optional)'),
    {
      name: 'checklist',
      type: 'array',
      label: 'Ticked list (optional)',
      maxRows: 8,
      admin: { initCollapsed: true },
      fields: [plainText('text', 'Text', { required: true })],
    },
    {
      type: 'collapsible',
      label: 'Second image + badge (optional)',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'image2',
          type: 'upload',
          relationTo: 'media',
          label: 'Small image over the corner of the big image',
        },
        {
          type: 'row',
          fields: [
            plainText('badgeValue', 'Badge number', { width: '30%', placeholder: '40%' }),
            plainText('badgeText', 'Badge text', {
              width: '70%',
              placeholder: 'of every site kept as open, planted ground',
            }),
          ],
        },
      ],
    },
  ],
}

/* ---------------- Call-to-action band ---------------- */
export const GeCtaBandBlock: Block = {
  slug: 'geCtaBand',
  interfaceName: 'GeCtaBandBlock',
  labels: { singular: 'Call-to-action band', plural: 'Call-to-action bands' },
  fields: [
    {
      name: 'style',
      type: 'select',
      label: 'Style',
      defaultValue: 'gold',
      options: [
        { label: 'Gold box', value: 'gold' },
        { label: 'Navy box', value: 'navy' },
        { label: 'No box (on the page)', value: 'plain' },
        { label: 'Rounded box with image', value: 'banner' },
      ],
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Image (box with image only)',
      admin: { condition: (_, s) => s?.style === 'banner' },
    },
    eyebrowField(),
    headingField('Build the next five with us.'),
    textField('text', 'Text (optional)', undefined, 2),
    {
      name: 'links',
      type: 'array',
      label: 'Buttons',
      maxRows: 6,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            plainText('label', 'Text', { required: true, width: '35%' }),
            {
              name: 'url',
              type: 'text',
              label: 'Link',
              required: true,
              admin: { width: '40%', placeholder: '/contact or https://…' },
            },
            {
              name: 'style',
              type: 'select',
              label: 'Look',
              defaultValue: 'solid',
              admin: { width: '25%' },
              options: BUTTON_LOOKS,
            },
          ],
        },
      ],
    },
  ],
}

/* ---------------- Contact form + offices ---------------- */
export const GeContactFormBlock: Block = {
  slug: 'geContactForm',
  interfaceName: 'GeContactFormBlock',
  labels: { singular: 'Contact form + offices', plural: 'Contact forms + offices' },
  fields: [
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      label: 'Form',
      required: true,
      admin: {
        description:
          'Made in Forms. Text, email, textarea and select fields are shown. A select with up to 5 options shows as buttons; write "Morning (10am – 1pm)" to get a small second line. A text field named "property" becomes a list of your Properties.',
      },
    },
    plainText('heading', 'Form heading', { placeholder: 'Send us a message' }),
    plainText('submitLabel', 'Button text', { placeholder: 'Send message' }),
    plainText('note', 'Small text under the button', {
      placeholder: 'We never share your number.',
    }),
    {
      type: 'row',
      fields: [
        plainText('successTitle', 'After sending: title', {
          width: '40%',
          placeholder: 'Message received.',
        }),
        plainText('successText', 'After sending: text', {
          width: '60%',
          placeholder: 'A relationship manager will contact you soon.',
        }),
      ],
    },
    {
      name: 'offices',
      type: 'array',
      label: 'Offices (right side)',
      maxRows: 5,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            plainText('tab', 'Tab text', {
              required: true,
              width: '40%',
              placeholder: 'Head office',
            }),
            plainText('name', 'Office name', {
              width: '60%',
              placeholder: 'Head office, Bashundhara',
            }),
          ],
        },
        {
          name: 'address',
          type: 'textarea',
          label: 'Address',
          localized: true,
          admin: { rows: 2 },
        },
        {
          type: 'row',
          fields: [
            plainText('hours', 'Hours', { width: '50%', placeholder: 'Sat–Thu, 10am – 7pm' }),
            plainText('phone', 'Phone', {
              width: '50%',
              placeholder: '+880 1700-000000',
              localized: false,
            }),
          ],
        },
        {
          name: 'mapEmbedUrl',
          type: 'text',
          label: 'Google Maps embed link (optional)',
          admin: {
            description:
              'Google Maps → Share → Embed a map → copy only the link inside src="…" (starts with https://www.google.com/maps/embed). Empty = a simple drawn map.',
          },
        },
        {
          name: 'directionsUrl',
          type: 'text',
          label: '"Get directions" link (optional)',
          admin: { placeholder: 'https://maps.google.com/?q=…' },
        },
      ],
    },
  ],
}

/* ---------------- Department contacts ---------------- */
export const GeDesksBlock: Block = {
  slug: 'geDesks',
  interfaceName: 'GeDesksBlock',
  labels: { singular: 'Department contacts', plural: 'Department contacts' },
  fields: [
    headingField('Reach the right desk directly'),
    {
      name: 'desks',
      type: 'array',
      label: 'Departments',
      minRows: 1,
      maxRows: 6,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            plainText('name', 'Name', { required: true, width: '40%', placeholder: 'Sales' }),
            plainText('text', 'Short text', {
              width: '60%',
              placeholder: 'Prices, availability, site visits',
            }),
          ],
        },
        {
          type: 'row',
          fields: [
            plainText('phone', 'Phone (optional)', {
              width: '40%',
              placeholder: '+880 1700-000000',
              localized: false,
            }),
            {
              name: 'whatsapp',
              type: 'checkbox',
              label: 'Phone is WhatsApp',
              defaultValue: false,
              admin: { width: '20%', style: { alignSelf: 'flex-end' } },
            },
            {
              name: 'email',
              type: 'email',
              label: 'Email (optional)',
              admin: { width: '40%' },
            },
          ],
        },
      ],
    },
  ],
}

/* ---------------- Text (rich text: policies, terms, long articles) ---------------- */
export const GeTextBlock: Block = {
  slug: 'geText',
  interfaceName: 'GeTextBlock',
  labels: { singular: 'Text', plural: 'Texts' },
  fields: [
    plainText('note', 'Small line above the text (optional)', {
      placeholder: 'Last updated: 1 December 2026',
    }),
    {
      name: 'content',
      type: 'richText',
      label: 'Text',
      localized: true,
      required: true,
      // Payload's full standard toolbar (headings, lists, quotes, links) + a fixed toolbar
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => [...defaultFeatures, FixedToolbarFeature()],
      }),
      admin: { description: 'Use headings (H2 / H3), lists and links from the toolbar.' },
    },
  ],
}

/** Goldeneye: blocks offered in Pages → Content (after the template's own blocks). */
export const goldeneyePageBlocks: Block[] = [
  GeHeroBlock,
  GeContactCardsBlock,
  GeContactFormBlock,
  GeDesksBlock,
  GeTimelineBlock,
  GeCardsBlock,
  GeAccordionBlock,
  GeStatsBlock,
  GeTeamBlock,
  GeStepsBlock,
  GeFeaturePanelBlock,
  GeImageTextBlock,
  GePortfolioBlock,
  GeRecognitionBlock,
  GeCtaBandBlock,
  GeTextBlock,
  ...goldeneyeHomeBlocks,
  ...stoneBlocks, // Western Valley: home design "Carved in stone"
]
