'use client'

import { useConfig, useLocale } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

import type { BaseType, PlotStatus } from '@/lib/property/constants'

/* Goldeneye: small data hooks for the Properties admin components (REST API, logged-in user). */

export type TypeOption = { id: number | string; title: string; baseType: BaseType }

export type CategoryOption = {
  id: string
  title: string
  chipLabel: string | null
  sizeSq: number | null
  facing: string | null
  roadFt: number | null
  price: number | null
  cornerPremium: boolean | null
  status: PlotStatus | null
}

type LoadState<T> = { data: T; loading: boolean; error: string | null }

const useApiBase = () => {
  const { config } = useConfig()
  return `${config.serverURL || ''}${config.routes.api}`
}

/* ------------------------------------------------------------------ */
/* Tiny cache: switching admin tabs re-mounts the fields; without this  */
/* every switch would load the same list again from the database.       */
/* ------------------------------------------------------------------ */

const CACHE_MS = 30_000
const cache = new Map<string, { at: number; docs: unknown[] }>()
const inFlight = new Map<string, Promise<unknown[]>>()

const fresh = (url: string) => {
  const hit = cache.get(url)
  return hit && Date.now() - hit.at < CACHE_MS ? hit.docs : undefined
}

const loadDocs = (url: string): Promise<unknown[]> => {
  const running = inFlight.get(url)
  if (running) return running
  const promise = fetch(url, { credentials: 'include' })
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.statusText))))
    .then((json: { docs: unknown[] }) => {
      cache.set(url, { at: Date.now(), docs: json.docs })
      return json.docs
    })
    .finally(() => inFlight.delete(url))
  inFlight.set(url, promise)
  return promise
}

/** Loads `url` (a Payload list endpoint) and returns its docs, using the cache when fresh. */
const useDocs = <T>(url: string | null, map: (docs: unknown[]) => T[]): LoadState<T[]> => {
  const [result, setResult] = useState<{ url: string | null; data: T[]; error: string | null }>(
    () => {
      const docs = url ? fresh(url) : undefined
      return { url: docs ? url : null, data: docs ? map(docs) : [], error: null }
    },
  )

  useEffect(() => {
    if (!url) return
    let active = true
    const cached = fresh(url)
    const promise = cached ? Promise.resolve(cached) : loadDocs(url)
    promise
      .then((docs) => active && setResult({ url, data: map(docs), error: null }))
      .catch((err: Error) => active && setResult({ url, data: [], error: err.message }))
    return () => {
      active = false
    }
    // `map` is a stable module-level function in the callers below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url])

  if (!url) return { data: [], loading: false, error: null }
  if (result.url !== url) return { data: [], loading: true, error: null }
  return { data: result.data, loading: false, error: result.error }
}

const mapTypes = (docs: unknown[]) => docs as TypeOption[]
const mapCategories = (docs: unknown[]) =>
  (docs as (CategoryOption & { id: number | string })[]).map((doc) => ({
    ...doc,
    id: String(doc.id),
  }))

/** All Property Types (id, title, base type) in the admin's current language. */
export const usePropertyTypes = (): LoadState<TypeOption[]> => {
  const api = useApiBase()
  const locale = useLocale()
  const params = new URLSearchParams({
    limit: '100',
    depth: '0',
    sort: 'title',
    locale: locale?.code || 'en',
    'select[title]': 'true',
    'select[baseType]': 'true',
  })
  return useDocs(`${api}/property-types?${params}`, mapTypes)
}

/** Category chips of one base type, in the admin's current language. */
export const useCategories = (baseType: BaseType | null): LoadState<CategoryOption[]> => {
  const api = useApiBase()
  const locale = useLocale()
  const url = baseType
    ? `${api}/property-categories?${new URLSearchParams({
        'where[baseType][equals]': baseType,
        limit: '100',
        depth: '0',
        sort: 'sizeSq',
        locale: locale?.code || 'en',
      })}`
    : null
  return useDocs(url, mapCategories)
}

/** One Property Type with its page sections (for the "resolved sections" list). */
export const usePropertyTypeSections = (
  id: number | string | null | undefined,
): LoadState<
  {
    title?: string
    sections?: { blockType: string; enabled?: boolean | null; [k: string]: unknown }[]
  }[]
> => {
  const api = useApiBase()
  const locale = useLocale()
  const url = id
    ? `${api}/property-types?${new URLSearchParams({
        'where[id][equals]': String(id),
        limit: '1',
        depth: '0',
        locale: locale?.code || 'en',
        'select[title]': 'true',
        'select[sections]': 'true',
      })}`
    : null
  return useDocs(url, (docs) => docs as never)
}
