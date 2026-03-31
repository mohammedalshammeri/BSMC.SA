'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import Image from 'next/image'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

const PORTFOLIO_ITEMS = [
  { id: 1, title: { ar: 'منصة مستقبل العقار', en: 'Future Real Estate Platform' }, category: { ar: 'تطوير وتصميم', en: 'Web Development' }, image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=1000' },
  { id: 2, title: { ar: 'حملة الإطلاق الكبرى', en: 'The Great Launch Campaign' }, category: { ar: 'تسويق رقمي', en: 'Digital Marketing' }, image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1000' },
  { id: 3, title: { ar: 'مؤتمر الابتكار التقني', en: 'Tech Innovation Summit' }, category: { ar: 'إدارة فعاليات', en: 'Event Management' }, image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1000' },
  { id: 4, title: { ar: 'تطبيق التوصيل الذكي', en: 'Smart Delivery App' }, category: { ar: 'تطبيقات الهاتف', en: 'Mobile App' }, image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&q=80&w=1000' }
]

export default function PortfolioHoverList() {
  const { isRTL } = useLanguage()
  const containerRef = useRef<HTMLElement>(null)
  const imageRevealRef = useRef<HTMLDivElement>(null)
  const [activeImage, setActiveImage] = useState<string | null>(null)

  useEffect(() => {
    const mm = gsap.matchMedia()
    
    mm.add("(min-width: 768px)", () => {
      const handleMouseMove = (e: MouseEvent) => {
        if (!imageRevealRef.current) return
        gsap.to(imageRevealRef.current, {
          x: e.clientX,
          y: e.clientY,
          duration: 0.8,
          ease: 'power3.out',
        })
      }
      
      window.addEventListener('mousemove', handleMouseMove)
      return () => window.removeEventListener('mousemove', handleMouseMove)
    })
    
    return () => mm.revert()
  }, [])

  return (
    <section ref={containerRef} className="py-24 bg-bg relative border-b border-white/5 cursor-none">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="mb-16">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            {isRTL ? 'أعمالنا' : 'Featured Work'}
          </h2>
          <p className="text-text-muted text-lg">
            {isRTL ? 'مشاريع صنعناها بشغف' : 'Projects crafted with passion'}
          </p>
        </div>

        <div className="flex flex-col w-full group/list">
          {PORTFOLIO_ITEMS.map((item) => (
            <div 
              key={item.id}
              className="relative w-full border-t border-white/10 py-10 flex flex-col md:flex-row items-start md:items-center justify-between group hover:bg-surface/30 transition-colors duration-500"
              onMouseEnter={() => {
                setActiveImage(item.image)
                if (imageRevealRef.current) {
                  gsap.to(imageRevealRef.current, { scale: 1, opacity: 1, duration: 0.4, ease: 'power2.out' })
                }
              }}
              onMouseLeave={() => {
                if (imageRevealRef.current) {
                  gsap.to(imageRevealRef.current, { scale: 0.8, opacity: 0, duration: 0.4, ease: 'power2.out' })
                }
              }}
            >
              <h3 className="text-3xl md:text-5xl font-bold text-white/50 group-hover:text-white transition-colors duration-500 z-10 relative">
                {item.title[isRTL ? 'ar' : 'en']}
              </h3>
              <p className="text-brand-accent mt-4 md:mt-0 md:text-xl font-mono opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 relative">
                {item.category[isRTL ? 'ar' : 'en']}
              </p>
            </div>
          ))}
          <div className="border-t border-white/10 w-full" />
        </div>
      </div>

      {/* Floating Image Reveal (Hidden on Mobile) */}
      <div 
        ref={imageRevealRef}
        className="fixed top-0 left-0 w-[400px] h-[300px] pointer-events-none z-50 rounded-2xl overflow-hidden opacity-0 scale-80 hidden md:block"
        style={{ transform: 'translate(-50%, -50%)' }}
      >
        {activeImage && (
          <Image 
            src={activeImage} 
            alt="Project Reveal" 
            fill 
            className="object-cover"
          />
        )}
      </div>
    </section>
  )
}