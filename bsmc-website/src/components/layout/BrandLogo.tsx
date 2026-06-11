'use client'

import { cn } from '@/lib/utils'

type Props = {
  /** "dark" = brand colors on light bg, "light" = white-only for dark bg */
  variant?: 'dark' | 'light'
  /** show wordmark next to monogram */
  withWordmark?: boolean
  className?: string
  height?: number
}

/**
 * BSMC Official Brand Logo.
 * Uses the exact company logo from vector assets (public/images/brand/bsmc-logo.svg)
 * to guarantee 100% design fidelity without modifying any vector or embedded assets.
 */
export default function BrandLogo({
  variant = 'dark',
  withWordmark = true,
  className,
  height = 44,
}: Props) {
  return (
    <div
      className={cn('inline-block select-none pointer-events-none', className)}
      style={{ height }}
    >
      <img
        src="/images/brand/bsmc-logo.svg"
        alt="BSMC Logo"
        style={{
          height: '100%',
          width: 'auto',
          display: 'block',
          // If light variant (on dark backgrounds), apply a clean brightness filter to make it stand out beautifully in white
          filter: variant === 'light' ? 'brightness(0) invert(1)' : 'none',
        }}
      />
    </div>
  )
}
