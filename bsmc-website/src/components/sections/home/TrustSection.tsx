'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

gsap.registerPlugin(ScrollTrigger)

function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const triggered = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      onEnter: () => {
        if (triggered.current) return
        triggered.current = true
        const obj = { val: 0 }
        gsap.to(obj, {
          val: target,
          duration: 2,
          ease: 'power3.out',
          onUpdate: () => setCount(Math.round(obj.val)),
        })
      },
    })
  }, [target])

  return <span ref={ref}>{count}{suffix}</span>
}

// Client logo placeholder
const clientLogos = [
  { name: 'Client 1', abbr: 'CL1' },
  { name: 'Client 2', abbr: 'CL2' },
  { name: 'Client 3', abbr: 'CL3' },
  { name: 'Client 4', abbr: 'CL4' },
  { name: 'Client 5', abbr: 'CL5' },
  { name: 'Client 6', abbr: 'CL6' },
]

export default function TrustSection() {
  const { t, isRTL } = useLanguage()
  const tr = t.home.trust
  const sectionRef  = useRef<HTMLElement>(null)
  const marqueeRef  = useRef<HTMLDivElement>(null)
  const metricsRef  = useRef<HTMLDivElement>(null)

  // Marquee animation
  useEffect(() => {
    const track = marqueeRef.current
    if (!track) return
    const tween = gsap.to(track, {
      xPercent: -50,
      duration: 20,
      ease: 'none',
      repeat: -1,
    })
    return () => { tween.kill() }
  }, [])

  // Metrics reveal
  useEffect(() => {
    const kids = metricsRef.current ? Array.from(metricsRef.current.children) : []
    if (!kids.length) return
    gsap.fromTo(kids,
      { y: 40, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.15,
        scrollTrigger: { trigger: metricsRef.current, start: 'top 80%' },
      }
    )
  }, [])

  return (
    <section ref={sectionRef} className="section-padding overflow-hidden border-t border-white/[0.06]">

      {/* Label */}
      <div className={cn('px-6 md:px-10 mb-20', isRTL && 'text-right')}>
        <p className="font-mono text-[10px] tracking-[0.4em] text-[#63A59F] uppercase">
          {tr.label}
        </p>
      </div>

      {/* Metrics — open numbers, no background boxes */}
      <div
        ref={metricsRef}
        className="px-6 md:px-10 grid grid-cols-2 md:grid-cols-4 border-t border-white/[0.07]"
      >
        {tr.metrics.map((metric, idx) => {
          const numericPart = parseInt(metric.value.replace(/\D/g, ''), 10)
          const suffix = metric.value.replace(/[0-9٠-٩]/g, '')
          return (
            <div
              key={metric.label}
              className={cn(
                'py-14 md:py-20 border-b border-white/[0.07]',
                idx < 3 && 'md:border-r md:border-white/[0.07]',
                idx % 2 === 0 && 'border-r border-white/[0.07] md:border-r-0',
                idx % 2 === 0 && idx < 3 && 'md:border-r md:border-white/[0.07]',
                isRTL ? 'text-right px-6' : 'px-6',
              )}
            >
              <p
                className="font-bold text-white leading-none tabular-nums"
                style={{
                  fontSize: 'clamp(3.5rem, 8vw, 9rem)',
                  fontFamily: 'var(--font-geist-mono), monospace',
                  letterSpacing: '-0.05em',
                }}
              >
                <AnimatedCounter target={numericPart} suffix={suffix} />
              </p>
              <p className={cn(
                'font-mono text-[10px] tracking-[0.3em] text-white/30 uppercase mt-4',
                isRTL ? 'font-arabic text-sm not-uppercase tracking-normal' : '',
              )}>
                {metric.label}
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
