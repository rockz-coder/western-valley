import type { Metadata } from 'next'

import React from 'react'

import { CmsPage, cmsPageMetadata, cmsStaticParams } from '@/views/CmsPage'

// Pushpodhara: the page itself lives in src/views/CmsPage.tsx (shared with /[slug])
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
  return <CmsPage locale="bn" slug={slug} />
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug = 'home' } = await params
  return cmsPageMetadata({ locale: 'bn', slug })
}
