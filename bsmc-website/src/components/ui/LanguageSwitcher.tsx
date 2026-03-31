'use client'

import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

export default function LanguageSwitcher() {
  const { lang, setLang } = useLanguage()

  return (
    <div className="flex items-center gap-1 font-mono text-xs tracking-widest">
      <button
        onClick={() => setLang('ar')}
        className={cn(
          'px-2 py-1 rounded transition-colors duration-300',
          lang === 'ar'
            ? 'text-white'
            : 'text-[#b4b4b4] hover:text-white'
        )}
      >
        AR
      </button>
      <span className="text-[#b4b4b4]">/</span>
      <button
        onClick={() => setLang('en')}
        className={cn(
          'px-2 py-1 rounded transition-colors duration-300',
          lang === 'en'
            ? 'text-white'
            : 'text-[#b4b4b4] hover:text-white'
        )}
      >
        EN
      </button>
    </div>
  )
}
