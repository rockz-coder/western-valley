import type { AdminViewServerProps, Payload, PayloadRequest } from 'payload'

import Link from 'next/link'
import React from 'react'

import './index.scss'

/* Goldeneye: admin dashboard (design: project-sources A2 AdminDashboard) — real data only. */

type Lead = {
  id: number | string
  name: string
  phone: string
  /** plot size of the visit form */
  property: string
  /** field of work of the job form */
  field: string
  plot: string
  form: string
  createdAt: string
}

const TZ = 'Asia/Dhaka'

/** Start of "today" in Dhaka time, as an ISO string. */
const startOfDhakaDay = (daysAgo = 0) => {
  const now = new Date()
  const dhaka = new Date(now.toLocaleString('en-US', { timeZone: TZ }))
  const offset = now.getTime() - dhaka.getTime()
  dhaka.setHours(0, 0, 0, 0)
  dhaka.setDate(dhaka.getDate() - daysAgo)
  return new Date(dhaka.getTime() + offset).toISOString()
}

const ago = (iso: string) => {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  if (s < 172800) return 'Yesterday'
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: TZ })
}

const greeting = () => {
  const h = Number(
    new Date().toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: TZ }),
  )
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

const toLead = (doc: Record<string, unknown>): Lead => {
  const data = new Map(
    ((doc.submissionData as { field: string; value: string }[]) || []).map((d) => [
      d.field,
      d.value,
    ]),
  )
  const form =
    doc.form && typeof doc.form === 'object' ? (doc.form as { title?: string }).title : ''
  return {
    id: doc.id as number,
    name: data.get('name') || '—',
    phone: data.get('phone') || '',
    property: data.get('size') || '',
    field: data.get('field') || '',
    plot: data.get('plot') || '',
    form: form || 'Form',
    createdAt: doc.createdAt as string,
  }
}

const countBy = <T,>(items: T[], key: (i: T) => string) => {
  const map = new Map<string, number>()
  for (const i of items) {
    const k = key(i)
    if (k) map.set(k, (map.get(k) || 0) + 1)
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1])
}

const safe = async <T,>(fn: () => Promise<T>, fallback: unknown): Promise<T> => {
  try {
    return await fn()
  } catch {
    return fallback as T
  }
}

const loadData = async (payload: Payload, req: PayloadRequest) => {
  const user = req.user
  const opts = { overrideAccess: false, user, depth: 0 } as const
  const [today, week, month, total, recent30, newest, published, drafts, updates] =
    await Promise.all([
      safe(
        () =>
          payload.count({
            collection: 'form-submissions',
            where: { createdAt: { greater_than_equal: startOfDhakaDay() } },
            ...opts,
          }),
        { totalDocs: 0 },
      ),
      safe(
        () =>
          payload.count({
            collection: 'form-submissions',
            where: { createdAt: { greater_than_equal: startOfDhakaDay(6) } },
            ...opts,
          }),
        { totalDocs: 0 },
      ),
      safe(
        () =>
          payload.count({
            collection: 'form-submissions',
            where: { createdAt: { greater_than_equal: startOfDhakaDay(29) } },
            ...opts,
          }),
        { totalDocs: 0 },
      ),
      safe(() => payload.count({ collection: 'form-submissions', ...opts }), { totalDocs: 0 }),
      safe(
        () =>
          payload.find({
            collection: 'form-submissions',
            where: { createdAt: { greater_than_equal: startOfDhakaDay(29) } },
            limit: 1000,
            pagination: false,
            ...opts,
            depth: 1,
          }),
        { docs: [] as never[] },
      ),
      safe(
        () =>
          payload.find({
            collection: 'form-submissions',
            sort: '-createdAt',
            limit: 6,
            ...opts,
            depth: 1,
          }),
        {
          docs: [] as never[],
        },
      ),
      Promise.all(
        (['pages', 'posts'] as const).map((collection) =>
          safe(
            () =>
              payload.count({ collection, where: { _status: { equals: 'published' } }, ...opts }),
            { totalDocs: 0 },
          ),
        ),
      ),
      Promise.all(
        (['pages', 'posts'] as const).map((collection) =>
          safe(
            () => payload.count({ collection, where: { _status: { equals: 'draft' } }, ...opts }),
            { totalDocs: 0 },
          ),
        ),
      ),
      Promise.all(
        (['pages', 'posts'] as const).map((collection) =>
          safe(
            () =>
              payload.find({
                collection,
                draft: true,
                limit: 4,
                sort: '-updatedAt',
                ...opts,
                select: { title: true, updatedAt: true, _status: true },
              }),
            { docs: [] as never[] },
          ).then((r) =>
            (r.docs as { id: number; title?: string; updatedAt: string; _status?: string }[]).map(
              (d) => ({
                ...d,
                collection,
              }),
            ),
          ),
        ),
      ),
    ])

  const home = await safe(
    () =>
      payload.find({
        collection: 'pages',
        where: { slug: { equals: 'home' } },
        limit: 1,
        ...opts,
        select: { slug: true },
      }),
    { docs: [] as never[] },
  )
  const leads30 = (recent30.docs as unknown as Record<string, unknown>[]).map(toLead)

  return {
    leadsToday: today.totalDocs,
    leadsWeek: week.totalDocs,
    leadsMonth: month.totalDocs,
    leadsTotal: total.totalDocs,
    byProperty: countBy(leads30, (l) => l.property.split(',')[0]).slice(0, 6),
    byForm: countBy(leads30, (l) => l.form),
    newest: (newest.docs as unknown as Record<string, unknown>[]).map(toLead),
    published: { pages: published[0].totalDocs, posts: published[1].totalDocs },
    drafts: { pages: drafts[0].totalDocs, posts: drafts[1].totalDocs },
    updates: updates
      .flat()
      .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))
      .slice(0, 5),
    home: home.docs[0]?.id,
  }
}

const Bars: React.FC<{ rows: [string, number][]; empty: string }> = ({ rows, empty }) => {
  if (!rows.length) return <p className="ge-dash__empty">{empty}</p>
  const max = Math.max(...rows.map((r) => r[1]))
  return (
    <div className="ge-dash__bars">
      {rows.map(([label, value]) => (
        <div className="ge-dash__bar" key={label}>
          <span className="ge-dash__bar-label">{label}</span>
          <span className="ge-dash__bar-track">
            <span
              className="ge-dash__bar-fill"
              style={{ width: `${Math.max(4, (value / max) * 100)}%` }}
            />
          </span>
          <strong className="ge-dash__num">{value}</strong>
        </div>
      ))}
    </div>
  )
}

export const GoldeneyeDashboard = async (props: AdminViewServerProps) => {
  const { req } = props.initPageResult
  const { payload } = req
  const admin = payload.config.routes.admin || '/admin'
  const d = await loadData(payload, req)
  const name = ((req.user as { name?: string } | null)?.name || req.user?.email || '').split(' ')[0]
  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: TZ,
  })
  const col = (slug: string) => `${admin}/collections/${slug}`
  const labels: Record<string, string> = { pages: 'Page', posts: 'Post' }

  return (
    <div className="ge-dash">
      <div className="ge-dash__top">
        <div>
          <p className="ge-dash__date">{today}</p>
          <h1 className="ge-dash__hello">
            {greeting()}
            {name ? `, ${name}` : ''}
          </h1>
        </div>
        <div className="ge-dash__actions">
          <a className="ge-dash__btn" href="/" rel="noopener noreferrer" target="_blank">
            View site ↗
          </a>
          <Link className="ge-dash__btn ge-dash__btn--primary" href={`${col('posts')}/create`}>
            + Write a post
          </Link>
        </div>
      </div>

      {/* ---------- Stat cards ---------- */}
      <div className="ge-dash__stats">
        <Link className="ge-dash__stat is-navy" href={col('form-submissions')}>
          <span>New leads today</span>
          <strong>{d.leadsToday}</strong>
          <small>{d.leadsWeek} in the last 7 days</small>
        </Link>
        <Link className="ge-dash__stat" href={col('form-submissions')}>
          <span>All leads</span>
          <strong>{d.leadsTotal}</strong>
          <small>{d.leadsMonth} in the last 30 days</small>
        </Link>
        <Link className="ge-dash__stat" href={col('pages')}>
          <span>Pages published</span>
          <strong>{d.published.pages}</strong>
          <small>
            {d.drafts.pages} draft{d.drafts.pages === 1 ? '' : 's'}
          </small>
        </Link>
        <Link className="ge-dash__stat" href={col('posts')}>
          <span>Posts published</span>
          <strong>{d.published.posts}</strong>
          <small>
            {d.drafts.posts} draft{d.drafts.posts === 1 ? '' : 's'}
          </small>
        </Link>
      </div>

      {/* ---------- Leads ---------- */}
      <div className="ge-dash__row">
        <section className="ge-dash__card ge-dash__card--wide">
          <div className="ge-dash__card-head">
            <h2>Leads by plot size · last 30 days</h2>
            <Link href={col('form-submissions')}>All leads →</Link>
          </div>
          <Bars empty="No leads in the last 30 days yet." rows={d.byProperty} />
          <p className="ge-dash__note">From the site visit form and the contact form.</p>
        </section>
        <section className="ge-dash__card">
          <div className="ge-dash__card-head">
            <h2>Where leads come from</h2>
          </div>
          <Bars empty="No leads yet." rows={d.byForm} />
        </section>
      </div>

      <div className="ge-dash__row">
        <section className="ge-dash__card ge-dash__card--wide ge-dash__card--flush">
          <div className="ge-dash__card-head">
            <h2>Newest leads</h2>
            <Link className="ge-dash__chip" href={col('form-submissions')}>
              All leads
            </Link>
          </div>
          {d.newest.length ? (
            <div className="ge-dash__table-wrap">
              <table className="ge-dash__table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Interest</th>
                    <th>Source</th>
                    <th>Received</th>
                  </tr>
                </thead>
                <tbody>
                  {d.newest.map((lead) => (
                    <tr key={lead.id}>
                      <td>
                        <Link href={`${col('form-submissions')}/${lead.id}`}>
                          <strong>{lead.name}</strong>
                        </Link>
                        <small>{lead.phone}</small>
                      </td>
                      <td>
                        {lead.property || lead.field || '—'}
                        {lead.plot && <small>Plot {lead.plot}</small>}
                      </td>
                      <td>
                        <span className="ge-dash__pill">{lead.form}</span>
                      </td>
                      <td className="ge-dash__muted">{ago(lead.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="ge-dash__empty">
              No leads yet. They appear here when visitors send a form.
            </p>
          )}
        </section>

        <section className="ge-dash__card">
          <div className="ge-dash__card-head">
            <h2>Quick actions</h2>
          </div>
          <div className="ge-dash__quick">
            {d.home && (
              <Link href={`${col('pages')}/${d.home}`}>Change plot prices (Home page) →</Link>
            )}
            <Link href={`${col('posts')}/create`}>Write a blog post →</Link>
            <Link href={col('forms')}>Edit the forms →</Link>
            <Link href={`${admin}/globals/header`}>Edit the menu and phone (Header) →</Link>
            <Link href={`${admin}/globals/footer`}>Edit the footer →</Link>
          </div>
        </section>
      </div>

      {/* ---------- Content ---------- */}
      <div className="ge-dash__row">
        <section className="ge-dash__card ge-dash__card--wide">
          <div className="ge-dash__card-head">
            <h2>Content & activity</h2>
          </div>
          <div className="ge-dash__drafts">
            <Link href={`${col('pages')}?where[_status][equals]=draft`}>
              <strong>{d.drafts.pages}</strong>
              <span>Page drafts</span>
            </Link>
            <Link href={`${col('posts')}?where[_status][equals]=draft`}>
              <strong>{d.drafts.posts}</strong>
              <span>Post drafts</span>
            </Link>
          </div>
          <ul className="ge-dash__activity">
            {d.updates.map((u) => (
              <li key={`${u.collection}-${u.id}`}>
                <Link href={`${col(u.collection)}/${u.id}`}>
                  <span className="ge-dash__pill">{labels[u.collection]}</span>
                  <strong>{u.title || 'Untitled'}</strong>
                  {u._status === 'draft' && <em>draft</em>}
                </Link>
                <small>{ago(u.updatedAt)}</small>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
