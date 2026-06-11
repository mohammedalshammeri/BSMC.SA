'use client'

import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

type Props = {
  /** Optional override list. Defaults to the 3 BSMC pillars. */
  items?: Array<{ ar: string; en: string }>
  /** Duration in seconds for one full loop. Lower = faster. */
  duration?: number
  /** Visual variant. */
  variant?: 'dark' | 'light' | 'gold'
  /** Reverse direction. */
  reverse?: boolean
  /** Size scale. */
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const DEFAULT_ITEMS = [
  { ar: 'التقنية', en: 'Technology' },
  { ar: 'التسويق', en: 'Marketing' },
  { ar: 'الفعاليات', en: 'Events' },
  { ar: 'الاحتفالات', en: 'Celebrations' },
  { ar: 'الإبداع', en: 'Creativity' },
]

/**
 * Lusion-style infinite marquee band.
 * Renders giant text scrolling horizontally — direction-agnostic
 * (always animates the inner track; CSS keyframes are LTR by design).
 */
export default function MarqueeBand({
  items = DEFAULT_ITEMS,
  duration = 38,
  variant = 'dark',
  reverse = false,
  size = 'lg',
}: Props) {
  const { isRTL } = useLanguage()

  const sizeCls = {
    sm: 'text-[clamp(2rem,6vw,4.5rem)]',
    md: 'text-[clamp(3rem,8vw,6.5rem)]',
    lg: 'text-[clamp(4rem,11vw,10rem)]',
    xl: 'text-[clamp(5rem,15vw,14rem)]',
  }[size]

  const variantCls = {
    dark:  'bg-[var(--bsmc-deep-teal)] text-white',
    light: 'bg-white text-[var(--bsmc-deep-teal)]',
    gold:  'bg-[var(--bsmc-deep-teal)] text-[var(--bsmc-gold)]',
  }[variant]

  // Repeat content multiple times so the loop is seamless on any viewport.
  const sequence = [...items, ...items, ...items, ...items]

  return (
    <div
      dir="ltr"
      className={cn(
        'relative w-full overflow-hidden border-y border-white/10 py-6 md:py-10',
        variantCls
      )}
    >
      <div
        className={cn(
          'marquee-track flex w-max items-center gap-12 md:gap-20 whitespace-nowrap font-black uppercase',
          isRTL ? 'font-arabic' : 'tracking-[-0.03em]',
          sizeCls
        )}
        style={{
          animation: `bsmc-marquee ${duration}s linear infinite`,
          animationDirection: reverse ? 'reverse' : 'normal',
        }}
      >
        {sequence.map((item, i) => (
          <span key={i} className="inline-flex items-center gap-12 md:gap-20 select-none">
            <span className="leading-none">{isRTL ? item.ar : item.en}</span>
            <span
              aria-hidden
              className="inline-block h-3 w-3 shrink-0 rounded-full bg-[var(--bsmc-gold)] opacity-80"
            />
          </span>
        ))}
      </div>

      <style jsx>{`
        @keyframes bsmc-marquee {
          from { transform: translate3d(0, 0, 0); }
          to   { transform: translate3d(-50%, 0, 0); }
        }
        .marquee-track {
          will-change: transform;
        }
        @media (prefers-reduced-motion: reduce) {
          .marquee-track { animation: none !important; }
        }
      `}</style>
    </div>
  )
}
