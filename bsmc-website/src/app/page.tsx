import HeroSection      from '@/components/sections/home/HeroSection'
import AiConcierge      from '@/components/sections/home/AiConcierge'
import DeptTech         from '@/components/sections/home/DeptTech'
import DeptMarketing    from '@/components/sections/home/DeptMarketing'
import DeptEvents       from '@/components/sections/home/DeptEvents'
import PortfolioHoverList from '@/components/sections/home/PortfolioHoverList'
import StatsSection     from '@/components/sections/home/StatsSection'
import TrustSection     from '@/components/sections/home/TrustSection'

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <AiConcierge />
      <DeptTech />
      <DeptMarketing />
      <DeptEvents />
      <PortfolioHoverList />
      <StatsSection />
      <TrustSection />
    </>
  )
}
