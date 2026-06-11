import type { Metadata } from 'next'
import LegalPage from '@/components/sections/legal/LegalPage'

export const metadata: Metadata = {
  title: 'Privacy Policy | BSMC',
  description: 'How BSMC collects, uses, and protects your information.',
}

export default function PrivacyPage() {
  return <LegalPage kind="privacy" />
}
