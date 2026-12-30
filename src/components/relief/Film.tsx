'use client'

import React, { useEffect, useRef, useState } from 'react'

import { useT } from '@/i18n/client'

/** A short film without sound: plays when it is on the screen, with a pause button. */
export const Film: React.FC<{ src: string; poster?: string; label: string }> = ({
  src,
  poster,
  label,
}) => {
  const t = useT()
  const ref = useRef<HTMLVideoElement>(null)
  const wish = useRef(true)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    wish.current = !matchMedia('(prefers-reduced-motion:reduce)').matches
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && wish.current) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.25 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return (
    <div className="st-film">
      <video
        aria-label={label}
        loop
        muted
        onPause={() => setOn(false)}
        onPlay={() => setOn(true)}
        playsInline
        poster={poster}
        preload="none"
        ref={ref}
        src={src}
      />
      <button
        onClick={() => {
          const v = ref.current
          if (!v) return
          wish.current = v.paused
          if (v.paused) v.play().catch(() => {})
          else v.pause()
        }}
        type="button"
      >
        {on ? t('Pause', 'থামান') : t('Play', 'চালান')}
      </button>
    </div>
  )
}
