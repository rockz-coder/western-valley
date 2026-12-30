import type { CollectionConfig } from 'payload'

import { slugField } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { demoField } from '../fields/demoField'
import {
  revalidateAllProjects,
  revalidateAllProjectsDelete,
} from './Projects/hooks/revalidateProject'
import { propertySectionBlocks, propertySectionSlugs } from '../blocks/property'
import { PROPERTIES_GROUP, SITE_BASE_TYPE, baseTypeOptions } from '../lib/property/constants'
import { englishSlugify } from '../utilities/slugify'

/**
 * Goldeneye: Property Types = page templates for the single property page.
 * A template decides the base type (land / flat / hotel) and which page sections
 * are shown, in which order, with which default content.
 * Use the "Duplicate" action to make a variant (for example "Land – Premium").
 */
export const PropertyTypes: CollectionConfig<'property-types'> = {
  slug: 'property-types',
  labels: {
    singular: 'Property Type',
    plural: 'Property Types',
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
    defaultColumns: ['title', 'baseType', 'slug', 'updatedAt'],
    description:
      'Templates for the single property page. Add, reorder or hide sections. Use "Duplicate" to make a variant.',
  },
  // Duplicate stays enabled (Payload default). The unique slug gets "-copy" added automatically.
  disableDuplicate: false,
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Title',
      localized: true,
      required: true,
      admin: { placeholder: 'Land – Standard' },
    },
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
      name: 'sections',
      type: 'blocks',
      label: 'Page sections',
      labels: { singular: 'Section', plural: 'Sections' },
      blocks: propertySectionBlocks,
      // A new template starts with every section, in the design order.
      defaultValue: propertySectionSlugs.map((blockType) => ({ blockType })),
      admin: {
        initCollapsed: true,
        description:
          'These come after "Pick your plot" and "Price & instalments" on the page. Drag to reorder. Untick "Show this section" to hide one.',
      },
    },
    slugField({
      position: 'sidebar',
      slugify: englishSlugify,
      overrides: (field) => {
        // Make the slug unique for duplicates: "land-standard" → "land-standard-copy"
        const slug = field.fields.find((f) => 'name' in f && f.name === 'slug')
        if (slug && slug.type === 'text') {
          slug.hooks = {
            ...slug.hooks,
            beforeDuplicate: [
              ({ value }) => (value ? `${value}-copy-${Date.now().toString(36).slice(-4)}` : value),
            ],
          }
        }
        return field
      },
    }),
    demoField,
  ],
  hooks: {
    afterChange: [revalidateAllProjects],
    afterDelete: [revalidateAllProjectsDelete],
  },
}
