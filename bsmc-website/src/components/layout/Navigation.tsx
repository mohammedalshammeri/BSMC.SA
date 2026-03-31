'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { gsap } from 'gsap'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

export default function Navigation() {
  const { isRTL } = useLanguage()
  const pathname = usePathname()
  
  const navRef = useRef<HTMLElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const linksRef = useRef<HTMLDivElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)

  const [menuOpen, setMenuOpen] = useState(false)

  const links = [
    { href: '/',         label: isRTL ? 'الرئيسية' : 'Home' },
    { href: '/about',    label: isRTL ? 'من نحن'   : 'About' },
    { href: '/services', label: isRTL ? 'خدماتنا'  : 'Services' },
    { href: '/work',     label: isRTL ? 'أعمالنا'  : 'Work' },
    { href: '/events',   label: isRTL ? 'الفعاليات': 'Events' },
    { href: '/blog',     label: isRTL ? 'المدونة'  : 'Blog' },
    { href: '/careers',  label: isRTL ? 'وظائف'    : 'Careers' },
    { href: '/contact',  label: isRTL ? 'تواصل'    : 'Contact' },
  ]

  useEffect(() => {
    if (!navRef.current) return
    gsap.fromTo(navRef.current,
      { y: -30, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.5, ease: 'power3.out', delay: 0.5 }
    )
  }, [])

  useEffect(() => {
    if (menuOpen) closeMenu()
  }, [pathname])

  const buildTimeline = useCallback(() => {
    const tl = gsap.timeline({ paused: true })
    const linkEls = linksRef.current?.querySelectorAll('.menu-link')

    tl.set(overlayRef.current, { display: 'flex' })
    tl.fromTo(overlayRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.5, ease: 'power2.inOut' }
    )
    
    if (linkEls) {
      tl.fromTo(linkEls,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.08 },
        "-=0.2"
      )
    }

    return tl
  }, [])

  const openMenu = useCallback(() => {
    setMenuOpen(true)
    tlRef.current?.kill()
    tlRef.current = buildTimeline()
    tlRef.current.play()
    document.body.style.overflow = 'hidden'
  }, [buildTimeline])

  const closeMenu = useCallback(() => {
    if (!tlRef.current) { setMenuOpen(false); return }
    tlRef.current.reverse().then(() => {
      setMenuOpen(false)
      if (overlayRef.current) overlayRef.current.style.display = 'none'
      document.body.style.overflow = ''
    })
  }, [])

  const toggleMenu = () => menuOpen ? closeMenu() : openMenu()

  return (
    <>
      {/* PERFECTLY MINIMAL HEADER */}
      <nav
        ref={navRef}
        className={cn(
          'fixed top-0 left-0 right-0 z-50 w-full flex items-center justify-between px-8 py-8 md:px-12 mix-blend-difference',
          isRTL && 'flex-row-reverse'
        )}
      >
        <Link
          href="/"
          className="text-white font-mono text-sm tracking-[0.2em] uppercase hover:opacity-50 transition-opacity"
        >
          BSMC
        </Link>

        <button
          onClick={toggleMenu}
          className="group relative flex flex-col items-end justify-center w-8 h-8 gap-2 cursor-pointer"
        >
          <span className={cn(
            'block h-[1px] bg-white transition-all duration-500 ease-in-out',
            menuOpen ? 'w-6 translate-y-[9px] rotate-45' : 'w-6 group-hover:w-4'
          )} />
          <span className={cn(
            'block h-[1px] bg-white transition-all duration-500 ease-in-out',
            menuOpen ? 'w-0 opacity-0' : 'w-6'
          )} />
          <span className={cn(
            'block h-[1px] bg-white transition-all duration-500 ease-in-out',
            menuOpen ? 'w-6 -translate-y-[9px] -rotate-45' : 'w-4 group-hover:w-6'
          )} />
        </button>
      </nav>

      {/* MINIMAL OVERLAY MENU */}
      <div
        ref={overlayRef}
        className="fixed inset-0 z-40 hidden flex-col justify-center bg-black"
      >
        <div className="w-full max-w-7xl mx-auto px-8 md:px-12">
          <div ref={linksRef} className={cn("flex flex-col gap-6", isRTL && "items-end text-right")}>
            {links.map((link, idx) => (
              <div key={link.href} className="overflow-hidden">
                <Link
                  href={link.href}
                  className="menu-link flex items-baseline gap-4 group"
                >
                  <span className="font-mono text-xs text-white/30 tracking-widest">
                    0{idx + 1}
                  </span>
                  <span className="text-4xl md:text-6xl text-white font-light lowercase tracking-widest hover:italic transition-all duration-300">
                    {link.label}
                  </span>
                </Link>
              </div>
            ))}
          </div>

          <div className="absolute bottom-12 left-8 md:left-12 right-8 md:right-12 flex justify-between items-end border-t border-white/10 pt-6">
             <div className="font-mono text-[10px] text-white/50 tracking-[0.2em] uppercase">
                business solutions marketing
             </div>
             <a href="mailto:info@bsmc.sa" className="font-mono text-[10px] text-white hover:text-white/50 tracking-[0.2em] uppercase transition-colors">
                info@bsmc.sa
             </a>
          </div>
        </div>
      </div>
    </>
  )
}