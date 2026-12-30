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
          admin: { condition: () => false }, // Pushpodhara: not in the new footer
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
                  defaultValue: 'Site photos, launch prices and registry news, once a month.',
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
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'phone',
                      type: 'text',
                      label: 'Phone',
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
              defaultValue:
                '© 2026 Dhaka Western Valley. Prices and availability subject to change.',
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
