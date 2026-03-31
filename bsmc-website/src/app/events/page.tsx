import type { Metadata } from 'next'
import EventsPageContent from '@/components/sections/events/EventsPage'

export const metadata: Metadata = {
  title: 'Events | الفعاليات — BSMC',
  description: 'إنتاج فعاليات متكامل من BSMC — حائل، المملكة العربية السعودية',
}

export default function EventsPage() {
  return <EventsPageContent />
}
