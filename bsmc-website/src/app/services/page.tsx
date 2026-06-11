import type { Metadata } from 'next'
import ServicesPageNew from '@/components/sections/services/ServicesPageNew'

export const metadata: Metadata = {
  title: 'خدماتنا — BSMC | حلول متكاملة',
  description: 'تسويق، تقنية وفعاليات — حلول متكاملة من BSMC حائل',
}

export default function Services() {
  return <ServicesPageNew />
}
