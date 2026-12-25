'use client'

import { useEffect } from 'react'

import { HEART_PATH } from '@/components/WesternValleyLogo'
import { useLocale } from '@/i18n/client'

import type { Drive } from './world'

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

/**
 * Western Valley: scrolling drives the car (world.js). Every section with data-stop is a place
 * on the road; between two of them the car drives from one to the next.
 */
export const DriveEngine: React.FC = () => {
  const locale = useLocale()
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.wv')
    const holder = root?.querySelector<HTMLElement>('.wv-world')
    if (!root || !holder) return
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
    const stop = new AbortController()
    const places = [...root.querySelectorAll<HTMLElement>('[data-stop]')]
    const trip = root.querySelector<HTMLElement>('[data-trip]')
    const line = root.querySelector<HTMLElement>('.wv-line i')
    const words = [...root.querySelectorAll<HTMLElement>('[data-stop] > .wv-in')].filter((e) => !e.querySelector('.wv-sign'))
    let drive: Drive | null = null
    let canvas: HTMLCanvasElement | null = null
    let stops: number[] = []
    let raf = 0
    let width = 0
    let height = 0
    let x = -1
    let view = 0
    let said = ''

    const size = () => {
      const [w, h] = [window.innerWidth, holder.clientHeight]
      if (w === width && Math.abs(h - height) < 2) return
      width = w
      height = h
      drive?.size(w, h)
    }
    window.addEventListener('resize', size, { signal: stop.signal })

    /** Where the page is, as a number between the stops (2.5 = half way from stop 2 to 3) */
    const position = () => {
      const keys = places.flatMap((p) => {
        const r = p.getBoundingClientRect()
        const n = Number(p.dataset.stop)
        // the last place of a row also has an end
        return p.dataset.end ? [[r.top, n], [r.bottom - height, n + 1]] : [[r.top, n]]
      })
      for (let i = keys.length - 1; i >= 0; i--)
        if (keys[i][0] <= 0) {
          const next = keys[i + 1]
          if (!next) return keys[i][1]
          return keys[i][1] + (next[1] - keys[i][1]) * Math.min(1, -keys[i][0] / Math.max(1, next[0] - keys[i][0]))
        }
      return 0
    }
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame)
      if (document.hidden) return
      const p = position()
      const shown = places.some((e) => {
        const r = e.getBoundingClientRect()
        return r.bottom > 0 && r.top < height
      })
      if (line) line.style.transform = `translateX(${Math.min(100, (p / 5.6) * 100).toFixed(2)}%)`
      if (trip) {
        const minutes = Math.round(Math.min(1, p / 2.2) * 25)
        const here = [...places].reverse().find((e) => Number(e.dataset.stop) <= p + 0.35)
        const label =
          p < 1.9
            ? locale === 'bn'
              ? `গাবতলী থেকে ${minutes} মিনিট`
              : `${minutes} min from Gabtoli`
            : here?.dataset.place || ''
        if (label && label !== said) trip.textContent = said = label
      }
      if (!drive || !shown) return
      // Words come out of the sky, not over the road
      for (const e of words) {
        const o = Math.max(0, Math.min(1, (height * 0.55 - e.getBoundingClientRect().top) / (height * 0.25)))
        e.style.opacity = o.toFixed(2)
      }
      const i = Math.min(stops.length - 2, Math.floor(p))
      // At the gate the car waits until the words are gone
      const part = i === 2 ? (p < 2.3 ? (p - 2) * 0.1 : 0.03 + ((p - 2.3) / 0.7) * 0.97) : p - i
      const to = stops[i] + (stops[i + 1] - stops[i]) * part
      if (x < 0 || calm || Math.abs(to - x) > 160) [x, view] = [to, p]
      else {
        x += (to - x) * 0.09
        view += (p - view) * 0.07
      }
      drive.draw(x, view, calm ? 3 : t / 1000)
    }
    size()
    raf = requestAnimationFrame(frame)

    const start = async () => {
      try {
        if (!document.createElement('canvas').getContext('webgl2')) return
        await loadThree()
        const world = await import('./world')
        await document.fonts.ready
        if (stop.signal.aborted) return
        canvas = document.createElement('canvas')
        holder.append(canvas)
        const d = world.buildDrive(canvas, window.innerWidth < 900, HEART_PATH, locale === 'bn' ? 'আপনার প্লট' : 'Your plot')
        d.size(width, height)
        stops = world.STOPS
        drive = d
        requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('live')))
      } catch (e) {
        console.error('The 3D drive could not start; the plain page stays.', e)
        canvas?.remove()
      }
    }
    void start()
    return () => {
      stop.abort()
      cancelAnimationFrame(raf)
      drive?.destroy()
      canvas?.remove()
      root.classList.remove('live')
      words.forEach((e) => e.style.removeProperty('opacity'))
    }
  }, [locale])
  return null
}
