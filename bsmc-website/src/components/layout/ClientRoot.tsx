'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { LanguageProvider } from '@/context/LanguageContext'
import Navigation from '@/components/layout/Navigation'
import Footer from '@/components/layout/Footer'
import CustomCursor from '@/components/ui/CustomCursor'
import LenisProvider from '@/components/layout/LenisProvider'
import LoadingScreen from '@/components/ui/LoadingScreen'
import GlobalCanvas from '@/components/3d/GlobalCanvas'
import PageTransition from '@/components/ui/PageTransition'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import AwatifChat from '@/components/ui/AwatifChat'

export default function ClientRoot({ children }: { children: React.ReactNode }) {
  const [loaded, setLoaded] = useState(false)
  const pathname = usePathname()
  const isAdmin  = pathname?.startsWith('/admin')
  const isClient = pathname?.startsWith('/client')

  if (isAdmin || isClient) {
    return (
      <LanguageProvider>
        {children}
        <AwatifChat mode="employee" />
      </LanguageProvider>
    )
  }

  return (
    <LanguageProvider>
      <LenisProvider>
        <LoadingScreen onComplete={() => setLoaded(true)} />
        <PageTransition />
        <CustomCursor />
        <Navigation />
        <GlobalCanvas />
        <main
          style={{
            opacity: loaded ? 1 : 0,
            transition: loaded ? 'opacity 0.4s ease' : 'none',
          }}
        >
          {children}
        </main>
        <Footer />
        <WhatsAppButton />
        <AwatifChat mode="visitor" />
      </LenisProvider>
    </LanguageProvider>
  )
}
