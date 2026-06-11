'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { gsap } from 'gsap'

export default function PageTransition() {
  const pathname = usePathname()
  const overlayRef = useRef<HTMLDivElement>(null)
  const isFirst = useRef(true)

  useEffect(() => {
    // Don't animate on the very first page load — loading screen handles that
    if (isFirst.current) {
      isFirst.current = false
      return
    }

    const el = overlayRef.current
    if (!el) return

    gsap.killTweensOf(el)

    const tl = gsap.timeline()
    // Curtain sweeps up from bottom
    tl.set(el, { yPercent: 100, autoAlpha: 1 })
    tl.to(el, { yPercent: 0, duration: 0.5, ease: 'power4.inOut' })
    // Pause briefly, then sweep up out
    tl.to(el, { yPercent: -100, duration: 0.55, ease: 'power4.inOut', delay: 0.08 })
    tl.set(el, { autoAlpha: 0 })
  }, [pathname])

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[99990] pointer-events-none invisible"
      style={{ background: '#0a262e', willChange: 'transform' }}
    >
      {/* BSMC ident centered in curtain */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex items-center gap-3">
          <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
            <rect x="11" y="0" width="6" height="28" fill="var(--bsmc-gold)" />
            <rect x="0" y="11" width="28" height="6" fill="var(--bsmc-gold)" />
          </svg>
          <span className="font-mono text-base font-bold tracking-[0.5em] text-white uppercase">BSMC</span>
        </div>
      </div>
    </div>
  )
}
