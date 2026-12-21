'use client'

import { useEffect } from 'react'

import { addRecent } from './recent'

/** Goldeneye: put on the property page; remembers the slug for "Recently viewed". */
export const TrackRecentlyViewed: React.FC<{ slug: string }> = ({ slug }) => {
  useEffect(() => {
    addRecent(slug)
  }, [slug])
  return null
}
