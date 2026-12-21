import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { revalidateFooter } from './hooks/revalidateFooter'

export const Footer: GlobalConfig = {
  slug: 'footer',
  access: {
    read: () => true,
  },
  fields: [
    // Goldeneye: the footer settings are split into tabs. Unnamed tabs keep the data flat,
    // so the template's original `navItems` field keeps the same name (used for the bottom links).
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Newsletter',
          fields: [
            {
              name: 'newsletter',
              type: 'group',
              label: false,
              admin: {
                description:
                  'The sign-up band at the top of the footer. (The form is connected later.)',
              },
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Show the newsletter band',
                  defaultValue: true,
                },
                {
                  name: 'eyebrow',
                  type: 'text',
                  label: 'Small label',
                  localized: true,
                  defaultValue: 'Stay in the loop',
                },
                {
                  name: 'heading',
                  type: 'textarea',
                  label: 'Heading',
                  localized: true,
                  defaultValue:
                    'Site photos, launch prices and registry news, once a month.',
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'placeholder',
                      type: 'text',
                      label: 'Email box placeholder',
                      localized: true,
                      defaultValue: 'Your email address',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'buttonLabel',
                      type: 'text',
                      label: 'Button text',
                      localized: true,
                      defaultValue: 'Subscribe',
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'About & links',
          fields: [
            {
              name: 'about',
              type: 'textarea',
              label: 'Short company text (under the logo)',
              localized: true,
              defaultValue:
                'A planned town of residential plots at Hemayetpur, Savar — land only, with clear papers and a live plot map.',
            },
            {
              name: 'social',
              type: 'array',
              label: 'Social links',
              maxRows: 6,
              defaultValue: [
                { platform: 'facebook', url: 'https://facebook.com' },
                { platform: 'instagram', url: 'https://instagram.com' },
                { platform: 'youtube', url: 'https://youtube.com' },
                { platform: 'linkedin', url: 'https://linkedin.com' },
              ],
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'platform',
                      type: 'select',
                      required: true,
                      admin: { width: '30%' },
                      options: [
                        { label: 'Facebook', value: 'facebook' },
                        { label: 'Instagram', value: 'instagram' },
                        { label: 'YouTube', value: 'youtube' },
                        { label: 'LinkedIn', value: 'linkedin' },
                      ],
                    },
                    {
                      name: 'url',
                      type: 'text',
                      label: 'URL',
                      required: true,
                      admin: { width: '70%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'columns',
              type: 'array',
              label: 'Link columns',
              maxRows: 3,
              admin: { initCollapsed: true },
              // Pushpodhara: land projects + buyers (no Services / News / Careers)
              defaultValue: [
                {
                  title: 'Land projects',
                  links: [
                    { link: { type: 'custom', url: '/projects/north-valley', label: 'North Valley' } },
                    { link: { type: 'custom', url: '/projects/lakeside', label: 'Lakeside' } },
                    { link: { type: 'custom', url: '/projects/hillview', label: 'Hillview' } },
                    {
                      link: { type: 'custom', url: '/projects', label: 'All projects →' },
                      highlight: true,
                    },
                  ],
                },
                {
                  title: 'Buyers',
                  links: [
                    {
                      link: {
                        type: 'custom',
                        url: '/installment-calculator',
                        label: 'Installment calculator',
                      },
                    },
                    { link: { type: 'custom', url: '/buyers-guide', label: 'Buyer’s guide' } },
                    { link: { type: 'custom', url: '/after-sales', label: 'After-sales service' } },
                    { link: { type: 'custom', url: '/book-a-visit', label: 'Book a site visit' } },
                  ],
                },
                {
                  title: 'Company',
                  links: [
                    { link: { type: 'custom', url: '/about', label: 'About us' } },
                    { link: { type: 'custom', url: '/plot-owner-stories', label: 'Plot owner stories' } },
                    { link: { type: 'custom', url: '/contact', label: 'Contact' } },
                  ],
                },
              ],
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'Column title',
                  localized: true,
                  required: true,
                },
                {
                  name: 'links',
                  type: 'array',
                  maxRows: 10,
                  admin: { initCollapsed: true },
                  fields: [
                    link({ appearances: false }),
                    {
                      name: 'highlight',
                      type: 'checkbox',
                      label: 'Show in gold (for "see all" links)',
                      defaultValue: false,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Head office',
          fields: [
            {
              name: 'headOffice',
              type: 'group',
              label: false,
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'Column title',
                  localized: true,
                  defaultValue: 'Head office',
                },
                {
                  name: 'address',
                  type: 'textarea',
                  label: 'Address',
                  localized: true,
                  defaultValue: 'House 12, Road 7, Sector 4\nUttara, Dhaka 1230',
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'phone',
                      type: 'text',
                      label: 'Phone',
                      defaultValue: '+880 1700-000000',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'email',
                      type: 'email',
                      label: 'Email',
                      defaultValue: 'info@dhakawesternvalley.com',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'hours',
                  type: 'text',
                  label: 'Opening hours',
                  localized: true,
                  defaultValue: 'Sat–Thu, 10:00 am – 7:00 pm',
                },
              ],
            },
          ],
        },
        {
          label: 'Bottom bar',
          fields: [
            {
              name: 'copyright',
              type: 'text',
              label: 'Copyright text',
              localized: true,
              defaultValue: '© 2026 Dhaka Western Valley. Prices and availability subject to change.',
            },
            {
              name: 'wordmark',
              type: 'text',
              label: 'Big background word',
              defaultValue: 'Western Valley',
              admin: {
                description: 'The very large faded word above the bottom bar. Leave empty to hide.',
              },
            },
            {
              name: 'navItems',
              type: 'array',
              label: 'Bottom links',
              fields: [
                link({
                  appearances: false,
                }),
              ],
              maxRows: 6,
              defaultValue: [
                { link: { type: 'custom', url: '/privacy-policy', label: 'Privacy policy' } },
                { link: { type: 'custom', url: '/terms', label: 'Terms & conditions' } },
                { link: { type: 'custom', url: '/sitemap.xml', label: 'Sitemap' } },
              ],
              admin: {
                initCollapsed: true,
                components: {
                  RowLabel: '@/Footer/RowLabel#RowLabel',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
}
