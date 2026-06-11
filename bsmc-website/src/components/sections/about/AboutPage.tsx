'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import MagneticButton from '@/components/ui/MagneticButton'

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger)

export default function AboutPage() {
  const { t, isRTL } = useLanguage()
  const a = t.about
  const pageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Smooth entrance of main hero elements
      gsap.fromTo('.hero-animate',
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out', stagger: 0.15 }
      )

      // Animate cards on scroll trigger
      gsap.fromTo('.story-section > *',
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, stagger: 0.12, ease: 'power3.out',
          scrollTrigger: { trigger: '.story-section', start: 'top 80%' } }
      )

      gsap.fromTo('.value-card',
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.95, stagger: 0.15, ease: 'power3.out',
          scrollTrigger: { trigger: '.values-grid', start: 'top 82%' } }
      )

      gsap.fromTo('.mission-card',
        { scale: 0.96, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.1, stagger: 0.2, ease: 'power4.out',
          scrollTrigger: { trigger: '.mission-grid', start: 'top 85%' } }
      )
    }, pageRef)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={pageRef} className="bsmc-premium-bg min-h-screen text-[var(--bsmc-charcoal)] overflow-hidden">
      
      {/* ── HERO SECTION (Luxury Cinematic Style) ── */}
      <section className="bsmc-hero-shell relative min-h-[82vh] flex flex-col justify-start pt-32 pb-24 px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32 overflow-hidden bg-gradient-to-b from-[#0C2A34] to-[#0A1F27] text-white md:pt-36 md:pb-28">
        {/* Subtle Ambient Orbs */}
        <div className="absolute top-1/4 right-5 w-96 h-96 rounded-full bg-[var(--bsmc-gold)]/10 blur-[130px] pointer-events-none" />
        <div className="absolute bottom-1/4 left-5 w-[26rem] h-[26rem] rounded-full bg-[var(--bsmc-modern-teal)]/15 blur-[130px] pointer-events-none" />
        <div className="absolute inset-0 bg-dot-grid opacity-[0.06] pointer-events-none" />
          {/* من نحن  */}
        <div
          className="relative z-10 mx-auto w-full -translate-y-4 text-center md:-translate-y-8 lg:-translate-y-10"
          style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)', marginLeft: 'auto', marginRight: 'auto' , marginTop: '500px' , marginBottom: '500px' }}
        >
          <p  className="hero-animate bsmc-kicker mb-8 inline-flex items-center gap-3 justify-center text-[var(--bsmc-gold)] text-xs md:text-sm tracking-[0.3em] font-mono leading-none">
            {a.hero.label}
          </p>
          <h1 className={cn(
            'hero-animate font-black leading-[1.25] tracking-tight text-white mb-10 py-3',
            'text-[clamp(2.5rem,8vw,7.5rem)] text-center text-gradient-gold uppercase',
            isRTL ? 'font-arabic tracking-normal' : ''
          )}>
            {a.hero.headline}
          </h1>
          <p  className={cn(
            'hero-animate text-white/90 text-lg sm:text-xl md:text-2xl max-w-4xl mx-auto leading-relaxed md:leading-loose font-normal',
            isRTL ? 'font-arabic' : ''
          )}>
            {a.hero.sub}
          </p>
        </div>
      </section>
            {/* قصتنا*/}
      {/* ── OUR WORK / STORY SECTION (High Contrast & Editorial Alignment) ── */}
      <section className="story-section py-28 px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32 border-b border-[var(--bsmc-soft-teal)]/40 relative">
        <div
          className="mx-auto grid lg:grid-cols-12 gap-16 lg:gap-24 items-start relative z-10"
          style={{ fontSize: '20px', width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)', marginLeft: 'auto', marginRight: 'auto' , marginTop: '50px' , marginBottom: '50px' }}
        >
          
          {/* Right/Left Title Block */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <span className={cn(
              'inline-flex items-center gap-3 font-mono text-xs uppercase tracking-[0.35em] text-[var(--bsmc-modern-teal)] font-bold',
              isRTL && 'font-arabic tracking-normal text-sm'
            )}>
              <span className="block h-px w-8 bg-[var(--bsmc-modern-teal)]" />
              {a.story.label}
            </span>
            <h2 className={cn(
              'text-[var(--bsmc-deep-teal)] font-black leading-[1.2] text-3.5xl sm:text-4.5xl md:text-5.5xl',
              isRTL ? 'font-arabic tracking-normal' : 'tracking-tight'
            )}>
              {a.story.heading}
            </h2>
            <div className="h-1.5 w-24 bg-[var(--bsmc-gold)] rounded-full mt-4" />
          </div>

          {/* Body Block */}
          <div className="lg:col-span-8 flex flex-col gap-8">
            {a.story.body.map((para, i) => (
              <p 
                key={i} 
                className={cn(
                  'text-[var(--bsmc-charcoal)] leading-relaxed md:leading-loose text-lg md:text-xl lg:text-2xl font-medium antialiased', 
                  isRTL ? 'font-arabic text-justify' : ''
                )}
              >
                {para}
              </p>
            ))}
          </div>

        </div>
      </section>

      {/* ── VALUES SECTION (Royal Core Grid) ── */}
      <section className="py-28 px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32 bg-white/40 border-b border-[var(--bsmc-soft-teal)]/30 relative">
        <div
          className="mx-auto"
          style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)', marginLeft: 'auto', marginRight: 'auto' , marginTop: '50px' , marginBottom: '50px' }}
        > 
          <div className="flex flex-col gap-10 mb-20">
            {/* مسافة قيمنا */}
            <span className={cn(
              'inline-flex items-center gap-3 font-mono text-xs uppercase tracking-[0.35em] text-[var(--bsmc-modern-teal)] font-bold',
              isRTL && 'font-arabic tracking-normal text-sm'
            )}>
              <span className="block h-px w-8 bg-[var(--bsmc-modern-teal)]" />
              {a.values.label}
            </span>
            <h2  style ={{marginTop: '0px' , marginBottom: '100px'}} className={cn(
              // حجم الخط
              'text-[var(--bsmc-deep-teal)] font-black text-3xl md:text-5xl',
              isRTL ? 'font-arabic' : 'tracking-tight'
              
            )}>
              {isRTL ? 'الركائز والقيم الحاكمة' : 'Core Governing Values'}
            </h2>
          </div>
            {/* الجدول */}
          <div className="values-grid grid sm:grid-cols-2 lg:grid-cols-2 gap-10 lg:gap-20">
            {a.values.items.map((item, i) => (
              <div 
                key={i} 
                className="value-card group relative bg-white border border-[var(--bsmc-soft-teal)] p-8 md:p-11 rounded-[2.5rem] shadow-[0_20px_50px_-20px_rgba(13,58,71,0.06)] transition-all duration-500 hover:-translate-y-2 hover:border-[var(--bsmc-gold)]/60 hover:shadow-[0_30px_90px_-20px_rgba(13,58,71,0.2)] overflow-hidden"
              >
                {/* Decorative border highlight */}
                <div className="absolute top-0 right-0 w-32 h-1 bg-[var(--bsmc-modern-teal)]/30 transition-all duration-500 group-hover:w-full group-hover:bg-[var(--bsmc-gold)]" />
                
                <span  style={{marginTop: '10px', marginRight: '20px' , marginBottom: '3px'}} className="font-mono text-[var(--bsmc-gold)] text-xl font-bold tracking-widest block mb-6">
                  0{i + 1}
                </span>
                <h3  style={{marginRight: '20px' , marginBottom: '30px'}} className={cn('text-[var(--bsmc-deep-teal)] font-black text-2xl md:text-3xl mb-5', isRTL ? 'font-arabic' : '')}>
                  {item.title}
                </h3>
                <p style={{marginTop: '0px', marginRight: '20px' , marginBottom: '30px' , fontSize: '25px'}} className={cn('text-[var(--bsmc-charcoal)] leading-relaxed md:leading-loose text-base md:text-lg lg:text-xl font-medium', isRTL ? 'font-arabic' : '')}>
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── VISION & MISSION (High contrast luxury card panels with background grids) ── */}
      <section className="py-28 px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32 relative">
        <div
          className="mission-grid mx-auto grid md:grid-cols-2 gap-8 lg:gap-12"
          style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)', marginLeft: 'auto', marginRight: 'auto' , marginTop: '30px' , marginBottom: '200px' }}
        >
          
          {/* Vision */}
          <div className="mission-card group relative bsmc-card p-10 md:p-14 overflow-hidden border border-[var(--bsmc-soft-teal)]">
            <div className="absolute top-0 right-0 w-40 h-1 bg-[var(--bsmc-modern-teal)]" />
            <div className="absolute -bottom-10 -left-10 w-44 h-44 rounded-full bg-[var(--bsmc-modern-teal)]/5 blur-3xl pointer-events-none" />
            
            <p style={{marginTop: '10px', marginRight: '20px' , marginBottom: '3px' , fontSize: '20px'}} className={cn('font-mono text-xs tracking-[0.3em] text-[var(--bsmc-modern-teal)] uppercase mb-8 font-black', isRTL && 'font-arabic tracking-normal text-sm')}>
              {isRTL ? 'الرؤية' : 'Vision'}
            </p>
            <h3 style={{marginTop: '10px', marginRight: '20px' , marginBottom: '30px'}} className={cn('text-[var(--bsmc-deep-teal)] text-2xl md:text-3.5xl font-black leading-relaxed md:leading-loose', isRTL ? 'font-arabic' : '')}>
              {a.mission.vision}
            </h3>
          </div>

          {/* Mission */}
          <div className="mission-card group relative bsmc-card p-10 md:p-14 overflow-hidden border border-[var(--bsmc-soft-teal)]">
            <div className="absolute  top-0 right-0 w-40 h-1 bg-[var(--bsmc-gold)]" />
            <div className="absolute -bottom-10 -left-10 w-44 h-44 rounded-full bg-[var(--bsmc-gold)]/5 blur-3xl pointer-events-none" />
            
            <p style={{marginTop: '10px', marginRight: '20px' , marginBottom: '3px' , fontSize: '20px'}} className={cn('font-mono text-xs tracking-[0.3em] text-[var(--bsmc-gold)] uppercase mb-8 font-black', isRTL && 'font-arabic tracking-normal text-sm')}>
              {isRTL ? 'الرسالة' : 'Mission'}
            </p>
            <h3  style={{marginTop: '10px', marginRight: '20px' , marginBottom: '30px'}} className={cn('text-[var(--bsmc-deep-teal)] text-2xl md:text-3.5xl font-black leading-relaxed md:leading-loose', isRTL ? 'font-arabic' : '')}>
              {a.mission.mission}
            </h3>
          </div>

        </div>
      </section>

      {/* ── METALLIC CINEMATIC CTA ── */}
      <section className="py-28 px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32 text-center bg-gradient-to-t from-[#091F27] to-[#0D3A47] text-white relative overflow-hidden">
        {/* Particle/Dot simulation */}
        <div className="absolute inset-0 bg-dot-grid opacity-10 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-[radial-gradient(circle_at_center,var(--color-accent-glow),transparent_65%)] pointer-events-none opacity-40" />

        <div
          className="relative z-10 mx-auto flex flex-col items-center"
          style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 64rem)', marginLeft: 'auto', marginRight: 'auto' , marginTop: '200px', marginBottom: '200px' }}
        >
          <p className={cn('text-white font-black text-3xl sm:text-4xl md:text-6xl mb-12 max-w-3xl leading-snug', isRTL ? 'font-arabic' : '')}>
            {isRTL ? 'هل أنت جاهز للتحليق برؤيتك الاستثنائية؟' : 'Ready to work with us?'}
          </p>
          
          <MagneticButton>
            <Link
              href="/contact"
              className={cn(
                'group inline-flex min-h-14 min-w-[13rem] items-center justify-center gap-3 rounded-full border border-[var(--bsmc-gold)]/45 bg-[var(--bsmc-gold)] px-9 py-4 text-[var(--bsmc-deep-teal)] shadow-[0_22px_55px_rgba(201,169,92,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03] hover:bg-white hover:shadow-[0_28px_70px_rgba(201,169,92,0.34)] md:min-w-[15rem] md:px-12 md:py-5',
                isRTL ? 'font-arabic text-lg font-black' : 'font-mono text-sm font-bold uppercase tracking-[0.18em]'
              )}
            >
              <span>{t.nav.cta}</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bsmc-deep-teal)] text-white transition-all duration-300 group-hover:bg-[var(--bsmc-gold)] group-hover:text-[var(--bsmc-deep-teal)]">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: isRTL ? 'rotate(180deg)' : 'none' }}>
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </span>
            </Link>
          </MagneticButton>
        </div>
      </section>

    </div>
  )
}
