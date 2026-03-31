'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '@/context/LanguageContext'

export default function StatsSection() {
  const { isRTL } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)

  const stats = [
    { id: 1, endValue: 500, suffix: '+', label: { ar: 'مشروع ناجح', en: 'Successful Projects' } },
    { id: 2, endValue: 10, suffix: 'M+', label: { ar: 'ظهور للماركات', en: 'Brand Impressions' } },
    { id: 3, endValue: 99, suffix: '%', label: { ar: 'استقرار تقني', en: 'Uptime & Stability' } },
    { id: 4, endValue: 50, suffix: '+', label: { ar: 'شريك استراتيجي', en: 'Strategic Partners' } },
  ]

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const ctx = gsap.context(() => {
      const counters = gsap.utils.toArray<HTMLElement>('.stat-counter')
      
      counters.forEach((counter) => {
        const targetObj = { val: 0 }
        const endValue = parseFloat(counter.getAttribute('data-value') || '0')
        
        gsap.to(targetObj, {
          val: endValue,
          duration: 3,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: counter,
            start: 'top 85%',
          },
          onUpdate: () => {
            if (counter) {
              counter.innerText = Math.floor(targetObj.val).toString()
            }
          }
        })
      })

      gsap.fromTo('.stat-box', 
        { y: 50, opacity: 0 },
        { 
          y: 0, opacity: 1, duration: 1, stagger: 0.15,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%'
          }
        }
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} className="py-24 md:py-32 bg-bg relative overflow-hidden border-y border-white/5">
      <div className="absolute inset-0 bg-surface/30 mix-blend-overlay pointer-events-none" />
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 md:gap-16">
          {stats.map((stat) => (
            <div key={stat.id} className="stat-box flex flex-col items-center justify-center text-center space-y-4">
              <div className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white via-white/80 to-brand-accent/60 drop-shadow-sm">
                <span className="stat-counter" data-value={stat.endValue}>0</span>
                <span>{stat.suffix}</span>
              </div>
              <p className="text-text-muted font-medium tracking-wide uppercase text-sm md:text-base opacity-80">
                {stat.label[isRTL ? 'ar' : 'en']}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
