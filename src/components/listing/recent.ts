/* Goldeneye: "Recently viewed" properties, kept only in the visitor's own browser. */

const KEY = 'ge-recently-viewed'
const MAX = 8

export const readRecent = (): string[] => {
  try {
    const raw = window.localStorage.getItem(KEY)
    const list = raw ? (JSON.parse(raw) as unknown) : []
    return Array.isArray(list) ? list.filter((s): s is string => typeof s === 'string') : []
  } catch {
    return []
  }
}

export const addRecent = (slug: string) => {
  if (!slug) return
  try {
    const next = [slug, ...readRecent().filter((s) => s !== slug)].slice(0, MAX)
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Storage blocked (private mode): nothing to remember
  }
}
