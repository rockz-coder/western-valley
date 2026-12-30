import type { Locale } from '@/i18n'
import { num } from '@/i18n'

/*
 * Western Valley: facts printed on the master plan (17 March 2024). `kind` = the number of this
 * plot size in public/model/town.json. Feet: depth × width, as in the legend of the drawing.
 */
export type PlotSize = { kind: number; katha: number; long: number; wide: number }
export const SIZES: PlotSize[] = [
  { kind: 1, katha: 3, long: 60, wide: 36 },
  { kind: 2, katha: 5, long: 72, wide: 50 },
  { kind: 3, katha: 6, long: 72, wide: 60 },
  { kind: 4, katha: 7.5, long: 90, wide: 60 },
  { kind: 5, katha: 10, long: 100, wide: 72 },
  { kind: 6, katha: 20, long: 144, wide: 100 },
]
/** the duplex zones: plots of 5 katha */
export const DUPLEX = 12

export type PriceRow = { kind: 'home' | 'shop'; place: string; phase: [number, number] }

/** 90 → "৳ 90 lakh", 110 → "৳ 1.10 crore" (from lakh taka) */
export const lakh = (v: number, locale: Locale): string => {
  const big = v >= 100
  const n = num(big ? (v / 100).toFixed(2) : String(Math.round(v * 100) / 100), locale)
  return locale === 'bn' ? `${n} ${big ? 'কোটি' : 'লাখ'} টাকা` : `৳ ${n} ${big ? 'crore' : 'lakh'}`
}
/** 104167 → "৳1,04,167" */
export const taka = (v: number, locale: Locale): string => {
  const n = num(Math.round(v).toLocaleString('en-IN'), locale)
  return locale === 'bn' ? `${n} টাকা` : `৳ ${n}`
}
