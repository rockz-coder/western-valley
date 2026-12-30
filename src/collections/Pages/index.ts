import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { Archive } from '../../blocks/ArchiveBlock/config'
import { CallToAction } from '../../blocks/CallToAction/config'
import { Content } from '../../blocks/Content/config'
import { FormBlock } from '../../blocks/Form/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
// Goldeneye: reusable full-width page blocks (About, Contact, …) + demo flag
import { goldeneyePageBlocks } from '../../blocks/page'
import { SITE_BLOCKS } from '../../blocks/page/stone' // Western Valley
import { demoField } from '../../fields/demoField'
import { hero } from '@/heros/config'
import { slugField } from 'payload'
import { populatePublishedAt } from '../../hooks/populatePublishedAt'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateDelete, revalidatePage } from './hooks/revalidatePage'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

export const Pages: CollectionConfig<'pages'> = {
  slug: 'pages',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  // This config controls what's populated by default when a page is referenced
  // https://payloadcms.com/docs/queries/select#defaultpopulate-collection-config-property
  // Type safe if the collection slug generic is passed to `CollectionConfig` - `CollectionConfig<'pages'>
  defaultPopulate: {
    title: true,
    slug: true,
  },
  admin: {
    // Goldeneye: View / Edit buttons in the last column
    defaultColumns: ['title', 'slug', 'updatedAt', 'actions'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'pages',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'pages',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [hero],
          label: 'Hero',
        },
        {
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              // Goldeneye: our page blocks are added after the template's own blocks
              blocks: [CallToAction, Content, MediaBlock, Archive, FormBlock, ...goldeneyePageBlocks],
              filterOptions: SITE_BLOCKS, // Western Valley: only sections of the website's design can be added
              required: true,
              admin: {
                initCollapsed: true,
              },
            },
          ],
          label: 'Content',
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
            }),
            MetaImageField({
              relationTo: 'media',
            }),

            MetaDescriptionField({}),
            PreviewField({
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
    {
      // Western Valley: from the time of several home designs, not used any more
      name: 'homeDesign',
      type: 'select',
      label: 'Home page design',
      defaultValue: 'standard',
      options: [
        { label: 'Standard page', value: 'standard' },
        { label: 'The living master plan (3D town with your plots)', value: 'town' },
        { label: 'The town across the river (green 3D town on the real master plan)', value: 'stone' },
      ],
      admin: {
        hidden: true, // Western Valley: the whole website has one design now
        position: 'sidebar',
        description:
          'Only for home pages. The sections, texts, photos and prices stay the same; this changes how they look.',
      },
    },
    slugField(),
    demoField, // Goldeneye: marks pages made by `npm run seed`
    {
      // Goldeneye: list view only — View (website, drafts too) and Edit buttons
      name: 'actions',
      type: 'ui',
      label: 'Actions',
      admin: {
        components: {
          Cell: '@/components/admin/ProjectListCells#ListActionsCell',
          Field: false,
        },
      },
    },
  ],
  hooks: {
    afterChange: [revalidatePage],
    beforeChange: [populatePublishedAt],
    afterDelete: [revalidateDelete],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 100, // We set this interval for optimal live preview
      },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}
