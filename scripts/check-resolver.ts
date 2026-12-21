/**
 * Goldeneye: checks for resolveSections() (no test library needed).
 * Run: npm run check:resolver   (or: npx tsx scripts/check-resolver.ts)
 */
import {
  type SectionBlock,
  isSectionEmpty,
  resolveSections,
  sectionsNotInTemplate,
} from '../src/lib/resolveSections'

let failed = 0
const check = (ok: boolean, message: string) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${message}`)
  if (!ok) failed += 1
}
const types = (list: { type: string }[]) => list.map((s) => s.type).join(',')
const sources = (list: { source: string }[]) => list.map((s) => s.source[0]).join('')

const template: { sections: SectionBlock[] } = {
  sections: [
    { blockType: 'masterPlan', enabled: true, heading: 'Master plan', image: 1 },
    { blockType: 'gallery', enabled: true, heading: 'Gallery', images: [{ image: 2 }] },
    { blockType: 'constructionProgress', enabled: true, stages: [{ title: 'Filling' }] },
    { blockType: 'faq', enabled: false, items: [{ question: 'Q', answer: 'A' }] },
    { blockType: 'relatedProjects', enabled: true, heading: 'You may also like', count: 3 },
  ],
}

// 1. No project sections → template order, all from template, disabled ones skipped
let r = resolveSections({ sections: [] }, template)
check(
  types(r) === 'masterPlan,gallery,constructionProgress,relatedProjects',
  'template order, hidden FAQ skipped',
)
check(
  r.every((s) => s.source === 'template'),
  'all from template when the project has none',
)

// 2. Project gallery replaces the template gallery, order stays the template order
const ownGallery: SectionBlock = {
  blockType: 'gallery',
  enabled: true,
  heading: 'Our photos',
  images: [{ image: 9 }],
}
r = resolveSections({ sections: [ownGallery] }, template)
check(sources(r) === 'tptt', 'project gallery used, others from template')
check(r[1].data === ownGallery, 'returns the project block data')

// 3. Empty project block → template default
r = resolveSections(
  { sections: [{ blockType: 'gallery', enabled: true, heading: 'Gallery', images: [] }] },
  template,
)
check(r[1].source === 'template', 'empty project gallery falls back to the template')

// 4. Project block switched off → hidden for this property
r = resolveSections({ sections: [{ ...ownGallery, enabled: false }] }, template)
check(!types(r).includes('gallery'), 'project can hide a section')

// 5. Project cannot bring back a section the template hides
r = resolveSections(
  { sections: [{ blockType: 'faq', enabled: true, items: [{ question: 'x', answer: 'y' }] }] },
  template,
)
check(!types(r).includes('faq'), 'template-hidden section stays hidden')

// 6. Types not in the template are ignored and reported
const extra = {
  sections: [{ blockType: 'paymentPlans', enabled: true, plans: [{ title: '24 months' }] }],
}
r = resolveSections(extra, template)
check(!types(r).includes('paymentPlans'), 'section type not in template is ignored')
check(
  sectionsNotInTemplate(extra, template).join() === 'paymentPlans',
  'sectionsNotInTemplate reports it',
)

// 7. Only the first block of a type counts
r = resolveSections(
  { sections: [ownGallery, { blockType: 'gallery', enabled: true, images: [{ image: 99 }] }] },
  template,
)
check(r[1].data === ownGallery, 'first block of a type wins')

// 8. Blocks without a content list (related projects) count as content when a value is set
check(
  !isSectionEmpty({ blockType: 'relatedProjects', count: 4 }),
  'related projects with a count is not empty',
)
check(
  isSectionEmpty({ blockType: 'faq', heading: 'FAQ', items: [] }),
  'FAQ without questions is empty',
)
check(
  !isSectionEmpty({ blockType: 'whyBuy', testimonial: { quote: 'Great' } }),
  'nested testimonial counts as content',
)

// 9. Missing data does not crash
check(resolveSections(null, null).length === 0, 'null project and template give an empty list')
check(
  resolveSections({ sections: [ownGallery] }, undefined).length === 0,
  'no template → nothing shown',
)

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed')
process.exit(failed ? 1 : 0)
