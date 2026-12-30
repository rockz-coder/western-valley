import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { demoField } from '../fields/demoField'
import {
  revalidateAllProjects,
  revalidateAllProjectsDelete,
} from './Projects/hooks/revalidateProject'
import {
  PROPERTIES_GROUP,
  ROAD_BASE_TYPE,
  baseTypeOptions,
  plotStatusOptions,
  SITE_BASE_TYPE,
} from '../lib/property/constants'

const isLand = (data: Partial<{ baseType: string }> | undefined) =>
  data?.baseType === ROAD_BASE_TYPE

/**
 * Goldeneye: Property Categories = the "chips" used in the Property Section builder,
 * for example "3 Katha Plot" (Land) or "1200 sqft" (Flat).
 * Each chip gives the default values of a box in the plot grid.
 */
export const PropertyCategories: CollectionConfig<'property-categories'> = {
  slug: 'property-categories',
  labels: {
    singular: 'Property Category',
    plural: 'Property Categories',
  },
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
    defaultColumns: ['title', 'baseType', 'sizeSq', 'price', 'status'],
    listSearchableFields: ['title', 'chipLabel'],
    description:
      'The chips you drag into the plot grid of a property. Each chip holds the default size, price and status of a box.',
  },
  defaultSort: 'baseType',
  fields: [
    {
      name: 'baseType',
      type: 'select',
      label: 'Base type',
      required: true,
      // Pushpodhara: land only — always "Land", so the choice is hidden
      defaultValue: SITE_BASE_TYPE,
      options: baseTypeOptions,
      admin: { hidden: true },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Title',
          localized: true,
          required: true,
          admin: { width: '60%', placeholder: '3 Bed · 1,450 sft' },
        },
        {
          name: 'chipLabel',
          type: 'text',
          label: 'Chip label',
          localized: true,
          admin: {
            width: '40%',
            placeholder: '3K',
            description: 'Short text on the chip. If empty, the title is used.',
          },
        },
      ],
    },
    {
      name: 'status',
      type: 'radio',
      label: 'Status',
      required: true,
      defaultValue: 'available',
      options: plotStatusOptions,
      admin: {
        description: 'Default status of a box made from this chip (each box can change it).',
        components: {
          Field: '@/components/admin/ButtonGroupField#ButtonGroupField',
        },
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'sizeSq',
          type: 'number',
          label: 'Size (sq ft)',
          min: 0,
          admin: { width: '33%', placeholder: '2160' },
        },
        {
          name: 'facing',
          type: 'text',
          label: 'Facing',
          localized: true,
          admin: { width: '33%', placeholder: 'South' },
        },
        {
          name: 'price',
          type: 'number',
          label: 'Price (৳)',
          min: 0,
          admin: { width: '34%', placeholder: '13500000' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'roadFt',
          type: 'number',
          label: 'Road (ft)',
          min: 0,
          admin: {
            width: '33%',
            placeholder: '40',
            condition: (data) => isLand(data),
          },
        },
        {
          name: 'cornerPremium',
          type: 'checkbox',
          label: 'Corner premium',
          defaultValue: false,
          admin: {
            width: '33%',
            style: { alignSelf: 'flex-end' },
            condition: (data) => isLand(data),
          },
        },
      ],
    },
    {
      // Goldeneye: used by the Bedrooms filter on the Properties page (Flats; optional for Hotel)
      type: 'row',
      admin: { condition: (data) => data?.baseType === 'flat' || data?.baseType === 'hotel' },
      fields: [
        {
          name: 'bedrooms',
          type: 'number',
          label: 'Bedrooms',
          min: 0,
          max: 20,
          admin: { width: '33%', placeholder: '3' },
        },
        {
          name: 'bathrooms',
          type: 'number',
          label: 'Bathrooms',
          min: 0,
          max: 20,
          admin: { width: '33%', placeholder: '3' },
        },
      ],
    },
    demoField,
  ],
  hooks: {
    afterChange: [revalidateAllProjects],
    afterDelete: [revalidateAllProjectsDelete],
    beforeChange: [
      // Road and corner only make sense for Land: clear them for other base types.
      ({ data }) => {
        if (data && data.baseType && data.baseType !== ROAD_BASE_TYPE) {
          data.roadFt = null
          data.cornerPremium = false
        }
        return data
      },
    ],
  },
}
