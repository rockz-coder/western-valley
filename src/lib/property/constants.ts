/**
 * Goldeneye: shared option lists for properties.
 * Used by the admin (collections, builder) and later by the front end.
 */

export const BASE_TYPES = ['land', 'flat', 'hotel'] as const
export type BaseType = (typeof BASE_TYPES)[number]

/**
 * Pushpodhara: Dhaka Western Valley sells land (plots) only, so "Land" is the only choice in the admin.
 * (The code still knows flat / hotel from the GCL Property site it was copied from; to sell them again,
 * add them back here.)
 */
export const SITE_BASE_TYPE: BaseType = 'land'
export const baseTypeOptions: { label: string; value: BaseType }[] = [{ label: 'Land', value: 'land' }]

export const PLOT_STATUSES = ['available', 'reserved', 'sold'] as const
export type PlotStatus = (typeof PLOT_STATUSES)[number]

export const plotStatusOptions: { label: string; value: PlotStatus }[] = [
  { label: 'Available', value: 'available' },
  { label: 'Reserved', value: 'reserved' },
  { label: 'Sold', value: 'sold' },
]

/** Road chips / road fields are only allowed for this base type. */
export const ROAD_BASE_TYPE: BaseType = 'land'

/** Admin sidebar group that holds Properties, Property Types and Property Categories. */
export const PROPERTIES_GROUP = 'Properties'

/** A corner plot costs this much more (design: "Corner (+10%)"). */
export const CORNER_PREMIUM_RATE = 0.1

/** Booking money share used by the price calculator (design: 10% at signing). */
export const BOOKING_RATE = 0.1

/** 1 katha = 720 sq ft (used to show land sizes in katha). */
export const SQFT_PER_KATHA = 720

/** Titles of the Form Builder forms used on the property page (created by "npm run seed"). */
export const LEAD_FORM_TITLES = {
  enquiry: 'Property enquiry',
  hold: 'Hold a plot',
  brochure: 'Brochure request',
} as const

/**
 * Status of a land project (listing filter + card badge).
 * Pushpodhara: the stored values stay the GCL ones; only the labels are about land.
 */
export const PROJECT_STATUSES = ['ready', 'construction', 'upcoming'] as const
export type ProjectStatus = (typeof PROJECT_STATUSES)[number]
export const projectStatusOptions: { label: string; value: ProjectStatus }[] = [
  { label: 'Ready plots', value: 'ready' },
  { label: 'Under development', value: 'construction' },
  { label: 'Launching soon', value: 'upcoming' },
]

/** Pushpodhara: project status words on the Bangla pages */
export const projectStatusLabelsBn: Record<ProjectStatus, string> = {
  ready: 'প্রস্তুত প্লট',
  construction: 'উন্নয়ন চলছে',
  upcoming: 'শিগগিরই আসছে',
}

/** First 4-digit year in a text: "June 2027" → 2027, "Q4 2026" → 2026, "জুন ২০২৭" → 2027. */
export const yearFromText = (text?: string | null): number | null => {
  if (!text) return null
  // Bangla digits ০–৯ → 0–9
  const latin = text.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
  const m = /(?:^|\D)((?:19|20|21)\d{2})(?!\d)/.exec(latin)
  return m ? Number(m[1]) : null
}
