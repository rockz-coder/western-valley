import type { Block } from 'payload'

import { sectionBaseFields } from './shared'

/** 9. Hold a plot form: texts only for now (the form itself is built later). */
export const HoldPlotBlock: Block = {
  slug: 'holdPlot',
  interfaceName: 'HoldPlotBlock',
  labels: { singular: 'Hold a plot form', plural: 'Hold a plot forms' },
  fields: [
    ...sectionBaseFields('Hold a plot for 72 hours, free.'),
    {
      name: 'text',
      type: 'textarea',
      label: 'Text',
      localized: true,
      admin: {
        rows: 2,
        placeholder: 'Leave your name and phone. We keep the plot for you while you visit.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'holdHours',
          type: 'number',
          label: 'Hold time (hours)',
          defaultValue: 72,
          min: 1,
          admin: { width: '30%' },
        },
        {
          name: 'buttonLabel',
          type: 'text',
          label: 'Button text',
          localized: true,
          defaultValue: 'Hold this plot',
          admin: { width: '70%' },
        },
      ],
    },
  ],
}
