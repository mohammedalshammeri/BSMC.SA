'use client'

import { useRef, useEffect } from 'react'
import Link from 'next/link'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger)

const PillarIcon = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[var(--bsmc-deep-teal)]/8 border border-[var(--bsmc-deep-teal)]/20 text-[var(--bsmc-deep-teal)]">
    {children}
  </span>
)

const MarketingIcon = (
  <PillarIcon>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
      <path d="m3 11 18-8-5 18-3-8z"/><path d="m11 13-2.5 7"/>
    </svg>
  </PillarIcon>
)

const TechIcon = (
  <PillarIcon>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
      <rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/><path d="m9 9 3 3-3 3M14 15h2"/>
    </svg>
  </PillarIcon>
)

const EventsIcon = (
  <PillarIcon>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
      <rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>
    </svg>
  </PillarIcon>
)

const PILLARS = [
  {
    id: 'marketing',
    num: '01',
    icon: MarketingIcon,
    label: { ar: 'التسويق', en: 'Marketing' },
    headline: { ar: 'نحوّل علامتك إلى قصة لا تُنسى', en: 'Transform your brand into an unforgettable story' },
    body: {
      ar: 'استراتيجيات تسويقية مدروسة تجمع بين الإبداع والبيانات. نبني حملات تتحدث لجمهورك بدقة وتحقق نتائج قابلة للقياس.',
      en: 'Data-driven marketing strategies that blend creativity with analytics. We build campaigns that speak to your audience with precision and deliver measurable results.',
    },
    services: [
      { ar: 'إدارة وسائل التواصل الاجتماعي', en: 'Social Media Management' },
      { ar: 'حملات التسويق الرقمي', en: 'Digital Marketing Campaigns' },
      { ar: 'هوية العلامة التجارية', en: 'Brand Identity & Strategy' },
      { ar: 'إنتاج المحتوى الإبداعي', en: 'Creative Content Production' },
      { ar: 'تحليل البيانات والأداء', en: 'Analytics & Performance' },
      { ar: 'التصوير والإنتاج المرئي', en: 'Photography & Video' },
    ],
  },
  {
    id: 'technology',
    num: '02',
    icon: TechIcon,
    label: { ar: 'التقنية', en: 'Technology' },
    headline: { ar: 'منصات رقمية تعمل بذكاء لتنمو معك', en: 'Smart digital platforms that grow with you' },
    body: {
      ar: 'نصمم ونطور حلول تقنية سريعة، آمنة، وقابلة للتوسع. من المواقع الإلكترونية إلى التطبيقات وأنظمة الإدارة المتكاملة.',
      en: 'We design and develop fast, secure, and scalable tech solutions. From websites to apps and integrated management systems.',
    },
    services: [
      { ar: 'تصميم وتطوير المواقع', en: 'Web Design & Development' },
      { ar: 'تطبيقات الجوال (iOS & Android)', en: 'Mobile Apps (iOS & Android)' },
      { ar: 'أنظمة إدارة الأعمال', en: 'Business Management Systems' },
      { ar: 'تصميم تجربة المستخدم UI/UX', en: 'UI/UX Design' },
      { ar: 'تكامل الذكاء الاصطناعي', en: 'AI Integration' },
      { ar: 'التحول الرقمي', en: 'Digital Transformation' },
    ],
  },
  {
    id: 'events',
    num: '03',
    icon: EventsIcon,
    label: { ar: 'الفعاليات', en: 'Events' },
    headline: { ar: 'فعاليات تترك أثراً يدوم', en: 'Events that leave a lasting impact' },
    body: {
      ar: 'نخطط وننفذ فعاليات احترافية من المؤتمرات الكبرى إلى الإطلاقات المؤسسية، بإدارة متكاملة من الفكرة إلى التنفيذ.',
      en: 'We plan and execute professional events from major conferences to corporate launches, with end-to-end management from concept to execution.',
    },
    services: [
      { ar: 'تنظيم المؤتمرات والمعارض', en: 'Conferences & Exhibitions' },
      { ar: 'إطلاق العلامات التجارية', en: 'Brand Launches' },
      { ar: 'الفعاليات المؤسسية', en: 'Corporate Events' },
      { ar: 'إدارة الضيافة والشركاء', en: 'Hospitality & Partner Management' },
      { ar: 'الإنتاج المرئي والمسرحي', en: 'Stage & Visual Production' },
      { ar: 'التنسيق اللوجستي الكامل', en: 'Full Logistics Coordination' },
    ],
  },
]

const PROCESS_STEPS = [
  {
    num: '01',
    title: { ar: 'الاستماع والفهم', en: 'Listen & Understand' },
    body: { ar: 'نبدأ بفهم عميق لتحديك وأهدافك وجمهورك', en: 'We start by deeply understanding your challenge, goals, and audience' },
  },
  {
    num: '02',
    title: { ar: 'الاستراتيجية', en: 'Strategy' },
    body: { ar: 'نضع خطة واضحة بأهداف قابلة للقياس', en: 'We build a clear plan with measurable objectives' },
  },
  {
    num: '03',
    title: { ar: 'التنفيذ المتكامل', en: 'Integrated Execution' },
    body: { ar: 'فريق واحد ينفذ كل شيء باحترافية', en: 'One team executes everything professionally' },
  },
  {
    num: '04',
    title: { ar: 'القياس والتطوير', en: 'Measure & Improve' },
    body: { ar: 'نقيس النتائج ونطور باستمرار', en: 'We measure results and continuously improve' },
  },
]

export default function ServicesPageNew() {
  const { isRTL } = useLanguage()
  const heroRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.services-hero-item',
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1, stagger: 0.15, ease: 'power3.out', delay: 0.3 }
      )
    }, heroRef)
    return () => ctx.revert()
  }, [])

  return (
    <div className="bsmc-premium-bg min-h-screen">
      {/* ═══ HERO ═══ */}
      <section
        ref={heroRef}
        className="bsmc-dark-bg bsmc-hero-shell relative min-h-[90vh] flex flex-col justify-center pt-48 pb-28"
      >
        <div
          className="relative z-10 mx-auto w-full"
          style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)', marginLeft: 'auto', marginRight: 'auto' , marginTop: '500px' , marginBottom: '500px' }}
        >
          {/* Badge */}
          <div className="services-hero-item mb-6 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--bsmc-gold)] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--bsmc-gold)]" />
            </span>
            <span style={{margin: '4px 9px' ,}} className={cn('text-white/90', isRTL ? 'font-arabic text-sm font-medium' : 'text-xs tracking-widest uppercase font-semibold')}>
              {isRTL ? 'خدماتنا' : 'Our Services'}
            </span>
          </div>

          {/* Main Headline */}
          <h1
            className={cn(
              'services-hero-item font-black text-white mb-8 leading-tight',
              isRTL ? 'font-arabic text-[clamp(2.75rem,6vw,5.75rem)]' : 'text-[clamp(3rem,6.5vw,6.5rem)] tracking-tight',
            )}
          >
            {isRTL ? 'تسويق، تقنية، وفعاليات تحت سقف واحد' : 'Marketing, Technology, and Events under one roof'}
          </h1>

          {/* Description */}
          <p
            className={cn(
              'services-hero-item text-white/90 max-w-3xl mb-12 leading-relaxed',
              isRTL ? 'font-arabic text-xl md:text-2xl' : 'text-lg md:text-xl',
            )}
          >
            {isRTL
              ? 'ثلاثة أعمدة متكاملة في منظومة واحدة تحقق نتائج استثنائية لا يمكن لأي وكالة متخصصة في مجال واحد تحقيقها'
              : 'Three integrated pillars in one ecosystem delivering exceptional results no single-specialty agency can achieve'}
          </p>

          {/* CTAs */}
          <div style={{ marginTop: '100px' }} className="services-hero-item flex flex-wrap gap-4">
            <Link href="/contact" className="btn-primary px-8 py-4">
              {isRTL ? 'ابدأ مشروعك' : 'Start Your Project'}
            </Link>
            <Link
              style={{padding: '20px 40px'}}
              href="#marketing"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/30 bg-white/10 px-8 py-4 font-medium text-white backdrop-blur-sm transition-all hover:border-white/50 hover:bg-white/20"
            >
              {isRTL ? 'استكشف الخدمات' : 'Explore Services'}
            </Link>
          </div>
        </div>
      </section>

      {/* ═══ SERVICES PILLARS ═══ */}
      {PILLARS.map((pillar, idx) => (
        <ServicePillar key={pillar.id} pillar={pillar} isRTL={isRTL} idx={idx} />
      ))}

      {/* ═══ PROCESS ═══ */}
      <ProcessSection isRTL={isRTL} />

      {/* ═══ FINAL CTA ═══ */}
      <section className="bsmc-dark-bg py-28 md:py-36 overflow-hidden relative">
        <div
          className="mx-auto flex flex-col md:flex-row items-center justify-between gap-12"
          style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)', marginLeft: 'auto', marginRight: 'auto' , marginTop: '300px' , marginBottom: '300px' }}
        >
          <div>
            <h2
              className={cn(
                'font-black text-white mb-4 leading-tight',
                isRTL ? 'font-arabic text-4xl md:text-6xl' : 'text-4xl md:text-6xl tracking-tight',
              )}
            >
              {isRTL ? 'لديك مشروع؟' : 'Have a project?'}
            </h2>
            <p className={cn('text-white/90', isRTL ? 'font-arabic text-lg md:text-xl' : 'text-base md:text-lg')}>
              {isRTL ? 'لنتحدث — بلا التزام.' : 'Let\'s talk — no commitment.'}
            </p>
          </div>

          <div 
          className="flex flex-col sm:flex-row gap-4">
            <Link href="/contact" className="btn-primary px-8 py-4">
              {isRTL ? 'ابدأ مشروعك' : 'Start Your Project'}
            </Link>
            <a
            style={{padding: '20px 40px'}}
              href="mailto:info@bsmc.sa"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/30 bg-white/10 px-8 py-4 font-medium text-white backdrop-blur-sm transition-all hover:border-white/50 hover:bg-white/20"
            >
              info@bsmc.sa
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}

/* ═══ SERVICE PILLAR COMPONENT ═══ */
function ServicePillar({ pillar, isRTL, idx }: { pillar: typeof PILLARS[number]; isRTL: boolean; idx: number }) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        `.pillar-${pillar.id}`,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: ref.current, start: 'top 80%' },
        }
      )
    }, ref)
    return () => ctx.revert()
  }, [pillar.id])

  const bgColor = idx % 2 === 0 ? 'bg-white/45' : 'bg-transparent'

  return (
    <section id={pillar.id} ref={ref} className={cn('py-24 md:py-36 relative', bgColor)}>
      <div
        className="mx-auto"
        style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)', marginLeft: 'auto', marginRight: 'auto' , marginTop: '100px' , marginBottom: '100px' }}
      >
        <div className={cn('grid md:grid-cols-2 gap-12 md:gap-16 items-start', isRTL && 'md:grid-flow-dense')}>
          {/* INFO */}
          <div className={cn(isRTL ? 'md:col-start-2' : '')}>
            <div className={cn(`pillar-${pillar.id} mb-6 inline-flex items-center gap-4`)}>
              {pillar.icon}
              <span
                className={cn(
                  'font-bold text-[var(--bsmc-deep-teal)]',
                  isRTL ? 'font-arabic text-xl' : 'text-lg tracking-wide uppercase',
                )}
              >
                {pillar.label[isRTL ? 'ar' : 'en']}
              </span>
            </div>

            <h2
              className={cn(
                `pillar-${pillar.id} font-black text-[var(--bsmc-charcoal)] mb-6 leading-tight`,
                isRTL ? 'font-arabic text-3xl md:text-4xl' : 'text-4xl md:text-5xl tracking-tight',
              )}
            >
              {pillar.headline[isRTL ? 'ar' : 'en']}
            </h2>

            <p
              className={cn(
                `pillar-${pillar.id} text-[var(--bsmc-charcoal)]/80 mb-10 leading-relaxed`,
                isRTL ? 'font-arabic text-lg md:text-xl' : 'text-base md:text-lg',
              )}
            >
              {pillar.body[isRTL ? 'ar' : 'en']}
            </p>

            <Link
              href="/contact"
              className={cn(
                `pillar-${pillar.id} inline-flex items-center gap-2 text-[var(--bsmc-deep-teal)] font-semibold transition-colors hover:text-[var(--bsmc-modern-teal)]`,
                isRTL ? 'font-arabic text-lg' : 'text-base',
              )}
            >
              <span>{isRTL ? 'اطلب هذه الخدمة' : 'Request this service'}</span>
              <span>{isRTL ? '←' : '→'}</span>
            </Link>
          </div>

          {/* SERVICES LIST */}
          <div className={cn(isRTL ? 'md:col-start-1 md:row-start-1' : '')}>
            <div 
            className="bsmc-card p-8">
              <ul
              style={{marginTop: '20px' , marginBottom: '20px' , marginLeft: '10px' , marginRight: '10px' , fontSize: '25px'}}
              className="space-y-4">
                {pillar.services.map((service, i) => (
                  <li
                    key={i}
                    className={cn(
                      `pillar-${pillar.id} flex items-center gap-3 border-b border-[var(--bsmc-deep-teal)]/10 pb-4 last:border-0 last:pb-0`,
                    )}
                  >
                    <span className="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-[var(--bsmc-deep-teal)]/10 text-xs font-bold text-[var(--bsmc-deep-teal)]">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className={cn('flex-1 text-[var(--bsmc-charcoal)]', isRTL ? 'font-arabic text-base' : 'text-sm md:text-base')}>
                      {service[isRTL ? 'ar' : 'en']}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ═══ PROCESS SECTION ═══ */
function ProcessSection({ isRTL }: { isRTL: boolean }) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.process-card',
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: { trigger: ref.current, start: 'top 75%' },
        }
      )
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} className="bg-white/60 py-24 md:py-36 relative">
      <div
        className="mx-auto"
        style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 100rem)', marginLeft: 'auto', marginRight: 'auto' , marginTop: '200px' , marginBottom: '200px' }}
      >
        <div className="mb-16">
          <h2
            style={{marginBottom: '20px'}}
            className={cn(
              'font-black text-[var(--bsmc-charcoal)] mb-4 leading-tight',
              isRTL ? 'font-arabic text-4xl md:text-5xl' : 'text-4xl md:text-5xl tracking-tight',
            )}
          >
            {isRTL ? 'كيف نعمل' : 'How We Work'}
          </h2>
          <p 
          style={{marginBottom: '20px' , fontSize: '30px'}}
          className={cn('text-[var(--bsmc-charcoal)]/70', isRTL ? 'font-arabic text-lg md:text-xl' : 'text-base md:text-lg')}>
            {isRTL ? 'عملية واضحة ومنظمة لضمان نجاح مشروعك' : 'A clear and organized process to ensure your project\'s success'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PROCESS_STEPS.map((step) => (
            <div key={step.num} className="process-card bsmc-card p-8 transition-transform duration-300 hover:-translate-y-1">
              <div 
              style={{marginTop: '20px' , marginBottom: '20px' , marginLeft: '10px' , marginRight: '10px'}}
              className="mb-6 text-6xl font-black text-[var(--bsmc-deep-teal)]/20">{step.num}</div>
              <h3 style={{marginTop: '0px' , marginBottom: '0px' , marginLeft: '10px' , marginRight: '10px' , fontSize: '25px'}}
               className={cn('font-bold text-[var(--bsmc-charcoal)] mb-4', isRTL ? 'font-arabic text-xl' : 'text-lg')}>
                {step.title[isRTL ? 'ar' : 'en']}
              </h3>
              <p 
              style={{marginTop: '10px' , marginBottom: '20px' , marginLeft: '10px' , marginRight: '10px' , fontSize: '25px'}}
              className={cn('text-[var(--bsmc-charcoal)]/70 leading-relaxed', isRTL ? 'font-arabic text-base' : 'text-sm')}>
                {step.body[isRTL ? 'ar' : 'en']}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
