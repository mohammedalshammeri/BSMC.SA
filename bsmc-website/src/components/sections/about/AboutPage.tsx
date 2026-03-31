'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import MagneticButton from '@/components/ui/MagneticButton'

gsap.registerPlugin(ScrollTrigger)

export default function AboutPage() {
  const { t, isRTL } = useLanguage()
  const a = t.about
  const heroRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const targets = heroRef.current?.querySelectorAll('.hero-animate')
    if (!targets?.length) return
    gsap.fromTo(targets,
      { y: 80, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.2, ease: 'power4.out', stagger: 0.12, delay: 0.2 }
    )
  }, [])

  return (
    <>
      {/* Hero */}
      <section className="min-h-screen flex flex-col justify-end pb-24 px-6 md:px-10 pt-32">
        <div ref={heroRef} className={cn('max-w-7xl', isRTL && 'text-right mr-auto')}>
          <p className="hero-animate font-mono text-xs tracking-[0.3em] text-[#63A59F] uppercase mb-8">
            {a.hero.label}
          </p>
          <h1 className={cn(
            'hero-animate font-bold leading-[0.9] text-white mb-8',
            'text-[clamp(4rem,12vw,12rem)]',
            isRTL ? 'font-arabic' : ''
          )}>
            {a.hero.headline}
          </h1>
          <p className={cn(
            'hero-animate text-[#b4b4b4] text-xl max-w-xl',
            isRTL ? 'font-arabic' : ''
          )}>
            {a.hero.sub}
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="section-padding px-6 md:px-10 border-t border-white/5">
        <div className={cn(
          'max-w-7xl mx-auto grid md:grid-cols-2 gap-12 md:gap-24',
          isRTL && 'direction-rtl'
        )}>
          <div className={isRTL ? 'text-right' : ''}>
            <p className="font-mono text-xs tracking-[0.3em] text-[#63A59F] uppercase mb-8">
              {a.story.label}
            </p>
            <h2 className={cn(
              'text-white font-bold leading-tight text-3xl md:text-5xl',
              isRTL ? 'font-arabic' : ''
            )}>
              {a.story.heading}
            </h2>
          </div>
          <div className={cn('flex flex-col gap-6', isRTL && 'text-right')}>
            {a.story.body.map((para, i) => (
              <p key={i} className={cn('text-[#b4b4b4] leading-relaxed text-lg', isRTL ? 'font-arabic' : '')}>
                {para}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-padding px-6 md:px-10 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <p className={cn('font-mono text-xs tracking-[0.3em] text-[#63A59F] uppercase mb-12', isRTL && 'text-right')}>
            {a.values.label}
          </p>
          <div className="grid md:grid-cols-2 gap-px bg-white/5">
            {a.values.items.map((item, i) => (
              <div key={i} className={cn('bg-[#103D47] p-10', isRTL && 'text-right')}>
                <p className="font-mono text-[#63A59F] text-xs tracking-widest mb-4">
                  0{i + 1}
                </p>
                <h3 className={cn('text-white font-bold text-2xl mb-4', isRTL ? 'font-arabic' : '')}>
                  {item.title}
                </h3>
                <p className={cn('text-[#b4b4b4] leading-relaxed', isRTL ? 'font-arabic' : '')}>
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="section-padding px-6 md:px-10 border-t border-white/5">
        <div className={cn('max-w-7xl mx-auto grid md:grid-cols-2 gap-12', isRTL && 'direction-rtl')}>
          <div className={cn('border border-white/10 p-10', isRTL && 'text-right')}>
            <p className="font-mono text-xs tracking-[0.3em] text-[#63A59F] uppercase mb-6">
              {isRTL ? 'الرؤية' : 'Vision'}
            </p>
            <p className={cn('text-white text-xl leading-relaxed', isRTL ? 'font-arabic' : '')}>
              {a.mission.vision}
            </p>
          </div>
          <div className={cn('border border-white/10 p-10', isRTL && 'text-right')}>
            <p className="font-mono text-xs tracking-[0.3em] text-[#63A59F] uppercase mb-6">
              {isRTL ? 'الرسالة' : 'Mission'}
            </p>
            <p className={cn('text-white text-xl leading-relaxed', isRTL ? 'font-arabic' : '')}>
              {a.mission.mission}
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding px-6 md:px-10 text-center border-t border-white/5">
        <p className={cn('text-white font-bold text-4xl md:text-6xl mb-8', isRTL ? 'font-arabic' : '')}>
          {isRTL ? 'هل أنت جاهز للعمل معنا؟' : 'Ready to work with us?'}
        </p>
        <MagneticButton>
          <Link
            href="/contact"
            className="inline-flex items-center gap-3 px-10 py-5 rounded-full bg-[#63A59F] text-[#103D47] font-mono font-bold text-sm tracking-widest uppercase hover:bg-white transition-colors duration-300"
          >
            {t.nav.cta}
          </Link>
        </MagneticButton>
      </section>
    </>
  )
}
