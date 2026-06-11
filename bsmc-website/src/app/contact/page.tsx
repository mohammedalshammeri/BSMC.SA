import type { Metadata } from 'next'
import ContactPageContent from '@/components/sections/contact/ContactPage'

export const metadata: Metadata = {
  title: 'تواصل معنا — BSMC | تحدث إلى فريقنا',
  description: 'تواصل مع فريق BSMC — info@bsmc.sa | حائل',
}

export default function ContactPage() {
  return <ContactPageContent />
}
