import type { Block } from 'payload'

import { sectionBaseFields } from './shared'

/** 5. Location and neighbourhood: address, map position and nearby places. */
export const LocationBlock: Block = {
  slug: 'location',
  interfaceName: 'LocationBlock',
  labels: { singular: 'Location and neighbourhood', plural: 'Location and neighbourhood' },
  fields: [
    ...sectionBaseFields('Location & neighbourhood'),
    {
      name: 'address',
      type: 'textarea',
      label: 'Address',
      localized: true,
      admin: { rows: 2, placeholder: 'Sector 27, Purbachal New Town, Kanchan, Dhaka' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'latitude',
          type: 'number',
          label: 'Latitude',
          min: -90,
          max: 90,
          admin: { width: '33%', placeholder: '23.8459', step: 0.000001 },
        },
        {
          name: 'longitude',
          type: 'number',
          label: 'Longitude',
          min: -180,
          max: 180,
          admin: { width: '33%', placeholder: '90.5021', step: 0.000001 },
        },
        {
          name: 'directionsUrl',
          type: 'text',
          label: '"Get directions" link',
          admin: { width: '34%', placeholder: 'https://maps.google.com/…' },
        },
      ],
    },
    {
      name: 'mapImage',
      type: 'upload',
      label: 'Fallback map image',
      relationTo: 'media',
      admin: { description: 'Shown when the live map is not available.' },
    },
    {
      name: 'nearbyPlaces',
      type: 'array',
      label: 'Nearby places',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'name',
              type: 'text',
              label: 'Name',
              localized: true,
              required: true,
              admin: { width: '40%', placeholder: 'Hazrat Shahjalal Airport' },
            },
            {
              name: 'distance',
              type: 'text',
              label: 'Distance',
              localized: true,
              admin: { width: '20%', placeholder: '16 km' },
            },
            {
              name: 'note',
              type: 'text',
              label: 'Note',
              localized: true,
              admin: { width: '40%', placeholder: 'Travel · 30 min drive' },
            },
          ],
        },
      ],
    },
  ],
}
