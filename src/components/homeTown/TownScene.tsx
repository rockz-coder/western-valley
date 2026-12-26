'use client'

import React, { useEffect, useRef } from 'react'

import type { Plot } from './plots'
import type { TownApi } from './world'

/* The parts of the page talk to the 3D town with three small events. */
/** Flies to a plot (its place in the list); null = back up to the sky. */
export const choosePlot = (id: number | null) =>
  window.dispatchEvent(new CustomEvent('wv-choose', { detail: id }))
/** Only plots of this size shine; null = every size. */
export const showSize = (size: string | null) =>
  window.dispatchEvent(new CustomEvent('wv-size', { detail: size }))
/** Which example plot stands in "how big is it". */
export const showPlan = (kind: string) =>
  window.dispatchEvent(new CustomEvent('wv-plan', { detail: kind }))

/** Fixed version with a checksum, so a changed file would not run. */
const THREE_JS = {
  src: 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  integrity:
    'sha512-dLxUelApnYxpLt6K2iomGngnHO83iUvZytA3YjDUCjT0HDOHKXnVYdf3hU4JjM8uEhxf9nD1/ey98U3t2vZ0qQ==',
}
let three: Promise<void> | null = null
const loadThree = () =>
  (three ??= new Promise<void>((ok, no) => {
    const s = document.createElement('script')
    Object.assign(s, { ...THREE_JS, crossOrigin: 'anonymous', async: true })
    s.onload = () => ok()
    s.onerror = () => {
      three = null
      no(new Error('three.js could not be loaded'))
    }
    document.head.append(s)
  }))

const BUSY =
  'a, button, input, label, iframe, .wv-card, .wv-hd, .wv-ft, .wv-look, .wv-panel, .wv-plain'

/**
 * Western Valley: scrolling flies the visitor over the town. Every section has its place
 * (data-shot, see world.js); between two sections the camera travels.
 */
export const TownScene: React.FC<{ plots: Plot[]; bn: boolean }> = ({ plots, bn }) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = ref.current
    const root = box?.closest<HTMLElement>('.wv')
    if (!box || !root) return
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
    const stop = new AbortController()
    const { signal } = stop
    const parts = [...root.querySelectorAll<HTMLElement>('[data-shot]')]
    const pins = [...root.querySelectorAll<HTMLElement>('[data-at]')].map((el) => ({
      el,
      at: (el.dataset.at || '').split(',').map(Number),
      from: Number(el.dataset.from),
      to: Number(el.dataset.to),
    }))
    const tag = root.querySelector<HTMLElement>('[data-tag]')
    const feet = [...root.querySelectorAll<HTMLElement>('[data-feet]')]
    let world: TownApi | null = null
    let canvas: HTMLCanvasElement | null = null
    let stops: { y: number; v: number }[] = []
    let end = Infinity
    let width = 0
    let height = 0

    const measure = () => {
      const s = window.scrollY
      height = window.innerHeight
      stops = parts.flatMap((p, i) => {
        const r = p.getBoundingClientRect()
        const v = Number(p.dataset.shot)
        const top = r.top + s
        // The camera arrives a little after the section begins and leaves when it is read
        const a = i === 0 ? 0 : top + height * 0.02
        const b =
          i === parts.length - 1
            ? 1e9
            : Math.max(a, top + r.height - height * (i === 0 ? 0.95 : 0.72))
        return [
          { y: a, v },
          { y: b, v },
        ]
      })
      const last = parts[parts.length - 1]?.getBoundingClientRect()
      end = last ? last.bottom + s : Infinity
    }
    const placeAt = (y: number) => {
      let i = 0
      while (i < stops.length - 2 && y > stops[i + 1].y) i++
      const [a, b] = [stops[i], stops[i + 1]]
      if (!a || !b) return 0
      return a.v + (b.v - a.v) * Math.min(1, Math.max(0, (y - a.y) / Math.max(1, b.y - a.y)))
    }

    let raf = 0
    let before = 0
    let v = -1
    let mine: number | null = null
    let from = 0
    let over = -1
    let size: string | null = null
    let kind = root.querySelector<HTMLElement>('[data-plan]')?.dataset.plan || 'medium'

    /** Plots can be touched while the town is seen from above. */
    const above = () => v > -1 && v < 5.6 && Math.abs(v - 2) > 0.7
    const find = (e: MouseEvent) =>
      world && above() && !(e.target as Element).closest?.(BUSY)
        ? world.hit(
            (e.clientX / window.innerWidth) * 2 - 1,
            1 - (e.clientY / (canvas?.clientHeight || height)) * 2,
          )
        : -1
    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return
        world?.point(
          (e.clientX / window.innerWidth) * 2 - 1,
          (e.clientY / window.innerHeight) * 2 - 1,
        )
        over = find(e)
        root.style.cursor = over >= 0 && plots[over].status === 'available' ? 'pointer' : ''
      },
      { signal, passive: true },
    )
    root.addEventListener(
      'click',
      (e) => {
        const id = find(e)
        if (id >= 0 && plots[id].status === 'available') choosePlot(id)
      },
      { signal },
    )
    window.addEventListener(
      'wv-choose',
      (e) => {
        mine = (e as CustomEvent<number | null>).detail
        from = window.scrollY
        over = -1
        world?.choose(mine)
        root.classList.toggle('chosen', mine !== null)
      },
      { signal },
    )
    window.addEventListener(
      'wv-size',
      (e) => {
        size = (e as CustomEvent<string | null>).detail
        world?.filter({ project: null, size })
      },
      { signal },
    )
    window.addEventListener(
      'wv-plan',
      (e) => {
        kind = (e as CustomEvent<string>).detail
        world?.plan(kind)
      },
      { signal },
    )

    const show = (el: HTMLElement, p: [number, number] | null) => {
      const ok = !!p && p[0] > 8 && p[0] < window.innerWidth - 8 && p[1] > 70 && p[1] < height - 10
      el.classList.toggle('on', ok)
      if (ok && p) el.style.transform = `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px)`
    }
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame)
      if (document.hidden) return
      const dt = Math.min(0.1, (t - before) / 1000)
      before = t
      const y = window.scrollY
      const go = placeAt(y)
      if (v < 0 || Math.abs(go - v) > 2.5) v = go
      v += (go - v) * (calm ? 1 : 1 - Math.exp(-dt * 5))
      // scrolling on means: thanks, I have seen this plot
      if (mine !== null && Math.abs(y - from) > 140) choosePlot(null)
      if (!world || y > end) return
      world.hover(over)
      world.draw({ time: t / 1000, dt, v })
      pins.forEach(({ el, at, from: a, to: b }) =>
        show(el, mine === null && v >= a && v <= b ? world!.screen(at[0], at[1], at[2]) : null),
      )
      if (feet.length === 2) {
        const [w, h] = world.stageSize()
        const on = v > 5.8 && v < 6.3
        show(feet[0], on ? world.screen(100, 0.4, 90.3) : null)
        show(feet[1], on ? world.screen(100 - w / 2 - 0.3, 0.4, 90 - h / 2) : null)
        feet[0].textContent = `${feet[0].dataset.feet}`.replace('0', String(Math.round(w * 10)))
        feet[1].textContent = `${feet[1].dataset.feet}`.replace('0', String(Math.round(h * 10)))
      }
      if (tag) {
        const p = over >= 0 && mine === null ? world.plotAt(over) : null
        show(tag, p && world.screen(...p))
        if (p && tag.dataset.now !== String(over)) {
          tag.dataset.now = String(over)
          const q = plots[over]
          tag.className = `wv-tag3 on ${q.status}`
          tag.querySelector('b')!.textContent = q.label
          tag.querySelector('span')!.textContent = tag.dataset[q.status] || ''
        }
      }
    }
    const resized = () => {
      measure()
      // Phones change the height while scrolling; only a new width needs a new picture size
      if (
        window.innerWidth !== width ||
        Math.abs((canvas?.clientHeight || height) - height) > 160
      ) {
        width = window.innerWidth
        world?.size()
      }
    }
    resized()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    window.addEventListener('resize', resized, { signal })
    raf = requestAnimationFrame(frame)

    const start = async () => {
      const probe = document.createElement('canvas').getContext('webgl2')
      if (!probe) throw new Error('no WebGL 2')
      probe.getExtension('WEBGL_lose_context')?.loseContext()
      const [{ World }] = await Promise.all([
        import('./world.js'),
        loadThree(),
        document.fonts.ready,
      ])
      if (signal.aborted) return
      canvas = document.createElement('canvas')
      canvas.setAttribute('aria-hidden', 'true')
      box.append(canvas)
      world = World(canvas, { small: window.innerWidth < 760, calm, bn, plots })
      world.filter({ project: null, size })
      world.plan(kind)
      world.choose(mine)
      canvas.addEventListener('webglcontextlost', () => {
        canvas?.remove()
        world = null
        root.classList.remove('live')
        root.classList.add('still')
      })
      root.classList.add('live')
    }
    start().catch((e) => {
      if (signal.aborted) return
      canvas?.remove()
      world = null
      root.classList.add('still')
      console.info('The 3D town is not shown, the picture stays:', e.message)
    })

    return () => {
      stop.abort()
      cancelAnimationFrame(raf)
      ro.disconnect()
      world?.destroy()
      canvas?.remove()
    }
  }, [plots, bn])

  return <div aria-hidden="true" className="wv-world" ref={ref} />
}
