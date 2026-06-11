import type { Metadata } from 'next'
import WorkGrid from '@/components/sections/work/WorkGrid'

export const metadata: Metadata = {
  title: 'أعمالنا — BSMC | مشاريع مختارة',
  description: 'مشاريع مختارة في تسويق، تقنية، وفعاليات',
}

const breadcrumbJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'الرئيسية',
      item: 'https://bsmc.sa',
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'أعمالنا',
      item: 'https://bsmc.sa/work',
    },
  ],
}

export default function WorkPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <WorkGrid />
    </>
  )
}
