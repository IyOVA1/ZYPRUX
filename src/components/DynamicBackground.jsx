import { useEffect, useRef } from 'react'

/**
 * Ambient background — continuous slow fluid motion.
 * No cursor tracking. Pink / violet / cyan glows + soft drifting dot grid.
 * Respects prefers-reduced-motion (static center).
 */
export default function DynamicBackground() {
  const layerRef = useRef(null)
  const rafRef = useRef(0)

  useEffect(() => {
    const el = layerRef.current
    if (!el) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const setVars = (x, y) => {
      el.style.setProperty('--mx', String(x))
      el.style.setProperty('--my', String(y))
      el.style.setProperty('--px', String((0.5 - x) * 20))
      el.style.setProperty('--py', String((0.5 - y) * 14))
    }

    // Calm starting point
    setVars(0.48, 0.38)

    if (prefersReduced) return

    // Slow multi-frequency drift — organic, never abrupt
    const tick = (now) => {
      const t = now * 0.00012 // very slow

      // Layered sines for smooth, non-repeating motion
      const x =
        0.5 +
        Math.sin(t) * 0.18 +
        Math.sin(t * 0.41 + 1.2) * 0.1 +
        Math.sin(t * 0.17 + 0.7) * 0.06

      const y =
        0.4 +
        Math.cos(t * 0.73) * 0.14 +
        Math.sin(t * 0.29 + 2.1) * 0.08 +
        Math.cos(t * 0.53 + 0.4) * 0.05

      setVars(x, y)
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  return <div ref={layerRef} className="zyprux-bg-layer" aria-hidden="true" />
}