import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { revalidatePropertiesPage } from './hooks/revalidatePropertiesPage'

/**
 * Goldeneye: texts of the "All properties" page (/projects).
 * The cards and filters come from the Properties themselves.
 */
export const PropertiesPage: GlobalConfig = {
  slug: 'properties-page',
  label: 'Properties page',
  access: {
    read: () => true,
  },
  admin: {
    hidden: true, // Pushpodhara: not used by the new website (plot prices are in Pages → Home)
    description: 'Texts of the All properties page (/projects). The cards come from Properties.',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Page top',
          fields: [
            {
              name: 'heading',
              type: 'text',
              label: 'Heading',
              localized: true,
              defaultValue: 'Find your plot',
              admin: { description: 'A gold full stop is added at the end.' },
            },
            {
              name: 'countText',
              type: 'text',
              label: 'Text after the number',
              localized: true,
              defaultValue: 'land projects around Dhaka',
              admin: {
                description: 'Shown after the number of results, e.g. "3 properties across …".',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'emptyTitle',
                  type: 'text',
                  label: 'No results: title',
                  localized: true,
                  defaultValue: 'No plots match all of that — yet.',
                  admin: { width: '50%' },
                },
                {
                  name: 'emptyText',
                  type: 'text',
                  label: 'No results: text',
                  localized: true,
                  defaultValue: 'Try a higher budget or remove a filter.',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'showRecentlyViewed',
                  type: 'checkbox',
                  label: 'Show "Recently viewed"',
                  defaultValue: true,
                  admin: {
                    width: '50%',
                    description: 'Properties this visitor opened before (saved in their browser).',
                  },
                },
                {
                  name: 'recentlyViewedHeading',
                  type: 'text',
                  label: 'Recently viewed: heading',
                  localized: true,
                  defaultValue: 'Recently viewed',
                  admin: { width: '50%' },
                },
              ],
            },
          ],
        },
        {
          label: 'Trust strip',
          fields: [
            {
              name: 'trust',
              type: 'array',
              label: 'Numbers on the dark band',
              maxRows: 6,
              admin: { initCollapsed: true },
              defaultValue: [
                // Pushpodhara: land promises
                { value: '100%', text: 'approved layouts, approval no. on every project' },
                { value: '100%', text: 'mutation done before registry' },
                { value: '৳0', text: 'hidden charges — every cost itemised in the price sheet' },
                { value: '4', text: 'boundary pillars and a road in front of every plot' },
              ],
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'value',
                      type: 'text',
                      label: 'Big text',
                      localized: true,
                      required: true,
                      admin: { width: '30%' },
                    },
                    {
                      name: 'text',
                      type: 'text',
                      label: 'Small text',
                      localized: true,
                      required: true,
                      admin: { width: '70%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Bottom text & help box',
          fields: [
            {
              name: 'seoHeading',
              type: 'text',
              label: 'Text heading',
              localized: true,
              defaultValue: 'Land and plots for sale around Dhaka',
            },
            {
              name: 'seoText',
              type: 'textarea',
              label: 'Text',
              localized: true,
              admin: { rows: 6, description: 'Leave an empty line between paragraphs.' },
              defaultValue:
                'Western Valley sells planned residential land only — ready plots, projects under development and new launches. Every listing shows the real price per katha, the handover date and the land papers.\n\nBuying from abroad? Our NRB desk handles video visits, digital signing and power-of-attorney registration.',
            },
            {
              name: 'seoLinks',
              type: 'array',
              label: 'Links under the text',
              maxRows: 10,
              admin: { initCollapsed: true },
              fields: [link({ appearances: false })],
            },
            {
              name: 'cta',
              type: 'group',
              label: 'Help box (right side)',
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Show the help box',
                  defaultValue: true,
                },
                {
                  name: 'heading',
                  type: 'text',
                  label: 'Heading',
                  localized: true,
                  defaultValue: 'Not sure where to start?',
                },
                {
                  name: 'text',
                  type: 'textarea',
                  label: 'Text',
                  localized: true,
                  defaultValue:
                    'Tell us your budget and family size. A relationship manager will shortlist three options for you.',
                },
                link({
                  appearances: false,
                  overrides: { label: 'Button' },
                }),
              ],
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            {
              name: 'metaTitle',
              type: 'text',
              label: 'Page title (browser tab / Google)',
              localized: true,
              defaultValue: 'Land and plots for sale around Dhaka',
            },
            {
              name: 'metaDescription',
              type: 'textarea',
              label: 'Meta description',
              localized: true,
              defaultValue:
                'Planned residential plots by Dhaka Western Valley around Dhaka. Real prices per katha, handover dates and clean land papers.',
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidatePropertiesPage],
  },
}
