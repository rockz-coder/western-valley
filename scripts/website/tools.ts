import type { BasePayload } from 'payload'

import { head } from '@vercel/blob'

/* Western Valley: helpers of the content scripts. */

export const context = { disableRevalidate: true }

/** One text in both languages */
export class Both {
  constructor(
    readonly en: unknown,
    readonly bn: unknown,
  ) {}
}
export const b = (en: unknown, bn: unknown) => new Both(en, bn)
export const say = (v: unknown, locale: 'en' | 'bn'): unknown =>
  v instanceof Both
    ? v[locale]
    : Array.isArray(v)
      ? v.map((x) => say(x, locale))
      : v && typeof v === 'object'
        ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, say(x, locale)]))
        : v

/** The same rows in Bangla keep the ids of the English ones. */
export const withIds = (text: unknown, ids: unknown): unknown => {
  if (Array.isArray(text) && Array.isArray(ids)) return text.map((x, i) => withIds(x, ids[i]))
  if (text && typeof text === 'object' && ids && typeof ids === 'object') {
    const old = ids as Record<string, unknown>
    const next = Object.fromEntries(Object.entries(text).map(([k, x]) => [k, withIds(x, old[k])]))
    return 'id' in old ? { ...next, id: old.id } : next
  }
  return text
}

/** Uploads to Vercel Blob go on in the background: wait until every file is really there. */
export const uploaded = async (names: (string | null | undefined)[]) => {
  const token = process.env.BLOB_READ_WRITE_TOKEN
  if (!token) return
  const missing = new Set(names.filter((n): n is string => Boolean(n)))
  for (let i = 0; i < 120 && missing.size; i++) {
    for (const name of missing) {
      const there = await head(name, { token }).then(
        () => true,
        () => false,
      )
      if (there) missing.delete(name)
    }
    if (missing.size) await new Promise((r) => setTimeout(r, 2000))
  }
  if (missing.size) throw new Error(`Not in Blob: ${[...missing].join(', ')}`)
}

/** Everything a page needs from the outside. */
export type Kit = {
  /** ids of the pictures, by file name */
  photo: Record<string, number>
  forms: { visit: number; message: number; job: number }
}
export type Payload = BasePayload

/* ---------------- rich text ---------------- */

type Node = Record<string, unknown>
const base = { direction: 'ltr', format: '', indent: 0, version: 1 }
/** "Text with **bold** and [a link](/contact)" */
const inline = (text: string): Node[] =>
  text
    .split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g)
    .filter(Boolean)
    .map((part) => {
      const words = (t: string, format = 0) => ({
        type: 'text',
        detail: 0,
        format,
        mode: 'normal',
        style: '',
        text: t,
        version: 1,
      })
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
      if (link)
        return {
          ...base,
          type: 'link',
          version: 3,
          fields: { linkType: 'custom', newTab: false, url: link[2] },
          children: [words(link[1])],
        }
      return part.startsWith('**') ? words(part.slice(2, -2), 1) : words(part)
    })

/** Lines: "## heading", "- point", "1. step", everything else is a paragraph. Empty lines between them. */
export const rich = (text: string) => {
  const children: Node[] = []
  // a heading may stand directly above its text
  for (const part of text
    .trim()
    .replace(/^(#+ .*)\n(?=\S)/gm, '$1\n\n')
    .split(/\n\s*\n/)) {
    const lines = part.split('\n').map((l) => l.trim())
    if (lines[0].startsWith('#')) {
      const tag = lines[0].startsWith('###') ? 'h3' : 'h2'
      children.push({
        ...base,
        type: 'heading',
        tag,
        children: inline(lines[0].replace(/^#+\s*/, '')),
      })
    } else if (/^(-|[\d০-৯]+[.।])\s/.test(lines[0])) {
      const number = /^[\d০-৯]/.test(lines[0])
      children.push({
        ...base,
        type: 'list',
        listType: number ? 'number' : 'bullet',
        tag: number ? 'ol' : 'ul',
        start: 1,
        children: lines.map((l, i) => ({
          ...base,
          type: 'listitem',
          value: i + 1,
          children: inline(l.replace(/^(-|[\d০-৯]+[.।])\s*/, '')),
        })),
      })
    } else
      children.push({
        ...base,
        type: 'paragraph',
        textFormat: 0,
        children: inline(lines.join(' ')),
      })
  }
  return { root: { ...base, type: 'root', children } }
}
/** the same article in both languages */
export const richBoth = (en: string, bn: string) => new Both(rich(en), rich(bn))
