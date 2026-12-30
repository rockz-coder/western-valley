'use client'

import React, { useEffect, useRef, useState } from 'react'

import { num } from '@/i18n'
import { useLocale, useT } from '@/i18n/client'

import { choose, onChoice, onTool, runTool } from './events'
import { DUPLEX, SIZES } from './plan'
import { loadThree } from './three'
import type { TownApi } from './world'

/** Things a visitor can click: a drag never starts on them. */
const BUSY = 'a, button, input, select, label, .st-panel, .st-dock'

/**
 * Western Valley: the 3D town stays behind the words; scrolling flies the camera to the places of
 * the sections (data-view = number of the shot in world.js). Drag = turn the town, click = choose
 * the plot under the mouse. A chosen size is always shown: the camera flies to those plots.
 */
export const Scene: React.FC<{ children?: React.ReactNode; places: string[] }> = ({
  children,
  places,
}) => {
  const t = useT()
  const locale = useLocale()
  const ref = useRef<HTMLDivElement>(null)
  const [evening, setEvening] = useState(false)
  const [near, setNear] = useState(false)
  const [at, setAt] = useState(0)
  const [tip, setTip] = useState(0)

  useEffect(() => {
    const box = ref.current
    const root = box?.closest<HTMLElement>('.st-town')
    if (!box || !root) return
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
    const stop = new AbortController()
    const { signal } = stop
    const parts = [...root.querySelectorAll<HTMLElement>('[data-view]')]
    const label = box.querySelector<HTMLElement>('.st-tip')
    const pins = [...box.querySelectorAll<HTMLElement>('[data-at]')].map((el) => ({
      el,
      at: (el.dataset.at || '').split(',').map(Number) as [number, number, number],
      view: Number(el.dataset.in),
    }))
    let world: TownApi | null = null
    let canvas: HTMLCanvasElement | null = null
    let stops: { y: number; v: number }[] = []
    let height = 1
    let width = 0
    let seen = true
    let close = false // the camera is at a chosen size or plot
    let kind = 0
    let away = false // scrolled on while a size was chosen: coming back shows it again

    const measure = () => {
      height = window.innerHeight
      const s = window.scrollY
      stops = parts.flatMap((p, i) => {
        const r = p.getBoundingClientRect()
        const v = Number(p.dataset.view)
        const a = i === 0 ? -1e9 : r.top + s - height * 0.3
        // the first picture stays until the size finder has left the screen
        return [
          { y: a, v },
          { y: Math.max(a, r.bottom + s - height * (i === 0 ? 0.34 : 0.8)), v },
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
    const leave = () => {
      close = false
      setNear(false)
      root.classList.remove('near')
    }

    let raf = 0
    let before = 0
    let v = -1
    let place = 0
    let slow = 0
    let frames = 0
    let quality = 1
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const gone = Math.min(1, Math.max(0, window.scrollY / (height * 0.62)))
      root.style.setProperty('--gone', gone.toFixed(3))
      root.classList.toggle('left', gone > 0.96)
      if (document.hidden || !seen || !world) {
        before = now
        return
      }
      const real = (now - before) / 1000
      const dt = Math.min(0.06, real)
      before = now
      const go = placeAt(window.scrollY)
      if (go > 0.02 && close) {
        leave()
        world.whole()
        away = true
      } else if (go <= 0.02 && away) {
        away = false
        if (kind) {
          world.pick(kind)
          close = true
          setNear(true)
          root.classList.add('near')
        }
      }
      v = v < 0 || calm ? go : v + (go - v) * (1 - Math.exp(-dt * 4.2))
      world.draw({ time: now / 1000, dt, v })
      if (Math.round(go) !== place) {
        place = Math.round(go)
        setAt(place)
      }
      for (const { el, at, view } of pins) {
        const p = !close && Math.abs(v - view) < 0.3 ? world.screen(...at) : null
        const ok =
          !!p && p[0] > 20 && p[0] < window.innerWidth - 150 && p[1] > 110 && p[1] < height - 150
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
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting), { rootMargin: '80px' })
    io.observe(root)
    window.addEventListener('resize', resized, { signal })

    /* mouse and finger: drag turns the town, a click without moving chooses the plot */
    const inTown = (e: Event) => !(e.target as Element).closest?.(BUSY)
    const point = (e: PointerEvent): [number, number] => [
      (e.clientX / window.innerWidth) * 2 - 1,
      (e.clientY / (canvas?.clientHeight || window.innerHeight)) * 2 - 1,
    ]
    const free = () => window.scrollY < height * 0.5
    let drag: { x: number; y: number; moved: number; id: number } | null = null
    let found: ReturnType<TownApi['plot']> = null
    let last = 0
    const showTip = (e: PointerEvent | null) => {
      found = e && world ? world.plot(...point(e)) : null
      const k = found && (found.kind <= 6 || found.kind === DUPLEX) ? found.kind : 0
      world?.hover(k && found ? found.at : null)
      setTip(k)
      if (e && label) label.style.transform = `translate(${e.clientX}px,${e.clientY}px)`
    }
    root.addEventListener(
      'pointerdown',
      (e) => {
        if (!inTown(e) || e.button) return
        // no text is marked while the town turns
        if (e.pointerType === 'mouse') e.preventDefault()
        window.getSelection()?.removeAllRanges()
        drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId }
      },
      { signal },
    )
    window.addEventListener(
      'pointermove',
      (e) => {
        if (drag && e.pointerId === drag.id) {
          const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y]
          drag.moved += Math.abs(dx) + Math.abs(dy)
          if (drag.moved > 6) {
            world?.turn(
              (dx / window.innerWidth) * -130,
              e.pointerType === 'mouse' ? (dy / window.innerHeight) * 70 : 0,
            )
            root.classList.add('turned', 'drag')
            showTip(null)
          }
          drag.x = e.clientX
          drag.y = e.clientY
        }
        if (e.pointerType !== 'mouse') return
        const on = !drag && inTown(e) && root.contains(e.target as Node)
        world?.pointer(
          (e.clientX / window.innerWidth) * 2 - 1,
          (e.clientY / window.innerHeight) * 2 - 1,
          on,
        )
        if (drag || e.timeStamp - last < 40) return
        last = e.timeStamp
        showTip(on && free() ? e : null)
      },
      { signal, passive: true },
    )
    window.addEventListener(
      'pointerup',
      (e) => {
        if (drag && drag.moved <= 6 && free()) {
          showTip(e)
          const p = found
          if (p && (p.kind <= 6 || p.kind === DUPLEX)) choose({ kind: p.kind, plot: p.at })
          if (e.pointerType !== 'mouse') showTip(null)
        }
        drag = null
        root.classList.remove('drag')
      },
      { signal },
    )
    for (const n of ['pointercancel', 'blur'])
      window.addEventListener(
        n,
        () => {
          drag = null
          root.classList.remove('drag')
        },
        { signal },
      )
    let from = window.scrollY
    window.addEventListener(
      'scroll',
      () => {
        setTip(0)
        if (Math.abs(window.scrollY - from) < height * 0.3) return
        from = window.scrollY
        world?.home()
      },
      { signal, passive: true },
    )

    const show = () => {
      // when the page is scrolled a little, go back up, so the chosen plots are really seen
      if (window.scrollY > height * 0.06)
        root.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
    }
    const offs = [
      onChoice((c) => {
        kind = c.kind
        away = false
        world?.pick(c.kind, c.plot)
        close = !!c.kind
        setNear(close)
        root.classList.toggle('near', close)
        if (close) show()
      }),
      onTool((what) => {
        if (what === 'in' || what === 'out') world?.zoom(what === 'in' ? 0.72 : 1.39)
        else if (what === 'whole') {
          leave()
          kind = 0
          away = false
          world?.pick(0)
          world?.whole()
        } else {
          setEvening(what === 'evening')
          world?.evening(what === 'evening')
          root.classList.toggle('dusk', what === 'evening')
        }
      }),
    ]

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
      ])
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- three.js comes from the CDN, without types
      const load = new (window as any).THREE.TextureLoader()
      const [ground, far] = await Promise.all(
        ['ground', 'far'].map((n) => load.loadAsync(`/model/${n}.webp`)),
      )
      if (signal.aborted) return
      canvas = document.createElement('canvas')
      canvas.setAttribute('aria-hidden', 'true')
      box.prepend(canvas)
      world = World(canvas, { small: window.innerWidth < 760, calm, town, ground, far })
      if (kind) world.pick(kind)
      canvas.addEventListener('webglcontextlost', () => {
        world = null
        canvas?.remove()
        root.classList.remove('live')
      })
      root.classList.add('live')
    }
    raf = requestAnimationFrame(frame)
    start().catch((e) => {
      if (signal.aborted) return
      canvas?.remove()
      world = null
      console.info('The 3D town is not shown, the picture stays:', e.message)
    })

    return () => {
      stop.abort()
      offs.forEach((off) => off())
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      world?.destroy()
      canvas?.remove()
      root.classList.remove('live', 'near', 'dusk')
    }
  }, [])

  const size = SIZES.find((s) => s.kind === tip)
  const n = (v: number) => num(v, locale)
  return (
    <div className="st-stage" ref={ref}>
      <div aria-hidden="true">{children}</div>
      <div aria-hidden="true" className={`st-tip${tip ? ' on' : ''}`}>
        <span>
          {size && (
            <>
              <b>
                {n(size.katha)} {t('katha', 'কাঠা')}
              </b>
              {n(size.long)} × {n(size.wide)} {t('ft', 'ফুট')}
            </>
          )}
          {tip === DUPLEX && (
            <>
              <b>{t('5 katha', '৫ কাঠা')}</b>
              {t('duplex zone', 'ডুপ্লেক্স জোন')}
            </>
          )}
        </span>
      </div>
      <div className="st-tools">
        <button
          aria-label={
            evening ? t('Show the day', 'দিনের আলো') : t('Show the evening', 'সন্ধ্যার আলো')
          }
          aria-pressed={evening}
          className="st-sun"
          onClick={() => runTool(evening ? 'day' : 'evening')}
          type="button"
        >
          <i />
          <span>{evening ? t('Evening', 'সন্ধ্যা') : t('Day', 'দিন')}</span>
        </button>
        <div>
          <button aria-label={t('Closer', 'কাছে')} onClick={() => runTool('in')} type="button">
            +
          </button>
          <button
            aria-label={t('Further away', 'দূরে')}
            onClick={() => runTool('out')}
            type="button"
          >
            −
          </button>
        </div>
        {near && (
          <button className="st-all" onClick={() => runTool('whole')} type="button">
            {t('Whole town', 'পুরো শহর')}
          </button>
        )}
      </div>
      {places.length > 0 && (
        <ol
          aria-label={t('Places in the town', 'শহরের জায়গাগুলো')}
          className={`st-rail${at ? ' on' : ''}`}
        >
          {places.map((p, i) => (
            <li key={p}>
              <button
                aria-current={at === i + 1 ? 'step' : undefined}
                onClick={() =>
                  ref.current
                    ?.closest('.st-town')
                    ?.querySelectorAll('.st-stop')
                    [i]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                }
                type="button"
              >
                {p}
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
