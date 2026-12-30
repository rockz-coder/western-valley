import React from 'react'

import { type Locale, pick } from '@/i18n'
import { Link } from '@/i18n/client'

/** Western Valley: "page not found" in the look of the website. */
export const NotFoundPage: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = pick(locale)
  return (
    <main>
      <section className="st-top quiet lost">
        <div className="st-top-t">
      <h1>{t('This page is not here', 'পাতাটি এখানে নেই')}</h1>
      <p className="st-words">
        {t(
          'It may have moved when the website was renewed.',
          'ওয়েবসাইট নতুন করার সময় হয়তো সরে গেছে।',
        )}
      </p>
      <div className="st-row">
        <Link className="st-btn" href="/">
          {t('Go to the home page', 'হোম পেজে যান')}
        </Link>
        <Link className="st-link" href="/plots-and-prices">
          {t('Plots and prices', 'প্লট ও দাম')}
        </Link>
      </div>
        </div>
      </section>
    </main>
  )
}
