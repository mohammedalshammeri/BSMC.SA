'use client'

/**
 * LoadingScreen — Lusion-style preloader.
 *
 * Design:
 *  • Full-screen near-black (#060e0c) background
 *  • Top-left: wordmark  /  Top-right: edition label
 *  • Centre: counter 000 → 100 in mono
 *  • Bottom: thin progress bar that fills with the counter
 *  • Out: bar + counter shrink/fade, then whole screen slides up
 *
 * Skipped on repeat visits within the same session (sessionStorage flag).
 */

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

interface Props {
  onComplete: () => void
}

export default function LoadingScreen({ onComplete }: Props) {
  const containerRef  = useRef<HTMLDivElement>(null)
  const barFillRef    = useRef<HTMLDivElement>(null)
  const counterRef    = useRef<HTMLSpanElement>(null)
  const topLeftRef    = useRef<HTMLDivElement>(null)
  const topRightRef   = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    // Skip on repeat visits in the same session
    if (sessionStorage.getItem('bsmc_loaded')) {
      setVisible(false)
      onComplete()
      return
    }

    const ctx = gsap.context(() => {
      // Fade in top labels
      gsap.fromTo(
        [topLeftRef.current, topRightRef.current],
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.12, delay: 0.1 }
      )

      // Count 0 → 100 and fill bar
      const obj = { val: 0 }
      
      // Simulate loading that also listens to potential WebGL load bounds
      gsap.to(obj, {
        val: 100,
        duration: 2.5, // slightly longer for the "cinematic" preload effect Lusion uses
        ease: 'power3.inOut',
        onUpdate() {
          const v = Math.floor(obj.val)
          if (counterRef.current)  counterRef.current.textContent  = String(v).padStart(3, '0')
          if (barFillRef.current)  barFillRef.current.style.width  = `${v}%`
        },
        onComplete() {
          sessionStorage.setItem('bsmc_loaded', '1')

          // Brief hold, then exit
          gsap.delayedCall(0.35, () => {
            // Bar + counter contract to zero
            const exitTl = gsap.timeline({
              onComplete: () => {
                // Whole screen slides up
                gsap.to(containerRef.current, {
                  yPercent: -100,
                  duration: 0.9,
                  ease: 'power4.inOut',
                  onComplete: () => {
                    setVisible(false)
                    onComplete()
                  },
                })
              },
            })

            exitTl
              .to(barFillRef.current,  { width: '100%', duration: 0.15, ease: 'none' })
              .to(counterRef.current,  { opacity: 0, y: -12, duration: 0.35, ease: 'power3.in' }, 0)
              .to([topLeftRef.current, topRightRef.current],
                { opacity: 0, y: -8, duration: 0.3, ease: 'power3.in', stagger: 0.05 }, 0)
          })
        },
      })
    }, containerRef)

    return () => ctx.revert()
  }, [onComplete])

  if (!visible) return null

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100000] will-change-transform overflow-hidden"
      style={{ background: '#060e0c' }}
    >
      {/* ── Top bar ── */}
      <div className="absolute top-0 left-0 right-0 px-8 md:px-12 pt-7 flex items-center justify-between">
        {/* Wordmark */}
        <div ref={topLeftRef} className="flex items-center gap-3 opacity-0">
          {/* Geometric cross mark */}
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
            <rect x="8"  y="0"  width="4" height="20" fill="var(--bsmc-gold)" />
            <rect x="0"  y="8"  width="20" height="4" fill="var(--bsmc-gold)" />
          </svg>
          <span className="font-mono text-xs tracking-[0.35em] text-white uppercase">
            BSMC
          </span>
        </div>

        {/* Edition label */}
        <div ref={topRightRef} className="opacity-0">
          <span className="font-mono text-[10px] tracking-[0.35em] text-white/30 uppercase">
            حلول الأعمال للتسويق
          </span>
        </div>
      </div>

      {/* ── Centre counter ── */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span
          ref={counterRef}
          className="font-mono text-white tabular-nums select-none"
          style={{ fontSize: 'clamp(4rem, 14vw, 16rem)', letterSpacing: '-0.05em', lineHeight: 1 }}
        >
          000
        </span>
      </div>

      {/* ── Bottom progress bar ── */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-white/[0.07]">
        <div
          ref={barFillRef}
          className="h-full bg-[var(--bsmc-gold)] transition-none"
          style={{ width: '0%' }}
        />
      </div>

      {/* ── Bottom label strip ── */}
      <div className="absolute bottom-6 left-8 md:left-12 right-8 md:right-12 flex justify-between items-center">
        <span className="font-mono text-[10px] tracking-[0.4em] text-white/20 uppercase">
          Loading
        </span>
        <span className="font-mono text-[10px] tracking-[0.4em] text-white/20 uppercase">
          bsmc.sa
        </span>
      </div>
    </div>
  )
}
