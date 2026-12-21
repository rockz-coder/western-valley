import type { Block } from 'payload'

import { sectionBaseFields } from './shared'

/** 10. FAQ: questions and answers. */
export const FaqBlock: Block = {
  slug: 'faq',
  interfaceName: 'FaqBlock',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  fields: [
    ...sectionBaseFields('FAQ'),
    {
      name: 'items',
      type: 'array',
      label: 'Questions',
      admin: { initCollapsed: true },
      defaultValue: [
        {
          question: 'When can I start building my house?',
          answer:
            'As soon as your plot is registered in your name. Utilities are already underground, so you only need your building plan approved.',
        },
        {
          question: 'Is the corner premium negotiable?',
          answer:
            'The 10% corner premium is fixed across all buyers. You can choose a non-corner plot in the same block instead.',
        },
        {
          question: 'Can I see the land documents before booking?',
          answer:
            'Yes. Every document listed above is shared with you and your lawyer before you pay booking money.',
        },
        {
          question: 'What are the registration costs?',
          answer:
            'Government registration fees, stamp duty and taxes are paid by the buyer at registration. We give you a written estimate with your price sheet.',
        },
      ],
      fields: [
        {
          name: 'question',
          type: 'text',
          label: 'Question',
          localized: true,
          required: true,
        },
        {
          name: 'answer',
          type: 'textarea',
          label: 'Answer',
          localized: true,
          required: true,
          admin: { rows: 3 },
        },
      ],
    },
  ],
}
