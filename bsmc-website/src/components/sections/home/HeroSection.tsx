'use client'

import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useRef, useEffect, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'
import { setHeroSceneScrollProgress } from './heroSceneState'
import { ParticleTextEffect } from '@/components/ui/particle-text-effect'

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger)

const HeroSceneCanvas = dynamic(() => import('./HeroSceneCanvas'), {
  ssr: false,
  loading: () => null,
})

const HERO_PARTICLE_WORDS = {
  ar: ['BSMC', 'تقنية', 'تسويق', 'فعاليات'],
  en: ['BSMC', 'Tech', 'Marketing', 'Events'],
} as const

/* ══════════════════════════════════════════════════════
 *  MAIN HERO
 * ══════════════════════════════════════════════════════ */
export default function HeroSection() {
  const { isRTL } = useLanguage()
  const sectionRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [lightScene, setLightScene] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)')
    const updateSceneMode = () => setLightScene(mq.matches)
    updateSceneMode()
    mq.addEventListener('change', updateSceneMode)
    setReady(true)
    return () => mq.removeEventListener('change', updateSceneMode)
  }, [])

  useEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.fromTo('.hero-tag',   { opacity: 0, y: -10 }, { opacity: 1, duration: 0.7 }, 0.4)
        .fromTo('.hero-line',  { opacity: 0, y: 48  }, { opacity: 1, y: 0, duration: 1.05, stagger: 0.13 }, 0.55)
        .fromTo('.hero-sub',   { opacity: 0, y: 16  }, { opacity: 1, y: 0, duration: 0.75 }, 0.9)
        .fromTo('.hero-btn',   { opacity: 0, y: 14  }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 }, 1.05)
        .fromTo('.hero-pills', { opacity: 0, y: 10  }, { opacity: 1, y: 0, duration: 0.55 }, 1.2)

      // Feed scroll progress into 3D scene via shared module-level state
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (self) => { setHeroSceneScrollProgress(self.progress) },
        onLeaveBack: () => { setHeroSceneScrollProgress(0) },
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [ready])

  return (
    <section
      ref={sectionRef}
      className="bsmc-dark-bg relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden pb-12 md:pb-20"
    >
      {/* ── 3D Canvas (full-bleed background) ── */}
      {ready && !lightScene && (
        <div className="pointer-events-none absolute inset-0 z-0">
          <HeroSceneCanvas />
        </div>
      )}

      {ready && lightScene && (
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div className="absolute left-1/2 top-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
          <div className="absolute left-1/2 top-1/2 h-[18rem] w-[18rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--bsmc-modern-teal)]/25" />
          <div className="absolute left-1/2 top-1/2 h-[9rem] w-[9rem] -translate-x-1/2 -translate-y-1/2 rounded-[2rem] border border-white/15 bg-white/5 backdrop-blur-md" />
          <div className="absolute right-8 top-40 h-24 w-24 rounded-full bg-[var(--bsmc-modern-teal)]/20 blur-3xl" />
          <div className="absolute bottom-36 left-8 h-28 w-28 rounded-full bg-[var(--bsmc-gold)]/10 blur-3xl" />
        </div>
      )}

      {/* Dark vignette — text readability */}
      <div className="pointer-events-none absolute inset-0 z-[1]"
        style={{ background: 'radial-gradient(ellipse 70% 80% at 50% 50%, transparent 18%, rgba(6,42,52,0.52) 64%, #071B22 100%)' }} />

      {/* Centered radial mask for content */}
      <div className="pointer-events-none absolute inset-0 z-[1]"
        style={{ background: 'radial-gradient(ellipse 55% 60% at 50% 60%, rgba(6,42,52,0.55) 0%, transparent 70%)' }} />

      {/* Grid lines */}
      <div className="pointer-events-none absolute inset-0 z-[1] grid grid-cols-6 md:grid-cols-12 px-6 md:px-10">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className={cn('h-full border-r border-white/[0.03]', i >= 6 && 'hidden md:block')} />
        ))}
      </div>

      {/* Particle words — full-screen backdrop */}
      {ready && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-[100svh] w-full">
          <ParticleTextEffect
            key={isRTL ? 'ar' : 'en'}
            variant="background"
            words={isRTL ? HERO_PARTICLE_WORDS.ar : HERO_PARTICLE_WORDS.en}
          />
        </div>
      )}

      {/* ── CONTENT ── centered, Lusion-style ── */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-6 md:px-10 pt-32 pb-8 md:pt-36 md:pb-10 -translate-y-24 md:-translate-y-44 lg:-translate-y-56">
        <div className="flex flex-col items-center text-center mx-auto max-w-4xl">

          {/* Badge */}
          <div className="hero-tag relative z-20 mb-6 inline-flex max-w-full items-center gap-2 rounded-full border border-white/25 bg-white/14 px-4 py-2 shadow-[0_14px_40px_rgba(4,14,18,0.18)] backdrop-blur-xl md:mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--bsmc-gold)] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--bsmc-gold)]"></span>
            </span>
            <span className="relative text-white/90">
              {isRTL
                ? <span dir="rtl" className="font-arabic text-[11px] font-medium tracking-normal md:text-sm">ريادة الأعمال لعام 2026 وما بعده</span>
                : <span className="text-xs md:text-sm tracking-widest uppercase font-medium">Enterprise Leadership 2026</span>}
            </span>
          </div>

          {/* Headline + copy */}
          <div className="relative w-full">
            {/* H1 — single-line with separators */}
            <h1 className={cn('relative z-10 mb-6 md:mb-8 overflow-visible flex flex-col items-center gap-2 md:gap-3 pt-1 md:pt-2')}>
            {isRTL ? (
              <>
                <span dir="rtl" className="hero-line flex flex-wrap items-center justify-center gap-x-4 md:gap-x-6 font-arabic font-black leading-[1.05] text-[clamp(2rem,6vw,5.5rem)] text-center whitespace-nowrap">
                  <span className="text-white">تقنية</span>
                  <span className="text-[var(--bsmc-gold)]/55 font-light text-[0.7em]">|</span>
                  <span className="text-white">تسويق</span>
                  <span className="text-[var(--bsmc-gold)]/55 font-light text-[0.7em]">|</span>
                  <span className="text-gradient-gold">فعاليات</span>
                </span>
                <span dir="rtl" className="hero-line block pt-3 md:pt-4 font-arabic font-black text-white/85 leading-[1.15] text-[clamp(1.4rem,3vw,2.6rem)] text-center">
                  منظومة واحدة، قوّة استثنائية
                </span>
              </>
            ) : (
              <>
                <span className="hero-line flex flex-wrap items-center justify-center gap-x-4 md:gap-x-6 font-sans font-black tracking-[-0.04em] leading-[1.02] text-[clamp(2.4rem,7vw,6rem)] text-center whitespace-nowrap">
                  <span className="text-white">Tech</span>
                  <span className="text-[var(--bsmc-gold)]/55 font-light text-[0.7em]">|</span>
                  <span className="text-white">Marketing</span>
                  <span className="text-[var(--bsmc-gold)]/55 font-light text-[0.7em]">|</span>
                  <span className="text-gradient-gold">Events</span>
                </span>
                <span className="hero-line block pt-3 md:pt-4 font-sans font-black text-white/85 tracking-[-0.02em] leading-[1.15] text-[clamp(1.4rem,3vw,2.6rem)] text-center">
                  One ecosystem, singular force
                </span>
              </>
            )}
          </h1>

          {/* Body */}
          <p className={cn(
            'hero-sub relative z-10 max-w-[72rem] text-white/85 leading-relaxed text-center lg:whitespace-nowrap',
            isRTL ? 'font-arabic text-base md:text-lg md:leading-loose' : 'text-base md:text-lg tracking-wide md:leading-relaxed'
          )}>
            {isRTL
              ? 'نحن في BSMC نُدير التقنية، التسويق، والفعاليات تحت سقف واحد — لنرتقي بعلامتك التجارية من فكرة إلى تجربة لا تُنسى.'
              : 'BSMC operates Technology, Marketing, and Events under one roof — turning your brand from an idea into an unforgettable experience.'}
          </p>
          </div>

          {/* CTAs — centered with proper gap */}
          <div className="mt-10 md:mt-12 flex flex-col gap-4 w-full sm:flex-row sm:w-auto sm:gap-6 justify-center items-center">
            <Link href="/contact" className="hero-btn btn-primary w-full sm:w-auto justify-center !rounded-full py-3.5 px-10 text-sm md:text-base font-bold transition-transform hover:scale-[1.03]">
              {isRTL ? 'لنتحدث' : "Let's Talk"}
            </Link>
            <Link href="/work" className="hero-btn group relative flex w-full sm:w-auto items-center justify-center gap-2 overflow-hidden rounded-full border border-white/35 bg-white/6 !px-10 !py-3.5 !text-sm font-medium text-white shadow-[0_10px_30px_rgba(4,14,18,0.14)] transition-all hover:bg-white/12 hover:border-white/55 md:!text-base">
              {isRTL ? 'استعرض أعمالنا' : 'View Our Work'}
            </Link>
          </div>

        </div>
      </div>

      {/* Scroll line */}
      <div className="absolute bottom-20 right-8 hidden md:flex flex-col items-center gap-2 opacity-20 z-10">
        <div className="h-12 w-px bg-gradient-to-b from-transparent via-white/60 to-transparent" />
        <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/80 rotate-90 origin-center translate-y-7">scroll</span>
      </div>
    </section>
  )
}
