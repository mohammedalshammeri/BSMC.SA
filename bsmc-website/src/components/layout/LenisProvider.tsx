'use client'

import { useEffect, ReactNode } from 'react'
import { initLenis, destroyLenis } from '@/lib/lenis'

export default function LenisProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    initLenis()
    return () => { destroyLenis() }
  }, [])

  return <>{children}</>
}
