import type { Metadata } from 'next'

import React from 'react'

import { SiteDocument } from '@/components/SiteDocument'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getServerSideURL } from '@/utilities/getURL'

// Pushpodhara: the document (fonts, header, footer) moved to components/SiteDocument,
// shared with the Bangla root layout in app/(bangla)/layout.tsx.
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return <SiteDocument locale="en">{children}</SiteDocument>
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  openGraph: mergeOpenGraph(),
  // Goldeneye: the template's "@payloadcms" creator was removed
  twitter: {
    card: 'summary_large_image',
  },
}
