'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

gsap.registerPlugin(ScrollTrigger)

export default function HomeCTA() {
  const { isRTL } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)
  
  const text1Ref = useRef<HTMLDivElement>(null)
  const text2Ref = useRef<HTMLDivElement>(null)
  const text3Ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Pin the section and scrub text coming up
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=150%',
          scrub: 1,
          pin: true,
        }
      })
      
      tl.to('.cta-bg-layer', { scale: 1.1, opacity: 0.8, duration: 1 })
      
      tl.fromTo(text1Ref.current,
        { opacity: 0, y: 150, rotateX: -45 },
        { opacity: 1, y: 0, rotateX: 0, duration: 2, ease: "power2.out" }
      )
      
      tl.fromTo(text2Ref.current,
        { opacity: 0, y: 150, rotateX: -45 },
        { opacity: 1, y: 0, rotateX: 0, duration: 2, ease: "power2.out" },
        "-=1.5"
      )

      tl.fromTo(text3Ref.current,
        { opacity: 0, y: 100, scale: 0.8 },
        { opacity: 1, y: 0, scale: 1, duration: 2, ease: "power3.out" },
        "-=1"
      )

    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section 
      ref={sectionRef} 
      className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-black text-center"
      style={{ perspective: '1000px' }}
    >
      <div className="cta-bg-layer absolute inset-0 opacity-0 bg-[radial-gradient(circle_at_50%_120%,rgba(99,165,159,0.3),rgba(0,0,0,1)_60%)] pointer-events-none" />
      
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 flex flex-col items-center justify-center h-full gap-4">
        
        <div ref={text1Ref} className="will-change-transform origin-bottom">
          <h2 className={cn(
            "font-black text-white/50 leading-[0.8] tracking-tighter uppercase",
            isRTL && "font-arabic tracking-normal"
          )} style={{ fontSize: 'clamp(3rem, 10vw, 12rem)' }}>
            {isRTL ? "لدينا الفريق" : "WE HAVE"}
          </h2>
        </div>

        <div ref={text2Ref} className="will-change-transform origin-bottom">
          <h2 className={cn(
            "font-black text-white leading-[0.8] tracking-tighter uppercase",
            isRTL && "font-arabic tracking-normal"
          )} style={{ fontSize: 'clamp(3.5rem, 12vw, 14rem)' }}>
            {isRTL ? "هل لديك الرؤية؟" : "THE VISION?"}
          </h2>
        </div>

        <div ref={text3Ref} className="mt-16 sm:mt-24 pointer-events-auto will-change-transform">
          <Link
            href="/contact"
            className="group relative inline-flex items-center justify-center w-40 h-40 md:w-56 md:h-56 bg-white rounded-full text-black hover:scale-105 transition-transform duration-500 ease-out"
            data-cursor-text={isRTL ? 'إبدأ الآن' : 'Start'}
          >
            <span className={cn(
              "font-bold text-xl md:text-3xl uppercase tracking-widest absolute z-10 mix-blend-difference text-white",
              isRTL && "font-arabic"
            )}>
               {isRTL ? "تواصل" : "TALK"}
            </span>
            <div className="absolute inset-0 bg-[#63A59F] rounded-full scale-0 group-hover:scale-100 transition-transform duration-500 ease-out origin-center" />
          </Link>
        </div>

      </div>
    </section>
  )
}
