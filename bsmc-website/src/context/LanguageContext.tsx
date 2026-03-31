'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import en from '@/content/en'
import ar from '@/content/ar'
import type { ContentSchema } from '@/content/en'

export type Language = 'en' | 'ar'

interface LanguageContextType {
  lang: Language
  t: ContentSchema
  setLang: (lang: Language) => void
  isRTL: boolean
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>('ar')

  useEffect(() => {
    const saved = localStorage.getItem('bsmc-lang') as Language | null
    if (saved === 'en' || saved === 'ar') {
      setLangState(saved)
    } else {
      // Default to Arabic for Saudi market
      setLangState('ar')
    }
  }, [])

  useEffect(() => {
    const html = document.documentElement
    html.lang = lang
    html.dir = lang === 'ar' ? 'rtl' : 'ltr'
    localStorage.setItem('bsmc-lang', lang)
  }, [lang])

  const setLang = (newLang: Language) => {
    setLangState(newLang)
  }

  const t = lang === 'ar' ? (ar as unknown as ContentSchema) : en
  const isRTL = lang === 'ar'

  return (
    <LanguageContext.Provider value={{ lang, t, setLang, isRTL }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
