import type { Metadata } from 'next'
import LegalPage from '@/components/sections/legal/LegalPage'

export const metadata: Metadata = {
  title: 'Terms & Conditions | BSMC',
  description: 'Terms of use for BSMC services and digital properties.',
}

export default function TermsPage() {
  return <LegalPage kind="terms" />
}
