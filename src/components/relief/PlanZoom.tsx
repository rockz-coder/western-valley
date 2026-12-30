'use client'

import React, { useRef, useState } from 'react'

import { useT } from '@/i18n/client'

/** The real drawing: opens full screen, can be enlarged and moved with the mouse or finger. */
export const PlanZoom: React.FC<{
  src: string
  alt: string
  className?: string
  children?: React.ReactNode
}> = ({ src, alt, className = 'st-btn', children }) => {
  const t = useT()
  const box = useRef<HTMLDialogElement>(null)
  const area = useRef<HTMLDivElement>(null)
  const drag = useRef<[number, number] | null>(null)
  const [zoom, setZoom] = useState(1)
  const [open, setOpen] = useState(false)
  const grow = (to: number) => {
    const a = area.current
    const z = Math.min(4, Math.max(1, to))
    if (!a) return setZoom(z)
    const x = (a.scrollLeft + a.clientWidth / 2) / a.scrollWidth
    const y = (a.scrollTop + a.clientHeight / 2) / a.scrollHeight
    setZoom(z)
    requestAnimationFrame(() => {
      a.scrollLeft = x * a.scrollWidth - a.clientWidth / 2
      a.scrollTop = y * a.scrollHeight - a.clientHeight / 2
    })
  }
  return (
    <>
      <button
        className={className}
        onClick={() => {
          setOpen(true)
          setZoom(1)
          box.current?.showModal()
        }}
        type="button"
      >
        {children || t('Open the full drawing', 'পুরো নকশা খুলুন')}
      </button>
      <dialog aria-label={alt} className="st-zoom" onClose={() => setOpen(false)} ref={box}>
        <div className="st-zoom-b">
          <button
            aria-label={t('Smaller', 'ছোট')}
            disabled={zoom <= 1}
            onClick={() => grow(zoom - 0.75)}
            type="button"
          >
            −
          </button>
          <button
            aria-label={t('Larger', 'বড়')}
            disabled={zoom >= 4}
            onClick={() => grow(zoom + 0.75)}
            type="button"
          >
            +
          </button>
          <button onClick={() => box.current?.close()} type="button">
            {t('Close', 'বন্ধ')}
          </button>
        </div>
        <div
          className="st-zoom-a"
          onPointerDown={(e) => {
            if (e.pointerType === 'mouse') drag.current = [e.clientX, e.clientY]
          }}
          onPointerLeave={() => (drag.current = null)}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d || !area.current) return
            area.current.scrollBy(d[0] - e.clientX, d[1] - e.clientY)
            drag.current = [e.clientX, e.clientY]
          }}
          onPointerUp={() => (drag.current = null)}
          ref={area}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- the full file is wanted here */}
          {open && (
            <img alt={alt} draggable={false} src={src} style={{ width: `${zoom * 100}%` }} />
          )}
        </div>
      </dialog>
    </>
  )
}
