'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import Link from 'next/link'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

export default function HeroSection() {
  const { isRTL } = useLanguage()
  const contentRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.hero-anim', 
        { y: 40, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 1.2, stagger: 0.15, ease: 'power3.out', delay: 0.2 }
      )
      gsap.fromTo(imageRef.current,
        { scale: 1.05, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.8, ease: 'power2.out', delay: 0.4 }
      )
    }, contentRef)
    return () => ctx.revert()
  }, [])

  return (
    <section className="relative w-full min-h-screen flex items-center justify-center pt-24 px-6 md:px-12 overflow-hidden bg-bg text-text-main z-10 pointer-events-auto">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-brand-accent/5 rounded-full blur-[120px] pointer-events-none" />

      <div ref={contentRef} className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16 z-20">
        
        <div className={cn("flex-1 flex flex-col justify-center", isRTL && "items-end text-right")}>
          <div className="hero-anim inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface border border-white/5 mb-8 w-fit">
            <span className="w-2 h-2 rounded-full bg-brand-accent animate-[pulse_2s_ease-in-out_infinite] shadow-[0_0_10px_var(--color-brand-accent)]" />
            <span className="text-xs font-mono uppercase tracking-widest text-text-muted">
              {isRTL ? 'إعادة صياغة المستقبل' : 'Shaping the Future'}
            </span>
          </div>

          <h1 className="hero-anim text-5xl md:text-7xl lg:text-[5.5rem] font-bold tracking-tight leading-[1.1] mb-6">
            {isRTL ? 'حلول أعمال' : 'Business Solutions'} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-brand-accent">
              {isRTL ? 'متكاملة ومبتكرة.' : 'Marketing & Tech.'}
            </span>
          </h1>

          <p className="hero-anim text-lg md:text-xl text-text-muted max-w-xl mb-10 leading-relaxed font-light">
            {isRTL 
              ? 'نحن في BSMC ندمج بين أحدث التقنيات، استراتيجيات التسويق الفعالة، وتنظيم الفعاليات لخلق تجارب استثنائية ونمو مستدام لعملك.'
              : 'At BSMC, we merge cutting-edge technology, effective marketing strategies, and world-class event management to build exceptional experiences and sustainable growth.'}
          </p>

          <div className={cn("hero-anim flex flex-col sm:flex-row items-center gap-4 w-full", isRTL && "sm:flex-row-reverse")}>
            <Link 
              href="/contact" 
              className="w-full sm:w-auto px-8 py-4 bg-[#63A59F] text-black font-bold rounded-2xl hover:bg-[#7ABFB9] hover:shadow-[0_0_30px_rgba(99,165,159,0.3)] transition-all duration-300 text-center"
            >
              {isRTL ? 'ابدأ مشروعك الآن' : 'Start Your Project'}
            </Link>
            <Link 
              href="/services" 
              className="w-full sm:w-auto px-8 py-4 border border-white/15 text-white/70 font-mono text-sm rounded-2xl hover:border-[#63A59F]/40 hover:text-white transition-all duration-300 text-center"
            >
              {isRTL ? 'استكشف خدماتنا' : 'Explore Services'}
            </Link>
          </div>
        </div>

        <div ref={imageRef} className="flex-1 w-full relative aspect-square max-h-[600px] rounded-3xl overflow-hidden border border-white/10 bg-surface flex items-center justify-center group shadow-2xl">
           <div className="absolute inset-0 bg-gradient-to-tr from-brand-accent/10 to-transparent mix-blend-overlay" />
           <div className="relative z-10 flex flex-col items-center justify-center">
               <div className="w-48 h-48 border-[0.5px] border-brand-accent/40 rounded-full animate-[spin_20s_linear_infinite] absolute" />
               <div className="w-32 h-32 border border-white/20 rounded-full animate-[spin_15s_linear_infinite_reverse] absolute" />
               <h2 className="font-mono text-3xl font-bold tracking-widest text-white mix-blend-difference">BSMC</h2>
           </div>
        </div>
      </div>
    </section>
  )
}