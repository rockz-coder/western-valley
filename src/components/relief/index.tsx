import React from 'react'

import { Media } from '@/components/Media'
import { linkProps } from '@/components/pageBlocks/buttons'
import { LeadForm } from '@/components/pageBlocks/LeadForm'
import { toFormFields } from '@/components/pageBlocks/home/HomeBlocks'
import { asMedia, HeadingText, Paragraphs } from '@/components/pageBlocks/text'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import RichText from '@/components/RichText'
import { type Locale, num, pick } from '@/i18n'
import { Link } from '@/i18n/client'
import type { Form } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'
import { telHref } from '@/utilities/linkHref'

import { Film } from './Film'
import { Gallery } from './Gallery'
import { crumbs, ForGoogle } from './google'
import { MapCard } from './MapCard'
import { Buttons, Fill, H2, Lead, One, Pic, Words } from './parts'
import { Picker } from './Picker'
import { lakh, SIZES } from './plan'
import { PlanLayers } from './PlanLayers'
import { PlanSlide } from './PlanSlide'
import { PlanZoom } from './PlanZoom'
import { Prices } from './Prices'
import { type Block, homePrices, type LayoutBlock, monthsOf, rowsOf } from './priceData'
import { Rising, Steps } from './Rising'
import { Scene } from './Scene'
import type { Shot } from './Viewer'
import { Zones } from './Zones'

/*
 * Western Valley: every page of the website (Pages → Content), design "The town across the river".
 * The Home page starts with the real master plan as a living 3D town (./world.js); other pages use
 * pictures of the same town and photos from the site. All words, numbers and prices come from the
 * sections of the page; prices are written once, on the Home page.
 * Styles: home-stone.css and pages-stone.css. First texts: npm run website.
 */

/** pictures of the town behind the numbers, public/model */
const TILES = ['tile-top', '', 'tile-road', 'tile-evening']
/** number of the camera shot in world.js */
const VIEW = { river: 1, bridge: 2, circle: 3, duplex: 4, plots: 5 } as const

type Ctx = { locale: Locale; first: boolean; prices: Block<'geStonePrices'> | null }

/** Words that hang over a point of the model. */
const Pin: React.FC<{ at: number[]; view: number; children: React.ReactNode }> = ({
  at,
  view,
  children,
}) => (
  <p className="st-pin" data-at={at.join()} data-in={view}>
    <span>{children}</span>
  </p>
)

const Town: React.FC<{ block: Block<'geStoneTown'>; ctx: Ctx }> = ({ block: town, ctx }) => {
  const t = pick(ctx.locale)
  const each = rowsOf(ctx.prices).flatMap((r) => r.phase)
  const cheapest = each.length ? Math.min(...each) : null
  return (
    <div className="st-town">
      <Scene
        places={(town.stops || []).map(
          (x) =>
            ({
              river: t('Canals', 'খাল'),
              bridge: t('Bridge', 'সেতু'),
              circle: t('Business', 'ব্যবসা'),
              duplex: t('Lake', 'লেক'),
              plots: t('Your plot', 'আপনার প্লট'),
            })[x.view],
        )}
      >
        <Pin at={[1601.7 - 1114, 118, 813.7 - 943]} view={0}>
          {t('Commercial circle', 'বাণিজ্যিক বৃত্ত')}
        </Pin>
        <Pin at={[1938 - 1114, 44, 1254 - 943]} view={0}>
          {t('Bridge to Mirpur', 'মিরপুরের সেতু')}
        </Pin>
        <Pin at={[60, 24, -560]} view={4}>
          {t('Duplex zone', 'ডুপ্লেক্স জোন')}
        </Pin>
      </Scene>
      <section className="st-hero" data-view={0}>
        <div className="st-hero-t">
          <h1>
            <HeadingText goldClass="st-hl" text={town.heading} />
          </h1>
          <Words text={town.text} />
          <Buttons items={town.buttons} />
        </div>
        <Picker from={cheapest} />
      </section>
      {(town.stops || []).map((x, i) => (
        <section
          className={`st-stop${x.view === 'circle' || x.view === 'plots' ? ' right' : ''}`}
          data-view={VIEW[x.view]}
          key={x.id || i}
        >
          <div className="st-panel">
            <H2 text={x.heading} />
            <Words text={x.text} />
          </div>
        </section>
      ))}
      {town.note && <p className="st-idea">{town.note}</p>}
    </div>
  )
}

const shotsOf = (
  photos: Block<'geStoneSite'>['photos'] | Block<'geStoneGallery'>['photos'],
  size: string,
): Shot[] =>
  (photos || []).flatMap((p, i): Shot[] => {
    const m = asMedia(p.image)
    const key = p.id || String(i)
    if (p.film) return [{ key, film: p.film, alt: p.text || '', text: p.text, wide: !p.tall }]
    if (!m?.url) return []
    return [
      {
        key,
        picture: <Pic image={m} size={size} />,
        src: m.url,
        alt: m.alt || '',
        text: p.text,
        wide: (m.width || 1) >= (m.height || 1),
      },
    ]
  })

const Site: React.FC<{ block: Block<'geStoneSite'> }> = ({ block: site }) => {
  const shots = shotsOf(site.photos, '(max-width: 760px) 48vw, 24vw')
  const steps = (site.steps || []).filter((x) => asMedia(x.image))
  return (
    <section className="st-rise" id="today">
      {shots.length > 0 && (
        <Rising link={<One link={site.link} quiet />} shots={shots}>
          <H2 text={site.heading} />
          <Words text={site.text} />
        </Rising>
      )}
      {steps.length > 0 && (
        <div className="st-in st-lift-w">
          <H2 text={site.stepsHeading} />
          <Steps
            items={steps.map((x, i) => ({
              key: x.id || String(i),
              picture: <Pic image={x.image} size="(max-width: 900px) 90vw, 50vw" />,
              title: x.title,
              text: x.text,
            }))}
          />
        </div>
      )}
    </section>
  )
}

const Visit: React.FC<{ block: Block<'geStoneVisit'>; ctx: Ctx }> = ({ block: visit, ctx }) => {
  const t = pick(ctx.locale)
  const form = visit.form && typeof visit.form === 'object' ? (visit.form as Form) : null
  return (
    <section className={`st-visit${visit.look === 'plain' ? ' plain' : ''}`} id="visit">
      <div className="st-in">
        <div className="st-visit-l">
          <H2 text={visit.heading} />
          <Words text={visit.text} />
          {visit.phone && (
            <a className="st-bigtel" href={telHref(visit.phone)}>
              {num(visit.phone, ctx.locale)}
            </a>
          )}
        </div>
        {form && (
          <div className="st-form">
            <LeadForm
              fields={toFormFields(form)}
              formId={form.id}
              properties={[]}
              submitLabel={form.submitButtonLabel}
              successText={visit.thanks}
              successTitle={t('Thank you, {name}.', 'ধন্যবাদ, {name}।')}
            />
          </div>
        )}
      </div>
    </section>
  )
}

const PriceTable: React.FC<{ block: Block<'geStoneTable'>; ctx: Ctx }> = ({ block, ctx }) => {
  const { locale } = ctx
  const t = pick(locale)
  const rows = rowsOf(ctx.prices)
  if (!rows.length) return null
  return (
    <section className="st-sec st-list-s" id="price-list">
      <div className="st-in">
        <Lead heading={block.heading} text={block.text} />
        <div className="st-table">
          {(['home', 'shop'] as const).map((kind) => (
            <table key={kind}>
              <thead>
                <tr>
                  <th scope="col">
                    {kind === 'home'
                      ? t('For a home', 'বাড়ির প্লট')
                      : t('For business', 'ব্যবসার প্লট')}
                  </th>
                  <th scope="col">{t('Phase 1', 'ফেজ ১')}</th>
                  <th scope="col">{t('Phase 2', 'ফেজ ২')}</th>
                </tr>
              </thead>
              <tbody>
                {rows
                  .filter((r) => r.kind === kind)
                  .map((r) => (
                    <tr key={r.place}>
                      <th scope="row">{r.place}</th>
                      <td>{lakh(r.phase[0], locale)}</td>
                      <td>{lakh(r.phase[1], locale)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          ))}
        </div>
        {block.note && <p className="st-note">{block.note}</p>}
      </div>
    </section>
  )
}

const Section: React.FC<{ block: LayoutBlock; ctx: Ctx }> = ({ block, ctx }) => {
  const { locale } = ctx
  const t = pick(locale)
  const n = (v: number | string) => num(v, locale)
  switch (block.blockType) {
    case 'geStoneTown':
      return <Town block={block} ctx={ctx} />
    case 'geStoneTop': {
      const image = asMedia(block.image)
      return (
        <section className={`st-top${image ? '' : ' quiet'}`}>
          {image && (
            <div className="st-top-p">
              <Fill image={image} priority size="100vw" />
            </div>
          )}
          <div className="st-top-t">
            <h1>
              <HeadingText goldClass="st-hl" text={block.heading} />
            </h1>
            <Words text={block.text} />
            <Buttons items={block.buttons} />
          </div>
        </section>
      )
    }
    case 'geStoneFacts':
      return (
        <section className="st-sec st-facts">
          <div className="st-in">
            <Lead heading={block.heading} text={block.text} />
            {!!block.facts?.length && (
              <dl>
                {block.facts.map((f, i) => (
                  <div
                    key={f.id || i}
                    style={
                      TILES[i]
                        ? ({ '--pic': `url(/model/${TILES[i]}.webp)` } as React.CSSProperties)
                        : undefined
                    }
                  >
                    <dt>{f.label}</dt>
                    <dd>{n(f.value)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>
      )
    case 'geStoneSite':
      return <Site block={block} />
    case 'geStonePlan': {
      const plan = asMedia(block.image)
      const alt = plan?.alt || t('Master plan', 'মাস্টারপ্ল্যান')
      return (
        <section className="st-sec st-plan" id="plan">
          <div className="st-in">
            <Lead heading={block.heading} text={block.text} />
            <div className="st-plan-g">
              <figure>
                <PlanSlide alt={alt} />
                {block.caption && <figcaption>{block.caption}</figcaption>}
              </figure>
              <div>
                {!!block.items?.length && (
                  <ul>
                    {block.items.map((p, i) => (
                      <li key={p.id || i}>
                        <h3>{p.title}</h3>
                        {p.text && <p>{n(p.text)}</p>}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="st-row">
                  {plan?.url && <PlanZoom alt={alt} src={plan.url} />}
                  <One link={block.link} quiet />
                </div>
              </div>
            </div>
          </div>
        </section>
      )
    }
    case 'geStonePrices': {
      const from = block.rows?.length ? block : ctx.prices
      const rows = rowsOf(from)
      if (!rows.length) return null
      return (
        <section className="st-sec st-prices" id="prices">
          <div className="st-in">
            <Prices
              booking={from?.booking || 0}
              foot={
                <>
                  <One link={block.link} />
                  {(block.note || from?.note) && (
                    <p className="st-note">{block.note || from?.note}</p>
                  )}
                </>
              }
              months={monthsOf(from)}
              rows={rows}
            >
              <H2 text={block.heading} />
              <Words text={block.text} />
            </Prices>
          </div>
        </section>
      )
    }
    case 'geStoneBridge': {
      const places = block.places || []
      const far = Math.max(1, ...places.map((p) => p.minutes))
      return (
        <section className="st-sec st-bridge" id="bridge">
          <div className="st-in">
            <Lead heading={block.heading} text={block.text} />
            {block.film && (
              <figure className="st-bridge-f">
                <Film
                  label={block.filmText || t('Film of the bridge', 'সেতুর ভিডিও')}
                  poster={asMedia(block.image)?.url || undefined}
                  src={block.film}
                />
                {block.filmText && <figcaption>{block.filmText}</figcaption>}
              </figure>
            )}
            {places.length > 0 && (
              <ul className="st-times">
                {places.map((p, i) => (
                  <li key={p.id || i} style={{ '--far': p.minutes / far } as React.CSSProperties}>
                    <span>{p.name}</span>
                    <i />
                    <b>{n(p.time)}</b>
                  </li>
                ))}
              </ul>
            )}
            <div className="st-end">
              {block.note && <p className="st-note">{block.note}</p>}
              <One link={block.link} />
            </div>
          </div>
        </section>
      )
    }
    case 'geStonePapers':
      return (
        <section className="st-sec st-papers" id="papers">
          <div className="st-in">
            <div className="st-papers-l">
              <H2 text={block.heading} />
              <Words text={block.text} />
              {block.note && (
                <p className="st-note" data-latin-digits="">
                  {block.note}
                </p>
              )}
              <One link={block.link} />
            </div>
            {!!block.items?.length && (
              <ul className="st-docs">
                {block.items.map((p, i) => (
                  <li key={p.id || i}>
                    <h3>{p.title}</h3>
                    {p.text && <p>{p.text}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {!!block.steps?.length && (
            <div className="st-in st-steps" id="steps">
              <H2 text={block.stepsHeading} />
              <ol>
                {block.steps.map((s, i) => (
                  <li key={s.id || i}>
                    <h3>{s.title}</h3>
                    {s.text && <p>{n(s.text)}</p>}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      )
    case 'geAccordion':
      return block.items?.length ? (
        <section className="st-sec st-faq">
          <div className="st-in">
            <H2 text={block.heading} />
            <div>
              {block.items.map((q, i) => (
                <details key={q.id || i} name="st-faq">
                  <summary>{q.title}</summary>
                  <Words text={q.text} />
                </details>
              ))}
            </div>
          </div>
        </section>
      ) : null
    case 'geStoneVisit':
      return <Visit block={block} ctx={ctx} />
    case 'geStoneZones':
      return (
        <section className="st-sec st-zones-s">
          <div className="st-in">
            <Lead heading={block.heading} text={block.text} />
          </div>
          {!!block.items?.length && (
            <Zones
              items={block.items.map((z, i) => ({
                key: z.id || String(i),
                title: z.title,
                text: z.text,
                picture: <Fill image={z.image} size="100vw" />,
              }))}
              note={block.note}
            />
          )}
        </section>
      )
    case 'geStoneLayers':
      return (
        <section className="st-sec st-layers-s" id="finder">
          <div className="st-in">
            <Lead heading={block.heading} text={block.text} />
            <PlanLayers alt={t('The master plan from above', 'ওপর থেকে মাস্টারপ্ল্যান')} />
            {block.note && <p className="st-note">{block.note}</p>}
          </div>
        </section>
      )
    case 'geStoneList': {
      const rows = block.look !== 'columns'
      return (
        <section className={`st-sec st-list ${rows ? 'rows' : 'columns'}`}>
          <div className="st-in">
            <div className="st-list-l">
              <H2 text={block.heading} />
              <Words text={block.text} />
              {asMedia(block.image) && (
                <div className="st-list-p">
                  <Pic image={block.image} size="(max-width: 1000px) 100vw, 44vw" />
                </div>
              )}
              {rows && <One link={block.link} />}
            </div>
            <div>
              <ul>
                {(block.items || []).map((p, i) => (
                  <li key={p.id || i}>
                    <h3>{p.title}</h3>
                    {p.text && <p>{n(p.text)}</p>}
                  </li>
                ))}
              </ul>
              {(block.note || !rows) && (
                <div className="st-end">
                  {block.note && <p className="st-note">{block.note}</p>}
                  {!rows && <One link={block.link} />}
                </div>
              )}
            </div>
          </div>
        </section>
      )
    }
    case 'geStoneSizes':
      return (
        <section className="st-sec st-sizes" id="sizes">
          <div className="st-in">
            <Lead heading={block.heading} text={block.text} />
          </div>
          <div
            className="st-street"
            tabIndex={0}
            role="group"
            aria-label={t('Plot sizes', 'প্লটের মাপ')}
          >
            <ul>
              {SIZES.map((s) => (
                <li key={s.kind} style={{ '--w': s.wide, '--l': s.long } as React.CSSProperties}>
                  <div>
                    <b>{n(s.katha)}</b>
                    <span>{t('katha', 'কাঠা')}</span>
                  </div>
                  <p>
                    {n(s.long)} × {n(s.wide)} {t('ft', 'ফুট')}
                  </p>
                  <p>
                    {n((s.katha * 720).toLocaleString('en-IN'))} {t('sq ft', 'বর্গফুট')}
                  </p>
                  <small>{block.items?.find((x) => x.katha === String(s.katha))?.text}</small>
                </li>
              ))}
            </ul>
          </div>
          {block.note && (
            <div className="st-in">
              <p className="st-note">{block.note}</p>
            </div>
          )}
        </section>
      )
    case 'geStoneTable':
      return <PriceTable block={block} ctx={ctx} />
    case 'geStoneGallery':
      return (
        <section className="st-sec st-gal-s">
          <div className="st-in">
            <Lead heading={block.heading} text={block.text} />
            <Gallery shots={shotsOf(block.photos, '(max-width: 760px) 92vw, 32vw')} />
          </div>
        </section>
      )
    case 'geStoneStory':
      return (
        <section className={`st-sec st-story${block.side === 'left' ? ' left' : ''}`}>
          <div className="st-in">
            <div>
              <H2 text={block.heading} />
              <Words text={block.text} />
              <One link={block.link} />
            </div>
            {asMedia(block.image) && (
              <figure>
                <Pic image={block.image} size="(max-width: 1000px) 100vw, 52vw" />
                {block.caption && <figcaption>{block.caption}</figcaption>}
              </figure>
            )}
          </div>
        </section>
      )
    case 'geStoneFiles':
      return (
        <section className="st-sec st-files" id="downloads">
          <div className="st-in">
            <Lead heading={block.heading} text={block.text} />
            <ul>
              {(block.items || []).map((f, i) => {
                const m = asMedia(f.image)
                return m?.url ? (
                  <li key={f.id || i}>
                    <PlanZoom alt={f.title} className="st-file" src={m.url}>
                      <Pic image={m} size="(max-width: 760px) 92vw, 30vw" />
                      <span className="sr-only">{t(`Open: ${f.title}`, `খুলুন: ${f.title}`)}</span>
                    </PlanZoom>
                    <h3>{f.title}</h3>
                    {f.text && <p>{f.text}</p>}
                    <a className="st-link" download href={m.url}>
                      {t('Download', 'ডাউনলোড')}
                    </a>
                  </li>
                ) : null
              })}
            </ul>
          </div>
        </section>
      )
    case 'geStoneMap':
      return (
        <section className="st-sec st-map-s" id="map">
          <div className="st-in">
            <Lead heading={block.heading} text={block.text} />
            <MapCard place={block.place} zoom={block.zoom || 13}>
              <Fill image={block.image} size="100vw" />
            </MapCard>
          </div>
        </section>
      )
    case 'geStoneOffices':
      return (
        <section className="st-sec st-offices" id="offices">
          <div className="st-in">
            <Lead heading={block.heading} text={block.text} />
            <ul>
              {(block.items || []).map((o, i) => (
                <li key={o.id || i}>
                  <h3>{o.name}</h3>
                  <address>
                    <Paragraphs text={o.address} />
                  </address>
                  {o.phone && <a href={telHref(o.phone)}>{n(o.phone)}</a>}
                  {o.email && (
                    <a data-latin-digits="" href={`mailto:${o.email}`}>
                      {o.email}
                    </a>
                  )}
                  {o.address && (
                    <a
                      className="st-link"
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.address)}`}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {t('Find it on the map', 'ম্যাপে দেখুন')}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )
    case 'geStonePeople':
      return (
        <section className="st-sec st-people" id="people">
          <div className="st-in">
            <Lead heading={block.heading} text={block.text} />
            <ul className={block.items?.length === 1 ? 'one' : ''}>
              {(block.items || []).map((p, i) => (
                <li key={p.id || i}>
                  <Pic image={p.image} size="(max-width: 760px) 92vw, 40vw" />
                  <div>
                    <h3>{p.name}</h3>
                    {p.role && <p>{p.role}</p>}
                    {p.text && <Words text={p.text} />}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )
    case 'geStoneNext':
      return (
        <section className="st-next">
          <H2 text={block.heading} />
          <ul>
            {(block.items || []).map((x, i) => (
              <li key={x.id || i}>
                <Link href={x.url} {...linkProps(x.url)}>
                  <Fill image={x.image} size="(max-width: 760px) 100vw, 50vw" />
                  <span>
                    <b>{x.title}</b>
                    {x.text}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )
    case 'geText':
      return (
        <section className="st-sec st-text">
          <div className="st-in">
            {block.note && <p className="st-note">{block.note}</p>}
            <RichText data={block.content} enableGutter={false} enableProse={false} />
          </div>
        </section>
      )
    default:
      return <RenderBlocks blocks={[block]} />
  }
}

export const StonePage: React.FC<{
  blocks: LayoutBlock[]
  locale: Locale
  slug: string
  title: string
}> = async ({ blocks, locale, slug, title }) => {
  const own = blocks.find(
    (b): b is Block<'geStonePrices'> => b.blockType === 'geStonePrices' && !!b.rows?.length,
  )
  const prices = own || (await homePrices(locale))
  const url = getServerSideURL()
  const questions = blocks.flatMap((b) => (b.blockType === 'geAccordion' ? b.items || [] : []))
  const phone = blocks.find(
    (b): b is Block<'geStoneVisit'> => b.blockType === 'geStoneVisit',
  )?.phone
  const data: object[] = [
    slug === 'home'
      ? {
          '@type': 'RealEstateAgent',
          name: 'Dhaka Western Valley',
          url,
          logo: `${url}/brand/western-valley-logo.svg`,
          image: `${url}/western-valley-og.png`,
          parentOrganization: { '@type': 'Organization', name: 'Goldeneye Consortium Ltd.' },
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'L K Tower-2 (Level 11), 59 & 61 Gulshan South Avenue, Gulshan-1',
            addressLocality: 'Dhaka',
            postalCode: '1212',
            addressCountry: 'BD',
          },
          ...(phone ? { telephone: phone } : {}),
        }
      : crumbs(locale, [[title, `/${slug}`]]),
    ...(questions.length
      ? [
          {
            '@type': 'FAQPage',
            mainEntity: questions.map((q) => ({
              '@type': 'Question',
              name: q.title,
              acceptedAnswer: { '@type': 'Answer', text: (q.text || '').replace(/\*/g, '') },
            })),
          },
        ]
      : []),
  ]
  const top = ['geStoneTown', 'geStoneTop'].includes(blocks[0]?.blockType || '')
  return (
    <main className={top ? '' : 'st-room'}>
      <ForGoogle data={data} />
      {blocks.map((block, i) => (
        <Section block={block} ctx={{ locale, first: i === 0, prices }} key={block.id || i} />
      ))}
    </main>
  )
}
