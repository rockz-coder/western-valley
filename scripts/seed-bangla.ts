/**
 * Pushpodhara: Bangla texts for the parts of the site that only had English:
 * Header, Footer, Properties page (globals) and the Form Builder forms.
 *
 *   npm run seed:bangla              fill the empty Bangla fields
 *   npm run seed:bangla -- --dry-run show what would change
 *   npm run seed:bangla -- --missing list English texts that have no Bangla yet
 *
 * Only EMPTY Bangla fields are filled, and only with texts from the list in
 * `./seed-bangla-data.ts` — Bangla already typed in the admin is never changed.
 * A Header / Footer that was never saved shows built-in texts; it is saved once in
 * English first so those English texts stay.
 */
import config from '@payload-config'
import { type Field, type Block, getPayload } from 'payload'

import { BN } from './seed-bangla-data'

const dryRun = process.argv.includes('--dry-run')
const listMissing = process.argv.includes('--missing')
const GLOBALS = ['header', 'footer', 'properties-page'] as const
const ctx = { disableRevalidate: true }

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const empty = (v: unknown) => v === null || v === undefined || v === ''

const missing = new Set<string>()
let changes = 0

/** Walks the field config; writes Bangla into `bn` where it is empty (or still the English). */
const fill = (fields: Field[], en: Obj | undefined, bn: Obj, blocks: Block[] = []) => {
  if (!en) return
  for (const field of fields) {
    if (field.type === 'row' || field.type === 'collapsible') {
      fill(field.fields, en, bn, blocks)
      continue
    }
    if (field.type === 'tabs') {
      for (const tab of field.tabs) {
        if ('name' in tab && tab.name) {
          if (!isObj(bn[tab.name])) bn[tab.name] = {}
          fill(tab.fields, en[tab.name] as Obj, bn[tab.name] as Obj, blocks)
        } else fill(tab.fields, en, bn, blocks)
      }
      continue
    }
    if (!('name' in field) || !field.name) continue
    const name = field.name
    const enValue = en[name]

    if (field.type === 'group') {
      if (!isObj(bn[name])) bn[name] = {}
      fill(field.fields, enValue as Obj, bn[name] as Obj, blocks)
      continue
    }
    if (field.type === 'array' || field.type === 'blocks') {
      const enRows = Array.isArray(enValue) ? (enValue as Obj[]) : []
      if (!enRows.length) continue
      let bnRows = Array.isArray(bn[name]) ? (bn[name] as Obj[]) : []
      // a localized list with no Bangla rows yet starts as a copy of the English rows
      if (field.localized && !bnRows.length) {
        bnRows = enRows.map(({ id: _id, ...row }) => structuredClone(row))
        bn[name] = bnRows
      }
      bnRows.forEach((row, i) => {
        const enRow = (row.id ? enRows.find((r) => r.id === row.id) : undefined) ?? enRows[i]
        if (field.type === 'array') fill(field.fields, enRow, row, blocks)
        else {
          const list = [...(field.blocks || []), ...blocks]
          const block = list.find((b) => b.slug === row.blockType)
          if (block) fill(block.fields, enRow, row, blocks)
        }
      })
      continue
    }
    if (
      (field.type === 'text' || field.type === 'textarea') &&
      field.localized &&
      typeof enValue === 'string' &&
      enValue.trim()
    ) {
      const current = bn[name]
      if (!empty(current) && current !== enValue) continue // Bangla already there
      const text = BN[enValue.trim()]
      if (!text) {
        if (/[A-Za-z]{3}/.test(enValue)) missing.add(enValue.trim())
        // a required text must have a Bangla value to save; keep the English until translated
        if ('required' in field && field.required && empty(current)) bn[name] = enValue
        continue
      }
      bn[name] = text
      changes++
    }
    if (field.type === 'richText' && field.localized && enValue && empty(bn[name])) {
      // a required rich text (e.g. the form's confirmation message) needs a Bangla value
      // before the Bangla side can be saved — it starts as a copy of the English one
      bn[name] = structuredClone(enValue)
    }
  }
}

const strip = ({ id: _id, createdAt: _c, updatedAt: _u, globalType: _g, ...rest }: Obj) => rest

const run = async () => {
  const payload = await getPayload({ config })

  /* ---------- globals ---------- */
  for (const slug of GLOBALS) {
    const cfg = payload.config.globals.find((g) => g.slug === slug)
    if (!cfg) continue
    const en = (await payload.findGlobal({ slug, depth: 0, locale: 'en' })) as unknown as Obj
    const bn = (await payload.findGlobal({
      slug,
      depth: 0,
      locale: 'bn',
      fallbackLocale: false,
    })) as unknown as Obj
    const before = changes
    const data = strip(structuredClone(bn))
    fill(cfg.fields, en, data)
    const n = changes - before
    console.log(`  ${slug}: ${n} Bangla text${n === 1 ? '' : 's'}${dryRun ? ' (dry run)' : ''}`)
    if (!n || dryRun || listMissing) continue
    if (!en.updatedAt) {
      // never saved: keep the built-in English texts by saving them first
      await payload.updateGlobal({ slug, locale: 'en', data: strip(en), context: ctx, depth: 0 })
      const saved = (await payload.findGlobal({ slug, depth: 0, locale: 'en' })) as unknown as Obj
      const bn2 = strip(
        structuredClone(
          (await payload.findGlobal({
            slug,
            depth: 0,
            locale: 'bn',
            fallbackLocale: false,
          })) as unknown as Obj,
        ),
      )
      fill(cfg.fields, saved, bn2)
      await payload.updateGlobal({ slug, locale: 'bn', data: bn2, context: ctx, depth: 0 })
    } else {
      await payload.updateGlobal({ slug, locale: 'bn', data, context: ctx, depth: 0 })
    }
  }

  /* ---------- forms, and the SEO title / description of the pages ---------- */
  for (const collection of ['forms', 'pages'] as const) {
    const cfg = payload.config.collections.find((c) => c.slug === collection)!
    // pages: only the "meta" (SEO) group — page content is written in the admin
    const fields =
      collection === 'pages'
        ? cfg.fields.filter((f) => 'name' in f && f.name === 'meta').length
          ? cfg.fields.filter((f) => 'name' in f && f.name === 'meta')
          : cfg.fields.flatMap((f) =>
              f.type === 'tabs'
                ? f.tabs.filter((t) => 'name' in t && t.name === 'meta').length
                  ? [{ ...f, tabs: f.tabs.filter((t) => 'name' in t && t.name === 'meta') }]
                  : []
                : [],
            )
        : cfg.fields
    const docs = await payload.find({
      collection,
      depth: 0,
      limit: 200,
      locale: 'en',
      pagination: false,
    })
    for (const doc of docs.docs) {
      const bn = (await payload.findByID({
        collection,
        id: doc.id,
        depth: 0,
        locale: 'bn',
        fallbackLocale: false,
      })) as unknown as Obj
      const before = changes
      const data = strip(structuredClone(bn))
      fill(fields as Field[], doc as unknown as Obj, data)
      const n = changes - before
      const name = (doc as { title?: string }).title ?? String(doc.id)
      console.log(`  ${collection} "${name}": ${n} Bangla text${n === 1 ? '' : 's'}`)
      if (!n || dryRun || listMissing) continue
      await payload.update({ collection, id: doc.id, locale: 'bn', data, context: ctx, depth: 0 })
    }
  }

  if (missing.size) {
    console.log(`\n  ${missing.size} English text(s) without Bangla in seed-bangla-data.ts:`)
    if (listMissing) for (const m of missing) console.log(`    ${JSON.stringify(m)}`)
    else console.log('    (see them with -- --missing)')
  }
  console.log(
    dryRun || listMissing
      ? '\nNothing saved.'
      : '\nDone. Clear the site cache (or save Header / Footer once in the admin) to see it.',
  )
  process.exit(0)
}

run().catch((err) => {
  console.error(err, JSON.stringify(err?.data?.errors ?? null, null, 1))
  process.exit(1)
})
