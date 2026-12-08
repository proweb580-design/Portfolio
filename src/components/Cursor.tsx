import { useEffect, useRef } from 'react'

const enabled =
  typeof window !== 'undefined' &&
  matchMedia('(pointer: fine)').matches &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches

const TRAIL = 3
const INTERACTIVE = 'a, button, [role="button"], label, select, summary, [data-cursor]'

export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const blob = useRef<HTMLDivElement>(null)
  const trail = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    if (!enabled) return
    const root = document.documentElement
    root.classList.add('has-cursor')

    let mx = -100, my = -100, bx = mx, by = my
    let shown = false, hover = false, raf = 0
    const pts = Array.from({ length: TRAIL }, () => ({ x: mx, y: my }))
    const all = [dot.current, blob.current, ...trail.current]
    const setShown = (v: boolean) => {
      shown = v
      for (const el of all) if (el) el.style.opacity = v ? '' : '0'
    }
    setShown(false)

    const onMove = (e: PointerEvent) => {
      mx = e.clientX
      my = e.clientY
      if (!shown) {
        bx = mx
        by = my
        for (const p of pts) Object.assign(p, { x: mx, y: my })
        setShown(true)
      }
      const h = !!(e.target as Element | null)?.closest?.(INTERACTIVE)
      if (h !== hover) {
        hover = h
        blob.current?.classList.toggle('is-hover', h)
      }
    }
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) setShown(false)
    }

    const tick = () => {
      raf = requestAnimationFrame(tick)
      const d = dot.current, b = blob.current
      if (!d || !b) return
      d.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`

      const dx = mx - bx, dy = my - by
      bx += dx * 0.2
      by += dy * 0.2
      const speed = Math.hypot(dx, dy)
      // stretch along the velocity, keep the area roughly constant
      const s = hover ? 1 : Math.min(1 + speed / 45, 2.4)
      const angle = Math.atan2(dy, dx)
      b.style.transform = `translate3d(${bx}px, ${by}px, 0) translate(-50%, -50%) rotate(${angle}rad) scale(${s}, ${1 / Math.sqrt(s)})`

      let px = bx, py = by
      pts.forEach((p, i) => {
        p.x += (px - p.x) * 0.35
        p.y += (py - p.y) * 0.35
        px = p.x
        py = p.y
        const el = trail.current[i]
        if (!el) return
        el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`
        if (shown) el.style.opacity = String(Math.min(speed / 25, 1) * (1 - i * 0.28))
      })
    }
    raf = requestAnimationFrame(tick)

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('mouseout', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('mouseout', onLeave)
      root.classList.remove('has-cursor')
    }
  }, [])

  if (!enabled) return null
  const base = 'pointer-events-none fixed left-0 top-0 z-[100] rounded-full mix-blend-difference will-change-transform'
  return (
    <div aria-hidden="true">
      {Array.from({ length: TRAIL }, (_, i) => (
        <div
          key={i}
          ref={(el) => {
            trail.current[i] = el
          }}
          className={`${base} bg-white`}
          style={{ width: 7 - i * 1.5, height: 7 - i * 1.5 }}
        />
      ))}
      <div ref={blob} className={`${base} cursor-blob border-white bg-white`} />
      <div ref={dot} className={`${base} size-1.5 bg-white`} />
    </div>
  )
}
