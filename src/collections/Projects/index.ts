import type { CollectionConfig } from 'payload'

import { slugField } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import {
  PROPERTIES_GROUP,
  baseTypeOptions,
  projectStatusOptions,
} from '../../lib/property/constants'
import { englishSlugify } from '../../utilities/slugify'
import { computeSectionCounts } from './hooks/computeSectionCounts'
import { syncDerivedFields } from './hooks/syncDerivedFields'
import { revalidateProject, revalidateProjectDelete } from './hooks/revalidateProject'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { validatePropertySection } from './validatePropertySection'
import { sectionsFilterOptions, validateSectionOverrides } from './sectionOverrides'
import { propertySectionBlocks } from '../../blocks/property'
import { demoField } from '../../fields/demoField'

/**
 * Goldeneye: Properties (projects). One document = one property page.
 * - Details tab: hero, stats strip and the first content section
 * - Property Section tab: the plot grid builder (blocks/tabs of boxes)
 * - Page sections (overrides) tab: this property's own version of template sections
 */
export const Projects: CollectionConfig<'projects'> = {
  slug: 'projects',
  labels: {
    singular: 'Property',
    plural: 'Properties',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    hidden: true, // Pushpodhara: not used by the new website (plot prices are in Pages → Home)
    group: PROPERTIES_GROUP,
    useAsTitle: 'title',
    // Title column shows the featured image thumbnail; last column has View / Edit buttons
    defaultColumns: [
      'title',
      'propertyType',
      'location',
      'startingPrice',
      'totalCount',
      'availableCount',
      '_status',
      'actions',
    ],
    listSearchableFields: ['title', 'location'],
    // "Preview" button: opens the property page (drafts included) on the website
    preview: (data, { req }) =>
      generatePreviewPath({ collection: 'projects', slug: data?.slug as string, req }),
    description:
      'All Properties. Search by title or location; use Filters to filter by property type.',
  },
  defaultPopulate: {
    title: true,
    slug: true,
    featuredImage: true,
    location: true,
    startingPrice: true,
  },
  versions: {
    drafts: {
      schedulePublish: false,
    },
    maxPerDoc: 30,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        /* ---------------- Details ---------------- */
        {
          label: 'Details',
          description: 'Hero, key facts strip and the first content section of the property page.',
          fields: [
            {
              name: 'title',
              type: 'text',
              label: 'Title',
              localized: true,
              required: true,
              admin: {
                placeholder: 'North Valley',
                components: {
                  Cell: '@/components/admin/ProjectListCells#ProjectTitleCell',
                },
              },
            },
            {
              name: 'featuredImage',
              type: 'upload',
              label: 'Featured image',
              relationTo: 'media',
              admin: { description: 'Hero background and listing card image.' },
            },
            {
              name: 'propertyType',
              type: 'relationship',
              label: 'Property Type',
              relationTo: 'property-types',
              required: true,
              admin: {
                description:
                  'The page template. It also decides which chips the plot builder shows.',
                components: {
                  Field: '@/components/admin/PropertyTypeButtons#PropertyTypeButtons',
                },
              },
            },
            {
              // Goldeneye: filled from the Property Type (hidden). Lets the form and the listing
              // know if this is Land, Flat or Hotel without loading the template.
              name: 'baseType',
              type: 'select',
              options: baseTypeOptions,
              index: true,
              admin: { hidden: true },
            },
            {
              name: 'projectStatus',
              type: 'radio',
              label: 'Project status',
              options: projectStatusOptions,
              index: true,
              admin: {
                description: 'Shown as a badge on the listing card and used by the Status filter.',
                // Pushpodhara: every property is land, so this always shows
                components: {
                  Field: '@/components/admin/ButtonGroupField#ButtonGroupField',
                },
              },
            },
            {
              name: 'location',
              type: 'text',
              label: 'Location',
              localized: true,
              admin: { placeholder: 'Kanchan, Purbachal · 7 min from the 300-ft expressway' },
            },
            {
              name: 'cardLabel',
              type: 'text',
              label: 'Card label (Properties page)',
              localized: true,
              admin: {
                placeholder: 'Horizon · Commercial',
                description: 'Small gold text above the title on the Properties page card.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'startingPrice',
                  type: 'text',
                  label: 'Starting Price',
                  localized: true,
                  admin: { width: '33%', placeholder: '৳40 Lakh / katha' },
                },
                {
                  name: 'plotSizes',
                  type: 'text',
                  label: 'Plot Sizes',
                  localized: true,
                  admin: { width: '33%', placeholder: '3 · 5 · 10 katha' },
                },
                {
                  name: 'plotHandover',
                  type: 'text',
                  label: 'Handover',
                  localized: true,
                  admin: { width: '34%', placeholder: 'June 2027' },
                },
              ],
            },
            {
              name: 'heroBadges',
              type: 'array',
              label: 'Hero badges (optional)',
              maxRows: 4,
              admin: {
                initCollapsed: true,
                description: 'Small labels above the title, e.g. "RAJUK-approved layout".',
              },
              fields: [
                {
                  name: 'text',
                  type: 'text',
                  label: 'Badge',
                  localized: true,
                  required: true,
                },
              ],
            },
            {
              name: 'secondSection',
              type: 'group',
              label: 'Second section (overview)',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'Title',
                  localized: true,
                  admin: {
                    placeholder:
                      'Land you can build a family home on — with the roads, drains and paperwork already done.',
                  },
                },
                {
                  name: 'text',
                  type: 'textarea',
                  label: 'Text',
                  localized: true,
                  admin: { rows: 4 },
                },
                {
                  name: 'facts',
                  type: 'array',
                  label: 'Key facts (optional)',
                  maxRows: 8,
                  admin: {
                    initCollapsed: true,
                    description: 'Small fact boxes, e.g. "Land area — 42 bigha".',
                  },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'label',
                          type: 'text',
                          label: 'Label',
                          localized: true,
                          required: true,
                          admin: { width: '50%' },
                        },
                        {
                          name: 'value',
                          type: 'text',
                          label: 'Value',
                          localized: true,
                          required: true,
                          admin: { width: '50%' },
                        },
                      ],
                    },
                  ],
                },
                {
                  name: 'amenities',
                  type: 'array',
                  label: 'Amenities',
                  labels: { singular: 'Amenity', plural: 'Amenities' },
                  admin: { initCollapsed: false },
                  fields: [
                    {
                      name: 'text',
                      type: 'text',
                      label: 'Amenity',
                      localized: true,
                      required: true,
                    },
                  ],
                },
              ],
            },
          ],
        },
        /* ---------------- Property Section (plot builder) ---------------- */
        {
          label: 'Property Section',
          description:
            'Build the plot grid: add blocks (tabs), set rows and columns, then drag chips into the cells.',
          fields: [
            {
              name: 'propertySection',
              type: 'json',
              label: false,
              defaultValue: { tabs: [] },
              validate: validatePropertySection,
              admin: {
                components: {
                  Field: '@/components/admin/PropertySectionBuilder#PropertySectionBuilder',
                },
              },
            },
          ],
        },
        /* ---------------- Page sections (overrides) ---------------- */
        {
          label: 'Page sections (overrides)',
          description:
            'If you do not add a section here, the template’s default content is shown. Add a section only to give this property its own version (for example its own Gallery).',
          fields: [
            {
              // Read-only list: which sections the page shows and where each one comes from
              name: 'resolvedSections',
              type: 'ui',
              admin: {
                components: {
                  Field: '@/components/admin/ResolvedSections#ResolvedSections',
                },
              },
            },
            {
              name: 'sections',
              type: 'blocks',
              label: 'This property’s own sections',
              labels: { singular: 'Section', plural: 'Sections' },
              blocks: propertySectionBlocks,
              // Only section types that the chosen Property Type (template) has
              filterOptions: sectionsFilterOptions,
              // One block of each type (so one Gallery per property), only template types
              validate: validateSectionOverrides,
              admin: {
                initCollapsed: true,
                description:
                  'One of each type at most. Only types that exist in the chosen Property Type can be added.',
              },
            },
          ],
        },
      ],
    },
    /* ---------------- Sidebar ---------------- */
    slugField({ position: 'sidebar', slugify: englishSlugify }),
    demoField,
    {
      // List view only: View / Edit buttons (shows nothing on the edit screen)
      name: 'actions',
      type: 'ui',
      label: 'Actions',
      admin: {
        components: {
          Cell: '@/components/admin/ProjectListCells#ProjectActionsCell',
          Field: false,
        },
      },
    },
    {
      type: 'collapsible',
      label: 'Plot counts (automatic)',
      admin: {
        position: 'sidebar',
        description: 'Filled automatically from the Property Section when you save.',
      },
      fields: [
        {
          name: 'totalCount',
          type: 'number',
          label: 'Total plots',
          admin: { readOnly: true },
        },
        {
          name: 'availableCount',
          type: 'number',
          label: 'Available plots',
          admin: { readOnly: true },
        },
        {
          name: 'reservedCount',
          type: 'number',
          label: 'Reserved',
          admin: { readOnly: true },
        },
        {
          name: 'soldCount',
          type: 'number',
          label: 'Sold',
          admin: { readOnly: true },
        },
        {
          name: 'handoverYear',
          type: 'number',
          label: 'Handover year',
          index: true,
          admin: {
            readOnly: true,
            description: 'Read from the Handover text (e.g. "June 2027" → 2027).',
          },
        },
        {
          name: 'bedroomsList',
          type: 'number',
          hasMany: true,
          label: 'Bedrooms offered',
          admin: { readOnly: true, description: 'From the categories used in the plot grid.' },
        },
        {
          name: 'minPrice',
          type: 'number',
          label: 'Lowest available price (৳)',
          admin: { readOnly: true },
        },
      ],
    },
  ],
  hooks: {
    beforeChange: [syncDerivedFields, computeSectionCounts],
    afterChange: [revalidateProject],
    afterDelete: [revalidateProjectDelete],
  },
}
