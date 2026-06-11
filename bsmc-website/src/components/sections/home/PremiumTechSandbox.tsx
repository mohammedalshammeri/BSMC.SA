'use client'

import Image from 'next/image'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

const PRODUCTS = [
  {
    nameAr: 'بزار',
    nameEn: 'Bazaar',
    descriptionAr: 'منصة تجارة إلكترونية تساعد التجار على إطلاق وإدارة متاجرهم الرقمية بسهولة.',
    descriptionEn: 'An eCommerce platform for launching and managing digital stores with ease.',
    logo: '/images/Bazaar.png',
  },
  {
    nameAr: 'فود سلوشنز',
    nameEn: 'Food Solutions',
    descriptionAr: 'نظام تقني للمطاعم والكافيهات لإدارة الطلبات والقوائم والفروع والتوصيل.',
    descriptionEn: 'A restaurant system for managing orders, menus, branches, and delivery.',
    logo: '/images/Food Solutions.png',
  },
  {
    nameAr: 'قضية 222',
    nameEn: 'Case 222',
    descriptionAr: 'لعبة تفاعلية تعتمد على التحقيق وحل الألغاز وتحليل الأدلة.',
    descriptionEn: 'An interactive investigation game built around clues, choices, and mystery solving.',
    logo: '/images/Case222.png',
  },
] as const

export default function PremiumTechSandbox() {
  const { isRTL } = useLanguage()

  return (
    <section
      id="tech-sandbox"
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative overflow-hidden bg-gradient-to-b from-white to-[#FAFAFA] text-[var(--bsmc-deep-teal)]"
      style={{ paddingTop: 'clamp(4rem, 7vw, 7rem)', paddingBottom: 'clamp(6rem, 9vw, 9rem)' }}
    >
      <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-10" />

      <div
        className="relative z-10 mx-auto flex flex-col items-center text-center"
        style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)', marginLeft: 'auto', marginRight: 'auto' }}
      >
        <div className="mb-7 flex w-full flex-col items-center justify-center gap-3 md:mb-9">
          <p className={cn(
            'm-0 text-center text-2xl font-black uppercase tracking-[0.32em] text-[var(--bsmc-modern-teal)] md:text-4xl',
            isRTL && 'font-arabic text-3xl tracking-normal md:text-5xl'
          )}>
            {isRTL ? 'منتجاتنا التقنية المميزة' : 'Our Digital Products'}
          </p>
          <span className="block h-px w-44 max-w-[58vw] bg-[var(--bsmc-modern-teal)]/45" />
        </div>

        <h2 className={cn(
          'mb-7 w-full max-w-full font-black leading-[1.08] text-[clamp(2.4rem,6.5vw,6.75rem)] text-[var(--bsmc-deep-teal)]',
          isRTL ? 'font-arabic tracking-normal' : 'tracking-[-0.04em]'
        )}>
          {isRTL ? 'منتجات BSMC' : 'BSMC Products'}
        </h2>

        <p className={cn(
          'mx-auto max-w-4xl text-xl font-semibold leading-relaxed text-[var(--bsmc-charcoal)]/85 md:text-2xl lg:text-3xl',
          isRTL ? 'font-arabic font-black leading-loose' : ''
        )}>
          {isRTL
            ? 'حلول تقنية جاهزة طورتها BSMC لخدمة التجارة، المطاعم، والتجارب التفاعلية.'
            : 'Ready digital solutions by BSMC for commerce, restaurants, and interactive experiences.'}
        </p>
      </div>

      <div
        className="relative z-10 mx-auto mt-16 grid grid-cols-1 gap-6 md:mt-20 md:grid-cols-3 md:gap-7 lg:gap-8"
        style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)', marginLeft: 'auto', marginRight: 'auto' }}
      >
        {PRODUCTS.map((product) => (
          <article
            key={product.nameEn}
            className="flex min-h-[28rem] flex-col items-center justify-between rounded-[2rem] border border-[var(--bsmc-soft-teal)]/70 bg-white p-7 text-center shadow-[0_24px_80px_-34px_rgba(13,58,71,0.28)] md:p-8"
          >
            <div className="flex h-56 w-full items-center justify-center rounded-3xl bg-[#F7FAFA] p-8">
              <Image
                src={product.logo}
                alt={isRTL ? product.nameAr : product.nameEn}
                width={320}
                height={220}
                className="max-h-40 w-auto object-contain"
              />
            </div>

            <div className="mt-7 flex flex-1 flex-col items-center">
              <h3 className={cn(
                'text-3xl font-black leading-tight text-[var(--bsmc-deep-teal)] md:text-4xl',
                isRTL ? 'font-arabic' : 'tracking-[-0.02em]'
              )}>
                {isRTL ? product.nameAr : product.nameEn}
              </h3>
              <p className={cn(
                'mt-5 text-base font-semibold leading-relaxed text-[var(--bsmc-charcoal)]/75 md:text-lg',
                isRTL && 'font-arabic leading-loose'
              )}>
                {isRTL ? product.descriptionAr : product.descriptionEn}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
