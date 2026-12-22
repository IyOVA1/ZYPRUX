import { useEffect, useRef } from 'react'

/**
 * Cursor-reactive ambient background.
 * - Smoothly lerps radial pink / violet / cyan glows toward pointer via CSS vars
 * - Inverse-parallax dot grid
 * - Gentle idle drift on mobile / when idle / reduced-motion
 * - pointer-events-none, sits behind all content
 */
export default function DynamicBackground() {
  const layerRef = useRef(null)
  const rafRef = useRef(0)
  const state = useRef({
    mx: 0.5,
    my: 0.4,
    tx: 0.5,
    ty: 0.4,
    idle: true,
    lastMove: 0,
  })

  useEffect(() => {
    const el = layerRef.current
    if (!el) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches

    const setVars = (x, y) => {
      el.style.setProperty('--mx', String(x))
      el.style.setProperty('--my', String(y))
      // inverse parallax for the grid (subtle opposite drift)
      el.style.setProperty('--px', String((0.5 - x) * 24))
      el.style.setProperty('--py', String((0.5 - y) * 18))
    }

    setVars(0.5, 0.4)

    if (prefersReduced) {
      // Static gentle center — no animation
      return
    }

    const onMove = (e) => {
      const rect = document.documentElement.getBoundingClientRect()
      const x = e.clientX / (rect.width || window.innerWidth)
      const y = e.clientY / (rect.height || window.innerHeight)
      state.current.tx = Math.min(1, Math.max(0, x))
      state.current.ty = Math.min(1, Math.max(0, y))
      state.current.idle = false
      state.current.lastMove = performance.now()
    }

    const onLeave = () => {
      state.current.idle = true
    }

    if (!isTouch) {
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('pointerleave', onLeave)
    }

    let t0 = performance.now()
    const tick = (now) => {
      const s = state.current
      const dt = Math.min(32, now - t0) / 16.67
      t0 = now

      // After 2.2s without movement, treat as idle
      if (!s.idle && now - s.lastMove > 2200) s.idle = true

      if (s.idle || isTouch) {
        // Gentle looping drift
        const t = now * 0.00018
        s.tx = 0.5 + Math.sin(t) * 0.22 + Math.sin(t * 0.37) * 0.08
        s.ty = 0.42 + Math.cos(t * 0.85) * 0.16 + Math.sin(t * 0.51) * 0.07
      }

      // Lerp toward target
      const ease = 1 - Math.pow(0.88, dt)
      s.mx += (s.tx - s.mx) * ease
      s.my += (s.ty - s.my) * ease
      setVars(s.mx, s.my)

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafRef.current)
      if (!isTouch) {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerleave', onLeave)
      }
    }
  }, [])

  return (
    <div
      ref={layerRef}
      className="zyprux-bg-layer"
      aria-hidden="true"
    />
  )
}
