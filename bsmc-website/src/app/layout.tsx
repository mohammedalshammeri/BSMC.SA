import type { Metadata } from 'next'
import { Geist_Mono, Montserrat, Noto_Kufi_Arabic, Noto_Sans_Arabic } from 'next/font/google'
import '@/styles/globals.css'
import ClientRoot from '@/components/layout/ClientRoot'

const montserrat = Montserrat({
  variable: '--font-montserrat',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  display: 'swap',
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
})

const notoArabic = Noto_Sans_Arabic({
  variable: '--font-noto-arabic',
  subsets: ['arabic'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  display: 'swap',
})

const notoKufiArabic = Noto_Kufi_Arabic({
  variable: '--font-noto-kufi-arabic',
  subsets: ['arabic'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://bsmc.sa'),
  title: {
    default: 'BSMC — حلول الأعمال | تسويق، تقنية، وفعاليات',
    template: '%s | BSMC',
  },
  description: 'BSMC — حلول الأعمال | الشركة الرائدة في المملكة العربية السعودية وحائل في تقديم حلول التسويق الرقمي، برمجة وتطوير التطبيقات والمتاجر الإلكترونية، وإدارة الفعاليات والاحتفالات والأعراس الكبرى.',
  keywords: [
    'BSMC', 'Business Solutions', 'تسويق', 'تقنية', 'فعاليات', 'حائل', 'السعودية', 
    'تطوير تطبيقات', 'متاجر إلكترونية', 'حملات تسويقية', 'صناعة محتوى', 'هوية بصرية',
    'احتفالات', 'أعراس', 'تنظيم معارض', 'مؤتمرات', 'ذكاء اصطناعي', 'تطوير برمجيات'
  ],
  authors: [{ name: 'BSMC', url: 'https://bsmc.sa' }],
  creator: 'BSMC — حلول الأعمال',
  publisher: 'BSMC',
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 } },
  openGraph: {
    type: 'website',
    locale: 'ar_SA',
    alternateLocale: 'en_US',
    url: 'https://bsmc.sa',
    siteName: 'BSMC',
    title: 'BSMC — حلول الأعمال المتكاملة',
    description: 'تسويق رقمي، بناء متاجر وتطبيقات، وتنظيم فعاليات واحتفالات وأعراس فاخرة في السعودية.',
    images: [{ url: '/og-image.svg', width: 1200, height: 630, alt: 'BSMC' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BSMC — حلول الأعمال المتكاملة',
    description: 'تسويق رقمي، بناء متاجر وتطبيقات، وتنظيم فعاليات واحتفالات وأعراس فاخرة في السعودية.',
    images: ['/og-image.svg'],
  },
  alternates: {
    canonical: 'https://bsmc.sa',
    languages: {
      'ar': 'https://bsmc.sa',
      'en': 'https://bsmc.sa/en',
      'x-default': 'https://bsmc.sa',
    },
  },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'LocalBusiness',
      '@id': 'https://bsmc.sa/#organization',
      name: 'BSMC — حلول الأعمال',
      description: 'الشركة الرائدة في السعودية وحائل في حلول التسويق الرقمي، برمجة وتطوير المتاجر والتطبيقات، وإدارة الفعاليات والاحتفالات والأعراس.',
      image: 'https://bsmc.sa/og-image.svg',
      url: 'https://bsmc.sa',
      telephone: '+966533315940',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Hail',
        addressCountry: 'SA'
      },
      areaServed: 'Saudi Arabia',
      sameAs: [
        'https://twitter.com/bsmc',
        'https://instagram.com/bsmc'
      ]
    },
    {
      '@type': 'Service',
      name: 'التسويق الرقمي والاستشارات',
      description: 'خدمات تسويقية متكاملة، استراتيجيات تسويق، إدارة حملات، صناعة محتوى إبداعي.',
      provider: { '@id': 'https://bsmc.sa/#organization' }
    },
    {
      '@type': 'Service',
      name: 'تطوير التطبيقات والمتاجر الإلكترونية',
      description: 'برمجة تقنية متقدمة، تصميم مواقع، إنشاء متاجر إلكترونية وتطبيقات جوال.',
      provider: { '@id': 'https://bsmc.sa/#organization' }
    },
    {
      '@type': 'Service',
      name: 'تنظيم الفعاليات والاحتفالات والأعراس',
      description: 'تخطيط وإدارة الفعاليات الكبرى، المعارض، الاحتفالات الخاصة، والأعراس بأعلى المعايير.',
      provider: { '@id': 'https://bsmc.sa/#organization' }
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'ما هي أفضل شركة تصميم تطبيقات ومتاجر في حائل والسعودية؟',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'تعتبر BSMC من أفضل الشركات التقنية المتخصصة في بناء وتطوير التطبيقات الجوالة والمتاجر الإلكترونية بأحدث التقنيات.'
          }
        },
        {
          '@type': 'Question',
          name: 'من ينظم فعاليات واحتفالات وأعراس باحترافية في السعودية؟',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'قسم الفعاليات في BSMC يقدم خدمات تنظيم المعارض، المؤتمرات، الاحتفالات الخاصة، والأعراس الفاخرة وتجهيزها بالكامل.'
          }
        },
        {
          '@type': 'Question',
          name: 'هل تقدمون خدمات التسويق الرقمي؟',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'نعم، نقدم استراتيجيات تسويقية شاملة وإدارة حملات وصناعة محتوى إبداعي لرفع مبيعات الشركات.'
          }
        }
      ]
    }
  ]
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="var(--bsmc-gold)" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={`${montserrat.variable} ${geistMono.variable} ${notoArabic.variable} ${notoKufiArabic.variable} noise-overlay`}>
        <ClientRoot>{children}</ClientRoot>
      </body>
    </html>
  )
}
