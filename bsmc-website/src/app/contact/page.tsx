import type { Metadata } from 'next'
import ContactPageContent from '@/components/sections/contact/ContactPage'

export const metadata: Metadata = {
  title: 'Contact | تواصل معنا — BSMC',
  description: 'تواصل مع شركة حلول الأعمال للتسويق — info@bsmc.sa | حائل',
}

export default function ContactPage() {
  return <ContactPageContent />
}
