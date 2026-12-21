import type { Metadata } from 'next'

import React from 'react'

import { SiteDocument } from '@/components/SiteDocument'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getServerSideURL } from '@/utilities/getURL'

/** Pushpodhara: root layout of the Bangla pages (/bn/…), <html lang="bn">. */
export default async function BanglaLayout({ children }: { children: React.ReactNode }) {
  return <SiteDocument locale="bn">{children}</SiteDocument>
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  openGraph: mergeOpenGraph({ locale: 'bn_BD' }),
  twitter: {
    card: 'summary_large_image',
  },
}
