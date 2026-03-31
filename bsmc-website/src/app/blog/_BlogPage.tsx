'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

/* ════════════════════════════════════════════════════════════════════════
 *  📝 أضف مقالاتك هنا — Add your blog posts here
 *  - ضع صورة الغلاف في: /public/images/blog/اسم-المقال.jpg
 * ════════════════════════════════════════════════════════════════════════ */
const BLOG_POSTS = [
  {
    id: 1,
    slug:        'why-your-brand-needs-digital-transformation',
    category:    { ar: 'تقنية',           en: 'Technology' },
    title:       { ar: 'لماذا يحتاج عملك لتحول رقمي كامل في 2025؟', en: 'Why Your Business Needs a Full Digital Transformation in 2025' },
    excerpt:     {
      ar: 'الشركات التي لم تنتقل للرقمية حتى الآن ليست متأخرة فقط — هي في خطر حقيقي. نشرح لك في هذا المقال أهم خطوات التحول وكيف تبدأ.',
      en: 'Businesses that haven\'t gone digital yet aren\'t just behind — they\'re at real risk. We break down the most important transformation steps and how to start.',
    },
    cover:  '/images/blog/digital-transformation.jpg',
    author: { ar: 'فريق BSMC التقني', en: 'BSMC Tech Team' },
    date:   '2025-01-15',
    readTime: { ar: '6 دقائق', en: '6 min read' },
    featured: true,
  },
  {
    id: 2,
    slug:        'performance-marketing-basics',
    category:    { ar: 'تسويق',           en: 'Marketing' },
    title:       { ar: 'ما هو تسويق الأداء وكيف يضاعف مبيعاتك؟', en: 'What is Performance Marketing & How Does It Multiply Your Sales?' },
    excerpt:     {
      ar: 'كثير من الشركات تنفق على الإعلانات دون أن تعرف ما الذي تحصل عليه. تسويق الأداء يغير هذه المعادلة كلياً.',
      en: 'Many companies spend on ads without knowing what they\'re getting back. Performance marketing completely changes this equation.',
    },
    cover:  '/images/blog/performance-marketing.jpg',
    author: { ar: 'فريق BSMC للتسويق', en: 'BSMC Marketing Team' },
    date:   '2025-02-10',
    readTime: { ar: '5 دقائق', en: '5 min read' },
    featured: false,
  },
  {
    id: 3,
    slug:        'event-management-secrets',
    category:    { ar: 'فعاليات',         en: 'Events' },
    title:       { ar: '10 أسرار خلف تنظيم فعالية ناجحة بـ 100%', en: '10 Secrets Behind a 100% Successful Event' },
    excerpt:     {
      ar: 'من تجربتنا في تنظيم مئات الفعاليات، هناك 10 أشياء لا تتفاوض عليها إذا كنت تريد أن تكون فعاليتك مثالية.',
      en: 'From our experience organizing hundreds of events, there are 10 non-negotiable things you need for a perfect event.',
    },
    cover:  '/images/blog/event-management.jpg',
    author: { ar: 'فريق BSMC للفعاليات', en: 'BSMC Events Team' },
    date:   '2025-03-05',
    readTime: { ar: '8 دقائق', en: '8 min read' },
    featured: false,
  },
  {
    id: 4,
    slug:        'seo-guide-arabic-websites',
    category:    { ar: 'تسويق',           en: 'Marketing' },
    title:       { ar: 'الدليل الكامل لتحسين محركات البحث للمواقع العربية', en: 'The Complete SEO Guide for Arabic Websites' },
    excerpt:     {
      ar: 'SEO للمواقع العربية له تحديات خاصة — اتجاه RTL، الكلمات المفتاحية المحلية، وسيو الجوال في السعودية.',
      en: 'Arabic website SEO has unique challenges — RTL direction, local keywords, and mobile SEO in Saudi Arabia.',
    },
    cover:  '/images/blog/seo-arabic.jpg',
    author: { ar: 'فريق BSMC للتسويق', en: 'BSMC Marketing Team' },
    date:   '2025-03-20',
    readTime: { ar: '10 دقائق', en: '10 min read' },
    featured: false,
  },
  {
    id: 5,
    slug:        'app-development-cost',
    category:    { ar: 'تقنية',           en: 'Technology' },
    title:       { ar: 'كم يكلف تطوير تطبيق جوال تجاري في السعودية 2025؟', en: 'How Much Does it Cost to Build a Mobile App in Saudi Arabia?' },
    excerpt:     {
      ar: 'الجواب الصريح والشامل عن تكلفة التطبيقات — بدون مبالغة ولا تضليل. مشاريع حقيقية وأرقام حقيقية.',
      en: 'The honest, comprehensive answer about app development costs — no exaggeration, no misleading. Real projects, real numbers.',
    },
    cover:  '/images/blog/app-cost.jpg',
    author: { ar: 'فريق BSMC التقني', en: 'BSMC Tech Team' },
    date:   '2025-04-01',
    readTime: { ar: '7 دقائق', en: '7 min read' },
    featured: false,
  },
]

const CATEGORIES = [
  { key: 'all',        label: { ar: 'الكل', en: 'All' } },
  { key: 'تقنية',      label: { ar: 'تقنية', en: 'Technology' } },
  { key: 'تسويق',      label: { ar: 'تسويق', en: 'Marketing' } },
  { key: 'فعاليات',    label: { ar: 'فعاليات', en: 'Events' } },
]

function formatDate(dateStr: string, isRTL: boolean) {
  const d = new Date(dateStr)
  return d.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

/* ════════════════ بطاقة مقال ════════════════ */
function PostCard({ post, isRTL, featured = false }: { post: (typeof BLOG_POSTS)[0]; isRTL: boolean; featured?: boolean }) {
  return (
    <Link href={`/blog/${post.slug}`} className={cn('group block', featured ? 'md:col-span-2' : '')}>
      <article className="h-full flex flex-col border border-white/8 rounded-3xl overflow-hidden hover:border-[#63A59F]/30 transition-all duration-500 bg-white/[0.02] hover:bg-white/[0.04]">
        {/* Cover */}
        <div className={cn('relative overflow-hidden bg-white/[0.04]', featured ? 'aspect-[21/9]' : 'aspect-[16/9]')}>
          <Image
            src={post.cover}
            alt={post.title.en}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            sizes={featured ? '(max-width:768px) 100vw, 80vw' : '(max-width:768px) 100vw, 40vw'}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <span className="absolute top-5 left-5 font-mono text-xs text-[#63A59F] bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full border border-[#63A59F]/25">
            {post.category[isRTL ? 'ar' : 'en']}
          </span>
          {featured && (
            <span className="absolute top-5 right-5 font-mono text-xs text-black bg-[#63A59F] px-3 py-1.5 rounded-full">
              {isRTL ? 'مميز' : 'Featured'}
            </span>
          )}
        </div>

        {/* Content */}
        <div className={cn('flex flex-col flex-1 p-8', isRTL && 'text-right')}>
          <div className={cn('flex items-center gap-3 mb-5 text-white/25 font-mono text-xs', isRTL && 'flex-row-reverse')}>
            <span>{formatDate(post.date, isRTL)}</span>
            <span>·</span>
            <span>{post.readTime[isRTL ? 'ar' : 'en']}</span>
          </div>
          <h3 className={cn('font-black text-white mb-4 leading-tight group-hover:text-[#63A59F] transition-colors duration-300', featured ? 'text-2xl md:text-3xl' : 'text-xl md:text-2xl')}>
            {post.title[isRTL ? 'ar' : 'en']}
          </h3>
          <p className="text-white/35 text-sm leading-relaxed flex-1 mb-6">{post.excerpt[isRTL ? 'ar' : 'en']}</p>
          <div className={cn('flex items-center gap-2 text-white/25 font-mono text-xs mt-auto', isRTL && 'flex-row-reverse')}>
            <div className="w-6 h-6 rounded-full bg-[#63A59F]/20 border border-[#63A59F]/20 flex items-center justify-center text-[#63A59F] text-[10px] font-bold">B</div>
            <span>{post.author[isRTL ? 'ar' : 'en']}</span>
          </div>
        </div>
      </article>
    </Link>
  )
}

/* ════════════════ صفحة المدونة ════════════════ */
export default function BlogPage() {
  const { isRTL } = useLanguage()
  const [activeCategory, setActiveCategory] = useState('all')

  const filtered = BLOG_POSTS.filter((p) => {
    if (activeCategory === 'all') return true
    return p.category.ar === activeCategory
  })

  const featured = BLOG_POSTS.find((p) => p.featured)
  const rest = filtered.filter((p) => !p.featured || activeCategory !== 'all')

  return (
    <main className="min-h-screen bg-[#060608] text-white">
      {/* ── Hero ── */}
      <section className="py-40 px-6 md:px-12 relative overflow-hidden border-b border-white/5">
        <div className="absolute top-0 right-0 w-[800px] h-[500px] bg-[#63A59F]/4 rounded-full blur-[200px] pointer-events-none" />
        <div className="max-w-5xl mx-auto relative z-10">
          <div className={cn(isRTL && 'text-right')}>
            <Link href="/" className="font-mono text-xs text-[#63A59F]/60 uppercase tracking-widest hover:text-[#63A59F] transition-colors mb-8 inline-block">
              {isRTL ? '← الرئيسية' : '← Home'}
            </Link>
            <p className="font-mono text-xs text-[#63A59F] uppercase tracking-[0.5em] mb-8 block">BSMC // {isRTL ? 'المدونة' : 'Blog'}</p>
            <h1 className="text-[clamp(4rem,12vw,10rem)] font-black leading-[0.9] tracking-tighter mb-10"
                style={{ color: 'transparent', backgroundImage: 'linear-gradient(180deg,#fff 40%,rgba(255,255,255,0.1))', WebkitBackgroundClip: 'text', backgroundClip: 'text' }}>
              {isRTL ? 'المدونة' : 'Blog'}
            </h1>
            <p className="text-xl md:text-2xl text-white/30 font-light max-w-2xl leading-relaxed">
              {isRTL
                ? 'رؤى وأفكار من فريق BSMC — تقنية، تسويق، وفعاليات. محتوى عملي لأصحاب الأعمال والمهنيين.'
                : 'Insights from the BSMC team — technology, marketing & events. Practical content for business owners and professionals.'}
            </p>
          </div>
        </div>
      </section>

      {/* ── Filter ── */}
      <section className="py-10 px-6 md:px-12 border-b border-white/5">
        <div className="max-w-5xl mx-auto">
          <div className={cn('flex flex-wrap gap-2', isRTL && 'flex-row-reverse')}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={cn('px-6 py-2.5 rounded-full font-mono text-xs uppercase tracking-widest transition-all duration-300 border',
                  activeCategory === cat.key
                    ? 'bg-[#63A59F] text-black border-[#63A59F]'
                    : 'border-white/10 text-white/40 hover:text-white hover:border-white/30')}
              >
                {cat.label[isRTL ? 'ar' : 'en']}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Posts Grid ── */}
      <section className="py-20 px-6 md:px-12">
        <div className="max-w-5xl mx-auto">
          {/* Featured (show only on "all" tab) */}
          {activeCategory === 'all' && featured && (
            <div className="mb-12">
              <PostCard post={featured} isRTL={isRTL} featured />
            </div>
          )}

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {rest.map((post) => (
              <PostCard key={post.id} post={post} isRTL={isRTL} />
            ))}
          </div>

          {rest.length === 0 && (
            <div className="text-center py-24 text-white/25 font-mono">
              {isRTL ? 'لا توجد مقالات في هذا القسم بعد' : 'No posts in this category yet'}
            </div>
          )}
        </div>
      </section>

      {/* ── Newsletter ── */}
      <section className="py-24 px-6 md:px-12 border-t border-white/5">
        <div className="max-w-2xl mx-auto text-center">
          <p className="font-mono text-xs text-[#63A59F] uppercase tracking-widest mb-6">{isRTL ? 'اشترك في النشرة' : 'Newsletter'}</p>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
            {isRTL ? 'كن أول من يقرأ مقالاتنا' : 'Be the First to Read Our Articles'}
          </h2>
          <p className="text-white/30 mb-10 leading-relaxed">
            {isRTL ? 'نشرة شهرية مختصرة بأهم الأفكار في التقنية والتسويق.' : 'A concise monthly newsletter with the best ideas in tech and marketing.'}
          </p>
          <form
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            onSubmit={(e) => {
              e.preventDefault()
              alert(isRTL ? 'شكراً! سنضيفك للقائمة قريباً.' : 'Thanks! We\'ll add you to the list soon.')
            }}
          >
            <input
              type="email"
              required
              placeholder={isRTL ? 'بريدك الإلكتروني' : 'Your email address'}
              className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-5 py-4 text-white placeholder-white/25 focus:outline-none focus:border-[#63A59F]/50 transition-colors"
              dir="ltr"
            />
            <button type="submit" className="px-8 py-4 bg-[#63A59F] text-black font-bold rounded-xl hover:bg-white transition-colors font-mono text-sm uppercase tracking-widest whitespace-nowrap">
              {isRTL ? 'اشترك' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </main>
  )
}
