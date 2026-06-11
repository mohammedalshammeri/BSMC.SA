import type { Metadata } from 'next'
import BlogPageContent from './_BlogPage'

export const metadata: Metadata = {
  title: 'المدونة — BSMC | آخر المقالات والرؤى',
  description: 'آخر مقالات BSMC في التقنية والتسويق وإدارة الفعاليات — Technical and marketing insights from BSMC team.',
  keywords: ['مدونة', 'تقنية', 'تسويق', 'blog', 'BSMC', 'marketing', 'tech', 'فعاليات'],
  openGraph: {
    title: 'المدونة — BSMC | آخر المقالات والرؤى',
    description: 'رؤى وأفكار من فريق BSMC في التقنية والتسويق والفعاليات',
    type: 'website',
  },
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
      name: 'المدونة',
      item: 'https://bsmc.sa/blog',
    },
  ],
}

export default function BlogRoute() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <BlogPageContent />
    </>
  )
}
