import type { Field } from 'payload'

/**
 * Goldeneye: fields every property section block starts with.
 * - enabled: untick to hide the section without deleting it
 * - heading: the section title (translated)
 */
export const sectionBaseFields = (defaultHeading: string): Field[] => [
  {
    name: 'enabled',
    type: 'checkbox',
    label: 'Show this section',
    defaultValue: true,
  },
  {
    name: 'heading',
    type: 'text',
    label: 'Heading',
    localized: true,
    defaultValue: defaultHeading,
  },
]

/** A 0–100 percent number field. */
export const percentField = (name: string, label: string, width = '25%'): Field => ({
  name,
  type: 'number',
  label,
  min: 0,
  max: 100,
  admin: { width },
})
