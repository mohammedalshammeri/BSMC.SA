'use client'

import { useRef, useEffect, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Image from 'next/image'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger)

/* ════════════════════════════════════════════════════════════════════════
 *  📁 كيف تضيف أعمالك التسويقية:
 *  - ضع صور الحملة في:  /public/images/portfolio/marketing/اسم-الحملة/
 *    (يمكن وضع عدة صور: 01.jpg, 02.jpg, 03.jpg, ...)
 *  - ضع الفيديو في:     /public/videos/marketing/اسم-الحملة.mp4
 *  - عدّل البيانات أدناه
 * ════════════════════════════════════════════════════════════════════════ */
const MARKETING_PROJECTS = [
  {
    id: 1,
    name:        { ar: 'حملة إطلاق هوية',      en: 'Brand Identity Launch' },
    client:      { ar: 'علامة تجارية وطنية',   en: 'National Brand' },
    description: {
      ar: 'حملة تسويقية ضخمة أطلقنا فيها هوية بصرية كاملة عبر كل المنصات — أكثر من 5 مليون مشاهدة في أسبوع.',
      en: 'A full brand identity campaign launched across all platforms — over 5M impressions in one week.',
    },
    video:  '/videos/marketing/brand-launch.mp4',
    images: [
      '/images/portfolio/marketing/brand-launch/01.jpg',
      '/images/portfolio/marketing/brand-launch/02.jpg',
      '/images/portfolio/marketing/brand-launch/03.jpg',
    ],
    metric: { value: '+5M',   label: { ar: 'وصول', en: 'Reach' } },
    tags:   ['Meta Ads', 'TikTok', 'Snapchat', 'Branding'],
    year:   '2024',
  },
  {
    id: 2,
    name:        { ar: 'تسويق أداء متقدم',    en: 'Advanced Performance Marketing' },
    client:      { ar: 'متجر إلكتروني',        en: 'E-Commerce Store' },
    description: {
      ar: 'حملات Google وMeta مدفوعة أضاعفنا فيها ROAS بـ 3x وزدنا المبيعات 300% خلال 90 يوماً.',
      en: 'Google & Meta paid campaigns that tripled ROAS and grew sales 300% in 90 days.',
    },
    video:  '/videos/marketing/performance.mp4',
    images: [
      '/images/portfolio/marketing/performance/01.jpg',
      '/images/portfolio/marketing/performance/02.jpg',
    ],
    metric: { value: '300%',  label: { ar: 'نمو المبيعات', en: 'Sales Growth' } },
    tags:   ['Google Ads', 'Meta Ads', 'Data Analytics', 'CRO'],
    year:   '2024',
  },
  {
    id: 3,
    name:        { ar: 'إدارة محتوى شامل',    en: 'Full Content Management' },
    client:      { ar: 'شركة عقارية',          en: 'Real Estate Company' },
    description: {
      ar: 'إدارة كاملة لجميع قنوات التواصل الاجتماعي، إنتاج محتوى يومي، وتحليل البيانات لرفع التفاعل.',
      en: 'Full social media management, daily content production & analytics to maximize engagement.',
    },
    video:  '/videos/marketing/content.mp4',
    images: [
      '/images/portfolio/marketing/content/01.jpg',
      '/images/portfolio/marketing/content/02.jpg',
      '/images/portfolio/marketing/content/03.jpg',
    ],
    metric: { value: '+80%',  label: { ar: 'تفاعل', en: 'Engagement' } },
    tags:   ['Content Creation', 'SEO', 'Instagram', 'Snapchat'],
    year:   '2023',
  },
]

/* ════════════════ معرض صور صغير داخل البطاقة ════════════════ */
function ImageGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0)
  return (
    <div className="flex flex-col gap-2">
      {/* Main Image */}
      <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden bg-white/[0.03]">
        <Image src={images[active]} alt={name} fill className="object-cover transition-all duration-500" sizes="(max-width:768px) 100vw, 60vw" />
      </div>
      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={cn('relative w-16 h-12 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all duration-300',
                i === active ? 'border-[#63A59F]' : 'border-white/10 opacity-50 hover:opacity-100')}
            >
              <Image src={img} alt={`${name} ${i + 1}`} fill className="object-cover" sizes="64px" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ════════════════ بطاقة الحملة ════════════════ */
function MktgCard({ project, isRTL, index }: { project: (typeof MARKETING_PROJECTS)[0]; isRTL: boolean; index: number }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [tab, setTab] = useState<'video' | 'photos'>('video')

  const togglePlay = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) { v.play(); setPlaying(true) }
    else          { v.pause(); setPlaying(false) }
  }

  const flip = (index % 2 === 1) && !isRTL

  return (
    <article className="mktg-card" style={{ opacity: 0, transform: 'translateY(60px)' }}>
      <div className={cn('grid grid-cols-1 lg:grid-cols-2 gap-12 items-start', flip && 'lg:[&>*:first-child]:order-last')}>

        {/* ── Media Panel ── */}
        <div>
          {/* Tab Switch */}
          <div className="flex gap-1 mb-4 bg-white/[0.04] rounded-full p-1 w-fit border border-white/8">
            {(['video', 'photos'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn('px-4 py-1.5 rounded-full font-mono text-xs uppercase tracking-widest transition-all duration-300',
                  tab === t ? 'bg-[#63A59F] text-black' : 'text-white/40 hover:text-white')}
              >
                {t === 'video' ? (isRTL ? 'فيديو' : 'Video') : (isRTL ? 'صور' : 'Photos')}
              </button>
            ))}
          </div>

          {/* Video */}
          {tab === 'video' && (
            <div className="relative aspect-video rounded-2xl overflow-hidden border border-white/5 cursor-pointer group/vid" onClick={togglePlay}>
              <video ref={videoRef} src={project.video} poster={project.images[0]} loop playsInline className="w-full h-full object-cover" onEnded={() => setPlaying(false)} />
              <div className={cn('absolute inset-0 flex items-center justify-center transition-opacity duration-300', playing ? 'opacity-0 group-hover/vid:opacity-100' : 'opacity-100')}>
                <div className="w-16 h-16 rounded-full border border-[#63A59F]/40 bg-black/60 backdrop-blur-md flex items-center justify-center group-hover/vid:scale-110 group-hover/vid:border-[#63A59F] transition-all duration-300">
                  {playing
                    ? <svg className="w-5 h-5 text-[#63A59F]" fill="currentColor" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
                    : <svg className="w-6 h-6 text-[#63A59F] ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                  }
                </div>
              </div>
              <span className="absolute top-4 right-4 font-mono text-xs text-[#63A59F] bg-black/60 px-3 py-1 rounded-full border border-[#63A59F]/25 backdrop-blur-sm">{project.year}</span>
            </div>
          )}

          {/* Photos */}
          {tab === 'photos' && <ImageGallery images={project.images} name={project.name.en} />}
        </div>

        {/* ── Text Panel ── */}
        <div className={cn('flex flex-col justify-center py-4', isRTL && 'text-right')}>
          <span className="font-mono text-xs text-[#63A59F]/70 uppercase tracking-[0.4em] mb-4 block">
            {project.client[isRTL ? 'ar' : 'en']}  ·  {project.year}
          </span>
          <h3 className="text-3xl md:text-4xl font-black tracking-tight text-white mb-5 leading-tight">
            {project.name[isRTL ? 'ar' : 'en']}
          </h3>
          <p className="text-white/35 text-base md:text-lg leading-relaxed mb-8">
            {project.description[isRTL ? 'ar' : 'en']}
          </p>
          <div className={cn('flex flex-wrap gap-2 mb-8', isRTL && 'justify-end')}>
            {project.tags.map((tag) => (
              <span key={tag} className="font-mono text-xs px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/8 text-white/30 hover:border-[#63A59F]/30 hover:text-[#63A59F] transition-colors">
                {tag}
              </span>
            ))}
          </div>
          <div className={cn('border-t border-white/8 pt-8', isRTL && 'text-right')}>
            <p className="text-6xl font-black font-mono text-[#63A59F] leading-none">{project.metric.value}</p>
            <p className="font-mono text-xs text-white/25 uppercase tracking-widest mt-2">{project.metric.label[isRTL ? 'ar' : 'en']}</p>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="mt-20 h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />
    </article>
  )
}

/* ════════════════ القسم الرئيسي ════════════════ */
export default function DeptMarketing() {
  const { isRTL } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.mktg-card').forEach((card) => {
        gsap.to(card, {
          opacity: 1, y: 0,
          duration: 1.2, ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 88%' },
        })
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} className="relative w-full bg-[#0A0306] text-white py-32 overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#63A59F]/20 to-transparent" />
      <div className="absolute top-20 left-0 w-[700px] h-[700px] bg-[#63A59F]/3 rounded-full blur-[200px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-6 md:px-12 relative z-10">
        {/* ── Header ── */}
        <header className={cn('mb-28', isRTL && 'text-right')}>
          <span className="font-mono text-xs text-[#63A59F] uppercase tracking-[0.5em] mb-6 block">
            02 &nbsp;// &nbsp;{isRTL ? 'قسم التسويق' : 'Marketing'}
          </span>
          <h2 className="font-black leading-[0.85] tracking-tighter mb-8 text-[clamp(5rem,15vw,12rem)]"
              style={{ color: 'transparent', backgroundImage: 'linear-gradient(180deg,#fff 40%,rgba(255,255,255,0.1))', WebkitBackgroundClip: 'text', backgroundClip: 'text' }}>
            MKTG
          </h2>
          <p className="text-xl md:text-2xl text-white/30 font-light max-w-2xl leading-relaxed">
            {isRTL
              ? 'ما نصنع إعلانات جميلة فقط — نبني حملات مدفوعة بالبيانات مصممة للهيمنة على السوق.'
              : "We don't make pretty ads — we build data-driven campaigns designed to dominate the market."}
          </p>
        </header>

        {/* ── Project Cards ── */}
        <div className="flex flex-col gap-24">
          {MARKETING_PROJECTS.map((p, i) => <MktgCard key={p.id} project={p} isRTL={isRTL} index={i} />)}
        </div>
      </div>
    </section>
  )
}
