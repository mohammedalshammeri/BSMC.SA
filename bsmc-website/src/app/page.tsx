import HeroSection         from '@/components/sections/home/HeroSection'
import MarqueeBand         from '@/components/sections/home/MarqueeBand'
import PillarsBold         from '@/components/sections/home/PillarsBold'
import BoldStatement       from '@/components/sections/home/BoldStatement'
import PremiumTechSandbox  from '@/components/sections/home/PremiumTechSandbox'
import FeaturedWorkLusion  from '@/components/sections/home/FeaturedWorkLusion'
import FinalCTALusion      from '@/components/sections/home/FinalCTALusion'

/**
 * Lean Lusion-inspired home page (centered, premium).
 *   1. Hero            — bold centered headline + 3D scene
 *   2. PillarsBold     — the 3 divisions, centered premium cards
 *   3. BoldStatement   — oversized brand statement (one line, centered)
 *   4. PremiumTechSandbox — the live interactive 5-product sandbox suite (new)
 *   5. FeaturedWork    — real featured projects from /work
 *   6. Marquee         — process keywords as rhythm break
 *   7. FinalCTA        — massive centered "Let's talk"
 */
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <PillarsBold />
      <BoldStatement />
      <PremiumTechSandbox />
      <FeaturedWorkLusion />
      <MarqueeBand
        variant="light"
        duration={32}
        size="md"
        reverse
        items={[
          { ar: 'مفهوم',   en: 'Concept' },
          { ar: 'تصميم',   en: 'Design' },
          { ar: 'تطوير',   en: 'Development' },
          { ar: 'إنتاج',   en: 'Production' },
          { ar: 'إطلاق',   en: 'Launch' },
        ]}
      />
      <FinalCTALusion />
    </>
  )
}
