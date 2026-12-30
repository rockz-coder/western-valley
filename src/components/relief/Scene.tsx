'use client'

import React, { useEffect, useRef } from 'react'

import { HEART_PATH } from '@/components/WesternValleyLogo'

import { loadThree } from './three'
import type { StoneApi } from './world'

/** Plots of this kind rise and turn to gold (0 = none). See plan.ts. */
export const showPlots = (kind: number) =>
  window.dispatchEvent(new CustomEvent('st-pick', { detail: kind }))

const BUSY = 'a, button, input, select, label, .st-panel, .st-pick'

/**
 * Western Valley: the stone model stays behind the words; scrolling flies the camera to the
 * places of the sections (data-view = number of the shot in world.js). Drag = turn the model.
 */
export const Scene: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = ref.current
    const root = box?.closest<HTMLElement>('.st-town')
    if (!box || !root) return
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
    const stop = new AbortController()
    const { signal } = stop
    const parts = [...root.querySelectorAll<HTMLElement>('[data-view]')]
    const pins = [...box.querySelectorAll<HTMLElement>('[data-at]')].map((el) => ({
      el,
      at: (el.dataset.at || '').split(',').map(Number) as [number, number, number],
      view: Number(el.dataset.in),
    }))
    let world: StoneApi | null = null
    let canvas: HTMLCanvasElement | null = null
    let stops: { y: number; v: number }[] = []
    let height = 1
    let width = 0
    let seen = true
    let kind = 0
    let touched = false

    const measure = () => {
      height = window.innerHeight
      const s = window.scrollY
      stops = parts.flatMap((p, i) => {
        const r = p.getBoundingClientRect()
        const v = Number(p.dataset.view)
        const a = i === 0 ? -1e9 : r.top + s - height * 0.3
        return [
          { y: a, v },
          { y: Math.max(a, r.bottom + s - height * (i === 0 ? 0.92 : 0.8)), v },
        ]
      })
    }
    const placeAt = (y: number) => {
      const last = stops.length - 1
      if (last < 1) return 0
      let i = 0
      while (i < last - 1 && y > stops[i + 1].y) i++
      const [a, b] = [stops[i], stops[i + 1]]
      return a.v + (b.v - a.v) * Math.min(1, Math.max(0, (y - a.y) / Math.max(1, b.y - a.y)))
    }

    let raf = 0
    let before = 0
    let v = -1
    let slow = 0
    let frames = 0
    let quality = 1
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame)
      if (document.hidden || !seen || !world) {
        before = t
        return
      }
      const real = (t - before) / 1000
      const dt = Math.min(0.06, real)
      before = t
      const go = placeAt(window.scrollY)
      v = v < 0 || calm ? go : v + (go - v) * (1 - Math.exp(-dt * 4.2))
      world.draw({ time: t / 1000, dt, v })
      for (const { el, at, view } of pins) {
        const p = Math.abs(v - view) < 0.3 ? world.screen(...at) : null
        const ok =
          !!p && p[0] > 20 && p[0] < window.innerWidth - 150 && p[1] > 90 && p[1] < height - 130
        el.classList.toggle('on', ok)
        if (ok && p) el.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`
      }
      // a slower computer gets a slightly softer picture instead of a stuttering one
      if (++frames > 50 && real < 0.5) {
        slow = slow * 0.96 + real * 0.04
        if (slow > 0.03 && quality > 0.6 && frames > 200) {
          quality -= 0.2
          world.quality(quality)
          frames = 0
        }
      }
    }

    const resized = () => {
      measure()
      // phones change the height while scrolling; only a new width needs a new picture
      if (window.innerWidth !== width || Math.abs((canvas?.clientHeight || height) - height) > 160) {
        width = window.innerWidth
        world?.size()
      }
    }
    resized()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting), { rootMargin: '80px' })
    io.observe(root)
    window.addEventListener('resize', resized, { signal })

    let drag: number | null = null
    root.addEventListener(
      'pointerdown',
      (e) => {
        if ((e.target as Element).closest(BUSY)) return
        drag = e.clientX
      },
      { signal },
    )
    window.addEventListener(
      'pointermove',
      (e) => {
        if (drag !== null) {
          world?.turn(((e.clientX - drag) / window.innerWidth) * -110)
          drag = e.clientX
          root.classList.add('turned')
        }
        if (e.pointerType === 'mouse')
          world?.pointer(
            (e.clientX / window.innerWidth) * 2 - 1,
            (e.clientY / window.innerHeight) * 2 - 1,
            drag === null && !(e.target as Element).closest?.(BUSY),
          )
      },
      { signal, passive: true },
    )
    for (const n of ['pointerup', 'pointercancel', 'blur'])
      window.addEventListener(n, () => (drag = null), { signal })
    window.addEventListener('scroll', () => world?.home(), { signal, passive: true })
    window.addEventListener(
      'st-pick',
      (e) => {
        touched = true
        kind = (e as CustomEvent<number>).detail
        world?.pick(kind)
      },
      { signal },
    )

    const start = async () => {
      const probe = document.createElement('canvas').getContext('webgl2')
      if (!probe) throw new Error('no WebGL 2')
      probe.getExtension('WEBGL_lose_context')?.loseContext()
      const [{ World }, town] = await Promise.all([
        import('./world.js'),
        fetch('/model/town.json').then((r) => {
          if (!r.ok) throw new Error(`town.json ${r.status}`)
          return r.json()
        }),
        loadThree(),
        document.fonts.load(`40px ${getComputedStyle(root).getPropertyValue('--stone-font')}`),
      ])
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- three.js comes from the CDN, without types
      const map = await new (window as any).THREE.TextureLoader().loadAsync('/model/map.webp')
      if (signal.aborted) return
      canvas = document.createElement('canvas')
      canvas.setAttribute('aria-hidden', 'true')
      box.prepend(canvas)
      world = World(canvas, { small: window.innerWidth < 760, calm, town, map, heart: HEART_PATH })
      world.pick(kind)
      canvas.addEventListener('webglcontextlost', () => {
        world = null
        canvas?.remove()
        root.classList.remove('live')
      })
      root.classList.add('live')
      // show once what the buttons do: the 5 katha plots turn to gold
      if (!kind) setTimeout(() => !touched && !signal.aborted && showPlots(2), calm ? 0 : 2400)
    }
    raf = requestAnimationFrame(frame)
    start().catch((e) => {
      if (signal.aborted) return
      canvas?.remove()
      world = null
      console.info('The stone model is not shown, the picture stays:', e.message)
    })

    return () => {
      stop.abort()
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      world?.destroy()
      canvas?.remove()
      root.classList.remove('live')
    }
  }, [])

  return (
    <div aria-hidden="true" className="st-stage" ref={ref}>
      {children}
    </div>
  )
}
