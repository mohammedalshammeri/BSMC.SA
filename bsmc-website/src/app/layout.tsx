import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Noto_Sans_Arabic } from 'next/font/google'
import '@/styles/globals.css'
import ClientRoot from '@/components/layout/ClientRoot'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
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

export const metadata: Metadata = {
  metadataBase: new URL('https://bsmc.sa'),
  title: {
    default: 'BSMC — Business Solutions Marketing | حلول الأعمال للتسويق',
    template: '%s | BSMC',
  },
  description: 'شركة حلول الأعمال للتسويق ذ.م.م — تقنية، تسويق رقمي، وإدارة فعاليات احترافية | حائل، المملكة العربية السعودية',
  keywords: ['BSMC', 'Business Solutions Marketing', 'تسويق', 'تقنية', 'فعاليات', 'حائل', 'السعودية', 'تطوير تطبيقات', 'digital marketing', 'event management', 'Saudi Arabia'],
  authors: [{ name: 'BSMC', url: 'https://bsmc.sa' }],
  creator: 'BSMC — Business Solutions Marketing',
  publisher: 'BSMC',
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  openGraph: {
    type: 'website',
    locale: 'ar_SA',
    alternateLocale: 'en_US',
    url: 'https://bsmc.sa',
    siteName: 'BSMC',
    title: 'BSMC — Business Solutions Marketing',
    description: 'تقنية، تسويق رقمي، وإدارة فعاليات احترافية — حائل، السعودية',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'BSMC' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BSMC — Business Solutions Marketing',
    description: 'تقنية، تسويق رقمي، وإدارة فعاليات احترافية — حائل، السعودية',
    images: ['/og-image.jpg'],
  },
  alternates: {
    canonical: 'https://bsmc.sa',
  },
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
        <meta name="theme-color" content="#63A59F" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} ${notoArabic.variable} noise-overlay`}>
        <ClientRoot>{children}</ClientRoot>
      </body>
    </html>
  )
}
