import type { Metadata } from 'next'
import ServicesPage from '@/components/sections/services/ServicesPage'

export const metadata: Metadata = {
  title: 'Services | خدماتنا — BSMC',
  description: 'تسويق، تقنية وفعاليات — حلول متكاملة من BSMC حائل',
}

export default function Services() {
  return <ServicesPage />
}
