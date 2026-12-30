import React from 'react'

import { Media } from '@/components/Media'
import { LeadForm } from '@/components/pageBlocks/LeadForm'
import { type ButtonItem, linkProps } from '@/components/pageBlocks/buttons'
import { toFormFields } from '@/components/pageBlocks/home/HomeBlocks'
import { asMedia, HeadingText, Paragraphs } from '@/components/pageBlocks/text'
import { WesternValleyLogo } from '@/components/WesternValleyLogo'
import { type Locale, num, pick } from '@/i18n'
import { Link } from '@/i18n/client'
import type { Form, Page } from '@/payload-types'
import { telHref } from '@/utilities/linkHref'

import { Film } from './Film'
import { Header, type NavLink } from './Header'
import { Picker } from './Picker'
import type { PriceRow } from './plan'
import { PlanZoom } from './PlanZoom'
import { Prices } from './Prices'
import { Scene } from './Scene'

/*
 * Western Valley: home design "Carved in stone" (Pages → sidebar "Home page design").
 * The real master plan as a model of ivory stone and brass on a garnet table: every plot of the
 * drawing is on it, a chosen size rises in gold, and scrolling flies to the river, the bridge,
 * the commercial circle, the duplex zones and one plot. Own header and footer.
 * The model: ./world.js. Styles: src/app/(frontend)/home-stone.css. Texts: npm run home:stone.
 */

type LayoutBlock = Page['layout'][number]
type Block<T extends LayoutBlock['blockType']> = Extract<LayoutBlock, { blockType: T }>

/** number of the camera shot in world.js */
const VIEW = { river: 1, bridge: 2, circle: 3, duplex: 4, plots: 5 } as const

const H2: React.FC<{ text?: string | null }> = ({ text }) =>
  text ? (
    <h2>
      <HeadingText goldClass="st-hl" text={text} />
    </h2>
  ) : null

const Words: React.FC<{ text?: string | null }> = ({ text }) =>
  text ? (
    <div className="st-words">
      <Paragraphs text={text} />
    </div>
  ) : null

const Buttons: React.FC<{ items?: ButtonItem[] | null }> = ({ items }) => {
  const list = (items || []).filter((b) => b.label && b.url)
  return list.length ? (
    <div className="st-row">
      {list.map((b, i) => (
        <Link className={i ? 'st-link' : 'st-btn'} href={b.url!} key={b.id || i} {...linkProps(b.url)}>
          {b.label}
        </Link>
      ))}
    </div>
  ) : null
}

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

export const HomeStone: React.FC<{ blocks: Page['layout']; locale: Locale }> = ({
  blocks,
  locale,
}) => {
  const t = pick(locale)
  const n = (v: number | string) => num(v, locale)
  const one = <T extends LayoutBlock['blockType']>(type: T) =>
    blocks.find((b) => b.blockType === type) as Block<T> | undefined
  const town = one('geStoneTown')
  const facts = one('geStoneFacts')
  const prices = one('geStonePrices')
  const site = one('geStoneSite')
  const bridge = one('geStoneBridge')
  const plan = one('geStonePlan')
  const papers = one('geStonePapers')
  const faq = one('geAccordion')
  const visit = one('geStoneVisit')

  const rows: PriceRow[] = (prices?.rows || []).map((r) => ({
    kind: r.kind === 'shop' ? 'shop' : 'home',
    place: r.place,
    phase: [r.phase1, r.phase2],
  }))
  const months = (prices?.months || '')
    .split(',')
    .map((m) => parseInt(m, 10))
    .filter((m) => m > 0)
  const cheapest = rows.length ? Math.min(...rows.flatMap((r) => r.phase)) : null

  const links: NavLink[] = [
    prices && { url: '#prices', label: t('Plots & prices', 'প্লট ও দাম') },
    site && { url: '#today', label: t('Site today', 'সাইট এখন') },
    bridge && { url: '#bridge', label: t('The bridge', 'সেতু') },
    plan && { url: '#plan', label: t('Master plan', 'মাস্টারপ্ল্যান') },
    papers && { url: '#papers', label: t('Papers', 'কাগজপত্র') },
  ].filter((l): l is NavLink => !!l)

  const big = asMedia(site?.image)
  const sitePhotos = (site?.photos || []).filter((p) => asMedia(p.image))
  const bridgeImage = asMedia(bridge?.image)
  const planImage = asMedia(plan?.image)
  const gate = asMedia(visit?.image)
  const form = visit?.form && typeof visit.form === 'object' ? (visit.form as Form) : null
  const places = bridge?.places || []
  const far = Math.max(1, ...places.map((p) => p.minutes))
  const questions = (faq?.items || []).filter((q) => q.title && q.text)

  return (
    <div className="st" lang={locale}>
      <Header
        links={links}
        phone={visit?.phone}
        visit={{ url: '#visit', label: t('Visit the land', 'সাইট দেখুন') }}
      />

      {town && (
        <div className="st-town">
          <Scene>
            <Pin at={[1601.7 - 1114, 130, 813.7 - 943]} view={0}>
              {t('Commercial circle', 'বাণিজ্যিক বৃত্ত')}
            </Pin>
            <Pin at={[1938 - 1114, 40, 1254 - 943]} view={0}>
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
          {(town.stops || []).map((s, i) => (
            <section
              className={`st-stop${s.view === 'circle' || s.view === 'plots' ? ' right' : ''}`}
              data-view={VIEW[s.view]}
              key={s.id || i}
            >
              <div className="st-panel">
                <H2 text={s.heading} />
                <Words text={s.text} />
              </div>
            </section>
          ))}
          {town.note && <p className="st-idea">{town.note}</p>}
        </div>
      )}

      {facts && (
        <section className="st-sec st-stone st-facts">
          <div className="st-in">
            <div className="st-lead">
              <H2 text={facts.heading} />
              <Words text={facts.text} />
            </div>
            {!!facts.facts?.length && (
              <dl>
                {facts.facts.map((f, i) => (
                  <div key={f.id || i}>
                    <dt>{f.label}</dt>
                    <dd>{n(f.value)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>
      )}

      {prices && rows.length > 0 && (
        <section className="st-sec st-stone st-prices" id="prices">
          <div className="st-in">
            <Prices
              booking={prices.booking || 0}
              foot={
                <>
                  {prices.note && <p className="st-note">{prices.note}</p>}
                  {prices.link?.label && prices.link.url && (
                    <Link className="st-btn" href={prices.link.url} {...linkProps(prices.link.url)}>
                      {prices.link.label}
                    </Link>
                  )}
                </>
              }
              months={months.length ? months : [36, 60, 84]}
              rows={rows}
            >
              <H2 text={prices.heading} />
              <Words text={prices.text} />
            </Prices>
          </div>
        </section>
      )}

      {site && (
        <section className="st-site" id="today">
          {big && (
            <div className="st-site-top">
              <Media fill htmlElement={null} imgClassName="st-cover" resource={big} size="100vw" />
              <div className="st-site-t">
                <H2 text={site.heading} />
                <Words text={site.text} />
              </div>
            </div>
          )}
          <div className="st-strip">
            {site.film && (
              <figure className="wide">
                <Film label={site.filmText || t('Film from the site', 'সাইটের ভিডিও')} src={site.film} />
                {site.filmText && <figcaption>{site.filmText}</figcaption>}
              </figure>
            )}
            {sitePhotos.map((p, i) => (
              <figure key={p.id || i}>
                <Media
                  fill
                  htmlElement="div"
                  className="st-photo"
                  imgClassName="st-cover"
                  resource={asMedia(p.image)!}
                  size="(max-width: 760px) 90vw, 33vw"
                />
                {p.text && <figcaption>{p.text}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {bridge && (
        <section className="st-sec st-dark st-bridge" id="bridge">
          <div className="st-in">
            <div className="st-lead">
              <H2 text={bridge.heading} />
              <Words text={bridge.text} />
            </div>
            {bridge.film && (
              <figure className="st-bridge-f">
                <Film
                  label={bridge.filmText || t('Film of the bridge', 'সেতুর ভিডিও')}
                  poster={bridgeImage?.url || undefined}
                  src={bridge.film}
                />
                {bridge.filmText && <figcaption>{bridge.filmText}</figcaption>}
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
            {bridge.note && <p className="st-note">{bridge.note}</p>}
          </div>
        </section>
      )}

      {plan && (
        <section className="st-sec st-stone st-plan" id="plan">
          <div className="st-in">
            <div className="st-lead">
              <H2 text={plan.heading} />
              <Words text={plan.text} />
            </div>
            <div className="st-plan-g">
              {planImage?.url && (
                <figure>
                  <PlanZoom
                    alt={planImage.alt || t('Master plan', 'মাস্টারপ্ল্যান')}
                    src={planImage.url}
                  >
                    <Media
                      htmlElement={null}
                      imgClassName="st-sheet-i"
                      resource={planImage}
                      size="(max-width: 1000px) 94vw, 62vw"
                    />
                  </PlanZoom>
                  {plan.caption && <figcaption>{plan.caption}</figcaption>}
                </figure>
              )}
              {!!plan.items?.length && (
                <ul>
                  {plan.items.map((p, i) => (
                    <li key={p.id || i}>
                      <h3>{p.title}</h3>
                      {p.text && <p>{n(p.text)}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {papers && (
        <section className="st-sec st-white st-papers" id="papers">
          <div className="st-in">
            <div className="st-papers-l">
              <H2 text={papers.heading} />
              <Words text={papers.text} />
              {papers.note && (
                <p className="st-note" data-latin-digits="">
                  {papers.note}
                </p>
              )}
            </div>
            {!!papers.items?.length && (
              <ul className="st-docs">
                {papers.items.map((p, i) => (
                  <li key={p.id || i}>
                    <h3>{p.title}</h3>
                    {p.text && <p>{p.text}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {!!papers.steps?.length && (
            <div className="st-in st-steps">
              <H2 text={papers.stepsHeading} />
              <ol>
                {papers.steps.map((s, i) => (
                  <li key={s.id || i}>
                    <h3>{s.title}</h3>
                    {s.text && <p>{n(s.text)}</p>}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      )}

      {questions.length > 0 && (
        <section className="st-sec st-stone st-faq" id="questions">
          <div className="st-in">
            <H2 text={faq?.heading} />
            <div>
              {questions.map((q, i) => (
                <details key={q.id || i} name="st-faq">
                  <summary>{q.title}</summary>
                  <Words text={q.text} />
                </details>
              ))}
            </div>
          </div>
          <script
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                mainEntity: questions.map((q) => ({
                  '@type': 'Question',
                  name: q.title,
                  acceptedAnswer: { '@type': 'Answer', text: (q.text || '').replace(/\*/g, '') },
                })),
              }).replace(/</g, '\\u003c'),
            }}
            type="application/ld+json"
          />
        </section>
      )}

      {visit && (
        <section className="st-visit" id="visit">
          {gate && (
            <figure className="st-gate">
              <Media fill htmlElement={null} imgClassName="st-cover" resource={gate} size="100vw" />
              {visit.imageText && <figcaption>{visit.imageText}</figcaption>}
            </figure>
          )}
          <div className="st-in">
            <div className="st-visit-l">
              <H2 text={visit.heading} />
              <Words text={visit.text} />
              {visit.phone && (
                <a className="st-bigtel" href={telHref(visit.phone)}>
                  {n(visit.phone)}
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
                  successText={t(
                    'Our sales office will call you to fix the visit.',
                    'ভিজিটের সময় ঠিক করতে আমাদের সেলস অফিস থেকে ফোন করা হবে।',
                  )}
                  successTitle={t('Thank you, {name}.', 'ধন্যবাদ, {name}।')}
                />
              </div>
            )}
          </div>
          <footer className="st-foot">
            <div className="st-foot-g">
              <div>
                <WesternValleyLogo height={70} variant="light" />
                <p>
                  {t(
                    'A project of Goldeneye Consortium Ltd. (GCL)',
                    'গোল্ডেনআই কনসোর্টিয়াম লিমিটেডের (জিসিএল) একটি প্রকল্প',
                  )}
                </p>
              </div>
              {(visit.offices || []).map((o, i) => (
                <address key={o.id || i}>
                  <h3>{o.name}</h3>
                  <Paragraphs text={o.address} />
                </address>
              ))}
              <div>
                <h3>{t('Talk to us', 'কথা বলুন')}</h3>
                {[visit.phone, visit.phone2].map(
                  (p) =>
                    p && (
                      <a href={telHref(p)} key={p}>
                        {n(p)}
                      </a>
                    ),
                )}
                {visit.email && <a href={`mailto:${visit.email}`}>{visit.email}</a>}
              </div>
            </div>
            <div className="st-foot-b">
              <span>© {n(new Date().getFullYear())} Dhaka Western Valley</span>
              <Link href="/privacy-policy">{t('Privacy', 'গোপনীয়তা')}</Link>
              <Link href="/terms">{t('Terms', 'শর্তাবলি')}</Link>
            </div>
          </footer>
        </section>
      )}
    </div>
  )
}
