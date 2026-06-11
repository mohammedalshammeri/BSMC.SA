'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { gsap } from 'gsap'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'
import BrandLogo from './BrandLogo'

export default function Navigation() {
  const { isRTL } = useLanguage()
  const pathname = usePathname()
  
  const navRef = useRef<HTMLElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const linksRef = useRef<HTMLDivElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)

  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const links = [
    { href: '/',         label: isRTL ? 'الرئيسية' : 'Home',     num: '01' },
    { href: '/about',    label: isRTL ? 'من نحن'   : 'About',    num: '02' },
    { href: '/services', label: isRTL ? 'خدماتنا'  : 'Services', num: '03' },
    { href: '/work',     label: isRTL ? 'أعمالنا'  : 'Work',     num: '04' },
    { href: '/blog',     label: isRTL ? 'المدونة'  : 'Blog',     num: '05' },
    { href: '/careers',  label: isRTL ? 'وظائف'    : 'Careers',  num: '06' },
    { href: '/contact',  label: isRTL ? 'تواصل'    : 'Contact',  num: '07' },
  ]

  // Track scroll for nav background
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!navRef.current) return
    gsap.fromTo(navRef.current,
      { y: -24, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out', delay: 0.4 }
    )
  }, [])

  useEffect(() => {
    if (menuOpen) closeMenu()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  const buildTimeline = useCallback(() => {
    const tl = gsap.timeline({ paused: true })
    const linkEls = linksRef.current?.querySelectorAll('.menu-link')

    tl.set(overlayRef.current, { display: 'flex' })
    tl.fromTo(overlayRef.current,
      { clipPath: 'inset(0 0 100% 0)' },
      { clipPath: 'inset(0 0 0% 0)', duration: 0.65, ease: 'power4.inOut' }
    )
    if (linkEls) {
      tl.fromTo(linkEls,
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out', stagger: 0.07 },
        '-=0.25'
      )
    }
    tl.fromTo('.menu-footer-item',
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.06 },
      '-=0.4'
    )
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
      {/* ── MAIN NAV BAR ── */}
      <nav
        ref={navRef}
        className={cn(
          'fixed top-0 left-0 right-0 z-50 w-full flex items-center justify-between px-4 md:px-10 transition-all duration-500',
          scrolled
            ? 'py-2 md:py-2.5 bg-white/95 backdrop-blur-2xl border-b border-[var(--bsmc-soft-teal)] shadow-[0_16px_60px_rgba(13,58,71,0.08)]'
            : 'py-2.5 md:py-3 bg-white/94 backdrop-blur-2xl border-b border-[var(--bsmc-soft-teal)]/80 shadow-[0_10px_40px_rgba(13,58,71,0.06)]'
        )}
      >
        {/* Logo */}
        <Link
          href="/"
          aria-label="BSMC Home"
          className="group relative flex items-center transition-opacity hover:opacity-85"
        >
          <BrandLogo variant="dark" withWordmark height={44} className="md:h-[52px] lg:h-[56px]" />
        </Link>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {/* Active page indicator */}
          <span className={cn(
            "hidden md:block font-mono text-[10px] tracking-[0.3em] uppercase",
            "text-[var(--bsmc-charcoal)]/70"
          )}>
            {links.find(l => l.href === pathname)?.num ?? ''}
          </span>

          {/* Hamburger */}
          <button
            onClick={toggleMenu}
            aria-label={menuOpen ? (isRTL ? 'إغلاق القائمة' : 'Close menu') : (isRTL ? 'فتح القائمة' : 'Open menu')}
            className={cn(
              "group relative flex h-11 w-11 md:h-12 md:w-12 flex-col items-center justify-center gap-[5px] rounded-2xl border border-[var(--bsmc-soft-teal)] bg-white shadow-[0_12px_30px_rgba(13,58,71,0.08)] backdrop-blur-md transition-all duration-300 cursor-pointer hover:border-[var(--bsmc-modern-teal)] hover:bg-[var(--bsmc-soft-teal)]/60"
            )}
          >
            <span className={cn(
              'block h-[1.5px] rounded-full transition-all duration-400 ease-in-out',
              !menuOpen ? 'bg-[var(--bsmc-deep-teal)]' : 'bg-white',
              menuOpen ? 'w-5 translate-y-[6.5px] rotate-45' : 'w-5'
            )} />
            <span className={cn(
              'block h-[1.5px] rounded-full transition-all duration-400 ease-in-out',
              menuOpen ? 'w-0 opacity-0 bg-white' : 'w-3.5 ms-auto me-[5px]',
              !menuOpen ? 'bg-[var(--bsmc-modern-teal)]' : 'bg-[var(--bsmc-gold)]'
            )} />
            <span className={cn(
              'block h-[1.5px] rounded-full transition-all duration-400 ease-in-out',
              !menuOpen ? 'bg-[var(--bsmc-deep-teal)]' : 'bg-white',
              menuOpen ? 'w-5 -translate-y-[6.5px] -rotate-45' : 'w-5'
            )} />
          </button>
        </div>
      </nav>

      {/* ── FULL-SCREEN OVERLAY MENU ── */}
      <div
        ref={overlayRef}
        className="fixed inset-0 z-40 hidden flex-col bsmc-dark-bg"
        style={{ clipPath: 'inset(0 0 100% 0)' }}
      >
        {/* Background texture */}
        <div className="absolute inset-0 bg-dot-grid opacity-20 pointer-events-none" />
        {/* Ambient Glow */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-[var(--bsmc-modern-teal)]/10 blur-[120px] pointer-events-none" />

        {/* Nav links */}
        <div className="flex-1 flex items-center w-full max-w-7xl mx-auto px-8 md:px-14 lg:px-20">
          <div ref={linksRef} className={cn('flex flex-col gap-1 w-full', isRTL ? 'items-start text-right' : 'items-start text-left')}>
            {links.map((link) => {
              const isActive = pathname === link.href
              return (
                <div key={link.href} className="overflow-hidden w-full">
                  <Link
                    href={link.href}
                    onClick={closeMenu}
                    className="menu-link group flex items-baseline gap-5 py-3 border-b border-white/5 w-full transition-colors duration-200 hover:border-[var(--bsmc-modern-teal)]/30"
                  >
                    <span className="font-mono text-[10px] text-white/30 tracking-[0.3em] shrink-0 group-hover:text-[var(--bsmc-modern-teal)] transition-colors duration-300">
                      {link.num}
                    </span>
                    <span className={cn(
                      'text-3xl md:text-5xl lg:text-6xl font-light tracking-[-0.01em] transition-all duration-300',
                      isActive ? 'text-[var(--bsmc-modern-teal)] font-medium' : 'text-white/80 group-hover:text-white',
                      isRTL ? 'font-arabic' : 'hover:tracking-[0.01em]'
                    )}>
                      {link.label}
                    </span>
                    {isActive && (
                      <span className="ms-auto shrink-0 text-[var(--bsmc-modern-teal)]">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M2 8h12M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                    )}
                  </Link>
                </div>
              )
            })}
          </div>
        </div>

        {/* Footer strip */}
        <div className="w-full max-w-7xl mx-auto px-8 md:px-14 lg:px-20 pb-10 pt-6 border-t border-white/10">
          <div className="flex flex-wrap gap-x-10 gap-y-3 items-center justify-between">
            <span className="menu-footer-item font-mono text-[10px] text-[var(--bsmc-soft-teal)] tracking-[0.25em] uppercase">
              BSMC — Business Solutions
            </span>
            <div className="flex items-center gap-8">
              {[
                { label: 'info@bsmc.sa', href: 'mailto:info@bsmc.sa' },
                { label: 'Instagram', href: 'https://www.instagram.com/bsmc.mena' },
                { label: 'LinkedIn', href: 'https://www.linkedin.com/company/bsmc-sa' },
              ].map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="menu-footer-item font-mono text-[10px] text-white/50 hover:text-[var(--bsmc-modern-teal)] tracking-[0.2em] uppercase transition-colors duration-300"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}