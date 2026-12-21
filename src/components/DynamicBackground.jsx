import { useEffect, useRef } from 'react';

export default function DynamicBackground() {
  const layerRef = useRef(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let targetX = 0.5;
    let targetY = 0.4;
    let currentX = 0.5;
    let currentY = 0.4;
    let lastMove = performance.now();
    let rafId = 0;

    const onPointerMove = (e) => {
      targetX = e.clientX / Math.max(window.innerWidth, 1);
      targetY = e.clientY / Math.max(window.innerHeight, 1);
      lastMove = performance.now();
    };

    const tick = (now) => {
      const idle = now - lastMove > 1800;
      if (idle) {
        const t = now * 0.00035;
        targetX = 0.5 + Math.cos(t) * 0.24;
        targetY = 0.45 + Math.sin(t * 1.3) * 0.18;
      }

      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;

      el.style.setProperty('--mx', `${(currentX * 100).toFixed(2)}%`);
      el.style.setProperty('--my', `${(currentY * 100).toFixed(2)}%`);
      el.style.setProperty('--px', `${((0.5 - currentX) * 18).toFixed(1)}px`);
      el.style.setProperty('--py', `${((0.5 - currentY) * 18).toFixed(1)}px`);

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="zyprux-bg-layer pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    />
  );
}