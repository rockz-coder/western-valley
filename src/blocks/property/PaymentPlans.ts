import type { Block } from 'payload'

import { sectionBaseFields } from './shared'

/** 7. Payment plans: one card per plan (months, booking %, discount or extra charge). */
export const PaymentPlansBlock: Block = {
  slug: 'paymentPlans',
  interfaceName: 'PaymentPlansBlock',
  labels: { singular: 'Payment plans', plural: 'Payment plans' },
  fields: [
    ...sectionBaseFields('Payment plans'),
    {
      name: 'plans',
      type: 'array',
      label: 'Plans',
      admin: { initCollapsed: true },
      defaultValue: [
        {
          label: 'One-time payment',
          title: '5% discount',
          months: 2,
          bookingPercent: 10,
          adjustment: 'discount',
          adjustmentPercent: 5,
          description: 'Full payment within 60 days of booking.',
        },
        {
          label: 'Most chosen',
          title: '24 months',
          months: 24,
          bookingPercent: 10,
          adjustment: 'none',
          description: '10% booking, 20% down, the rest in 24 interest-free instalments.',
          highlighted: true,
        },
        {
          label: 'NRB flexi plan',
          title: '48 months',
          months: 48,
          bookingPercent: 10,
          adjustment: 'extra',
          adjustmentPercent: 5,
          description: 'Quarterly payments timed to your remittance cycle.',
        },
      ],
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'label',
              type: 'text',
              label: 'Small label',
              localized: true,
              admin: { width: '35%', placeholder: 'Most chosen' },
            },
            {
              name: 'title',
              type: 'text',
              label: 'Title',
              localized: true,
              required: true,
              admin: { width: '40%', placeholder: '24 months' },
            },
            {
              name: 'highlighted',
              type: 'checkbox',
              label: 'Highlight this card',
              defaultValue: false,
              admin: { width: '25%', style: { alignSelf: 'flex-end' } },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'months',
              type: 'number',
              label: 'Months',
              min: 0,
              admin: { width: '25%' },
            },
            {
              name: 'bookingPercent',
              type: 'number',
              label: 'Booking %',
              min: 0,
              max: 100,
              admin: { width: '25%' },
            },
            {
              name: 'adjustment',
              type: 'select',
              label: 'Price change',
              defaultValue: 'none',
              options: [
                { label: 'None', value: 'none' },
                { label: 'Discount', value: 'discount' },
                { label: 'Extra charge', value: 'extra' },
              ],
              admin: { width: '25%' },
            },
            {
              name: 'adjustmentPercent',
              type: 'number',
              label: 'Discount / extra %',
              min: 0,
              max: 100,
              admin: {
                width: '25%',
                condition: (_, siblingData) =>
                  siblingData?.adjustment && siblingData.adjustment !== 'none',
              },
            },
          ],
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Description',
          localized: true,
          admin: { rows: 2 },
        },
      ],
    },
    {
      name: 'note',
      type: 'textarea',
      label: 'Note under the plans (bank loans etc.)',
      localized: true,
      admin: { rows: 2, placeholder: 'Land loans available from …' },
    },
  ],
}
