'use client'

import React from 'react'
import { useLanguage } from '@/context/LanguageContext'
import Link from 'next/link'
import { cn } from '@/lib/utils'

export default function Footer() {
  const { isRTL } = useLanguage()

  return (
    <footer className="relative bg-black text-white py-12 px-8 md:px-12 border-t border-white/10 z-10 w-full mt-32">
      <div className={cn(
        "max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-end gap-12",
        isRTL && "md:flex-row-reverse text-right"
      )}>
        
        <div className="flex flex-col gap-4">
          <Link href="/" className="font-mono text-sm tracking-[0.2em] uppercase hover:opacity-50 transition-opacity">
            BSMC
          </Link>
          <p className="font-mono text-[10px] text-white/40 tracking-widest uppercase max-w-[250px] leading-loose">
            Business Solutions Marketing <br />
            {isRTL ? 'مقرنا في حائل، نعمل عالمياً.' : 'Based in Hail, operating globally.'}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <a href="mailto:info@bsmc.sa" className="font-mono text-sm tracking-widest text-white hover:text-white/50 transition-colors uppercase">
            info@bsmc.sa
          </a>
          <div className={cn("flex gap-6 mt-2", isRTL && "justify-end")}>
            {[
              { label: 'Instagram', href: 'https://www.instagram.com/bsmc.mena' },
              { label: 'LinkedIn',  href: 'https://www.linkedin.com/company/bsmc-sa' },
              { label: 'X',         href: 'https://x.com/bsmc_sa' },
            ].map(({ label, href }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                className="font-mono text-[10px] text-white/40 hover:text-white tracking-[0.2em] uppercase transition-colors">
                {label}
              </a>
            ))}
          </div>
        </div>

      </div>
    </footer>
  )
}