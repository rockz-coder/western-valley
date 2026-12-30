'use client'

import React, { useState } from 'react'

import { useLocale, useT } from '@/i18n/client'

/** The place on Google Maps. The map of Google is only loaded when the visitor asks for it. */
export const MapCard: React.FC<{ place: string; zoom: number; children: React.ReactNode }> = ({
  place,
  zoom,
  children,
}) => {
  const t = useT()
  const locale = useLocale()
  const [on, setOn] = useState(false)
  const q = encodeURIComponent(place)
  return (
    <div className="st-map">
      {on ? (
        <iframe
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src={`https://www.google.com/maps?q=${q}&z=${zoom}&hl=${locale}&output=embed`}
          title={t('Map of the place', 'জায়গার ম্যাপ')}
        />
      ) : (
        children
      )}
      <div className="st-map-b">
        {!on && (
          <button className="st-btn" onClick={() => setOn(true)} type="button">
            {t('Show the map here', 'এখানেই ম্যাপ দেখুন')}
          </button>
        )}
        <a
          className="st-btn white"
          href={`https://www.google.com/maps/search/?api=1&query=${q}`}
          rel="noopener noreferrer"
          target="_blank"
        >
          {t('Open in Google Maps', 'গুগল ম্যাপে খুলুন')}
        </a>
      </div>
    </div>
  )
}
