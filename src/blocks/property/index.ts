import type { Block } from 'payload'

import { ConstructionProgressBlock } from './ConstructionProgress'
import { FaqBlock } from './Faq'
import { GalleryBlock } from './Gallery'
import { HoldPlotBlock } from './HoldPlot'
import { LocationBlock } from './Location'
import { MasterPlanBlock } from './MasterPlan'
import { PaperworkBlock } from './Paperwork'
import { PaymentPlansBlock } from './PaymentPlans'
import { PlotLayoutsBlock } from './PlotLayouts'
import { RelatedProjectsBlock } from './RelatedProjects'
import { VirtualTourBlock } from './VirtualTour'
import { WhyBuyBlock } from './WhyBuy'

/**
 * Goldeneye: the page sections of a single property page, in the default (design) order.
 * Used by Property Types (templates) now, by Properties (overrides) in Phase 4,
 * and can be reused by a future Pages collection.
 *
 * The hero, stats strip, overview, "Pick your plot" and "Price & instalments"
 * are NOT blocks: they come from the Property form and the Property Section builder.
 */
export const propertySectionBlocks: Block[] = [
  VirtualTourBlock,
  MasterPlanBlock,
  PlotLayoutsBlock,
  GalleryBlock,
  ConstructionProgressBlock,
  LocationBlock,
  PaperworkBlock,
  PaymentPlansBlock,
  WhyBuyBlock,
  HoldPlotBlock,
  FaqBlock,
  RelatedProjectsBlock,
].map((block) => ({
  ...block,
  admin: {
    ...block.admin,
    components: {
      ...block.admin?.components,
      // Row title shows the number, name, heading and a "Hidden" tag
      Label: '@/components/admin/SectionRowLabel#SectionRowLabel',
    },
  },
}))

export const propertySectionSlugs = propertySectionBlocks.map((block) => block.slug)

export {
  ConstructionProgressBlock,
  FaqBlock,
  GalleryBlock,
  HoldPlotBlock,
  LocationBlock,
  MasterPlanBlock,
  PaperworkBlock,
  PaymentPlansBlock,
  PlotLayoutsBlock,
  RelatedProjectsBlock,
  VirtualTourBlock,
  WhyBuyBlock,
}
