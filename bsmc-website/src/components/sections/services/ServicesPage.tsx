'use client'

import { useRef } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import MagneticButton from '@/components/ui/MagneticButton'

function ServiceCategory({
  label, headline, body, services, id, isRTL, flip = false,
}: {
  label: string; headline: string; body: string; services: string[]; id: string; isRTL: boolean; flip?: boolean
}) {
  return (
    <section
      id={id}
      className="section-padding px-6 md:px-10 border-t border-white/5"
    >
      <div className={cn(
        'max-w-7xl mx-auto grid md:grid-cols-2 gap-12 md:gap-24 items-start',
        flip && 'md:grid-flow-dense',
        isRTL && 'direction-rtl'
      )}>
        {/* Info side */}
        <div className={cn(flip ? 'md:col-start-2' : '', isRTL && 'text-right')}>
          <p className="font-mono text-xs tracking-[0.3em] text-[#63A59F] uppercase mb-6">
            {label}
          </p>
          <h2 className={cn(
            'text-white font-bold leading-tight mb-6',
            'text-[clamp(1.8rem,4vw,4rem)]',
            isRTL ? 'font-arabic' : ''
          )}>
            {headline}
          </h2>
          <p className={cn('text-[#b4b4b4] text-lg leading-relaxed', isRTL ? 'font-arabic' : '')}>
            {body}
          </p>
        </div>

        {/* Services list */}
        <div className={cn(flip ? 'md:col-start-1' : '', isRTL && 'text-right')}>
          <ul className="flex flex-col gap-0">
            {services.map((service, i) => (
              <li
                key={i}
                className={cn(
                  'flex items-center gap-4 py-5 border-b border-white/10',
                  'text-[#b4b4b4] hover:text-white transition-colors duration-300 group',
                  isRTL ? 'flex-row-reverse font-arabic' : ''
                )}
              >
                <span className="font-mono text-xs text-[#63A59F] group-hover:text-[#63A59F]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="flex-1">{service}</span>
                <span className={cn(
                  'opacity-0 group-hover:opacity-100 text-[#63A59F] transition-opacity duration-300',
                  isRTL ? '←' : '→'
                )}>
                  {isRTL ? '←' : '→'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export default function ServicesPage() {
  const { t, isRTL } = useLanguage()
  const s = t.services

  return (
    <>
      {/* Hero */}
      <section className="min-h-[60vh] flex flex-col justify-end pb-24 px-6 md:px-10 pt-32">
        <div className={cn('max-w-7xl', isRTL && 'text-right mr-auto')}>
          <p className="font-mono text-xs tracking-[0.3em] text-[#63A59F] uppercase mb-8">
            {s.hero.label}
          </p>
          <h1 className={cn(
            'font-bold leading-[0.9] text-white mb-6',
            'text-[clamp(3rem,10vw,10rem)]',
            isRTL ? 'font-arabic' : ''
          )}>
            {s.hero.headline}
          </h1>
          <p className={cn('text-[#b4b4b4] text-xl max-w-xl', isRTL ? 'font-arabic' : '')}>
            {s.hero.sub}
          </p>
        </div>
      </section>

      {/* Marketing */}
      <ServiceCategory
        id="marketing"
        label={s.marketing.label}
        headline={s.marketing.headline}
        body={s.marketing.body}
        services={s.marketing.services}
        isRTL={isRTL}
      />

      {/* Technology */}
      <ServiceCategory
        id="technology"
        label={s.technology.label}
        headline={s.technology.headline}
        body={s.technology.body}
        services={s.technology.services}
        isRTL={isRTL}
        flip
      />

      {/* Events */}
      <ServiceCategory
        id="events"
        label={s.events.label}
        headline={s.events.headline}
        body={s.events.body}
        services={s.events.services}
        isRTL={isRTL}
      />

      {/* CTA */}
      <section className="section-padding px-6 md:px-10 text-center border-t border-white/5">
        <p className={cn('text-white font-bold text-4xl md:text-6xl mb-8', isRTL ? 'font-arabic' : '')}>
          {isRTL ? 'ابدأ مشروعك اليوم' : 'Start your project today'}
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
