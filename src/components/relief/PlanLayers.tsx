'use client'

import React, { useEffect, useRef, useState } from 'react'

import { num } from '@/i18n'
import { useLocale, useT } from '@/i18n/client'

import { DUPLEX, SIZES } from './plan'

/*
 * The master plan from above; a chosen kind of plot (or water, green, schools) lights up on it.
 * Shapes: public/model/town.json, taken from the drawing. Works without WebGL.
 */

type Town = {
  size: [number, number]
  /** x, y (quarter px), length, width, angle, kind … */
  tiles: number[]
  /** corner points in half px */
  poly: Record<string, number[][]>
  /** outlines in quarter px; sign -1 = water */
  land: number[][]
  sign: number[]
}
type Layer = number | 'circle' | 'corner' | 'green' | 'public' | 'water'

const CENTRE = [1601.7, 813.7, 129]
const trace = (c: CanvasRenderingContext2D, p: number[], by: number) => {
  for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](p[i] / by, p[i + 1] / by)
  c.closePath()
}

export const PlanLayers: React.FC<{ alt: string }> = ({ alt }) => {
  const t = useT()
  const locale = useLocale()
  const n = (v: number) => num(v, locale)
  const canvas = useRef<HTMLCanvasElement>(null)
  const town = useRef<Town | null>(null)
  const [ready, setReady] = useState(false)
  const [on, setOn] = useState<Layer>(2)
  const [near, setNear] = useState<[number, number] | null>(null)

  // the shapes are loaded when the plan comes near the screen
  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        fetch('/model/town.json')
          .then((r) => r.json())
          .then((d: Town) => {
            town.current = d
            setReady(true)
          })
          .catch(() => {})
      },
      { rootMargin: '600px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const el = canvas.current
    const d = town.current
    const c = el?.getContext('2d')
    if (!el || !d || !c) return
    const [w, h] = d.size
    c.clearRect(0, 0, w, h)
    c.fillStyle = on === 'water' ? '#5fe0ee' : '#ffc82e'
    c.beginPath()
    if (typeof on === 'number') {
      for (let i = 0; i < d.tiles.length; i += 6) {
        if (d.tiles[i + 5] !== on) continue
        const [x, y, a, b] = [
          d.tiles[i] / 4,
          d.tiles[i + 1] / 4,
          d.tiles[i + 2] / 8,
          d.tiles[i + 3] / 8,
        ]
        const r = (d.tiles[i + 4] * Math.PI) / 180
        const [cs, sn] = [Math.cos(r), Math.sin(r)]
        const at = (u: number, v: number) => [x + u * cs - v * sn, y + u * sn + v * cs] as const
        c.moveTo(...at(-a, -b))
        c.lineTo(...at(a, -b))
        c.lineTo(...at(a, b))
        c.lineTo(...at(-a, b))
        c.closePath()
      }
      c.fill()
    } else if (on === 'circle') {
      c.arc(CENTRE[0], CENTRE[1], CENTRE[2], 0, 7)
      c.globalAlpha = 0.75
      c.fill()
      c.globalAlpha = 1
    } else if (on === 'water') {
      d.land.forEach((p, i) => d.sign[i] < 0 && trace(c, p, 4))
      c.globalAlpha = 0.85
      c.fill()
      c.globalAlpha = 1
    } else {
      const names = { corner: ['corner'], green: ['park', 'reserve'], public: ['pink', 'civic'] }[
        on
      ]
      for (const name of names) for (const p of d.poly[name] || []) trace(c, p, 2)
      c.fill()
    }
  }, [on, ready])

  const layers: { v: Layer; label: string }[] = [
    ...SIZES.map((s) => ({ v: s.kind as Layer, label: `${n(s.katha)} ${t('katha', 'কাঠা')}` })),
    { v: DUPLEX, label: t('Duplex plots', 'ডুপ্লেক্স প্লট') },
    { v: 'circle', label: t('Commercial circle', 'বাণিজ্যিক বৃত্ত') },
    { v: 'corner', label: t('Shops on the corners', 'মোড়ের দোকান') },
    { v: 'public', label: t('Schools and services', 'স্কুল ও সেবা') },
    { v: 'green', label: t('Parks and green', 'পার্ক ও সবুজ') },
    { v: 'water', label: t('Lake and canals', 'লেক ও খাল') },
  ]
  return (
    <div className="st-layers">
      <div className="st-layers-m">
        <button
          aria-label={
            near ? t('Show the whole plan', 'পুরো প্ল্যান দেখুন') : t('Come closer', 'কাছে গিয়ে দেখুন')
          }
          className={near ? 'near' : ''}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            const key = !e.clientX && !e.clientY
            setNear(
              near
                ? null
                : key
                  ? [50, 50]
                  : [
                      ((e.clientX - r.left) / r.width) * 100,
                      ((e.clientY - r.top) / r.height) * 100,
                    ],
            )
          }}
          type="button"
        >
          <span
            style={
              near
                ? { transform: 'scale(2.6)', transformOrigin: `${near[0]}% ${near[1]}%` }
                : undefined
            }
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- must lie exactly under the canvas */}
            <img alt={alt} height={1524} loading="lazy" src="/model/plan-town.webp" width={1800} />
            <canvas aria-hidden="true" height={1886} ref={canvas} width={2228} />
          </span>
        </button>
      </div>
      <fieldset>
        <legend>{t('Show on the plan', 'প্ল্যানে দেখান')}</legend>
        {layers.map((l) => (
          <button
            aria-pressed={on === l.v}
            className={l.v === 'water' ? 'water' : ''}
            key={l.v}
            onClick={() => setOn(l.v)}
            type="button"
          >
            <i aria-hidden="true" />
            {l.label}
          </button>
        ))}
      </fieldset>
    </div>
  )
}
