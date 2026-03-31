'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

gsap.registerPlugin(ScrollTrigger)

export default function IntroSection() {
  const { t, isRTL } = useLanguage()
  const i = t.home.intro
  const sectionRef = useRef<HTMLElement>(null)
  const labelRef   = useRef<HTMLDivElement>(null)
  const headRef    = useRef<HTMLHeadingElement>(null)
  const bodyRef    = useRef<HTMLParagraphElement>(null)
  const bottomRef  = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    gsap.fromTo(labelRef.current,
      { y: 20, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.7, ease: 'power3.out',
        scrollTrigger: { trigger: section, start: 'top 82%' },
      }
    )

    gsap.fromTo(headRef.current,
      { y: 50, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 1, ease: 'power4.out',
        scrollTrigger: { trigger: headRef.current, start: 'top 80%' },
      }
    )

    // Scrub: each word fades from dim to bright as it scrolls into view
    const words = bodyRef.current?.querySelectorAll('.intro-word')
    if (words) {
      gsap.fromTo(words,
        { opacity: 0.12 },
        {
          opacity: 1,
          ease: 'none',
          stagger: { each: 0.05 },
          scrollTrigger: {
            trigger: bodyRef.current,
            start: 'top 78%',
            end: 'bottom 55%',
            scrub: 1.2,
          },
        }
      )
    }

    gsap.fromTo(bottomRef.current,
      { y: 30, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: bottomRef.current, start: 'top 88%' },
      }
    )
  }, [])

  const bodyWords = i.body.split(' ')

  return (
    <section
      ref={sectionRef}
      className="section-padding px-6 md:px-10 border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto">

        {/* Label row with rule */}
        <div ref={labelRef} className={cn('flex items-center gap-6 mb-16', isRTL && 'flex-row-reverse')}>
          <p className="font-mono text-[10px] tracking-[0.4em] text-[#63A59F] uppercase shrink-0">
            {i.label}
          </p>
          <span className="flex-1 h-px bg-white/[0.08]" />
        </div>

        {/* Heading — large, editorial */}
        <h2
          ref={headRef}
          className={cn(
            'font-bold text-white mb-16',
            isRTL ? 'font-arabic text-right' : '',
          )}
          style={{
            fontSize: 'clamp(2.8rem, 6.5vw, 8rem)',
            lineHeight: 1.02,
            letterSpacing: isRTL ? '-0.01em' : '-0.03em',
          }}
        >
          {i.heading}
        </h2>

        {/* Body â€” word-by-word scrub reveal */}
        <p
          ref={bodyRef}
          className={cn(
            'mb-16 leading-relaxed',
            isRTL ? 'font-arabic text-right' : '',
          )}
          style={{
            fontSize: 'clamp(1.35rem, 2.4vw, 2.4rem)',
            lineHeight: 1.55,
            color: 'rgba(255,255,255,0.4)',
          }}
        >
          {bodyWords.map((word, idx) => (
            <span key={idx} className="intro-word inline">
              {word}{' '}
            </span>
          ))}
        </p>

        {/* Bottom row: sub tagline + CTA link */}
        <div
          ref={bottomRef}
          className={cn(
            'flex flex-col md:flex-row items-start md:items-center justify-between gap-6',
            isRTL && 'md:flex-row-reverse',
          )}
        >
          <p className={cn(
            'font-mono text-sm text-[#63A59F] tracking-widest uppercase',
            isRTL ? 'font-arabic normal-case tracking-normal' : '',
          )}>
            {i.sub}
          </p>
          <Link
            href="/about"
            className="font-mono text-xs tracking-[0.3em] text-white/50 uppercase border-b border-white/20 pb-0.5 hover:text-white hover:border-white transition-colors duration-300"
          >
            {i.link} {isRTL ? 'â†گ' : 'â†’'}
          </Link>
        </div>

      </div>
    </section>
  )
}
