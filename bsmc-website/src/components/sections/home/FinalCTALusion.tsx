'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger)

/**
 * Lusion-style final CTA — single oversized line, fully centered.
 */
export default function FinalCTALusion() {
  const { isRTL } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cta-anim',
        { opacity: 0, y: 0 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          stagger: 0.13,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
          },
        }
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative flex min-h-[70vh] items-center justify-center overflow-hidden bg-white px-6 py-10 md:px-10 md:py-16"
    >
      <div className="pointer-events-none absolute top-0 left-1/2 h-[32rem] w-[64rem] -translate-x-1/2 rounded-full bg-[var(--bsmc-modern-teal)]/[0.07] blur-[140px]" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-[24rem] w-[48rem] -translate-x-1/2 rounded-full bg-[var(--bsmc-gold)]/[0.05] blur-[120px]" />

      <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center text-center">
        {/* Kicker */}
        <p className="cta-anim mb-6 flex w-full items-center justify-center gap-3 text-center font-mono text-base uppercase tracking-[0.4em] md:text-xl">
          <span className="inline-block h-px w-12 bg-[var(--bsmc-gold)]" />
          <span>{isRTL ? 'لنبدأ' : 'Let’s Start'}</span>
          <span className="inline-block h-px w-12 bg-[var(--bsmc-gold)]" />
        </p>

        {/* Headline */}
        <h2
          className={cn(
            'cta-anim text-[clamp(2.4rem,8vw,9rem)] font-black leading-[1.05] text-[var(--bsmc-deep-teal)]',
            isRTL ? 'font-arabic' : 'tracking-[-0.05em]'
          )}
        >
          {isRTL ? (
            <>
              فكرتك الكبيرة{' '}
              <span className="text-[var(--bsmc-modern-teal)]">
                جاهزة للانطلاق؟
              </span>
            </>
          ) : (
            <>
              Is your big idea{' '}
              <span className="text-[var(--bsmc-modern-teal)]">
                ready to go wild?
              </span>
            </>
          )}
        </h2>

        {/* Buttons */}
        <div
          className="cta-anim flex w-full flex-wrap items-center justify-center gap-4 md:gap-6"
          style={{ marginTop: 70 }}
        >
          <Link
            href="/contact"
            dir="ltr"
            className={cn(
              'group inline-flex min-h-[36px] min-w-[120px] items-center justify-center gap-2 rounded-full bg-[var(--bsmc-deep-teal)] px-4 py-2 text-sm font-bold text-white transition-all hover:scale-[1.04] hover:bg-[var(--bsmc-charcoal)] md:min-h-[36px] md:min-w-[120px] md:px-5 md:text-base',
              'whitespace-nowrap leading-[1.3]',
              isRTL ? 'font-arabic' : ''
            )}
          >
            {isRTL ? (
              <>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4 shrink-0 rotate-180 transition-transform group-hover:-translate-x-1"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>

                <span dir="rtl" className="block leading-[1.3]">
                  لنتحدث
                </span>
              </>
            ) : (
              <>
                <span className="block leading-[1.3]">
                  Let's talk
                </span>

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </>
            )}
          </Link>

          <a
            href="https://wa.me/966533315940"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'inline-flex min-h-[36px] min-w-[120px] items-center justify-center gap-2 rounded-full border-2 border-[var(--bsmc-deep-teal)]/20 bg-white px-4 py-2 text-sm font-bold text-[var(--bsmc-deep-teal)] transition-all hover:scale-[1.04] hover:border-[var(--bsmc-gold)] hover:bg-[var(--bsmc-gold)]/10 md:min-h-[36px] md:min-w-[120px] md:px-5 md:text-base',
              'whitespace-nowrap leading-[1.3]',
              isRTL ? 'font-arabic' : ''
            )}
          >
            {isRTL ? (
              <>
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-4 w-4 shrink-0"
                >
                  <path d="M.057 24l1.687-6.163a11.867 11.867 0 0 1-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 0 1 8.413 3.488 11.824 11.824 0 0 1 3.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 0 1-5.688-1.448L.057 24zM6.6 20.13c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                </svg>

                <span className="block leading-[1.3]">
                  واتساب
                </span>
              </>
            ) : (
              <>
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-4 w-4 shrink-0"
                >
                  <path d="M.057 24l1.687-6.163a11.867 11.867 0 0 1-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 0 1 8.413 3.488 11.824 11.824 0 0 1 3.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 0 1-5.688-1.448L.057 24zM6.6 20.13c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.570-.01c-.198 0-.520.074-.792.372s-1.040 1.016-1.040 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.360.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                </svg>

                <span className="block leading-[1.3]">
                  WhatsApp
                </span>
              </>
            )}
          </a>
        </div>

        {/* Contact strip */}
        <div
          className="cta-anim flex w-full justify-center"
          style={{ marginTop: 100 }}
        >
          <div className="inline-flex flex-col items-center">
            {/* الخط فوق الكلام بالضبط */}
            <div className="h-px w-full bg-[var(--bsmc-soft-teal)]/70" />

            {/* النصوص */}
            <div
              className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-[var(--bsmc-charcoal)]/80"
              style={{ marginTop: 45 }}
            >
              <a
                href="mailto:info@bsmc.sa"
                className="link-underline font-mono text-sm md:text-base"
              >
                info@bsmc.sa
              </a>

              <span className="hidden h-1 w-1 rounded-full bg-[var(--bsmc-charcoal)]/30 md:block" />

              <a
                href="tel:+966533315940"
                dir="ltr"
                className="link-underline font-mono text-sm md:text-base"
              >
                +966 53 331 5940
              </a>

              <span className="hidden h-1 w-1 rounded-full bg-[var(--bsmc-charcoal)]/30 md:block" />

              <span
                className={cn(
                  'text-sm md:text-base',
                  isRTL ? 'font-arabic' : 'font-mono'
                )}
              >
                {isRTL ? 'حائل، المملكة العربية السعودية' : 'Hail, Saudi Arabia'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}