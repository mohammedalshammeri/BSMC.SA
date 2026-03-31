'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

gsap.registerPlugin(ScrollTrigger)

export default function PhilosophySection() {
  const { t, isRTL } = useLanguage()
  const ph = t.home.philosophy
  const sectionRef = useRef<HTMLElement>(null)
  const line1Ref   = useRef<HTMLDivElement>(null)
  const line2Ref   = useRef<HTMLDivElement>(null)
  const bodyRef    = useRef<HTMLParagraphElement>(null)
  const ctaRef     = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const tl = gsap.timeline({
      scrollTrigger: { trigger: section, start: 'top 70%' },
    })

    tl.fromTo(line1Ref.current,
      { y: 80, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.2, ease: 'power4.out' }
    )
    .fromTo(line2Ref.current,
      { y: 80, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.2, ease: 'power4.out' },
      '-=0.8'
    )
    .fromTo(bodyRef.current,
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out' },
      '-=0.6'
    )

    // Animate the cta text on scroll
    gsap.fromTo(ctaRef.current,
      { opacity: 0, letterSpacing: '0.1em' },
      {
        opacity: 1, letterSpacing: '0.3em', duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: ctaRef.current, start: 'top 80%' },
      }
    )

    return () => { tl.kill() }
  }, [])

  return (
    <section
      ref={sectionRef}
      className="section-padding px-6 md:px-10 overflow-hidden border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto">
        {/* Label */}
        <p className={cn(
          'font-mono text-xs tracking-[0.3em] text-[#63A59F] uppercase mb-16',
          isRTL && 'text-right'
        )}>
          {ph.label}
        </p>

        {/* Big italic lines */}
        <div className={cn('mb-16', isRTL && 'text-right')}>
          <div ref={line1Ref}>
            <p className={cn(
              'font-bold italic leading-none text-white',
              isRTL ? 'font-arabic not-italic' : ''
            )} style={{ fontSize: 'clamp(3rem, 8.5vw, 10rem)', lineHeight: 0.88 }}>
              {ph.line1}
            </p>
          </div>
          <div ref={line2Ref}>
            <p className={cn(
              'font-bold italic leading-none text-[#63A59F]',
              isRTL ? 'font-arabic not-italic' : ''
            )} style={{ fontSize: 'clamp(3rem, 8.5vw, 10rem)', lineHeight: 0.88 }}>
              {ph.line2}
            </p>
          </div>
        </div>

        {/* Body */}
        <div className={cn(
          'grid md:grid-cols-2 gap-12',
          isRTL && 'direction-rtl'
        )}>
          <p
            ref={bodyRef}
            className={cn(
              'text-[#b4b4b4] text-lg leading-relaxed',
              isRTL ? 'font-arabic text-right' : ''
            )}
          >
            {ph.body}
          </p>
        </div>

        {/* Big CTA text */}
        <div className="mt-24 md:mt-32 border-t border-white/10 pt-16">
          <p
            ref={ctaRef}
            className={cn(
              'font-mono font-bold text-white opacity-0 text-center',
              'text-[clamp(0.6rem,2vw,1.1rem)] tracking-widest uppercase'
            )}
          >
            {ph.cta}
          </p>
        </div>
      </div>
    </section>
  )
}
