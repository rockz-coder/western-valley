import React from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { Media } from '@/components/Media'
import { WesternValleyLogo } from '@/components/WesternValleyLogo'
import { type Locale, pick } from '@/i18n'
import { Link } from '@/i18n/client'
import { projectStatusOptions } from '@/lib/property/constants'
import { getListingCards } from '@/lib/property/listingData'
import { formatTaka } from '@/lib/property/section'
import type { Page, Project } from '@/payload-types'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { linkHref, telHref } from '@/utilities/linkHref'

import { type ButtonItem, linkProps } from '../pageBlocks/buttons'
import { asMedia, HeadingText, Paragraphs } from '../pageBlocks/text'
import { getTownPlots } from './plots'
import { Finder, FlyTo, type Pay, PlotCard, PlotPlan, TourWindow, TownHeader } from './TownClient'
import { TownScene } from './TownScene'

/*
 * Western Valley: home design "The living master plan" (Pages → sidebar "Home page design").
 * The page is the town itself, seen from the sky: every plot of the admin is on it, free ones
 * shine in gold, on sold ones stands a house. Touch a plot and fly down to it; scroll and see
 * the plan, the pipes under the road, the three phases, one plot in real size, and the gate.
 * Works in English and Bangla, with the same sections and live prices as the classic home page.
 * The 3D town: ./world.js. Styles: src/app/(frontend)/home-town.css.
 */

type LayoutBlock = Page['layout'][number]
type Block<T extends LayoutBlock['blockType']> = Extract<LayoutBlock, { blockType: T }>
const HL = 'wv-hl'

const H2: React.FC<{ text?: string | null }> = ({ text }) =>
  text ? (
    <h2>
      <HeadingText goldClass={HL} text={text} />
    </h2>
  ) : null

const Buttons: React.FC<{ items?: ButtonItem[] | null }> = ({ items }) => {
  const list = (items || []).filter((b) => b.label && b.url)
  return list.length ? (
    <div className="wv-row">
      {list.map((b, i) => (
        <Link
          className={b.style === 'outline' || b.style === 'white' ? 'wv-link' : 'wv-btn'}
          href={b.url!}
          key={b.id || i}
          {...linkProps(b.url)}
        >
          {b.label}
        </Link>
      ))}
    </div>
  ) : null
}

/** One place over the town: the words stay while the camera flies on. */
const Stop: React.FC<{ shot: number; kind?: string; children: React.ReactNode }> = ({
  shot,
  kind = '',
  children,
}) => (
  <section className={`wv-s ${kind}`} data-shot={shot}>
    <div className="wv-in">{children}</div>
  </section>
)

/** Words that hang over a point of the 3D town. */
const Pin: React.FC<{
  at: [number, number, number]
  from: number
  to: number
  children: React.ReactNode
}> = ({ at, from, to, children }) => (
  <p className="wv-pin" data-at={at.join()} data-from={from} data-to={to}>
    <span>{children}</span>
  </p>
)

/** "A · B" reads better as "A, B" in running text */
const commas = (s?: string | null) => (s || '').replace(/ · /g, ', ')

const slugOf = (v: unknown) =>
  v && typeof v === 'object' && 'slug' in v ? ((v as Project).slug ?? null) : null

const STATUS_BN: Record<string, string> = {
  ready: 'রেডি প্লট',
  construction: 'উন্নয়ন চলছে',
  upcoming: 'আসছে',
}
/** Where the names of the phases hang */
const NAMES: [number, number, number][] = [
  [100, 9, 0],
  [22, 5, 0],
  [-88, 10, 0],
]

export const HomeTown: React.FC<{ blocks: LayoutBlock[]; locale: Locale }> = async ({
  blocks,
  locale,
}) => {
  const t = pick(locale)
  const [header, footer, cards] = await Promise.all([
    getCachedGlobal('header', 1, locale)(),
    getCachedGlobal('footer', 1, locale)(),
    getListingCards(locale),
  ])
  const links = (header?.navItems || []).flatMap(({ link }) => {
    const url = linkHref(link)
    return url && url !== '/' && link.label ? [{ label: link.label, url }] : []
  })
  const projects = blocks.find((b) => b.blockType === 'geProjects') as
    Block<'geProjects'> | undefined
  const chosen = (projects?.properties || []).map(slugOf).filter(Boolean)
  const phases = (
    chosen.length ? chosen.flatMap((s) => cards.filter((c) => c.slug === s)) : cards
  ).slice(0, 3)
  const plots = await getTownPlots(phases.map((p) => p.slug).join(), locale)
  const emi = blocks.find((b) => b.blockType === 'geEmi') as Block<'geEmi'> | undefined
  const pay: Pay = {
    perKatha: emi?.perKatha || 950_000,
    months: emi?.months ?? 48,
    booking: emi?.bookingPercent ?? 10,
    down: emi?.down ?? 20,
  }
  const office = footer?.headOffice

  const section = (block: LayoutBlock) => {
    switch (block.blockType) {
      case 'geHomeHero':
        return (
          <Stop kind="wv-hero" shot={0}>
            <h1>
              <HeadingText goldClass={HL} text={block.heading} />
            </h1>
            <div className="wv-text">
              <Paragraphs text={block.text} />
            </div>
            <Finder plots={plots}>
              {(block.buttons || []).slice(1, 2).map(
                (b) =>
                  b.label &&
                  b.url && (
                    <Link className="wv-link" href={b.url} key={b.id} {...linkProps(b.url)}>
                      {b.label}
                    </Link>
                  ),
              )}
            </Finder>
          </Stop>
        )
      case 'geStats':
        return (
          <Stop kind="wv-facts" shot={1}>
            <dl>
              {(block.items || []).map((s, i) => (
                <div key={s.id || i}>
                  <dd>
                    {s.value}
                    {s.suffix}
                  </dd>
                  <dt>{commas(s.label)}</dt>
                </div>
              ))}
            </dl>
          </Stop>
        )
      case 'geSteps':
        return (
          <Stop kind="wv-under" shot={2}>
            <H2 text={block.heading} />
            <ul>
              {(block.steps || []).slice(0, 4).map((s, i) => (
                <li key={s.id || i}>
                  <h3>{s.title}</h3>
                  <Paragraphs text={commas(s.text)} />
                </li>
              ))}
            </ul>
          </Stop>
        )
      case 'geProjects':
        return phases.map((c, i) => (
          <Stop key={c.id} kind="wv-phase" shot={3 + i}>
            <h2>{c.title}</h2>
            <p>{commas(c.location)}</p>
            <p className="wv-price">
              {c.minPrice
                ? t(`From ${formatTaka(c.minPrice)}`, `${formatTaka(c.minPrice)} থেকে`)
                : c.startingPrice || t('Price on request', 'দাম জানতে ফোন করুন')}
            </p>
            <p>
              {c.status &&
                t(
                  projectStatusOptions.find((o) => o.value === c.status)?.label || '',
                  STATUS_BN[c.status] || '',
                )}
              {c.availableCount > 0 &&
                t(`, ${c.availableCount} plots left`, `, ${c.availableCount}টি প্লট বাকি`)}
            </p>
            <div className="wv-row">
              <Link className="wv-btn" href={`/projects/${c.slug}`}>
                {t('See the plots', 'প্লট দেখুন')}
              </Link>
              <FlyTo plots={plots} project={i} />
            </div>
          </Stop>
        ))
      case 'geFlatSizes': {
        const sizes = block.sizes || []
        return (
          <section className="wv-s wv-one" data-shot={6}>
            <PlotPlan
              link={emi?.link}
              note={emi?.note}
              pay={pay}
              sizes={sizes.map((s) => ({
                size: s.size,
                unit: s.unit ?? null,
                tag: s.tag ?? null,
                plan: s.plan || 'medium',
                url: s.url ?? null,
              }))}
              start={Math.max(
                0,
                sizes.findIndex((s) => s.highlight),
              )}
            >
              <H2 text={block.heading} />
              <div className="wv-text">
                <Paragraphs text={block.text} />
              </div>
            </PlotPlan>
          </section>
        )
      }
      case 'geTracker': {
        const image = asMedia(block.tourImage)
        const url = (block.tourUrl || '').trim()
        const words = (
          <>
            <H2 text={block.heading} />
            <Paragraphs text={block.text} />
          </>
        )
        return (
          <section className="wv-look" id="site-tour">
            {/^https:\/\//.test(url) ? (
              <TourWindow
                label={block.tourLabel || t('360° site tour', '৩৬০° সাইট ট্যুর')}
                url={url}
                words={words}
              >
                {image && <Media fill imgClassName="wv-cover" resource={image} size="100vw" />}
              </TourWindow>
            ) : (
              <div className="wv-tour-t">{words}</div>
            )}
            {block.quote && (
              <blockquote>
                <p>{block.quote}</p>
                {block.quoteBy && <cite>{commas(block.quoteBy)}</cite>}
              </blockquote>
            )}
          </section>
        )
      }
      case 'geCtaBand':
        return (
          <Stop kind="wv-visit" shot={7}>
            <H2 text={block.heading} />
            <div className="wv-text">
              <Paragraphs text={block.text} />
            </div>
            <Buttons items={block.links} />
          </Stop>
        )
      case 'geEmi':
        return null // part of the plot sizes section
      default:
        // Any other section keeps its normal look
        return (
          <div className="wv-plain">
            <RenderBlocks blocks={[block]} />
          </div>
        )
    }
  }

  return (
    <div className="wv">
      <TownHeader cta={header?.cta} links={links} phone={header?.contact?.phone} />
      <div aria-hidden="true" className="wv-pins">
        {phases.map((p, i) => (
          <Pin at={NAMES[i]} from={0} key={p.id} to={1.35}>
            {p.title}
          </Pin>
        ))}
        <Pin at={[98.5, -0.6, 4.2]} from={1.93} to={2.12}>
          {t('Drain', 'ড্রেন')}
        </Pin>
        <Pin at={[98.5, -2.25, -1.9]} from={1.93} to={2.12}>
          {t('Water line', 'পানির লাইন')}
        </Pin>
        <Pin at={[98.5, -1.25, -7.6]} from={1.93} to={2.12}>
          {t('Power cables', 'বিদ্যুতের লাইন')}
        </Pin>
        <p
          className="wv-tag3"
          data-available={t('free', 'খালি')}
          data-reserved={t('reserved', 'রিজার্ভড')}
          data-sold={t('sold', 'বিক্রি হয়েছে')}
          data-tag
        >
          <b /> <span />
        </p>
        <p className="wv-feet" data-feet={t('0 ft', '0 ফুট')} />
        <p className="wv-feet" data-feet={t('0 ft', '0 ফুট')} />
      </div>
      {blocks.map((block, i) => (
        <React.Fragment key={block.id || i}>{section(block)}</React.Fragment>
      ))}
      <PlotCard
        pay={pay}
        phases={phases.map((p) => ({ title: p.title, slug: p.slug }))}
        plots={plots}
        visit={header?.cta}
      />
      <footer className="wv-ft">
        <div className="wv-ft-t">
          <div>
            <WesternValleyLogo height={86} variant="light" />
            <p>{footer?.about}</p>
          </div>
          {(footer?.columns || []).map((c, i) => (
            <nav aria-label={c.title} key={c.id || i}>
              <p>{c.title}</p>
              <ul>
                {(c.links || []).map(({ link }, j) => {
                  const url = linkHref(link)
                  return url ? (
                    <li key={j}>
                      <Link href={url}>{link.label}</Link>
                    </li>
                  ) : null
                })}
              </ul>
            </nav>
          ))}
          {office && (
            <address>
              <p>{office.title}</p>
              {office.address && <span>{office.address}</span>}
              {office.phone && <a href={telHref(office.phone)}>{office.phone}</a>}
              {office.email && (
                <a data-latin-digits href={`mailto:${office.email}`}>
                  {office.email}
                </a>
              )}
              {office.hours && <span>{office.hours}</span>}
            </address>
          )}
        </div>
        <div className="wv-bar">
          <p>{footer?.copyright}</p>
          {(footer?.navItems || []).map(({ link }, i) => {
            const url = linkHref(link)
            return url ? (
              <Link href={url} key={i}>
                {link.label}
              </Link>
            ) : null
          })}
        </div>
      </footer>
      <TownScene bn={locale === 'bn'} plots={plots} />
    </div>
  )
}
