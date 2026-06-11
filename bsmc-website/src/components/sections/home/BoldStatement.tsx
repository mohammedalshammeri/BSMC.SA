'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger)

/**
 * Lusion-style oversized centered statement — single sentence across the screen.
 */
export default function BoldStatement() {
  const { isRTL } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.bs-anim',
        { opacity: 0, y: 60 },
        { opacity: 1, y: 0, duration: 1.1, stagger: 0.15, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 78%' } }
      )
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative overflow-hidden bg-white"
      style={{ paddingTop: 'clamp(2rem, 4vw, 4rem)', paddingBottom: 'clamp(8rem, 12vw, 12rem)' }}
    >
      {/* ambient glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-[40rem] w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--bsmc-gold)]/[0.06] blur-[120px]" />

      <div
        className="relative z-10 mx-auto flex flex-col items-center text-center"
        style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)', marginLeft: 'auto', marginRight: 'auto' }}
      >
        {/* Kicker */}
        <div className="bs-anim mb-7 flex w-full flex-col items-center justify-center gap-3 md:mb-9">
          <p className={cn(
            'm-0 text-center text-2xl font-black uppercase tracking-[0.32em] text-[var(--bsmc-modern-teal)] md:text-4xl',
            isRTL && 'font-arabic text-3xl tracking-normal md:text-5xl'
          )}>
            {isRTL ? 'أفكار جريئة، تصبح واقعًا' : 'Bold Ideas, Brought to Life'}
          </p>
          <span className="block h-px w-44 max-w-[58vw] bg-[var(--bsmc-modern-teal)]/45" />
        </div>

        {/* H2 — massive, centered, single statement */}
        <h2 className={cn(
          'bs-anim w-full max-w-full font-black leading-[1.08] text-[var(--bsmc-deep-teal)] text-[clamp(2.4rem,6.5vw,6.75rem)]',
          isRTL ? 'font-arabic' : 'tracking-[-0.045em]'
        )}>
          {isRTL ? (
            <>
              نمزج بين <span className="text-[var(--bsmc-modern-teal)]">التصميم</span>،{' '}
              <span className="text-[var(--bsmc-modern-teal)]">التقنية</span>،{' '}
              <span className="text-[var(--bsmc-modern-teal)]">والإنتاج</span>{' '}
              لنصنع <span className="text-gradient-gold">تجارب لا تُنسى</span>
            </>
          ) : (
            <>
              We blend <span className="text-[var(--bsmc-modern-teal)]">design</span>,{' '}
              <span className="text-[var(--bsmc-modern-teal)]">tech</span> &amp;{' '}
              <span className="text-[var(--bsmc-modern-teal)]">production</span>{' '}
              into <span className="text-gradient-gold">unforgettable experiences</span>
            </>
          )}
        </h2>

        {/* Body + CTA — centered */}
        <p className={cn(
          'bs-anim mt-7 max-w-4xl text-xl font-semibold leading-relaxed text-[var(--bsmc-charcoal)]/85 md:text-2xl lg:text-3xl',
          isRTL && 'font-arabic font-black leading-loose'
        )}>
          {isRTL
            ? 'من إطلاق علامة تجارية إلى بناء عوالم رقمية متكاملة، نصمّم كل مشروع ليجذب الانتباه ويدعو للتفاعل'
            : 'From a brand launch to a fully immersive digital world, every project is designed to capture attention and invite interaction'}
        </p>

        <Link
          href="/about"
          className="bs-anim mt-10 inline-flex min-h-14 min-w-48 items-center justify-center gap-3 rounded-full border border-[var(--bsmc-deep-teal)] bg-[var(--bsmc-deep-teal)] px-9 py-4 text-base font-black text-white shadow-[0_18px_45px_-24px_rgba(13,58,71,0.75)] transition-all hover:-translate-y-0.5 hover:bg-[var(--bsmc-charcoal)] hover:shadow-[0_22px_55px_-24px_rgba(13,58,71,0.9)] md:min-w-56 md:px-11 md:text-lg"
        >
          {isRTL ? 'منهجيتنا' : 'Our Approach'}
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/12">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            style={{ transform: isRTL ? 'rotate(180deg)' : 'none' }}>
            <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
          </svg>
          </span>
        </Link>
      </div>
    </section>
  )
}
