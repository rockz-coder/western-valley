import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React, { cache } from 'react'

import type { Form, Page, Project } from '@/payload-types'

import {
  ContactFormSection,
  type Office,
  PortfolioGrid,
  type PortfolioItem,
  TimelineBlock,
} from './ClientBlocks'
import {
  AccordionBlock,
  CardsBlock,
  ContactCardsBlock,
  CtaBandBlock,
  DesksBlock,
  FeaturePanelBlock,
  HeroBlock,
  ImageTextBlock,
  RecognitionBlock,
  StatsBlock,
  StepsBlock,
  TeamBlock,
  TextBlock,
} from './ServerBlocks'
import {
  BentoBlock,
  CompareBlock,
  EmiBlock,
  FlatSizesBlock,
  HomeHeroBlock,
  MarqueeBlock,
  MasterPlanTeaserBlock,
  NewsBlock,
  ProjectsBlock,
  TestimonialsBlock,
  TrackerBlock,
  VideoBannerBlock,
  VisitFormBlock,
  toFormFields,
} from './home/HomeBlocks'
import { asMedia } from './text'

/* Goldeneye: renders one of our full-width page blocks (slug starts with "ge"). */

type LayoutBlock = Page['layout'][number]
type GeBlock = Extract<LayoutBlock, { blockType: `ge${string}` }>

export const isGoldeneyeBlock = (block: LayoutBlock): block is GeBlock =>
  typeof block.blockType === 'string' && block.blockType.startsWith('ge')

/** Published property titles (for a contact form "property" field). */
const getPropertyTitles = cache(async () => {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'projects',
    draft: false,
    overrideAccess: false,
    pagination: false,
    limit: 100,
    depth: 0,
    sort: 'title',
    select: { title: true },
  })
  return res.docs.map((d) => d.title).filter(Boolean)
})

const toPortfolio = (
  items: Extract<GeBlock, { blockType: 'gePortfolio' }>['items'],
): PortfolioItem[] =>
  (items || [])
    .map((item, i) => {
      const property =
        item.property && typeof item.property === 'object' ? (item.property as Project) : null
      const name = item.name || property?.title || ''
      return {
        id: item.id || String(i),
        name,
        location: item.location || property?.location || null,
        year: item.year || null,
        status: item.status,
        url: item.url || (property?.slug ? `/projects/${property.slug}` : null),
        image: asMedia(item.image) || asMedia(property?.featuredImage),
      }
    })
    .filter((p) => p.name)

export const RenderGoldeneyeBlock: React.FC<{ block: GeBlock }> = async ({ block }) => {
  switch (block.blockType) {
    case 'geHero':
      return <HeroBlock {...block} />
    case 'geContactCards':
      return <ContactCardsBlock {...block} />
    case 'geDesks':
      return <DesksBlock {...block} />
    case 'geTimeline':
      return <TimelineBlock eyebrow={block.eyebrow} heading={block.heading} items={block.items} />
    case 'geCards':
      return <CardsBlock {...block} />
    case 'geAccordion':
      return <AccordionBlock {...block} />
    case 'geStats':
      return <StatsBlock {...block} />
    case 'geTeam':
      return <TeamBlock {...block} />
    case 'geSteps':
      return <StepsBlock {...block} />
    case 'geFeaturePanel':
      return <FeaturePanelBlock {...block} />
    case 'geImageText':
      return <ImageTextBlock {...block} />
    case 'geRecognition':
      return <RecognitionBlock {...block} />
    case 'geCtaBand':
      return <CtaBandBlock {...block} />
    case 'gePortfolio':
      return (
        <PortfolioGrid
          heading={block.heading}
          items={toPortfolio(block.items)}
          showFilter={block.showFilter}
        />
      )
    case 'geContactForm': {
      const form = block.form && typeof block.form === 'object' ? (block.form as Form) : null
      const fields = form ? toFormFields(form) : []
      const properties = fields.some((f) => f.name === 'property') ? await getPropertyTitles() : []
      const offices: Office[] = (block.offices || []).map((o, i) => ({
        id: o.id || String(i),
        tab: o.tab,
        name: o.name,
        address: o.address,
        hours: o.hours,
        phone: o.phone,
        mapEmbedUrl: o.mapEmbedUrl,
        directionsUrl: o.directionsUrl,
      }))
      return (
        <ContactFormSection
          fields={fields}
          formId={form?.id ?? null}
          heading={block.heading}
          note={block.note}
          offices={offices}
          properties={properties}
          submitLabel={block.submitLabel}
          successText={block.successText}
          successTitle={block.successTitle}
        />
      )
    }
    case 'geText':
      return <TextBlock {...block} />
    case 'geHomeHero':
      return <HomeHeroBlock {...block} />
    case 'geProjects':
      return <ProjectsBlock {...block} />
    case 'geBento':
      return <BentoBlock {...block} />
    case 'geMasterPlan':
      return <MasterPlanTeaserBlock {...block} />
    case 'geVideo':
      return <VideoBannerBlock {...block} />
    case 'geTracker':
      return <TrackerBlock {...block} />
    case 'geEmi':
      return <EmiBlock {...block} />
    case 'geFlatSizes':
      return <FlatSizesBlock {...block} />
    case 'geCompare':
      return <CompareBlock {...block} />
    case 'geTestimonials':
      return <TestimonialsBlock {...block} />
    case 'geMarquee':
      return <MarqueeBlock {...block} />
    case 'geVisitForm':
      return <VisitFormBlock {...block} />
    case 'geNews':
      return <NewsBlock {...block} />
    default:
      return null
  }
}
