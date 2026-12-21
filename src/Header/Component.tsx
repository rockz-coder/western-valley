import { HeaderClient } from './Component.client'
import { getCachedGlobal } from '@/utilities/getGlobals'
import type { Locale } from '@/i18n'
import React from 'react'

export async function Header({ locale = 'en' }: { locale?: Locale }) {
  // Pushpodhara: Bangla pages read the Bangla menu texts (fallback English)
  const headerData = await getCachedGlobal('header', 1, locale)()

  return <HeaderClient data={headerData} />
}
