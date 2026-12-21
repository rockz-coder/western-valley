import type { Block } from 'payload'

import { sectionBaseFields } from './shared'

/** 4. Construction progress: overall percent, a timeline of stages and dated updates. */
export const ConstructionProgressBlock: Block = {
  slug: 'constructionProgress',
  // Short table name per collection (Postgres 63-character limit), e.g. property_types_blocks_progress
  dbName: ({ tableName }) => `${tableName}_blocks_progress`,
  interfaceName: 'ConstructionProgressBlock',
  labels: { singular: 'Construction progress', plural: 'Construction progress' },
  fields: [
    ...sectionBaseFields('Construction progress'),
    {
      type: 'row',
      fields: [
        {
          name: 'overallPercent',
          type: 'number',
          label: 'Overall complete (%)',
          min: 0,
          max: 100,
          admin: { width: '30%', placeholder: '80' },
        },
        {
          name: 'statusNote',
          type: 'text',
          label: 'Short note next to the percent',
          localized: true,
          admin: { width: '70%', placeholder: 'ahead of schedule' },
        },
      ],
    },
    {
      name: 'stages',
      type: 'array',
      label: 'Stages (timeline)',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'title',
              type: 'text',
              label: 'Title',
              localized: true,
              required: true,
              admin: { width: '50%', placeholder: 'Main avenue paving complete' },
            },
            {
              name: 'status',
              type: 'select',
              label: 'Status',
              required: true,
              defaultValue: 'upcoming',
              options: [
                { label: 'Done', value: 'done' },
                { label: 'In progress', value: 'inProgress' },
                { label: 'Upcoming', value: 'upcoming' },
              ],
              admin: { width: '25%' },
            },
            {
              name: 'date',
              type: 'date',
              label: 'Date (month)',
              admin: {
                width: '25%',
                date: { pickerAppearance: 'monthOnly', displayFormat: 'MMM yyyy' },
              },
            },
          ],
        },
        {
          name: 'text',
          type: 'textarea',
          label: 'Text',
          localized: true,
          admin: { rows: 2 },
        },
        {
          name: 'photo',
          type: 'upload',
          label: 'Photo (optional)',
          relationTo: 'media',
        },
      ],
    },
    {
      name: 'updates',
      type: 'array',
      label: 'Site updates (newest first)',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'date',
          type: 'date',
          label: 'Date',
          required: true,
          admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } },
        },
        {
          name: 'text',
          type: 'textarea',
          label: 'Text',
          localized: true,
          admin: { rows: 2 },
        },
        {
          name: 'photos',
          type: 'upload',
          label: 'Photos',
          relationTo: 'media',
          hasMany: true,
        },
      ],
    },
  ],
}
