'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '@/context/LanguageContext'
import { projects } from '@/content/projects'
import { cn } from '@/lib/utils'

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger)

const CATEGORY_LABEL = {
  marketing:  { ar: 'تسويق',   en: 'Marketing' },
  technology: { ar: 'تقنية',   en: 'Technology' },
  events:     { ar: 'فعاليات', en: 'Events' },
} as const

/**
 * Featured Work — pulls real featured projects from /content/projects.ts
 */
export default function FeaturedWorkLusion() {
  const { isRTL } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)

  // Take the 4 most recent featured projects
  const featured = projects.filter(p => p.featured).slice(0, 4)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.fw-anim',
        { opacity: 0, y: 0 },
        { opacity: 1, y: 0, duration: 1, stagger: 0.12, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 78%' } }
      )
      gsap.fromTo('.fw-card',
        { opacity: 0, y: 70 },
        { opacity: 1, y: 0, duration: 1.1, stagger: 0.15, ease: 'power3.out',
          scrollTrigger: { trigger: '.fw-grid', start: 'top 80%' } }
      )
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative overflow-hidden bg-[var(--bsmc-soft-teal)]/15"
      style={{ paddingTop: 'clamp(6rem, 10vw, 10rem)', paddingBottom: 'clamp(6rem, 10vw, 10rem)' }}
    >
      {/* ambient glow */}
      <div className="pointer-events-none absolute top-1/3 left-1/2 h-[40rem] w-[40rem] -translate-x-1/2 rounded-full bg-[var(--bsmc-modern-teal)]/[0.07] blur-[140px]" />

      {/* Header */}
      <div
        className="relative z-10 mx-auto flex flex-col items-center text-center"
        style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)', marginLeft: 'auto', marginRight: 'auto' }}
      >
        <p className={cn(
          'fw-anim mb-8 inline-flex max-w-full items-center justify-center gap-4 text-center text-2xl md:text-3xl font-black uppercase tracking-[0.24em] text-[var(--bsmc-modern-teal)]',
          isRTL && 'font-arabic tracking-normal text-3xl md:text-4.5xl font-black'
        )}>
          <span className="block h-px w-14 bg-[var(--bsmc-modern-teal)]/50" />
          {isRTL ? '— أعمال مختارة' : '— Featured Showcase'}
          <span className="block h-px w-14 bg-[var(--bsmc-modern-teal)]/55" />
        </p>

        <h2 className={cn(
          'fw-anim max-w-full font-black leading-[1.12] text-[var(--bsmc-deep-teal)] text-[clamp(2.25rem,6vw,6.5rem)]',
          isRTL ? 'font-arabic' : 'tracking-[-0.04em]'
        )}>
          {isRTL ? (
            <>مجموعة مختارة من <span className="text-gradient-gold">مشاريعنا الفاخرة</span></>
          ) : (
            <>A handpicked selection of <span className="text-gradient-gold">luxury projects</span></>
          )}
        </h2>

        <p className={cn(
          'fw-anim mt-8 max-w-2xl text-[18px] md:text-2xl leading-relaxed text-[var(--bsmc-charcoal)] font-semibold',
          isRTL && 'font-arabic leading-loose font-black'
        )}>
          {isRTL
            ? 'نخبة من المشاريع التي نفّذتها BSMC لعملاء طموحين في المملكة والخليج'
            : 'A curated selection of projects BSMC has delivered for ambitious clients across KSA and the GCC'}
        </p>
      </div>

      {/* Grid — 2 columns of large editorial cards */}
      <div
        className="fw-grid relative z-10 mx-auto mt-20 grid grid-cols-1 gap-6 md:mt-24 md:grid-cols-2 md:gap-7 lg:gap-8"
        style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)', marginLeft: 'auto', marginRight: 'auto' }}
      >
        {featured.map((p, idx) => {
          const title = isRTL ? p.title.ar : p.title.en
          const overview = isRTL ? p.overview.ar : p.overview.en
          const catLabel = CATEGORY_LABEL[p.category][isRTL ? 'ar' : 'en']

          return (
            <Link
              key={p.id}
              href={`/work/${p.slug}`}
              className={cn(
                'fw-card group relative block overflow-hidden rounded-3xl bg-[var(--bsmc-deep-teal)] shadow-[0_30px_80px_-30px_rgba(13,58,71,0.45)] transition-transform duration-500 hover:-translate-y-2',
                idx === 0 && 'md:col-span-2'
              )}
            >
              {/* Cover image */}
              <div className={cn(
                'relative w-full overflow-hidden',
                idx === 0 ? 'aspect-[21/10]' : 'aspect-[4/3]'
              )}>
                <Image
                  src={p.coverImage}
                  alt={p.title.en}
                  fill
                  sizes={idx === 0 ? '(max-width:768px) 100vw, 90vw' : '(max-width:768px) 100vw, 50vw'}
                  className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.05]"
                />
                {/* gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--bsmc-deep-teal)] via-[var(--bsmc-deep-teal)]/40 to-transparent" />

                {/* Top-row tags */}
                <div className="absolute top-5 start-5 flex flex-wrap items-center gap-2.5 md:top-6 md:start-6">
                  <span className={cn(
                    'inline-flex items-center gap-2 rounded-full border border-[var(--bsmc-gold)]/45 bg-[var(--bsmc-deep-teal)]/90 px-4 py-2 font-mono text-xs font-black uppercase tracking-[0.16em] text-[var(--bsmc-gold)] backdrop-blur-md md:px-5 md:py-2.5 md:text-sm',
                    isRTL && 'font-arabic tracking-normal'
                  )}>
                    <span className="h-2 w-2 rounded-full bg-[var(--bsmc-gold)]" />
                    {catLabel}
                  </span>
                  <span className="rounded-full border border-white/30 bg-[var(--bsmc-deep-teal)]/75 px-3.5 py-2 font-mono text-xs font-black tracking-[0.14em] text-white/90 backdrop-blur-md md:px-4 md:py-2.5 md:text-sm">
                    {p.year}
                  </span>
                </div>

                {/* Arrow */}
                <span className="absolute top-5 end-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/10 backdrop-blur-md transition-all duration-500 group-hover:scale-110 group-hover:border-[var(--bsmc-gold)] group-hover:bg-[var(--bsmc-gold)] group-hover:text-[var(--bsmc-deep-teal)]">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                    style={{ transform: isRTL ? 'rotate(180deg)' : 'none' }} className="text-white group-hover:text-[var(--bsmc-deep-teal)]">
                    <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                  </svg>
                </span>

                {/* Bottom content over image */}
                <div className="absolute inset-x-0 bottom-0 z-10 p-6 md:p-9">
                  <h3 className={cn(
                    'font-black leading-tight text-white',
                    idx === 0 ? 'text-[clamp(1.8rem,3vw,3rem)]' : 'text-[clamp(1.5rem,2.5vw,2.4rem)]',
                    isRTL ? 'font-arabic' : 'tracking-[-0.02em]'
                  )}>
                    {title}
                  </h3>
                  <p className={cn(
                    'mt-3 max-w-2xl text-sm md:text-base leading-relaxed text-white/75',
                    isRTL && 'font-arabic'
                  )}>
                    {overview}
                  </p>

                  {/* Tags */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {p.tags.slice(0, 4).map(tag => (
                      <span key={tag} className="rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-white/70">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      {/* "View all" CTA */}
      <div className="relative z-10 mt-16 flex justify-center md:mt-20">
        <Link
          href="/work"
          className="group inline-flex items-center gap-3 rounded-full border-2 border-[var(--bsmc-deep-teal)] bg-transparent px-12 py-50 text-base font-bold text-[var(--bsmc-deep-teal)] transition-all hover:scale-[1.06] hover:bg-[var(--bsmc-deep-teal)] hover:text-white md:text-lg"
          style={{ transform: 'translateY(90px)', opacity: 1 }}
        >
          {isRTL ? 'استعرض كل المشاريع' : 'View All Projects'}
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            className="transition-transform group-hover:translate-x-1"
            style={{ transform: isRTL ? 'rotate(180deg)' : 'none' }}>
            <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
          </svg>
        </Link>
      </div>
    </section>
  )
}
