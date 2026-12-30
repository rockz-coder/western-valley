import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { demoField } from '../fields/demoField'
import { PROPERTIES_GROUP } from '../lib/property/constants'
import {
  revalidateAllProjects,
  revalidateAllProjectsDelete,
} from './Projects/hooks/revalidateProject'

/**
 * Goldeneye: the filter buttons of a property Gallery (e.g. Aerial, Exterior, Interior).
 * Create, rename (English + Bangla) or delete them here; each gallery photo picks one.
 */
export const GalleryTags: CollectionConfig<'gallery-tags'> = {
  slug: 'gallery-tags',
  labels: { singular: 'Gallery Tag', plural: 'Gallery Tags' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    hidden: true, // Pushpodhara: not used by the new website (plot prices are in Pages → Home)
    group: PROPERTIES_GROUP,
    useAsTitle: 'title',
    defaultColumns: ['title', 'sortOrder', 'updatedAt'],
    description:
      'The filter buttons above a property gallery. Rename one and every gallery shows the new name.',
  },
  defaultSort: 'sortOrder',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Tag name',
          localized: true,
          required: true,
          admin: { width: '70%', placeholder: 'Aerial' },
        },
        {
          name: 'sortOrder',
          type: 'number',
          label: 'Order',
          defaultValue: 10,
          admin: { width: '30%', description: 'Lower numbers come first.' },
        },
      ],
    },
    demoField,
  ],
  hooks: {
    afterChange: [revalidateAllProjects],
    afterDelete: [revalidateAllProjectsDelete],
  },
}
