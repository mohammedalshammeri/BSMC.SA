import type { Metadata } from 'next'
import EventsPageContent from '@/components/sections/events/EventsPage'

export const metadata: Metadata = {
  title: 'الفعاليات | BSMC — إنتاج وإدارة الفعاليات',
  description: 'إنتاج فعاليات متكامل من BSMC — حفلات، الإطلاقات، المؤتمرات، والفعاليات المؤسسية',
}

export default function EventsPage() {
  return <EventsPageContent />
}
