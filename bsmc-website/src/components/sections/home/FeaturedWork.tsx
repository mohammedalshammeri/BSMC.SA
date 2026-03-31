'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { projects } from '@/content/projects'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'
import { useCanvasStore } from '@/lib/store/canvasStore'

gsap.registerPlugin(ScrollTrigger)

export default function FeaturedWork() {
  const { t, isRTL, lang } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const bgTextRef = useRef<HTMLDivElement>(null)
  
  const featured = projects.filter(p => p.featured).slice(0, 6)
  const setHoveredImage = useCanvasStore((s) => s.setHoveredImage)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const section = sectionRef.current
      const track = trackRef.current
      const bgText = bgTextRef.current
      
      if (!section || !track || !bgText) return

      // Calculate total scroll distance
      const getScrollAmount = () => {
        let trackWidth = track.scrollWidth
        return -(trackWidth - window.innerWidth)
      }

      // 1. Horizontal Scroll Tween
      const tween = gsap.to(track, {
        x: () => isRTL ? Math.abs(getScrollAmount()) : getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${track.scrollWidth}`, // Scroll duration equals track width for 1:1 speed
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        }
      })

      // 2. Parallax Background Text (moves slightly faster/slower)
      gsap.to(bgText, {
        x: () => isRTL ? "20%" : "-20%",
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${track.scrollWidth}`,
          scrub: 0.5,
          invalidateOnRefresh: true,
        }
      })

      // 3. Image inner parallax
      const images = gsap.utils.toArray('.project-image-inner') as HTMLElement[]
      images.forEach((img) => {
        gsap.to(img, {
          xPercent: isRTL ? -20 : 20,
          ease: 'none',
          scrollTrigger: {
            trigger: section, // driven by the same main scroll
            start: 'top top',
            end: () => `+=${track.scrollWidth}`,
            scrub: true,
          }
        })
      })

    }, sectionRef)
    
    return () => ctx.revert()
  }, [isRTL])

  return (
    <section 
      ref={sectionRef} 
      className="relative w-full h-screen overflow-hidden bg-[#060e0c]"
    >
      {/* Massive Background Typography */}
      <div 
        ref={bgTextRef}
        className="absolute top-1/2 -translate-y-1/2 left-0 whitespace-nowrap pointer-events-none opacity-5 mix-blend-screen"
        style={{ willChange: 'transform' }}
      >
        <h2 className="font-mono font-black uppercase text-[25vw] leading-none tracking-tighter text-white">
          {isRTL ? "مشاريع استثنائية • إرث رقمي • 2026 • " : "SELECTED WORKS • DIGITAL LEGACY • 2026 • "}
        </h2>
      </div>

      {/* Floating Header */}
      <div className={cn(
        "absolute top-8 left-0 right-0 z-50 px-8 flex items-center justify-between pointer-events-none mix-blend-difference",
        isRTL && "flex-row-reverse"
      )}>
        <p className="font-mono text-xs tracking-[0.4em] text-white uppercase">
          {isRTL ? "الـمـعـرض" : "Showcase"}
        </p>
        <p className="font-mono text-xs tracking-widest text-[#63A59F] uppercase">
          [ 06 ]
        </p>
      </div>

      {/* The Scrolling Track */}
      <div 
        ref={trackRef} 
        className={cn(
          "absolute top-0 flex items-center h-full w-[max-content] pb-10",
          isRTL ? "right-0 flex-row-reverse pl-[15vw]" : "left-0 pr-[15vw]"
        )}
        style={{ willChange: 'transform' }}
      >
        {/* Leading Spacer */}
        <div className="w-[15vw] h-full flex-shrink-0" />

        {featured.map((project, i) => (
          <div 
            key={project.id} 
            className="group relative w-[75vw] sm:w-[50vw] lg:w-[35vw] h-[65vh] flex-shrink-0 mx-[5vw]"
            onMouseEnter={() => setHoveredImage(project.coverImage)}
            onMouseLeave={() => setHoveredImage(null)}
          >
            {/* The Image Container with sharp geometry */}
            <div className="w-full h-full overflow-hidden relative">
              <div 
                className="project-image-inner absolute inset-[-20%] w-[140%] h-[140%]"
                style={{ willChange: 'transform' }}
              >
                <Image
                  src={project.coverImage}
                  alt={project.title[lang]}
                  fill
                  sizes="(max-width: 768px) 75vw, 35vw"
                  className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700 opacity-60 group-hover:opacity-20 scale-100 group-hover:scale-110"
                />
              </div>
              
              {/* Overlay Gradient for contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none" />
            </div>

            {/* Content layered on top */}
            <Link 
              href={`/work/${project.slug}`}
              className={cn(
                "absolute inset-0 z-10 flex flex-col justify-end p-8 md:p-12 text-white",
                isRTL && "items-end text-right"
              )}
            >
              <div className="overflow-hidden">
                <span className="block font-mono text-[10px] tracking-[0.3em] text-[#63A59F] uppercase mb-4 translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 ease-out">
                  {project.tags[0]} • {project.year}
                </span>
              </div>
              
              <h3 
                className={cn(
                  "font-bold leading-[1.1] text-4xl md:text-6xl max-w-lg",
                  isRTL && "font-arabic"
                )}
              >
                {project.title[lang]}
              </h3>

              {/* Minimalist divider */}
              <div className="w-0 h-px bg-white/50 mt-8 group-hover:w-full transition-all duration-700 ease-out" />
            </Link>

            {/* Background Index Number */}
            <span className={cn(
              "absolute -top-10 -z-10 font-mono text-[8vw] font-black leading-none text-white/5 tabular-nums pointer-events-none transition-all duration-700 group-hover:text-[#63A59F]/10 group-hover:-translate-y-8",
              isRTL ? "-right-4" : "-left-4"
            )}>
              0{i + 1}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
