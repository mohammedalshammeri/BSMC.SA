'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger)

const PILLARS = [
  {
    id: 'tech',
    num: '01',
    ar: {
      label: 'التقنية',
      title: 'منصات رقمية تنمو مع طموحك',
      body: 'مواقع، تطبيقات جوال، متاجر إلكترونية، وأنظمة داخلية مهندسة بدقّة لتعطي عملك تجربة سلسة وأداء استثنائي.',
      tags: ['Web', 'Mobile', 'eCommerce', 'AI', 'UI/UX'],
    },
    en: {
      label: 'Technology',
      title: 'Digital products built to scale',
      body: 'Websites, mobile apps, commerce and internal systems engineered for speed, security and growth.',
      tags: ['Web', 'Mobile', 'eCommerce', 'AI', 'UI/UX'],
    },
    href: '/services#technology',
    image: '/images/projects/01-cover.jpg',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="14" rx="2" />
        <line x1="2" y1="9" x2="22" y2="9" />
        <line x1="8" y1="22" x2="16" y2="22" />
        <line x1="12" y1="18" x2="12" y2="22" />
      </svg>
    ),
  },
  {
    id: 'marketing',
    num: '02',
    ar: {
      label: 'التسويق',
      title: 'حملات تحوّل الانتباه إلى نمو',
      body: 'هوية، محتوى، حملات أداء، وتحليلات تجعل علامتك حاضرة بقوة وتحقّق نتائج قابلة للقياس.',
      tags: ['Branding', 'Performance', 'Content', 'SEO', 'Analytics'],
    },
    en: {
      label: 'Marketing',
      title: 'Campaigns that convert attention',
      body: 'Branding, content, performance and analytics that put your brand front-and-centre with measurable impact.',
      tags: ['Branding', 'Performance', 'Content', 'SEO', 'Analytics'],
    },
    href: '/services#marketing',
    image: '/images/projects/02-cover.jpg',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 11v3a1 1 0 0 0 1 1h2l3.5 4.5a1 1 0 0 0 1.5-.5V5a1 1 0 0 0-1.5-.5L6 9H4a1 1 0 0 0-1 1z" />
        <path d="M16 8a4 4 0 0 1 0 8" />
        <path d="M19 5a8 8 0 0 1 0 14" />
      </svg>
    ),
  },
  {
    id: 'events',
    num: '03',
    ar: {
      label: 'الفعاليات والاحتفالات',
      title: 'تجارب حيّة تُذكر طويلًا',
      body: 'مؤتمرات، معارض، احتفالات، أعراس، وإطلاقات بمستوى تشغيل وإخراج فاخر يليق بعلامتك.',
      tags: ['Conferences', 'Exhibitions', 'Weddings', 'Launches', 'Production'],
    },
    en: {
      label: 'Events & Celebrations',
      title: 'Live experiences remembered',
      body: 'Conferences, exhibitions, celebrations, weddings and launches — produced with flawless execution.',
      tags: ['Conferences', 'Exhibitions', 'Weddings', 'Launches', 'Production'],
    },
    href: '/services#events',
    image: '/images/DSC08608.jpg',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l2.39 4.84L20 7.61l-4 3.9.94 5.49L12 14.77l-4.94 2.6L8 11.88 4 7.97l5.61-.78L12 2z" />
      </svg>
    ),
  },
] as const

export default function PillarsBold() {
  const { isRTL } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.pillar-card',
        { opacity: 0, y: 80 },
        { opacity: 1, y: 0, duration: 1, stagger: 0.18, ease: 'power3.out',
          scrollTrigger: { trigger: '.pillars-grid', start: 'top 80%' } }
      )
      gsap.fromTo('.pillars-heading > *',
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.95, stagger: 0.1, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 82%' } }
      )
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative overflow-hidden bg-white text-[var(--bsmc-deep-teal)]"
      style={{ paddingTop: 'clamp(2rem, 4vw, 4rem)' }}
    >
      {/* Heading — centered */}
      <div
        className="mx-auto flex flex-col items-center text-center"
        style={{
          width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)',
          marginLeft: 'auto',
          marginRight: 'auto',
          paddingTop: 'clamp(1rem, 2vw, 2rem)',
        }}
      >
        <div className="pillars-heading flex w-full flex-col items-center text-center gap-7 md:gap-9">
          <div className="flex w-full flex-col items-center justify-center gap-3">
            <p className={cn(
              'm-0 text-center text-2xl font-black uppercase tracking-[0.4em] text-[var(--bsmc-modern-teal)] md:text-4xl',
              isRTL && 'font-arabic text-3xl font-black tracking-normal md:text-5xl'
            )}>
              {isRTL ? 'منظومتنا' : 'Our Ecosystem'}
            </p>
            <span className="block h-px w-40 max-w-[55vw] bg-[var(--bsmc-modern-teal)]/45" />
          </div>

          <h2 className={cn(
            'w-full max-w-full font-black leading-[1.08] text-[clamp(2.4rem,6.5vw,6.75rem)]',
            isRTL ? 'font-arabic' : 'tracking-[-0.04em]'
          )}>
            {isRTL ? (
              <>ثلاثة أقسام. <span className="text-[var(--bsmc-modern-teal)]">قوّة واحدة.</span></>
            ) : (
              <>Three divisions. <span className="text-[var(--bsmc-modern-teal)]">One force.</span></>
            )}
          </h2>

          <p className={cn(
            'max-w-4xl text-xl leading-relaxed text-[var(--bsmc-charcoal)] font-semibold md:text-2xl lg:text-3xl',
            isRTL && 'font-arabic leading-loose font-black'
          )}>
            {isRTL
              ? 'التقنية، التسويق، والفعاليات — مدارة تحت سقف واحد، بفريق واحد، وبرؤية واحدة.'
              : 'Technology, Marketing, and Events — managed under one roof, with one team, and one vision.'}
          </p>
        </div>
      </div>

      {/* Premium pillar cards — 3-column grid */}
      <div
        className="pillars-grid mx-auto mt-20 grid max-w-7xl grid-cols-1 gap-6 px-6 md:mt-28 md:grid-cols-3 md:gap-7 md:px-10 lg:gap-8"
        style={{
          width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)',
          marginLeft: 'auto',
          marginRight: 'auto',
          paddingBottom: 'clamp(7rem, 10vw, 10rem)',
        }}
      >
        {PILLARS.map((p) => {
          const tr = isRTL ? p.ar : p.en
          return (
            <Link
              key={p.id}
              href={p.href}
              className="pillar-card group relative flex min-h-[34rem] flex-col overflow-hidden rounded-[2rem] border border-[var(--bsmc-soft-teal)]/60 bg-white shadow-[0_24px_80px_-30px_rgba(13,58,71,0.18)] transition-all duration-500 hover:-translate-y-2 hover:border-[var(--bsmc-gold)]/50 hover:shadow-[0_36px_120px_-30px_rgba(13,58,71,0.32)]"
            >
              {/* Image */}
              <div className="relative aspect-[5/3] w-full overflow-hidden">
                <Image
                  src={p.image}
                  alt={tr.label}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--bsmc-deep-teal)]/85 via-[var(--bsmc-deep-teal)]/20 to-transparent" />

                <span className="absolute top-5 start-5 font-mono text-sm font-bold text-white/85">
                  {p.num}
                </span>

                <span className="absolute bottom-5 end-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-white/30 bg-white/10 text-white backdrop-blur-md transition-all duration-500 group-hover:scale-110 group-hover:border-[var(--bsmc-gold)] group-hover:bg-[var(--bsmc-gold)] group-hover:text-[var(--bsmc-deep-teal)]">
                  <span className="block h-6 w-6">{p.icon}</span>
                </span>
              </div>

              {/* Content */}
              <div className="flex flex-1 flex-col gap-5 p-7 md:p-8 lg:p-9">
                <p className={cn(
                  'font-mono text-xs uppercase tracking-[0.3em] text-[var(--bsmc-modern-teal)]',
                  isRTL && 'font-arabic tracking-normal text-sm normal-case'
                )}>
                  {tr.label}
                </p>
                <h3 className={cn(
                  'font-black leading-tight text-[clamp(1.6rem,2.2vw,2.25rem)] text-[var(--bsmc-deep-teal)]',
                  isRTL ? 'font-arabic' : 'tracking-[-0.025em]'
                )}>
                  {tr.title}
                </h3>
                <p className={cn(
                  'text-base md:text-lg leading-relaxed text-[var(--bsmc-charcoal)]/80',
                  isRTL && 'font-arabic leading-loose'
                )}>
                  {tr.body}
                </p>

                <div className="mt-2 flex min-h-[4.25rem] flex-wrap content-start items-start justify-center gap-1.5 md:gap-2">
                  {tr.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-[var(--bsmc-deep-teal)]/15 bg-[var(--bsmc-soft-teal)]/30 px-2.5 py-1 font-mono text-[9px] uppercase leading-none tracking-[0.08em] text-[var(--bsmc-deep-teal)]/85 md:text-[10px] lg:text-[11px]"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex min-h-14 items-center justify-between gap-4 border-t border-[var(--bsmc-soft-teal)]/70 pt-5">
                  <span className={cn(
                    'font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--bsmc-charcoal)]/65 md:text-[11px]',
                    isRTL && 'font-arabic tracking-normal text-sm normal-case'
                  )}>
                    {isRTL ? 'استعرض الخدمة' : 'Explore Service'}
                  </span>
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--bsmc-deep-teal)]/25 bg-white transition-all duration-500 group-hover:border-[var(--bsmc-gold)] group-hover:bg-[var(--bsmc-gold)] group-hover:text-[var(--bsmc-deep-teal)]">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                      style={{ transform: isRTL ? 'rotate(180deg)' : 'none' }}>
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
