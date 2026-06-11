import type { Metadata } from 'next'
import AboutPage from '@/components/sections/about/AboutPage'

export const metadata: Metadata = {
  title: 'من نحن — BSMC | قصتنا ورؤيتنا وما يميزنا',
  description: 'قصتنا، رؤيتنا، وما يميزنا — BSMC حائل، المملكة العربية السعودية',
}

export default function About() {
  return <AboutPage />
}
