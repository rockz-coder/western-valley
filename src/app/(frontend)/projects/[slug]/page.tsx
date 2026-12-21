import type { Metadata } from 'next'

import React from 'react'

import { ProjectPage, projectPageMetadata, projectStaticParams } from '@/views/ProjectPage'

// Pushpodhara: the page itself lives in src/views/ProjectPage.tsx (English + Bangla)
export async function generateStaticParams() {
  return projectStaticParams()
}

type Args = { params: Promise<{ slug?: string }> }

export default async function Page({ params }: Args) {
  const { slug = '' } = await params
  return <ProjectPage locale="en" slug={slug} />
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug = '' } = await params
  return projectPageMetadata({ locale: 'en', slug })
}
