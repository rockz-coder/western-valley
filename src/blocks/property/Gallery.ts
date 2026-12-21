import type { Block } from 'payload'

import { sectionBaseFields } from './shared'

export const galleryCategoryOptions = [
  { label: 'Aerial', value: 'aerial' },
  { label: 'Exterior', value: 'exterior' },
  { label: 'Interior', value: 'interior' },
  { label: 'Construction', value: 'construction' },
  { label: 'Handover', value: 'handover' },
  { label: 'Other', value: 'other' },
]

/** 3. Gallery: photos with a category tag, plus an optional video and 360° tour. */
export const GalleryBlock: Block = {
  slug: 'gallery',
  interfaceName: 'GalleryBlock',
  labels: { singular: 'Gallery', plural: 'Galleries' },
  fields: [
    ...sectionBaseFields('Gallery'),
    {
      name: 'images',
      type: 'array',
      label: 'Photos',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          type: 'row',
          fields: [
            {
              name: 'caption',
              type: 'text',
              label: 'Caption',
              localized: true,
              admin: { width: '60%' },
            },
            {
              // Goldeneye: tags are managed in Properties → Gallery Tags (create / rename / delete)
              name: 'tag',
              type: 'relationship',
              label: 'Tag',
              relationTo: 'gallery-tags',
              admin: { width: '20%' },
            },
            {
              // Old fixed tag list (before Gallery Tags existed). Hidden; kept so no data is lost.
              name: 'category',
              type: 'select',
              label: 'Old category tag',
              options: galleryCategoryOptions,
              admin: { hidden: true },
            },
            {
              name: 'size',
              type: 'select',
              label: 'Size in the grid',
              defaultValue: 'normal',
              options: [
                { label: 'Normal', value: 'normal' },
                { label: 'Wide (2 columns)', value: 'wide' },
                { label: 'Large (2 × 2)', value: 'large' },
              ],
              admin: { width: '20%' },
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Video and 360° tour',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'videoTitle',
          type: 'text',
          label: 'Video title',
          localized: true,
          defaultValue: 'Fly over the township',
        },
        {
          name: 'videoText',
          type: 'textarea',
          label: 'Video text',
          localized: true,
          admin: { rows: 2 },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'videoUrl',
              type: 'text',
              label: 'Video URL',
              admin: { width: '50%', placeholder: 'https://www.youtube.com/watch?v=…' },
            },
            {
              name: 'tourUrl',
              type: 'text',
              label: '360° tour URL',
              admin: { width: '50%' },
            },
          ],
        },
        {
          name: 'videoPoster',
          type: 'upload',
          label: 'Video cover image',
          relationTo: 'media',
        },
      ],
    },
  ],
}
