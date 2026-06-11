'use client'

import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'
import Link from 'next/link'

type Kind = 'privacy' | 'terms'

const CONTENT: Record<Kind, {
  label: { ar: string; en: string }
  title: { ar: string; en: string }
  intro: { ar: string; en: string }
  sections: { heading: { ar: string; en: string }; body: { ar: string; en: string } }[]
}> = {
  privacy: {
    label: { ar: 'سياسة الخصوصية', en: 'Privacy Policy' },
    title: { ar: 'خصوصيتك. التزامنا.', en: 'Your privacy. Our promise.' },
    intro: {
      ar: 'في BSMC نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية. توضح هذه السياسة كيف نجمع ونستخدم ونحمي معلوماتك عند التعامل معنا.',
      en: 'At BSMC we respect your privacy and are committed to protecting your personal data. This policy explains how we collect, use, and protect your information when you interact with us.',
    },
    sections: [
      {
        heading: { ar: 'البيانات التي نجمعها', en: 'Data We Collect' },
        body: {
          ar: 'نجمع المعلومات التي تشاركها معنا طوعاً عبر النماذج (الاسم، البريد الإلكتروني، رقم الهاتف، تفاصيل المشروع) بالإضافة إلى بيانات تحليلية مجهولة الهوية حول استخدام الموقع.',
          en: 'We collect information you voluntarily share via forms (name, email, phone, project details) along with anonymous analytics about site usage.',
        },
      },
      {
        heading: { ar: 'كيف نستخدم بياناتك', en: 'How We Use Your Data' },
        body: {
          ar: 'نستخدم بياناتك للرد على استفساراتك، وتقديم خدماتنا، وتحسين تجربتك على الموقع. لا نبيع أو نشارك بياناتك مع أطراف ثالثة لأغراض تسويقية.',
          en: 'We use your data to respond to inquiries, deliver our services, and improve your site experience. We do not sell or share your data with third parties for marketing purposes.',
        },
      },
      {
        heading: { ar: 'ملفات تعريف الارتباط', en: 'Cookies' },
        body: {
          ar: 'يستخدم موقعنا ملفات تعريف ارتباط أساسية وتحليلية لتحسين الأداء. يمكنك تعطيلها من إعدادات متصفحك.',
          en: 'Our site uses essential and analytics cookies to improve performance. You may disable them in your browser settings.',
        },
      },
      {
        heading: { ar: 'حقوقك', en: 'Your Rights' },
        body: {
          ar: 'يحق لك طلب الوصول إلى بياناتك أو تعديلها أو حذفها في أي وقت. تواصل معنا على info@bsmc.sa لممارسة حقوقك.',
          en: 'You have the right to access, correct, or delete your data at any time. Contact us at info@bsmc.sa to exercise your rights.',
        },
      },
      {
        heading: { ar: 'التحديثات', en: 'Updates' },
        body: {
          ar: 'قد نُحدّث هذه السياسة من حين لآخر. سيتم نشر أي تغييرات على هذه الصفحة مع تاريخ التحديث.',
          en: 'We may update this policy occasionally. Any changes will be posted on this page with the update date.',
        },
      },
    ],
  },
  terms: {
    label: { ar: 'الشروط والأحكام', en: 'Terms & Conditions' },
    title: { ar: 'اتفاقية واضحة. شراكة قوية.', en: 'Clear terms. Stronger partnerships.' },
    intro: {
      ar: 'باستخدام موقع BSMC وخدماتها فأنت توافق على الشروط التالية. يرجى قراءتها بعناية.',
      en: 'By using BSMC\u2019s website and services you agree to the following terms. Please read carefully.',
    },
    sections: [
      {
        heading: { ar: 'الخدمات', en: 'Services' },
        body: {
          ar: 'تقدم BSMC خدمات في التقنية والتسويق وإدارة الفعاليات. نطاق العمل والتسليم والجدول الزمني يُحدد في عقد منفصل لكل مشروع.',
          en: 'BSMC provides services in technology, marketing, and event management. Scope, deliverables, and timeline are defined in a separate agreement per project.',
        },
      },
      {
        heading: { ar: 'الملكية الفكرية', en: 'Intellectual Property' },
        body: {
          ar: 'جميع المحتويات والتصاميم والشعارات المعروضة على الموقع مملوكة لـ BSMC. لا يجوز إعادة استخدامها دون إذن كتابي مسبق.',
          en: 'All content, designs, and logos on this site are property of BSMC. They may not be reused without prior written permission.',
        },
      },
      {
        heading: { ar: 'حدود المسؤولية', en: 'Limitation of Liability' },
        body: {
          ar: 'لا تتحمل BSMC مسؤولية أي أضرار غير مباشرة أو عرضية تنتج عن استخدام الموقع أو الخدمات بما يتجاوز قيمة الخدمة المقدمة.',
          en: 'BSMC is not liable for any indirect or incidental damages arising from use of the site or services beyond the value of the service provided.',
        },
      },
      {
        heading: { ar: 'السرية', en: 'Confidentiality' },
        body: {
          ar: 'نلتزم بحماية جميع المعلومات السرية التي تشاركها معنا خلال تنفيذ المشاريع، ولا نكشفها لأي طرف ثالث دون موافقتك.',
          en: 'We protect all confidential information shared with us during project execution and do not disclose it to any third party without your consent.',
        },
      },
      {
        heading: { ar: 'القانون المعمول به', en: 'Governing Law' },
        body: {
          ar: 'تخضع هذه الشروط لقوانين المملكة العربية السعودية، وتختص محاكم حائل بأي نزاع ينشأ عنها.',
          en: 'These terms are governed by the laws of the Kingdom of Saudi Arabia, with the courts of Hail having jurisdiction over any dispute.',
        },
      },
    ],
  },
}

export default function LegalPage({ kind }: { kind: Kind }) {
  const { lang, isRTL } = useLanguage()
  const data = CONTENT[kind]
  const L = (b: { ar: string; en: string }) => (isRTL ? b.ar : b.en)

  return (
    <main className="bsmc-premium-bg relative min-h-screen pt-32 pb-32 px-6 md:px-10">
      <div className="max-w-4xl mx-auto">
        {/* Hero */}
        <p className="bsmc-kicker mb-6">{L(data.label)}</p>
        <h1
          className={cn(
            'font-black leading-[0.95] bsmc-light-title-gradient mb-10',
            'text-[clamp(2.5rem,7vw,5.5rem)]',
            isRTL && 'font-arabic'
          )}
        >
          {L(data.title)}
        </h1>
        <p
          className={cn(
            'text-[var(--bsmc-charcoal)]/70 text-lg md:text-xl leading-relaxed max-w-2xl mb-16',
            isRTL && 'font-arabic'
          )}
        >
          {L(data.intro)}
        </p>

        {/* Sections */}
        <div className="space-y-12">
          {data.sections.map((s, i) => (
            <section
              key={i}
              className="border-t border-[var(--bsmc-deep-teal)]/10 pt-8"
            >
              <h2
                className={cn(
                  'text-[var(--bsmc-deep-teal)] font-bold text-2xl md:text-3xl mb-4',
                  isRTL && 'font-arabic'
                )}
              >
                <span className="font-mono text-sm text-[var(--bsmc-gold)] me-3">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {L(s.heading)}
              </h2>
              <p
                className={cn(
                  'text-[var(--bsmc-charcoal)]/75 text-base md:text-lg leading-relaxed',
                  isRTL && 'font-arabic'
                )}
              >
                {L(s.body)}
              </p>
            </section>
          ))}
        </div>

        {/* Footer note */}
        <div className="mt-20 pt-8 border-t border-[var(--bsmc-deep-teal)]/10 flex flex-wrap gap-6 items-center justify-between">
          <p
            className={cn(
              'font-mono text-xs text-[var(--bsmc-charcoal)]/50 tracking-wider uppercase',
              isRTL && 'font-arabic'
            )}
          >
            {isRTL ? 'آخر تحديث: 2026' : 'Last updated: 2026'}
          </p>
          <Link
            href="/contact"
            className={cn('btn-secondary text-sm px-6 py-3', isRTL && 'font-arabic')}
          >
            {isRTL ? 'تواصل معنا' : 'Contact Us'}
          </Link>
        </div>
      </div>
    </main>
  )
}
