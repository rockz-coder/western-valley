import type { Block } from 'payload'

import { sectionBaseFields } from './shared'

/** 2. Plot layouts: one tab per plot size, each with a drawing and key facts. */
export const PlotLayoutsBlock: Block = {
  slug: 'plotLayouts',
  interfaceName: 'PlotLayoutsBlock',
  labels: { singular: 'Plot layouts', plural: 'Plot layouts' },
  fields: [
    ...sectionBaseFields('Plot layouts'),
    {
      name: 'items',
      type: 'array',
      label: 'Layouts',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'tabLabel',
              type: 'text',
              label: 'Tab label',
              localized: true,
              required: true,
              admin: { width: '30%', placeholder: '5 katha' },
            },
            {
              name: 'title',
              type: 'text',
              label: 'Title',
              localized: true,
              admin: { width: '40%', placeholder: '3 bed · 1,450 sft · south facing' },
            },
            {
              name: 'size',
              type: 'text',
              label: 'Size',
              localized: true,
              admin: { width: '30%', placeholder: '3,600 sqft' },
            },
          ],
        },
        {
          type: 'collapsible',
          label: 'Drawing (shown when there is no layout image)',
          admin: { initCollapsed: true },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'frontFt',
                  type: 'number',
                  label: 'Front (ft)',
                  min: 1,
                  admin: { width: '25%', placeholder: '50' },
                },
                {
                  name: 'depthFt',
                  type: 'number',
                  label: 'Depth (ft)',
                  min: 1,
                  admin: { width: '25%', placeholder: '72' },
                },
                {
                  name: 'buildable',
                  type: 'text',
                  label: 'Buildable area',
                  localized: true,
                  admin: { width: '25%', placeholder: '≈ 2,100 sqft / floor' },
                },
                {
                  name: 'roadLabel',
                  type: 'text',
                  label: 'Road label',
                  localized: true,
                  admin: { width: '25%', placeholder: '40 FT AVENUE' },
                },
              ],
            },
          ],
        },
        {
          name: 'image',
          type: 'upload',
          label: 'Layout image (optional, replaces the drawing)',
          relationTo: 'media',
        },
        {
          type: 'row',
          fields: [
            {
              name: 'home',
              type: 'text',
              label: 'Typical home',
              localized: true,
              admin: { width: '34%', placeholder: '6-storey or duplex villa' },
            },
            {
              name: 'far',
              type: 'text',
              label: 'FAR / ground coverage',
              localized: true,
              admin: { width: '33%', placeholder: 'FAR 3.0 · 60% coverage' },
            },
            {
              name: 'category',
              type: 'relationship',
              label: '"Available now" counts this chip',
              relationTo: 'property-categories',
              admin: {
                width: '33%',
                description: 'The page counts available boxes of this category in the plot grid.',
              },
            },
          ],
        },
        {
          name: 'notes',
          type: 'textarea',
          label: 'Notes',
          localized: true,
          admin: {
            rows: 3,
            placeholder:
              '6-storey or duplex villa. FAR 3.0 · 60% coverage. Faces the 40 ft avenue.',
          },
        },
      ],
    },
  ],
}
