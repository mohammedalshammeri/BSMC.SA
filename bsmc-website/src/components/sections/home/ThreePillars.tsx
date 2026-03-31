'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'
import { useCanvasStore } from '@/lib/store/canvasStore'

gsap.registerPlugin(ScrollTrigger)

export default function ThreePillars() {
  const { t, isRTL } = useLanguage()
  const p = t.home.pillars
  const sectionRef = useRef<HTMLElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  
  // Pillars logic
  const pillars = [
    { 
      id: 'tech',
      title: p.technology.title, 
      desc: p.technology.description, 
      tags: p.technology.tags, 
      num: '01',
      bgTheme: 'bg-[#000]'
    },
    { 
      id: 'marketing',
      title: p.marketing.title, 
      desc: p.marketing.description, 
      tags: p.marketing.tags, 
      num: '02',
      bgTheme: 'bg-[#060e0c]' // Base dark
    },
    { 
      id: 'events',
      title: p.events.title, 
      desc: p.events.description, 
      tags: p.events.tags, 
      num: '03',
      bgTheme: 'bg-[#103D47]' // Teal accented
    }
  ]

  const [activeIdx, setActiveIdx] = useState(0)

  useEffect(() => {
    // Cinematic Scroll Sync - 400vh tall to pin and scroll through 3 phases
    const ctx = gsap.context(() => {
      const slides = gsap.utils.toArray('.pillar-slide') as HTMLElement[]
      
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=300%",
          scrub: 1,
          pin: true,
          onUpdate: (self) => {
            // Determine active index roughly based on progress
            const progress = self.progress
            if (progress < 0.33) setActiveIdx(0)
            else if (progress < 0.66) setActiveIdx(1)
            else setActiveIdx(2)
          }
        }
      })

      // Animate slides wiping up from the bottom as you scroll
      slides.forEach((slide, i) => {
        if (i !== 0) {
          tl.fromTo(slide, 
            { yPercent: 100 }, 
            { yPercent: 0, ease: "none", duration: 1 }, 
            i - 1 // staggered onset based on index
          )
        }
      })

    }, sectionRef)
    
    return () => ctx.revert()
  }, [])

  return (
    <section 
      ref={sectionRef} 
      className="relative w-full overflow-hidden bg-black"
      style={{ height: '100vh' }}
    >

      {/* Floating Header fixed inside pinned section */}
      <div className={cn(
        "absolute top-8 md:top-12 left-0 right-0 z-50 px-6 md:px-12 flex items-center justify-between pointer-events-none mix-blend-difference",
        isRTL && "flex-row-reverse"
      )}>
        <p className="font-mono text-xs tracking-[0.4em] text-white uppercase opacity-50">
          Our Divisions
        </p>
        <div className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <div 
              key={i} 
              className={cn(
                "h-1 transition-all duration-500",
                activeIdx === i ? "w-8 bg-[#63A59F]" : "w-2 bg-white/20"
              )}
            />
          ))}
        </div>
      </div>

      {/* The 3 slides */}
      <div ref={containerRef} className="relative w-full h-full">
        {pillars.map((pillar, i) => (
          <div 
            key={pillar.id}
            className={cn(
              "pillar-slide absolute inset-0 w-full h-full flex flex-col justify-center px-6 md:px-24",
              pillar.bgTheme,
              i === 0 ? "z-10" : i === 1 ? "z-20" : "z-30"
            )}
            style={{ willChange: 'transform' }}
          >
            {/* Visual Background Elements per slide */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
               {pillar.id === 'tech' && (
                 <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, rgba(99,165,159,0.3) 0%, transparent 40%)' }} />
               )}
               {pillar.id === 'marketing' && (
                 <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%)' }} />
               )}
               {pillar.id === 'events' && (
                 <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.8) 0%, transparent 100%)' }} />
               )}
            </div>

            <div className={cn("relative z-10 w-full max-w-7xl mx-auto flex flex-col", isRTL && "text-right items-end")}>
              <span className="font-mono text-[clamp(4rem,10vw,8rem)] leading-none font-bold text-white/5 tabular-nums mb-4">
                {pillar.num}
              </span>
              
              <h2 
                className={cn(
                  "font-bold text-white leading-[0.95] mb-8",
                  isRTL && "font-arabic"
                )}
                style={{ fontSize: 'clamp(3rem, 8vw, 9rem)', letterSpacing: '-0.04em' }}
              >
                {pillar.title}
              </h2>
              
              <div className={cn(
                "flex flex-col md:flex-row gap-8 md:gap-24",
                isRTL && "md:flex-row-reverse"
              )}>
                <p className={cn(
                  "text-white/60 max-w-xl text-lg md:text-2xl leading-relaxed",
                  isRTL && "font-arabic"
                )}>
                  {pillar.desc}
                </p>
                
                <div className={cn("flex flex-wrap gap-3 align-start h-fit", isRTL && "justify-end")}>
                  {pillar.tags.map(tag => (
                    <span 
                      key={tag}
                      className="font-mono text-xs tracking-widest px-4 py-2 border border-white/20 text-white/80 rounded-full uppercase"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="mt-16">
                <Link 
                  href={`/services#${pillar.id}`}
                  className="group inline-flex items-center gap-4 border-b border-[#63A59F] pb-2 overflow-hidden"
                >
                  <span className="font-mono text-sm tracking-[0.3em] uppercase text-white group-hover:text-[#63A59F] transition-colors">
                    {isRTL ? 'اكتشف المزيد' : 'Explore Division'}
                  </span>
                  <span className={cn(
                    "font-mono text-[#63A59F] transition-transform duration-300 group-hover:translate-x-2 group-hover:-translate-y-2",
                    isRTL && "rotate-180 group-hover:-translate-x-2 group-hover:-translate-y-2"
                  )}>
                    ↗
                  </span>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
