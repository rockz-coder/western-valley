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
import { DriveHeader, Street, TourWindow } from './DriveClient'
import { DriveEngine } from './DriveEngine'

/*
 * Western Valley: home design "The drive west" (Pages → sidebar "Home page design").
 * Scrolling drives the free car from Gabtoli into the evening sun: highway, river bridge, gate,
 * then through Phase 1, Phase 2 and Phase 3 to an empty plot. Works in English and Bangla.
 * It uses the same sections and live prices as the classic home page.
 * The 3D world: ./world.js. Styles: src/app/(frontend)/home-drive.css.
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

/** One place on the road: the words stay while the car drives on. */
const Stop: React.FC<{
  n: number
  place: string
  end?: boolean
  kind?: string
  children: React.ReactNode
}> = ({ n, place, end, kind = '', children }) => (
  <section className={`wv-s ${kind}`} data-end={end || undefined} data-place={place} data-stop={n}>
    <div className="wv-in">{children}</div>
  </section>
)

const slugOf = (v: unknown) =>
  v && typeof v === 'object' && 'slug' in v ? ((v as Project).slug ?? null) : null

const STATUS_BN: Record<string, string> = {
  ready: 'রেডি প্লট',
  construction: 'উন্নয়ন চলছে',
  upcoming: 'আসছে',
}

const Phases: React.FC<{ block: Block<'geProjects'>; locale: Locale }> = async ({ block, locale }) => {
  const t = pick(locale)
  const cards = await getListingCards(locale)
  const chosen = (block.properties || []).map(slugOf).filter(Boolean)
  const list = (
    chosen.length ? chosen.flatMap((s) => cards.filter((c) => c.slug === s)) : cards
  ).slice(0, 3)
  return (
    <>
      {list.map((c, i) => (
        <Stop
          end={i === list.length - 1}
          key={c.id}
          kind="wv-phase"
          n={i === list.length - 1 ? 5 : 3 + i}
          place={c.title}
        >
          <div className="wv-sign">
            <span className="wv-pic">
              {c.image && (
                <Media fill imgClassName="wv-cover" resource={c.image} size="(max-width: 900px) 90vw, 360px" />
              )}
            </span>
            <div>
              <h2>{c.title}</h2>
              <p>{c.location}</p>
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
              <Link className="wv-btn" href={`/projects/${c.slug}`}>
                {t('See the plots', 'প্লট দেখুন')}
              </Link>
            </div>
          </div>
        </Stop>
      ))}
    </>
  )
}

export const HomeDrive: React.FC<{ blocks: LayoutBlock[]; locale: Locale }> = async ({ blocks, locale }) => {
  const t = pick(locale)
  const [header, footer] = await Promise.all([
    getCachedGlobal('header', 1, locale)(),
    getCachedGlobal('footer', 1, locale)(),
  ])
  const links = (header?.navItems || []).flatMap(({ link }) => {
    const url = linkHref(link)
    return url && url !== '/' && link.label ? [{ label: link.label, url }] : []
  })
  const emi = blocks.find((b) => b.blockType === 'geEmi') as Block<'geEmi'> | undefined
  const office = footer?.headOffice

  const section = (block: LayoutBlock) => {
    switch (block.blockType) {
      case 'geHomeHero':
        return (
          <Stop kind="wv-hero" n={0} place="">
            <h1>
              <HeadingText goldClass={HL} text={block.heading} />
            </h1>
            <div className="wv-text">
              <Paragraphs text={block.text} />
            </div>
            <Buttons items={block.buttons} />
          </Stop>
        )
      case 'geStats': {
        // The minutes from Gabtoli are the big words here, the other numbers stand below
        const items = block.items || []
        const drive = items.find((s) => /gabtoli|গাবতলী/i.test(s.label || ''))
        return (
          <Stop kind="wv-facts" n={1} place="">
            {drive && (
              <h2>
                {drive.value}
                {drive.suffix} <span className={HL}>{(drive.label || '').replace(/^From/, 'from')}</span>
              </h2>
            )}
            <dl>
              {items
                .filter((s) => s !== drive)
                .map((s, i) => (
                  <div key={s.id || i}>
                    <dd>
                      {s.value}
                      {s.suffix}
                    </dd>
                    <dt>{s.label}</dt>
                  </div>
                ))}
            </dl>
          </Stop>
        )
      }
      case 'geSteps':
        return (
          <Stop kind="wv-gate" n={2} place={t('The gate', 'প্রধান ফটক')}>
            <H2 text={block.heading} />
            <ul>
              {(block.steps || []).map((s, i) => (
                <li key={s.id || i}>
                  <h3>{s.title}</h3>
                  <Paragraphs text={s.text} />
                </li>
              ))}
            </ul>
          </Stop>
        )
      case 'geProjects':
        return <Phases block={block} locale={locale} />
      case 'geFlatSizes': {
        const sizes = block.sizes || []
        return (
          <section className="wv-plan">
            <div className="wv-two">
              <H2 text={block.heading} />
              <Paragraphs text={block.text} />
            </div>
            <Street
              link={emi?.link}
              note={emi?.note}
              pay={{
                perKatha: emi?.perKatha || 950_000,
                months: emi?.months ?? 48,
                booking: emi?.bookingPercent ?? 10,
                down: emi?.down ?? 20,
              }}
              plots={sizes.map((s) => ({
                size: s.size,
                unit: s.unit ?? null,
                tag: s.tag ?? null,
                plan: s.plan || 'medium',
                url: s.url ?? null,
              }))}
              start={Math.max(0, sizes.findIndex((s) => s.highlight))}
            />
          </section>
        )
      }
      case 'geTracker': {
        const image = asMedia(block.tourImage)
        const url = (block.tourUrl || '').trim()
        return (
          <section className="wv-look" id="site-tour">
            <div className="wv-two">
              <H2 text={block.heading} />
              <Paragraphs text={block.text} />
            </div>
            {/^https:\/\//.test(url) && (
              <TourWindow label={block.tourLabel || t('360° site tour', '৩৬০° সাইট ট্যুর')} url={url}>
                {image && <Media fill imgClassName="wv-cover" resource={image} size="100vw" />}
              </TourWindow>
            )}
            {block.quote && (
              <blockquote>
                <p>{block.quote}</p>
                {block.quoteBy && <cite>{block.quoteBy}</cite>}
              </blockquote>
            )}
          </section>
        )
      }
      case 'geCtaBand':
        return (
          <Stop end kind="wv-visit" n={7} place={t('Your plot', 'আপনার প্লট')}>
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
      <div aria-hidden="true" className="wv-world" />
      <DriveHeader cta={header?.cta} links={links} phone={header?.contact?.phone} />
      <p aria-hidden="true" className="wv-trip" data-trip>
        {t('0 min from Gabtoli', 'গাবতলী থেকে ০ মিনিট')}
      </p>
      {blocks.map((block, i) => (
        <React.Fragment key={block.id || i}>{section(block)}</React.Fragment>
      ))}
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
      <DriveEngine />
    </div>
  )
}
