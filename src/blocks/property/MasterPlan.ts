import type { Block } from 'payload'

import { sectionBaseFields } from './shared'

/** 1. Master plan: big plan image with numbered hotspots and an optional brochure. */
export const MasterPlanBlock: Block = {
  slug: 'masterPlan',
  interfaceName: 'MasterPlanBlock',
  labels: { singular: 'Master plan', plural: 'Master plans' },
  fields: [
    ...sectionBaseFields('Master plan'),
    {
      name: 'image',
      type: 'upload',
      label: 'Master plan image',
      relationTo: 'media',
    },
    {
      name: 'caption',
      type: 'text',
      label: 'Caption / image description',
      localized: true,
      admin: { placeholder: 'North Valley master plan with six blocks around a central lake' },
    },
    {
      // Image preview: drag the dots to set each hotspot's X / Y
      name: 'hotspotEditor',
      type: 'ui',
      admin: {
        components: {
          Field: '@/components/admin/HotspotEditor#HotspotEditor',
        },
      },
    },
    {
      name: 'hotspots',
      type: 'array',
      label: 'Hotspots (points on the image)',
      admin: {
        initCollapsed: true,
        description: 'X and Y are percentages from the top-left corner of the image (0–100).',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'marker',
              type: 'text',
              label: 'Marker',
              maxLength: 3,
              admin: { width: '15%', placeholder: 'A' },
            },
            {
              name: 'label',
              type: 'text',
              label: 'Label',
              localized: true,
              required: true,
              admin: { width: '45%', placeholder: 'Block A · lakeside' },
            },
            {
              name: 'x',
              type: 'number',
              label: 'X %',
              min: 0,
              max: 100,
              required: true,
              admin: { width: '20%' },
            },
            {
              name: 'y',
              type: 'number',
              label: 'Y %',
              min: 0,
              max: 100,
              required: true,
              admin: { width: '20%' },
            },
          ],
        },
        {
          name: 'note',
          type: 'textarea',
          label: 'Note',
          localized: true,
          admin: { rows: 2 },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'brochure',
          type: 'upload',
          label: 'Brochure file (optional)',
          relationTo: 'media',
          admin: { width: '50%' },
        },
        {
          name: 'brochureLabel',
          type: 'text',
          label: 'Brochure button text',
          localized: true,
          defaultValue: 'Download brochure (PDF)',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'brochureText',
      type: 'textarea',
      label: 'Brochure pop-up text',
      localized: true,
      admin: {
        rows: 2,
        description: 'Shown in the pop-up that asks for name and phone before the download.',
        placeholder: '32 pages: master plan, price list, documents and payment plans.',
      },
    },
  ],
}
