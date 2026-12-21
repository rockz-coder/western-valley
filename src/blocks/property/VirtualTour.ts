import type { Block } from 'payload'

import { sectionBaseFields } from './shared'

/**
 * Goldeneye: 3D / 360° virtual tour (Matterport, Kuula, YouTube …) shown in a frame.
 * The tour only loads when the visitor presses "Start", so the page stays fast.
 */
export const VirtualTourBlock: Block = {
  slug: 'virtualTour',
  // shared by Property Types and Properties: table name must include the parent table
  dbName: ({ tableName }) => `${tableName}_blocks_tour`,
  interfaceName: 'VirtualTourBlock',
  labels: { singular: 'Virtual tour', plural: 'Virtual tours' },
  fields: [
    ...sectionBaseFields('Walk through it in 3D'),
    {
      name: 'text',
      type: 'textarea',
      label: 'Text (optional)',
      localized: true,
      admin: { rows: 2 },
    },
    {
      name: 'tourUrl',
      type: 'text',
      label: 'Tour link',
      admin: {
        placeholder: 'https://my.matterport.com/show/?m=…',
        description:
          'The share link of a Matterport, Kuula or other 3D tour, or a YouTube video. It is shown inside the page.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'coverImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Cover image (optional)',
          admin: {
            width: '50%',
            description: 'Shown before the tour starts. Empty = the property image.',
          },
        },
        {
          name: 'buttonLabel',
          type: 'text',
          label: 'Button text',
          localized: true,
          defaultValue: 'Start the 3D tour',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'rooms',
      type: 'array',
      label: 'Small labels (optional)',
      maxRows: 8,
      admin: { initCollapsed: true, description: 'E.g. Living room, Kitchen, 3 bedrooms.' },
      fields: [{ name: 'label', type: 'text', label: 'Text', localized: true, required: true }],
    },
  ],
}
