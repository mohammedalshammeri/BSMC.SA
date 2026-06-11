'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'
import { Center } from '@react-three/drei'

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
]

function formatDate(dateStr: string, isRTL: boolean) {
  const d = new Date(dateStr)
  return d.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

/* ════════════════ بطاقة مقال ════════════════ */
function PostCard({ post, isRTL, featured = false }: { post: (typeof BLOG_POSTS)[0]; isRTL: boolean; featured?: boolean }) {
  return (
    <Link href={`/blog/${post.slug}`} className={cn('group block', featured ? 'md:col-span-2' : '')}>
      <article className="bsmc-dark-card h-full flex flex-col overflow-hidden hover:border-[var(--bsmc-gold)]/35 transition-all duration-500 hover:-translate-y-1">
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
          <span className="absolute top-5 start-5 font-mono text-[10px] tracking-[0.2em] uppercase text-[var(--bsmc-gold)] bg-black/55 backdrop-blur-md px-3 py-1.5 rounded-full border border-[var(--bsmc-gold)]/30">
            {post.category[isRTL ? 'ar' : 'en']}
          </span>
          {featured && (
            <span className="absolute top-5 end-5 font-mono text-[10px] tracking-[0.2em] uppercase text-[var(--bsmc-ink)] bg-[var(--bsmc-gold)] px-3 py-1.5 rounded-full">
              {isRTL ? 'مميز' : 'Featured'}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="flex flex-col flex-1 p-8">
          <div className="flex items-center gap-3 mb-5 text-white/55 font-mono text-xs">
            <span>{formatDate(post.date, isRTL)}</span>
            <span>·</span>
            <span>{post.readTime[isRTL ? 'ar' : 'en']}</span>
          </div>
          <h3 className={cn('font-black text-white mb-4 leading-tight group-hover:text-[var(--bsmc-gold)] transition-colors duration-300', featured ? 'text-3xl md:text-4xl' : 'text-xl md:text-2xl')}>
            {post.title[isRTL ? 'ar' : 'en']}
          </h3>
          <p className="text-white/70 text-base leading-relaxed flex-1 mb-6">{post.excerpt[isRTL ? 'ar' : 'en']}</p>
          <div className="flex items-center gap-3 text-white/55 font-mono text-xs mt-auto pt-4 border-t border-white/10">
            <span className="tracking-widest uppercase">{post.author[isRTL ? 'ar' : 'en']}</span>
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
    <main
    className="min-h-screen bsmc-dark-bg text-white">
      {/* ── Hero ── */}
      <section 
      style={{display: 'flex', justifyContent: 'center', alignItems: 'center'}}
      className="bsmc-hero-shell pt-52 md:pt-60 pb-28 px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32 relative overflow-hidden">
        <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[var(--bsmc-gold)]/[0.05] rounded-full blur-[200px] pointer-events-none" />
        <div
        style={{marginBottom:'500px' , marginTop:'500px'}}
         className="max-w-5xl mx-auto relative z-10 flex flex-col items-center text-center">
          <Link href="/" className="font-mono text-xs text-[var(--bsmc-gold)]/70 uppercase tracking-widest hover:text-[var(--bsmc-gold)] transition-colors mb-8 inline-block">
            {isRTL ? '← الرئيسية' : '← Home'}
          </Link>
          <p className="font-mono text-xs text-[var(--bsmc-gold)] uppercase tracking-[0.5em] mb-8">BSMC // {isRTL ? 'المدونة' : 'Blog'}</p>
          <h1 className="text-[clamp(3.5rem,11vw,9rem)] font-black leading-[1.1] tracking-tight mb-10 pb-2 text-center"
              style={{ color: 'transparent', backgroundImage: 'linear-gradient(180deg,#fff 45%,rgba(255,255,255,0.25))', WebkitBackgroundClip: 'text', backgroundClip: 'text' }}>
            {isRTL ? 'المدونة' : 'Blog'}
          </h1>
          <p className="text-xl md:text-2xl text-white/65 font-light max-w-2xl leading-relaxed">
            {isRTL
              ? 'رؤى وأفكار من فريق BSMC — تقنية، تسويق، وفعاليات. محتوى عملي لأصحاب الأعمال والمهنيين.'
              : 'Insights from the BSMC team — technology, marketing & events. Practical content for business owners and professionals.'}
          </p>
        </div>
      </section>

      {/* ── Filter ── */}
      <section
      style={{display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom:'0px' , marginTop:'0px'}}
       className="py-10 px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32 border-b border-white/5">
        <div className="max-w-5xl mx-auto">
          <div 
          className="flex flex-wrap justify-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={cn('px-6 py-2.5 rounded-full font-mono text-xs uppercase tracking-widest transition-all duration-300 border',
                  activeCategory === cat.key
                    ? 'bg-[var(--bsmc-gold)] text-[var(--bsmc-ink)] border-[var(--bsmc-gold)] shadow-[0_14px_30px_rgba(216,184,102,0.22)]'
                    : 'border-white/10 text-white/40 hover:text-white hover:border-white/30')}
              >
                {cat.label[isRTL ? 'ar' : 'en']}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Posts Grid ── */}
      <section style={{display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom:'200px' , marginTop:'200px'}}
       className="py-20 px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32">
        <div 
        
        className="max-w-5xl mx-auto">
          {/* Featured (show only on "all" tab) */}
          {activeCategory === 'all' && featured && (
            <div
            style={{marginBottom:'100px' , marginTop:'100px'}}
             className="mb-12">
              <PostCard post={featured} isRTL={isRTL} featured />
            </div>
          )}

          {/* Grid */}
          <div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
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
      <section 
      style={{display: 'flex', justifyContent: 'center', alignItems: 'center'}} 
      className="py-24 px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32 border-t border-white/5">
        <div 
        style={{marginBottom:'100px' , marginTop:'100px'}} 
        className="max-w-2xl mx-auto text-center">
          <p className="font-mono text-xs text-[var(--bsmc-gold)] uppercase tracking-widest mb-6">{isRTL ? 'اشترك في النشرة' : 'Newsletter'}</p>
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
              className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-5 py-4 text-white placeholder-white/25 focus:outline-none focus:border-[var(--bsmc-gold)]/50 transition-colors"
              dir="ltr"
            />
            <button type="submit" className="btn-primary px-8 py-4 font-mono text-sm uppercase tracking-widest whitespace-nowrap">
              {isRTL ? 'اشترك' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </main>
  )
}
