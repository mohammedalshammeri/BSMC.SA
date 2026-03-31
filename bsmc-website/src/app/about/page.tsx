import type { Metadata } from 'next'
import AboutPage from '@/components/sections/about/AboutPage'

export const metadata: Metadata = {
  title: 'About BSMC | من نحن — شركة حلول الأعمال للتسويق',
  description: 'قصتنا، رؤيتنا، وما يميزنا — BSMC حائل، المملكة العربية السعودية',
}

export default function About() {
  return <AboutPage />
}
