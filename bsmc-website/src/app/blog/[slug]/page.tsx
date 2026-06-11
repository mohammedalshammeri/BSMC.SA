import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

/* ════════════════════════════════════════════════════════════════════════
 *  📝 تأكد أن البيانات هنا متزامنة مع _BlogPage.tsx
 *  Sync this data with the BLOG_POSTS array in _BlogPage.tsx
 * ════════════════════════════════════════════════════════════════════════ */
const BLOG_POSTS = [
  {
    id: 1,
    slug: 'why-your-brand-needs-digital-transformation',
    category: { ar: 'تقنية', en: 'Technology' },
    title: {
      ar: 'لماذا يحتاج عملك لتحول رقمي كامل في 2025؟',
      en: 'Why Your Business Needs a Full Digital Transformation in 2025',
    },
    excerpt: {
      ar: 'الشركات التي لم تنتقل للرقمية حتى الآن ليست متأخرة فقط — هي في خطر حقيقي. نشرح لك في هذا المقال أهم خطوات التحول وكيف تبدأ.',
      en: "Businesses that haven't gone digital yet aren't just behind — they're at real risk. We break down the most important transformation steps and how to start.",
    },
    cover: '/images/blog/digital-transformation.jpg',
    author: { ar: 'فريق BSMC التقني', en: 'BSMC Tech Team' },
    date: '2025-01-15',
    readTime: { ar: '6 دقائق', en: '6 min read' },
    /* ────────────────────────────────────────────────────
     *  محتوى المقال — أضف النص بالعربي والإنجليزي هنا
     * ──────────────────────────────────────────────────── */
    body: {
      ar: `
في عالم يتسارع فيه التحول الرقمي بشكل لم نشهده من قبل، لم تعد الرقمنة خياراً — بل ضرورة وجودية.

## لماذا التحول الرقمي الآن؟

الشركات التي تعمل بالطرق التقليدية تخسر يومياً:
- **عملاء** يبحثون عنها على الإنترنت ولا يجدونها
- **وقتاً** تهدره في العمليات اليدوية
- **فرصاً** تذهب للمنافسين الأسرع

## خطوات التحول الرقمي

**أولاً: رقمنة الهوية** — موقع احترافي يمثل علامتك التجارية بشكل حقيقي.

**ثانياً: أتمتة العمليات** — من المحاسبة إلى خدمة العملاء، كل شيء يمكن أتمتته.

**ثالثاً: التواجد الرقمي** — التسويق عبر المنصات الصحيحة للوصول لجمهورك المستهدف.

## ماذا فعلنا في BSMC؟

في BSMC ساعدنا عشرات الشركات السعودية على التحول الرقمي الكامل — من تطوير الأنظمة إلى إدارة الحملات التسويقية وتنظيم الفعاليات.

تواصل معنا اليوم للبدء في رحلتك الرقمية.
      `,
      en: `
In a world where digital transformation is accelerating at an unprecedented pace, digitization is no longer a choice — it's an existential necessity.

## Why Digital Transformation Now?

Companies operating with traditional methods are losing daily:
- **Customers** searching for them online and not finding them
- **Time** wasted on manual processes  
- **Opportunities** going to faster competitors

## Digital Transformation Steps

**Step 1: Digital Identity** — A professional website that truly represents your brand.

**Step 2: Process Automation** — From accounting to customer service, everything can be automated.

**Step 3: Digital Presence** — Marketing through the right platforms to reach your target audience.

## What We Do at BSMC

At BSMC, we've helped dozens of Saudi companies achieve full digital transformation — from system development to marketing campaign management and event organization.

Contact us today to start your digital journey.
      `,
    },
  },
  {
    id: 2,
    slug: 'performance-marketing-basics',
    category: { ar: 'تسويق', en: 'Marketing' },
    title: {
      ar: 'ما هو تسويق الأداء وكيف يضاعف مبيعاتك؟',
      en: 'What is Performance Marketing & How Does It Multiply Your Sales?',
    },
    excerpt: {
      ar: 'كثير من الشركات تنفق على الإعلانات دون أن تعرف ما الذي تحصل عليه. تسويق الأداء يغير هذه المعادلة كلياً.',
      en: "Many companies spend on ads without knowing what they're getting back. Performance marketing completely changes this equation.",
    },
    cover: '/images/blog/performance-marketing.jpg',
    author: { ar: 'فريق BSMC للتسويق', en: 'BSMC Marketing Team' },
    date: '2025-02-10',
    readTime: { ar: '5 دقائق', en: '5 min read' },
    body: {
      ar: `
تسويق الأداء (Performance Marketing) هو النهج الذي يجعل كل ريال تنفقه على الإعلانات مقاساً وقابلاً للتحسين.

## الفرق بين التسويق التقليدي وتسويق الأداء

| التسويق التقليدي | تسويق الأداء |
|---|---|
| دفع مقابل الظهور | دفع مقابل النتيجة |
| صعب القياس | سهل القياس |
| انتظار النتائج | تحسين فوري |

## المنصات الرئيسية

- **Google Ads** — للوصول لمن يبحث عن منتجك الآن
- **Meta Ads** — لاستهداف الجمهور المناسب بالاهتمامات
- **TikTok Ads** — للوصول للجيل الجديد

## كيف تبدأ؟

تواصل مع فريقنا في BSMC للحصول على استشارة مجانية وخطة تسويقية مخصصة لعملك.
      `,
      en: `
Performance Marketing is the approach that makes every riyal you spend on advertising measurable and optimizable.

## Traditional Marketing vs Performance Marketing

| Traditional | Performance |
|---|---|
| Pay for exposure | Pay for results |
| Hard to measure | Easy to measure |
| Wait for results | Instant optimization |

## Main Platforms

- **Google Ads** — reach people searching for your product right now
- **Meta Ads** — target the right audience by interests
- **TikTok Ads** — reach the new generation

## How to Start?

Contact our BSMC team for a free consultation and a custom marketing plan for your business.
      `,
    },
  },
  {
    id: 3,
    slug: 'event-management-secrets',
    category: { ar: 'فعاليات', en: 'Events' },
    title: {
      ar: '10 أسرار خلف تنظيم فعالية ناجحة بـ 100%',
      en: '10 Secrets Behind a 100% Successful Event',
    },
    excerpt: {
      ar: 'من تجربتنا في تنظيم مئات الفعاليات، هناك 10 أشياء لا تتفاوض عليها إذا كنت تريد أن تكون فعاليتك مثالية.',
      en: 'From our experience organizing hundreds of events, there are 10 non-negotiable things you need for a perfect event.',
    },
    cover: '/images/blog/event-management.jpg',
    author: { ar: 'فريق BSMC للفعاليات', en: 'BSMC Events Team' },
    date: '2025-03-05',
    readTime: { ar: '8 دقائق', en: '8 min read' },
    body: {
      ar: `
في BSMC نظمنا مئات الفعاليات، من المؤتمرات الحكومية الكبرى إلى حفلات إطلاق المنتجات. وتعلمنا أن هناك 10 أشياء تحدد ما إذا كانت فعاليتك ستكون ناجحة أم لا.

## الأسرار العشرة

**1. التخطيط المبكر** — ابدأ التخطيط قبل 3-6 أشهر من الفعالية على الأقل.

**2. البريف الواضح** — حدد هدف الفعالية بدقة قبل أي خطوة أخرى.

**3. الميزانية الاحتياطية** — احجز 15-20% من الميزانية للطوارئ.

**4. فريق متمرن** — كل عضو يعرف دوره بالتحديد ولديه خطة بديلة.

**5. التقنية المناسبة** — الإضاءة والصوت والشاشات تصنع الفارق.

**6. تجربة الحضور** — الفعالية عن الناس، ليست عن الشركة.

**7. التغطية الإعلامية** — خطط للمحتوى قبل وأثناء وبعد الفعالية.

**8. قوائم المراجعة** — Checklists لكل شيء دون استثناء.

**9. تقييم ما بعد الفعالية** — جمّع الآراء وحسّن في المرة القادمة.

**10. الشريك الصحيح** — اختر شركة تنظيم لديها سجل حافل وتجارب موثقة.

في BSMC، ننفذ هذه الأسرار في كل فعالية ننظمها. تواصل معنا لمناقشة فعاليتك القادمة.
      `,
      en: `
At BSMC, we've organized hundreds of events, from large government conferences to product launch parties. We've learned that 10 things determine whether your event will succeed.

## The 10 Secrets

**1. Early Planning** — Start planning at least 3-6 months before the event.

**2. Clear Brief** — Define your event goal precisely before any other step.

**3. Emergency Budget** — Reserve 15-20% of the budget for contingencies.

**4. Trained Team** — Each member knows their exact role and has a backup plan.

**5. Right Technology** — Lighting, sound, and screens make the difference.

**6. Attendee Experience** — The event is about people, not the company.

**7. Media Coverage** — Plan content before, during, and after the event.

**8. Checklists** — For everything, without exception.

**9. Post-Event Evaluation** — Collect feedback and improve next time.

**10. The Right Partner** — Choose an event company with a proven track record and documented experiences.

At BSMC, we apply these secrets in every event we organize. Contact us to discuss your next event.
      `,
    },
  },
  {
    id: 4,
    slug: 'seo-guide-arabic-websites',
    category: { ar: 'تسويق', en: 'Marketing' },
    title: {
      ar: 'الدليل الكامل لتحسين محركات البحث للمواقع العربية',
      en: 'The Complete SEO Guide for Arabic Websites',
    },
    excerpt: {
      ar: 'SEO للمواقع العربية له تحديات خاصة — اتجاه RTL، الكلمات المفتاحية المحلية، وسيو الجوال في السعودية.',
      en: 'Arabic website SEO has unique challenges — RTL direction, local keywords, and mobile SEO in Saudi Arabia.',
    },
    cover: '/images/blog/seo-arabic.jpg',
    author: { ar: 'فريق BSMC للتسويق', en: 'BSMC Marketing Team' },
    date: '2025-03-20',
    readTime: { ar: '10 دقائق', en: '10 min read' },
    body: {
      ar: `
تحسين محركات البحث (SEO) للمواقع العربية يختلف جوهرياً عن المواقع الإنجليزية. دعنا نستعرض أهم النقاط.

## التحديات الخاصة بالمواقع العربية

**1. اتجاه RTL** — يجب أن يدعم الموقع الاتجاه من اليمين لليسار بشكل صحيح، وهذا يؤثر على تجربة المستخدم التي تحسب في Google.

**2. الكلمات المفتاحية المحلية** — ابحث عن الكلمات التي يستخدمها الناس في السعودية تحديداً، وليس الكلمات الفصحى فقط.

**3. Google My Business** — تأكد من تفعيل حسابك المحلي على خرائط Google مع المعلومات كاملة بالعربي.

**4. سرعة الموقع** — السعوديون يستخدمون الجوال بشكل رئيسي، الموقع البطيء = ترتيب منخفض.

## نصائح عملية

- استخدم كلمات مفتاحية طويلة (Long-tail) بالعامية السعودية
- أضف محتوى محلياً يخص السوق السعودي
- احصل على روابط خارجية من مواقع سعودية موثوقة
- امتلك موقعاً سريعاً ومتوافقاً مع الجوال

تواصل مع فريق BSMC للحصول على تدقيق SEO مجاني لموقعك.
      `,
      en: `
SEO for Arabic websites differs fundamentally from English websites. Let's review the key points.

## Unique Challenges for Arabic Websites

**1. RTL Direction** — The site must properly support right-to-left direction, which affects user experience that Google counts.

**2. Local Keywords** — Research keywords that people in Saudi Arabia specifically use, not just classical Arabic.

**3. Google My Business** — Make sure your local account is activated on Google Maps with complete information in Arabic.

**4. Website Speed** — Saudis primarily use mobile, slow website = low ranking.

## Practical Tips

- Use long-tail keywords in Saudi dialects
- Add local content relevant to the Saudi market
- Get external links from trusted Saudi websites
- Have a fast, mobile-friendly website

Contact the BSMC team for a free SEO audit of your website.
      `,
    },
  },
  {
    id: 5,
    slug: 'app-development-cost',
    category: { ar: 'تقنية', en: 'Technology' },
    title: {
      ar: 'كم يكلف تطوير تطبيق جوال تجاري في السعودية 2025؟',
      en: 'How Much Does it Cost to Build a Mobile App in Saudi Arabia?',
    },
    excerpt: {
      ar: 'الجواب الصريح والشامل عن تكلفة التطبيقات — بدون مبالغة ولا تضليل. مشاريع حقيقية وأرقام حقيقية.',
      en: 'The honest, comprehensive answer about app development costs — no exaggeration, no misleading. Real projects, real numbers.',
    },
    cover: '/images/blog/app-cost.jpg',
    author: { ar: 'فريق BSMC التقني', en: 'BSMC Tech Team' },
    date: '2025-04-01',
    readTime: { ar: '7 دقائق', en: '7 min read' },
    body: {
      ar: `
السؤال الأكثر شيوعاً من عملائنا هو: "كم يكلف التطبيق؟" والإجابة تعتمد على عوامل كثيرة، لكننا سنكون صريحين معك.

## عوامل تحديد التكلفة

**التعقيد** — تطبيق بسيط يختلف عن منصة متكاملة.

**عدد المنصات** — iOS فقط، أندرويد فقط، أو كليهما؟

**التصميم** — تصميم جاهز أم مخصص؟

**التكامل** — هل يحتاج للتكامل مع أنظمة أخرى؟

## نطاقات التكلفة التقريبية

| نوع التطبيق | النطاق التقريبي |
|---|---|
| تطبيق بسيط (عرض معلومات) | 15,000 - 40,000 ريال |
| تطبيق متوسط (تسجيل + قاعدة بيانات) | 40,000 - 120,000 ريال |
| تطبيق متقدم (دفع + تكاملات) | 120,000 - 300,000 ريال |
| منصة متكاملة | 300,000+ ريال |

## ما تحصل عليه في BSMC

في BSMC، نقدم:
- تصميم UI/UX احترافي
- تطوير Native أو Cross-Platform
- اختبار شامل على أجهزة حقيقية
- نشر على المتاجر (App Store و Google Play)
- دعم وصيانة لمدة 6 أشهر مجاناً

تواصل معنا للحصول على عرض سعر دقيق لمشروعك.
      `,
      en: `
The most common question from our clients is: "How much does the app cost?" The answer depends on many factors, but we'll be direct with you.

## Cost Determining Factors

**Complexity** — A simple app differs from an integrated platform.

**Number of Platforms** — iOS only, Android only, or both?

**Design** — Ready-made or custom design?

**Integration** — Does it need to integrate with other systems?

## Approximate Cost Ranges

| App Type | Approximate Range |
|---|---|
| Simple app (information display) | SAR 15,000 - 40,000 |
| Medium app (registration + database) | SAR 40,000 - 120,000 |
| Advanced app (payment + integrations) | SAR 120,000 - 300,000 |
| Integrated platform | SAR 300,000+ |

## What You Get at BSMC

At BSMC, we provide:
- Professional UI/UX design
- Native or Cross-Platform development
- Comprehensive testing on real devices
- Publishing to stores (App Store & Google Play)
- 6 months free support and maintenance

Contact us for an accurate price quote for your project.
      `,
    },
  },
]

/* ─── Static Params ─────────────────────────────────────── */
export async function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }))
}

/* ─── Metadata ──────────────────────────────────────────── */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const post = BLOG_POSTS.find((p) => p.slug === slug)
  if (!post) return { title: 'Not Found' }
  return {
    title: post.title.en,
    description: post.excerpt.en,
    openGraph: {
      title: post.title.en,
      description: post.excerpt.en,
      images: [post.cover],
    },
  }
}

/* ─── Simple Markdown Renderer ──────────────────────────── */
function renderBody(text: string) {
  const lines = text.trim().split('\n')
  const elements: React.ReactNode[] = []
  let key = 0

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) {
      elements.push(<div key={key++} className="h-6" />)
    } else if (trimmed.startsWith('## ')) {
      elements.push(
        <h2 key={key++} className="text-2xl md:text-3xl font-black text-[var(--bsmc-gold)] mt-14 mb-6 leading-tight">
          {trimmed.slice(3)}
        </h2>
      )
    } else if (trimmed.startsWith('| ') && trimmed.endsWith(' |')) {
      // skip table separators
      if (trimmed.includes('---')) continue
      const cells = trimmed.slice(1, -1).split('|').map((c) => c.trim())
      const isHeader = trimmed.includes('نوع') || trimmed.includes('Type') || trimmed.includes('التسويق') || trimmed.includes('العوامل') || trimmed.includes('Platforms')
      elements.push(
        <div key={key++} className={`grid gap-1 mb-1 border border-white/5 rounded-lg overflow-hidden`} style={{ gridTemplateColumns: `repeat(${cells.length}, 1fr)` }}>
          {cells.map((cell, i) => (
            <div
              key={i}
              className={`px-5 py-3 text-base ${isHeader ? 'bg-[var(--bsmc-gold)]/20 text-[var(--bsmc-gold)] font-black' : 'bg-white/[0.04] text-white/90 font-medium'}`}
            >
              {cell}
            </div>
          ))}
        </div>
      )
    } else if (trimmed.startsWith('- ')) {
      elements.push(
        <li key={key++} className="text-[#EAECE5] text-lg leading-loose list-disc mb-3 ms-6">
          {renderInline(trimmed.slice(2))}
        </li>
      )
    } else {
      elements.push(
        <p key={key++} className="text-[#EAECE5] text-lg leading-loose mb-6 font-normal">
          {renderInline(trimmed)}
        </p>
      )
    }
  }
  return elements
}

function renderInline(text: string): React.ReactNode {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="text-white font-bold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

/* ─── Page Component ────────────────────────────────────── */
export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = BLOG_POSTS.find((p) => p.slug === slug)
  if (!post) notFound()

  const isAr = true // server component — default AR, client detection handled via JS

  return (
    <main className="min-h-screen bsmc-dark-bg text-white">
      {/* ── Hero / Cover ── */}
      <div className="relative h-[65vh] min-h-[450px] overflow-hidden">
        <Image
          src={post.cover}
          alt={post.title.en}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C2A34] via-[#0C2A34]/55 to-transparent" />
        <div className="absolute bottom-12 left-0 right-0 px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32">
          <div className="max-w-4xl mx-auto">
            <Link
              href="/blog"
              className="font-mono text-xs text-[var(--bsmc-gold)]/80 uppercase tracking-widest hover:text-[var(--bsmc-gold)] transition-colors mb-6 inline-flex items-center gap-2"
            >
              ← Back to Blog / المدونة
            </Link>
            <span className="block font-mono text-xs text-[var(--bsmc-gold)] uppercase tracking-widest mb-4">
              {post.category.ar} · {post.category.en}
            </span>
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-black text-white leading-tight mb-4">
              {post.title.ar}
            </h1>
            <p className="text-lg md:text-xl text-white/60 font-light">{post.title.en}</p>
          </div>
        </div>
      </div>

      {/* ── Meta ── */}
      <div className="border-b border-white/10 px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32 py-8">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center gap-6 font-mono text-xs text-white/40">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[var(--bsmc-gold)]/20 border border-[var(--bsmc-gold)]/25 flex items-center justify-center text-[var(--bsmc-gold)] text-[11px] font-bold">
              B
            </div>
            <span className="text-white/75">{post.author.ar}</span>
          </div>
          <span>•</span>
          <span>{new Date(post.date).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          <span>•</span>
          <span>{post.readTime.ar}</span>
        </div>
      </div>

      {/* ── Body (Arabic) ── */}
      <article className="px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32 py-20 bg-gradient-to-b from-[#0C2A34] to-[#0A1F27]">
        <div className="max-w-4xl mx-auto text-right" dir="rtl">
          {renderBody(post.body.ar)}
        </div>
      </article>

      {/* ── Divider ── */}
      <div className="border-t border-white/5 mx-8 sm:mx-12 md:mx-20 lg:mx-24 xl:mx-32" />

      {/* ── Body (English) ── */}
      <article className="px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32 py-20 bg-[#0A1F27]">
        <div className="max-w-4xl mx-auto">
          <p className="font-mono text-xs text-[var(--bsmc-gold)]/60 uppercase tracking-widest mb-8">English Version</p>
          {renderBody(post.body.en)}
        </div>
      </article>

      {/* ── CTA ── */}
      <section className="px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32 py-24 border-t border-white/10 bg-[#081820]">
        <div className="max-w-4xl mx-auto text-center">
          <p className="font-mono text-xs text-[var(--bsmc-gold)] uppercase tracking-widest mb-4">BSMC</p>
          <h2 className="text-3xl md:text-5xl font-black text-white mb-6">
            هل أنت مستعد للخطوة القادمة؟
          </h2>
          <p className="text-white/45 mb-10 text-lg">Ready to take the next step? Let&apos;s talk.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/contact"
              className="btn-primary px-10 py-4 !rounded-full text-base transition-transform hover:scale-102"
            >
              تواصل معنا — Contact Us
            </Link>
            <Link
              href="/blog"
              className="px-10 py-4 border border-white/20 text-white/70 font-mono text-sm rounded-full hover:border-[var(--bsmc-gold)] hover:text-white transition-colors"
            >
              ← المزيد من المقالات
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
