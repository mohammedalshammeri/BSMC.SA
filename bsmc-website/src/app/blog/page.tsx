import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Blog — BSMC | المدونة',
  description: 'آخر مقالات BSMC في التقنية والتسويق وإدارة الفعاليات — Technical and marketing insights from BSMC team.',
  keywords: ['مدونة', 'تقنية', 'تسويق رقمي', 'blog', 'BSMC', 'marketing', 'tech'],
  openGraph: {
    title: 'مدونة BSMC',
    description: 'رؤى وأفكار من فريق BSMC في التقنية والتسويق والفعاليات',
    type: 'website',
  },
}

export { default } from './_BlogPage'
