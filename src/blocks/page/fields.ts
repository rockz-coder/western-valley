import type { Field, SelectField, TextField, TextareaField } from 'payload'

/* Goldeneye: small field helpers shared by the page blocks. */

export const HEADING_HELP =
  'New line = new line on the website. Put a word between *stars* to colour it (red, in italics), e.g. "earning one word: *trust.*"'

export const eyebrowField = (defaultValue?: string): TextField => ({
  name: 'eyebrow',
  type: 'text',
  label: 'Small label above the heading',
  localized: true,
  defaultValue,
})

export const headingField = (defaultValue?: string, required = false): TextareaField => ({
  name: 'heading',
  type: 'textarea',
  label: 'Heading',
  localized: true,
  required,
  defaultValue,
  admin: { rows: 2, description: HEADING_HELP },
})

export const textField = (
  name: string,
  label: string,
  defaultValue?: string,
  rows = 3,
): TextareaField => ({
  name,
  type: 'textarea',
  label,
  localized: true,
  defaultValue,
  admin: { rows, description: 'Put words between **two stars** to make them bold.' },
})

export const plainText = (
  name: string,
  label: string,
  opts: { required?: boolean; width?: string; placeholder?: string; localized?: boolean } = {},
): TextField => ({
  name,
  type: 'text',
  label,
  localized: opts.localized ?? true,
  required: opts.required,
  admin: { width: opts.width, placeholder: opts.placeholder },
})

export const backgroundField = (
  defaultValue: 'paper' | 'white' | 'grey' | 'navy' = 'paper',
  options: ('paper' | 'white' | 'grey' | 'navy')[] = ['paper', 'white', 'grey'],
): SelectField => ({
  name: 'background',
  type: 'select',
  label: 'Background',
  defaultValue,
  options: options.map((value) => ({
    value,
    label: { paper: 'Linen (page)', white: 'White', grey: 'Sand', navy: 'Wine' }[value],
  })),
})

/** A plain link: text + address (tel:, mailto:, https://…, /page). */
export const simpleLink = (name = 'link', label = 'Button'): Field => ({
  name,
  type: 'group',
  label,
  fields: [
    {
      type: 'row',
      fields: [
        plainText('label', 'Text', { width: '50%' }),
        {
          name: 'url',
          type: 'text',
          label: 'Link',
          admin: { width: '50%', placeholder: '/contact, tel:+880…, https://…' },
        },
      ],
    },
  ],
})

/** Button looks used by every "Buttons" list. */
export const BUTTON_LOOKS = [
  { label: 'Wine', value: 'solid' },
  { label: 'Outline', value: 'outline' },
  { label: 'Red', value: 'gold' },
  { label: 'White', value: 'white' },
  { label: 'Green (WhatsApp)', value: 'green' },
]

/** A list of buttons: text + link + look. */
export const buttonsField = (name = 'buttons', label = 'Buttons'): Field => ({
  name,
  type: 'array',
  label,
  maxRows: 4,
  admin: { initCollapsed: true },
  fields: [
    {
      type: 'row',
      fields: [
        plainText('label', 'Text', { required: true, width: '35%' }),
        {
          name: 'url',
          type: 'text',
          label: 'Link',
          required: true,
          admin: { width: '40%', placeholder: '/contact, #visit or https://…' },
        },
        {
          name: 'style',
          type: 'select',
          label: 'Look',
          defaultValue: 'solid',
          admin: { width: '25%' },
          options: BUTTON_LOOKS,
        },
      ],
    },
  ],
})
