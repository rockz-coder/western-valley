import type { Metadata } from 'next'

import React from 'react'

import { CmsPage, cmsPageMetadata, cmsStaticParams } from '@/views/CmsPage'

// Pushpodhara: the page itself lives in src/views/CmsPage.tsx (shared with /bn/[slug])
export async function generateStaticParams() {
  return cmsStaticParams()
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Page({ params }: Args) {
  const { slug = 'home' } = await params
  return <CmsPage locale="en" slug={slug} />
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug = 'home' } = await params
  return cmsPageMetadata({ locale: 'en', slug })
}
