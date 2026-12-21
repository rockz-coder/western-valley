import type { CheckboxField } from 'payload'

/**
 * Goldeneye: marks documents created by `npm run seed`.
 * In the list view use Filters → "Demo content" is true to find (and delete) them.
 */
export const demoField: CheckboxField = {
  name: 'demo',
  type: 'checkbox',
  label: 'Demo content',
  defaultValue: false,
  index: true,
  // A duplicated document is your own content, not demo content
  hooks: { beforeDuplicate: [() => false] },
  admin: {
    position: 'sidebar',
    readOnly: true,
    description: 'Created by "npm run seed". Safe to delete.',
    condition: (data) => Boolean(data?.demo),
  },
}
