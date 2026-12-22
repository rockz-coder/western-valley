import { HeaderClient } from './Component.client'
import { getMenuProjects } from './menuProjects'
import { getCachedGlobal } from '@/utilities/getGlobals'
import type { Locale } from '@/i18n'
import React from 'react'

export async function Header({ locale = 'en' }: { locale?: Locale }) {
  // Pushpodhara: Bangla pages read the Bangla menu texts (fallback English)
  const headerData = await getCachedGlobal('header', 1, locale)()

  // Western Valley: no typed project cards → list the published projects automatically
  const typed = (headerData?.projectsMenu?.items?.length ?? 0) > 0
  const projects = typed ? [] : await getMenuProjects(locale)

  return <HeaderClient data={headerData} projects={projects} />
}
