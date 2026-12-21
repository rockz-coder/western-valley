import type { Block } from 'payload'

import { sectionBaseFields } from './shared'

/** 8. Why buy: reasons list, a testimonial and up to 3 trust numbers. */
export const WhyBuyBlock: Block = {
  slug: 'whyBuy',
  interfaceName: 'WhyBuyBlock',
  labels: { singular: 'Why buy', plural: 'Why buy' },
  fields: [
    ...sectionBaseFields('Why Purbachal, why now'),
    {
      name: 'points',
      type: 'array',
      label: 'Reasons',
      admin: { initCollapsed: true },
      defaultValue: [
        { text: 'Dhaka’s largest planned new town, connected by the 300-ft expressway.' },
        {
          text: 'Planned metro rail and diplomatic zone nearby (government plans; timelines may change).',
        },
        { text: 'Ready infrastructure means you can build immediately — no waiting for roads.' },
      ],
      fields: [
        {
          name: 'text',
          type: 'text',
          label: 'Reason',
          localized: true,
          required: true,
        },
      ],
    },
    {
      name: 'testimonial',
      type: 'group',
      label: 'Testimonial',
      fields: [
        {
          name: 'label',
          type: 'text',
          label: 'Small label',
          localized: true,
          defaultValue: 'From our owners',
        },
        {
          name: 'quote',
          type: 'textarea',
          label: 'Quote',
          localized: true,
          admin: { rows: 3 },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'name',
              type: 'text',
              label: 'Name',
              localized: true,
              admin: { width: '50%', placeholder: 'Dr. Nasreen Akter' },
            },
            {
              name: 'role',
              type: 'text',
              label: 'Role / detail',
              localized: true,
              admin: { width: '50%', placeholder: '5 katha, Block A' },
            },
          ],
        },
      ],
    },
    {
      name: 'stats',
      type: 'array',
      label: 'Trust numbers',
      maxRows: 3,
      admin: { initCollapsed: true },
      defaultValue: [
        { value: '17', label: 'years' },
        { value: '12', label: 'handed over' },
        { value: '2,500+', label: 'families' },
      ],
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'value',
              type: 'text',
              label: 'Number',
              required: true,
              admin: { width: '40%' },
            },
            {
              name: 'label',
              type: 'text',
              label: 'Label',
              localized: true,
              required: true,
              admin: { width: '60%' },
            },
          ],
        },
      ],
    },
  ],
}
