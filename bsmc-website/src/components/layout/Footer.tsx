'use client'

import React from 'react'
import Link from 'next/link'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'
import MarqueeBand from '@/components/sections/home/MarqueeBand'
import BrandLogo from './BrandLogo'

const SERVICES = [
  { ar: 'تطوير الويب والتطبيقات',   en: 'Web & App Development', href: '/services' },
  { ar: 'التسويق الرقمي',           en: 'Digital Marketing',      href: '/services' },
  { ar: 'إدارة الفعاليات',          en: 'Event Management',       href: '/services' },
  { ar: 'الهوية البصرية',           en: 'Brand Identity',         href: '/services' },
  { ar: 'الذكاء الاصطناعي',         en: 'AI Integration',         href: '/services' },
]

const NAV_LINKS = [
  { ar: 'الرئيسية',  en: 'Home',     href: '/' },
  { ar: 'من نحن',    en: 'About',    href: '/about' },
  { ar: 'أعمالنا',  en: 'Work',     href: '/work' },
  { ar: 'المدونة',  en: 'Blog',     href: '/blog' },
  { ar: 'وظائف',    en: 'Careers',  href: '/careers' },
  { ar: 'تواصل',    en: 'Contact',  href: '/contact' },
]

export default function Footer() {
  const { isRTL } = useLanguage()
  const year = new Date().getFullYear()

  return (
    <footer className="relative z-10 w-full mt-32 overflow-hidden border-t border-white/10 bsmc-dark-bg text-white">

      {/* Lusion-style marquee band */}
      <MarqueeBand variant="gold" size="md" duration={45} />

      {/* Subtle modern teal glow — top */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[760px] h-px bg-gradient-to-r from-transparent via-[var(--bsmc-gold)]/70 to-transparent pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[580px] h-[220px] rounded-full bg-[var(--bsmc-gold)]/10 blur-[90px] pointer-events-none" />
      <div className="absolute inset-0 bg-dot-grid opacity-35 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-10">

        {/* ── Top strip ── */}
        <div className="py-14 md:py-20 grid grid-cols-1 md:grid-cols-3 gap-y-6 md:gap-y-8 gap-x-6 md:gap-x-20 items-center justify-items-center text-center">

          {/* Brand */}
          <div className="md:col-span-1 flex flex-col gap-5 items-center text-center">
            <Link href="/" className="group inline-flex items-center transition-opacity hover:opacity-85">
              <BrandLogo variant="light" withWordmark height={56} />
            </Link>
            <p className={cn(
              'text-white/70 leading-loose max-w-[210px]',
              isRTL ? 'font-arabic text-sm' : 'text-xs'
            )}>
              {isRTL
                ? 'حلول الأعمال المتكاملة — مقرنا حائل، نعمل في كل مكان.'
                : 'Business Solutions — Based in Hail, operating everywhere.'}
            </p>
            {/* Social */}
            <div className="flex gap-4 justify-center">
              {[
                { label: 'Instagram', href: 'https://www.instagram.com/bsmc.mena' },
                { label: 'LinkedIn',  href: 'https://www.linkedin.com/company/bsmc-sa' },
                { label: 'X',         href: 'https://x.com/bsmc_sa' },
              ].map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.03] text-white/70 hover:border-[var(--bsmc-gold)] hover:text-[var(--bsmc-gold)] hover:bg-white/10 transition-all duration-300"
                >
                  <span className="font-mono text-[9px] tracking-[0.1em] uppercase">{label[0]}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Center column: Services + Navigation */}
          <div className="md:col-span-1 flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-16 justify-center">
            <div className="flex flex-col gap-3 items-center text-center">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--bsmc-gold)] mb-2">{isRTL ? 'الخدمات' : 'Services'}</p>
              {SERVICES.map((s) => (
                <Link
                  key={s.href + s.en}
                  href={s.href}
                  className={cn('link-underline text-white/70 hover:text-white transition-colors duration-300', isRTL ? 'font-arabic text-sm' : 'text-sm')}
                >
                  {isRTL ? s.ar : s.en}
                </Link>
              ))}
            </div>

            <div className="flex flex-col gap-3 items-center text-center">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--bsmc-gold)] mb-2">{isRTL ? 'الموقع' : 'Navigation'}</p>
              {NAV_LINKS.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cn('link-underline text-white/70 hover:text-white transition-colors duration-300', isRTL ? 'font-arabic text-sm' : 'text-sm')}
                >
                  {isRTL ? n.ar : n.en}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div className="md:col-span-1 flex flex-col gap-4 items-center text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--bsmc-gold)] mb-2">
              {isRTL ? 'تواصل معنا' : 'Get in Touch'}
            </p>
            <a
              href="mailto:info@bsmc.sa"
              className="link-underline text-white/70 hover:text-white text-sm transition-colors duration-300 break-all"
            >
              info@bsmc.sa
            </a>
            <a
              href="tel:+966533315940"
              className="link-underline text-white/70 hover:text-white text-sm transition-colors duration-300 font-mono"
              dir="ltr"
            >
              +966 53 331 5940
            </a>
            <Link
              href="/contact"
              className="mt-4 btn-secondary text-xs py-3 px-5 self-start"
            >
              {isRTL ? 'ابدأ مشروعك' : 'Start a Project'}
            </Link>
          </div>
        </div>

        {/* ── Bottom bar ── */}
        <div className="py-6 border-t border-white/[0.05]">
          <div className="mx-auto w-full max-w-3xl flex flex-col md:flex-row items-center justify-center gap-3 md:gap-6 text-center">
            <p className="font-mono text-[10px] text-white/20 tracking-[0.2em] uppercase">
              © {year} BSMC — {isRTL ? 'جميع الحقوق محفوظة' : 'All rights reserved'}
            </p>
            <div className="flex gap-6">
              {[
                { ar: 'سياسة الخصوصية', en: 'Privacy Policy', href: '/privacy' },
                { ar: 'الشروط والأحكام', en: 'Terms',          href: '/terms' },
              ].map(({ ar, en, href }) => (
                <Link
                  key={href}
                  href={href}
                  className="font-mono text-[10px] text-white/20 hover:text-white/50 tracking-[0.15em] uppercase transition-colors duration-300"
                >
                  {isRTL ? ar : en}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}