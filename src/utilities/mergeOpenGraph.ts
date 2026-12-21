import type { Metadata } from 'next'
import { getServerSideURL } from './getURL'

// Goldeneye: site name, text and share image of Western Valley
const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description:
    'Dhaka Western Valley — land that grows with Dhaka. A planned town of residential plots at Hemayetpur, Savar with wide roads, clean papers and easy installments.',
  images: [
    {
      url: `${getServerSideURL()}/western-valley-og.png`,
    },
  ],
  siteName: 'Dhaka Western Valley',
  title: 'Dhaka Western Valley',
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
