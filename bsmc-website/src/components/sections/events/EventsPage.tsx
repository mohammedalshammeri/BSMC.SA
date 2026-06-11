'use client'

import Link from 'next/link'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'
import { projects } from '@/content/projects'
import MagneticButton from '@/components/ui/MagneticButton'

const eventServices = {
  en: [
    'Event Planning & Strategy',
    'Exhibition Management',
    'Booth & Stand Design + Setup',
    'Attendee Registration Systems',
    'Live Streaming Production',
    'Media Coverage & Photography',
    'Event Branding & Identity',
    'Pre-Event Marketing',
    'During-Event Operations',
    'Post-Event Reporting',
  ],
  ar: [
    'تخطيط الفعاليات واستراتيجيتها',
    'إدارة المعارض والمؤتمرات',
    'تصميم وتركيب الأجنحة والمنصات',
    'أنظمة تسجيل الحضور',
    'إنتاج البث المباشر',
    'التغطية الإعلامية والتصوير',
    'تصميم هوية الفعالية',
    'تسويق ما قبل الفعالية',
    'إدارة العمليات خلال الفعالية',
    'تقارير وتسويق ما بعد الفعالية',
  ],
}

export default function EventsPage() {
  const { t, lang, isRTL } = useLanguage()
  const e = t.events
  const eventProjects = projects.filter(p => p.category === 'events')

  return (
    <>
      {/* Hero */}
      <section className="bsmc-premium-bg bsmc-hero-shell min-h-[86vh] flex flex-col justify-end pb-24 px-6 md:px-10 pt-32 relative overflow-hidden">
        {/* Background grid pattern */}
        <div className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'linear-gradient(rgba(99,165,159,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(99,165,159,0.3) 1px, transparent 1px)',
            backgroundSize: '80px 80px',
          }}
        />
        <div
          className="relative z-10"
          style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)', marginLeft: 'auto', marginRight: 'auto' }}
        >
          <p className="bsmc-kicker mb-8">
            {e.hero.label}
          </p>
          <h1 className={cn(
            'font-black leading-[0.9] bsmc-light-title-gradient mb-8',
            'text-[clamp(3.5rem,11vw,11rem)]',
            isRTL ? 'font-arabic' : ''
          )}>
            {e.hero.headline}
          </h1>
          <p className={cn('text-[var(--bsmc-charcoal)]/70 text-xl max-w-xl', isRTL ? 'font-arabic' : '')}>
            {e.hero.sub}
          </p>
        </div>
      </section>

      {/* Services list */}
      <section className="section-padding">
        <div
          className="mx-auto grid md:grid-cols-2 gap-12 md:gap-24"
          style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)', marginLeft: 'auto', marginRight: 'auto' }}
        >
          <div>
            <p className="font-mono text-xs tracking-[0.3em] text-[var(--bsmc-modern-teal)] uppercase mb-8">
              {isRTL ? 'ما نقدمه' : 'Our Capabilities'}
            </p>
            <h2 className={cn(
              'text-[var(--bsmc-deep-teal)] font-bold text-4xl md:text-6xl leading-tight',
              isRTL ? 'font-arabic' : ''
            )}>
              {isRTL ? 'إنتاج فعاليات\nمتكامل' : 'End-to-end\nevent production'}
            </h2>
          </div>
          <div>
            <ul className="flex flex-col gap-0">
              {eventServices[lang].map((service, i) => (
                <li
                  key={i}
                  className={cn(
                    'flex items-center gap-4 py-5 border-b border-[var(--bsmc-soft-teal)]',
                    'text-[var(--bsmc-charcoal)]/70 hover:text-[var(--bsmc-deep-teal)] transition-colors duration-300 group',
                    isRTL ? 'font-arabic' : ''
                  )}
                >
                  <span className="font-mono text-xs text-[var(--bsmc-modern-teal)] shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>{service}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Event projects grid */}
      {eventProjects.length > 0 && (
        <section className="section-padding bsmc-premium-bg">
          <div
            className="mx-auto"
            style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)', marginLeft: 'auto', marginRight: 'auto' }}
          >
            <p className="font-mono text-xs tracking-[0.3em] text-[var(--bsmc-modern-teal)] uppercase mb-12">
              {isRTL ? 'أعمال الفعاليات' : 'Events Portfolio'}
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              {eventProjects.map(project => (
                <Link
                  key={project.id}
                  href={`/work/${project.slug}`}
                  className="group relative aspect-[16/9] overflow-hidden rounded-[2rem] bg-[#0c2e36] shadow-[0_24px_80px_rgba(6,42,52,0.12)]"
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--bsmc-ink)]/95 via-[var(--bsmc-deep-teal)]/40 to-[var(--bsmc-gold)]/10 transition-colors duration-500" />
                  <div className="absolute bottom-0 start-0 p-8">
                    <p className="font-mono text-xs text-[var(--bsmc-gold)] mb-2">
                      {project.tags.join(' • ')}
                    </p>
                    <h3 className={cn(
                      'text-white font-bold text-2xl',
                      isRTL ? 'font-arabic' : ''
                    )}>
                      {project.title[lang]}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="section-padding text-center bsmc-dark-bg overflow-hidden">
        <p className={cn('text-white font-bold text-4xl md:text-7xl mb-4', isRTL ? 'font-arabic' : '')}>
          {e.cta.headline}
        </p>
        <p className={cn('text-white/70 text-xl mb-12', isRTL ? 'font-arabic' : '')}>
          {e.cta.sub}
        </p>
        <MagneticButton>
          <Link
            href="/contact"
            className="inline-flex items-center gap-3 px-10 py-5 rounded-full btn-primary font-mono font-bold text-sm tracking-widest uppercase hover:bg-white transition-colors duration-300"
          >
            {e.cta.button}
          </Link>
        </MagneticButton>
      </section>
    </>
  )
}
