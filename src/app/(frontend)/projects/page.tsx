import type { Metadata } from 'next'

import React from 'react'

import { ProjectsPage, projectsPageMetadata } from '@/views/ProjectsPage'

// Pushpodhara: the page itself lives in src/views/ProjectsPage.tsx (English + Bangla)
export default async function Page() {
  return <ProjectsPage locale="en" />
}

export async function generateMetadata(): Promise<Metadata> {
  return projectsPageMetadata('en')
}
