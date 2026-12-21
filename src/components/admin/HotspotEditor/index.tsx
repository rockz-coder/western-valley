'use client'

import type { UIFieldClientComponent } from 'payload'

import { useConfig, useForm, useFormFields } from '@payloadcms/ui'
import React, { useEffect, useRef, useState } from 'react'

import './index.scss'

/**
 * Goldeneye: preview of the master plan image with its hotspots.
 * Drag a dot to move it: the hotspot's X % and Y % fields are filled in for you.
 * Placed inside the Master plan block (a `ui` field next to "Hotspots").
 */

type Spot = { index: number; x: number | null; y: number | null; label: string; marker: string }

const round = (n: number) => Math.round(Math.min(100, Math.max(0, n)) * 10) / 10

/** Loads the URL of a media document (cached per id). */
const urlCache = new Map<string, string>()
const useMediaURL = (id: unknown) => {
  const { config } = useConfig()
  const key =
    id && typeof id === 'object' ? String((id as { id: unknown }).id) : id ? String(id) : ''
  const direct = id && typeof id === 'object' ? ((id as { url?: string }).url ?? '') : ''
  const [state, setState] = useState<{ key: string; url: string }>({ key: '', url: '' })

  useEffect(() => {
    if (!key || direct || urlCache.has(key)) return
    let active = true
    fetch(`${config.serverURL || ''}${config.routes.api}/media/${key}?depth=0`, {
      credentials: 'include',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((doc: { url?: string } | null) => {
        const url = doc?.url || ''
        urlCache.set(key, url)
        if (active) setState({ key, url })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [key, direct, config.serverURL, config.routes.api])

  if (!key) return ''
  return direct || urlCache.get(key) || (state.key === key ? state.url : '')
}

export const HotspotEditor: UIFieldClientComponent = ({ path }) => {
  const parent = (path || '').split('.').slice(0, -1).join('.')
  const prefix = parent ? `${parent}.` : ''
  const { dispatchFields, setModified } = useForm()

  const { image, spots } = useFormFields(([fields]) => {
    const count = Number(fields[`${prefix}hotspots`]?.value) || 0
    const list: Spot[] = []
    for (let i = 0; i < count; i++) {
      const row = `${prefix}hotspots.${i}`
      const x = fields[`${row}.x`]?.value
      const y = fields[`${row}.y`]?.value
      list.push({
        index: i,
        x: typeof x === 'number' ? x : null,
        y: typeof y === 'number' ? y : null,
        label: String(fields[`${row}.label`]?.value ?? ''),
        marker: String(fields[`${row}.marker`]?.value ?? ''),
      })
    }
    return { image: fields[`${prefix}image`]?.value, spots: list }
  })

  const src = useMediaURL(image)
  const boxRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState<number | null>(null)
  const [selected, setSelected] = useState<number | null>(null)

  const moveTo = (index: number, clientX: number, clientY: number) => {
    const box = boxRef.current?.getBoundingClientRect()
    if (!box) return
    const x = round(((clientX - box.left) / box.width) * 100)
    const y = round(((clientY - box.top) / box.height) * 100)
    dispatchFields({ type: 'UPDATE', path: `${prefix}hotspots.${index}.x`, value: x })
    dispatchFields({ type: 'UPDATE', path: `${prefix}hotspots.${index}.y`, value: y })
    setModified(true)
  }

  if (!image) {
    return (
      <div className="ge-hotspots ge-hotspots--empty">
        Choose the <strong>Master plan image</strong> above to place hotspots on it.
      </div>
    )
  }

  return (
    <div className="ge-hotspots">
      <div className="ge-hotspots__head">
        <strong>Hotspot positions</strong>
        <span>
          Drag a dot to move it. Add or remove hotspots in the list below.
          {spots.some((s) => s.x === null || s.y === null) &&
            ' Dashed dots have no position yet — drag them.'}
        </span>
      </div>
      <div
        className="ge-hotspots__stage"
        onPointerMove={(e) => dragging !== null && moveTo(dragging, e.clientX, e.clientY)}
        onPointerUp={() => setDragging(null)}
        onPointerLeave={() => setDragging(null)}
        ref={boxRef}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt="" draggable={false} src={src} />
        ) : (
          <div className="ge-hotspots__loading">Loading image…</div>
        )}
        {spots.map((s) => {
          const placed = s.x !== null && s.y !== null
          return (
            <button
              aria-label={`Hotspot ${s.index + 1}${s.label ? `: ${s.label}` : ''} — drag to move`}
              className={`ge-hotspots__dot${placed ? '' : ' is-unplaced'}${selected === s.index ? ' is-selected' : ''}`}
              key={s.index}
              onPointerDown={(e) => {
                e.preventDefault()
                ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
                setDragging(s.index)
                setSelected(s.index)
              }}
              onPointerMove={(e) => dragging === s.index && moveTo(s.index, e.clientX, e.clientY)}
              onPointerUp={() => setDragging(null)}
              style={{ left: `${s.x ?? 50}%`, top: `${s.y ?? 50}%` }}
              title={s.label}
              type="button"
            >
              {s.marker || s.index + 1}
            </button>
          )
        })}
      </div>
      {selected !== null && spots[selected] && (
        <p className="ge-hotspots__info">
          <strong>{spots[selected].marker || selected + 1}</strong>{' '}
          {spots[selected].label || 'Untitled hotspot'} · X {spots[selected].x ?? '—'}% · Y{' '}
          {spots[selected].y ?? '—'}%
        </p>
      )}
    </div>
  )
}
