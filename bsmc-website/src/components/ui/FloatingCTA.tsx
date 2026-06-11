'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import Link from 'next/link'
import { useLanguage } from '@/context/LanguageContext'

export default function FloatingCTA() {
  const { lang, isRTL } = useLanguage()
  const btnRef = useRef<HTMLAnchorElement>(null)
  const hoverZoneRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Show only after scrolling past the initial hero
    const handleScroll = () => {
      if (window.scrollY > window.innerHeight * 0.8) {
        setIsVisible(true)
      } else {
        setIsVisible(false)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll() // initial check
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!isVisible) {
      gsap.to(btnRef.current, { scale: 0, opacity: 0, duration: 0.5, ease: 'power3.in' })
      return
    }
    gsap.to(btnRef.current, { scale: 1, opacity: 1, duration: 0.8, ease: 'elastic.out(1, 0.5)' })
  }, [isVisible])

  useEffect(() => {
    // Magnetic Pull Logic
    const btn = btnRef.current
    const zone = hoverZoneRef.current
    if (!btn || !zone) return

    const onMouseMove = (e: MouseEvent) => {
      const rect = zone.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      
      const distanceX = e.clientX - centerX
      const distanceY = e.clientY - centerY
      
      // If within 150px of center, pull it
      const distance = Math.sqrt(distanceX ** 2 + distanceY ** 2)
      
      if (distance < 150) {
        gsap.to(btn, {
          x: distanceX * 0.4,
          y: distanceY * 0.4,
          duration: 0.4,
          ease: 'power3.out'
        })
      } else {
        gsap.to(btn, {
          x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)'
        })
      }
    }

    window.addEventListener('mousemove', onMouseMove)
    return () => window.removeEventListener('mousemove', onMouseMove)
  }, [])

  return (
    <div 
      ref={hoverZoneRef}
      className={`fixed bottom-8 ${isRTL ? 'left-8' : 'right-8'} z-[90] w-32 h-32 flex items-center justify-center pointer-events-none`}
    >
      <Link
        ref={btnRef}
        href="/contact"
        className="pointer-events-auto w-20 h-20 bg-[var(--bsmc-gold)] text-black rounded-full flex items-center justify-center font-mono text-xs uppercase tracking-widest hover:scale-110 hover:bg-white transition-colors"
        style={{ scale: 0, opacity: 0, willChange: 'transform' }}
        data-cursor-text={isRTL ? "ابنِ إرثك" : "Let's Talk"}
      >
        <div className="absolute inset-1 rounded-full border border-black/20 animate-spin-slow border-t-black/50" />
        {isRTL ? 'تواصل' : 'Start'}
      </Link>
    </div>
  )
}
