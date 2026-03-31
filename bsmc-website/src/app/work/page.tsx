import type { Metadata } from 'next'
import WorkGrid from '@/components/sections/work/WorkGrid'

export const metadata: Metadata = {
  title: 'Work | أعمالنا — BSMC',
  description: 'مشاريع مختارة في التسويق والتقنية والفعاليات',
}

export default function WorkPage() {
  return <WorkGrid />
}
