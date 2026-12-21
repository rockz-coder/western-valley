import type { Block } from 'payload'

import { sectionBaseFields } from './shared'

/** 6. Paperwork and legal: list of documents with a verification status. */
export const PaperworkBlock: Block = {
  slug: 'paperwork',
  interfaceName: 'PaperworkBlock',
  labels: { singular: 'Paperwork and legal', plural: 'Paperwork and legal' },
  fields: [
    ...sectionBaseFields('The paperwork, out in the open.'),
    {
      name: 'eyebrow',
      type: 'text',
      label: 'Small label above the heading',
      localized: true,
      defaultValue: 'Specifications & legal',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'checklist',
          type: 'upload',
          label: 'Checklist PDF (shows the gold button)',
          relationTo: 'media',
          admin: { width: '50%' },
        },
        {
          name: 'checklistLabel',
          type: 'text',
          label: 'Checklist button text',
          localized: true,
          defaultValue: 'Buyer’s checklist (PDF)',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'Documents',
      admin: { initCollapsed: true },
      defaultValue: [
        { title: 'RAJUK layout approval', description: 'Ref [____]', status: 'verified' },
        { title: 'CS · SA · RS · BS khatian', status: 'verified' },
        { title: '25-year title chain', description: 'Verified by [Law firm]', status: 'verified' },
        { title: 'Mutation & DCR', status: 'verified' },
        { title: 'Soil test report', description: 'All blocks', status: 'verified' },
        {
          title: 'Non-encumbrance certificate',
          description: 'No liens or loans',
          status: 'verified',
        },
      ],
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
              admin: { width: '40%' },
            },
            {
              name: 'description',
              type: 'text',
              label: 'Description',
              localized: true,
              admin: { width: '35%' },
            },
            {
              name: 'status',
              type: 'select',
              label: 'Status',
              required: true,
              defaultValue: 'verified',
              options: [
                { label: 'Verified', value: 'verified' },
                { label: 'In process', value: 'inProcess' },
                { label: 'Not available', value: 'notAvailable' },
              ],
              admin: { width: '25%' },
            },
          ],
        },
        {
          name: 'file',
          type: 'upload',
          label: 'PDF / file for the “View” button',
          admin: {
            description:
              'Upload a PDF (or image). Visitors click “View” to open it in the browser or download it. No file = no View button.',
          },
          relationTo: 'media',
        },
      ],
    },
  ],
}
