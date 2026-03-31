'use client'

import { useRef, useEffect, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Image from 'next/image'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger)

/* ════════════════════════════════════════════════════════════════════════
 *  📁 كيف تضيف مشاريعك:
 *  1. ضع ملف الفيديو في:   /public/videos/tech/اسم-المشروع.mp4
 *  2. ضع صورة المشروع في:  /public/images/portfolio/tech/اسم-المشروع.jpg
 *  3. عدّل البيانات أدناه
 * ════════════════════════════════════════════════════════════════════════ */
const TECH_PROJECTS = [
  {
    id: 1,
    name:        { ar: 'منصة بيع ذكية',              en: 'Smart E-Commerce Platform' },
    category:    { ar: 'منصة ويب',                   en: 'Web Platform' },
    description: {
      ar: 'نظام متكامل لإدارة الطلبات والولاء والمخزون — يخدم مئات الآلاف من المستخدمين يومياً.',
      en: 'Fully integrated order, loyalty & inventory system — serving hundreds of thousands daily.',
    },
    video:     '/videos/tech/ecommerce.mp4',       // ← ضع ملف الفيديو هنا
    poster:    '/images/portfolio/tech/ecommerce.jpg', // ← صورة التحميل الأولية
    tech:      ['React', 'Next.js', 'Node.js', 'PostgreSQL', 'AWS'],
    metric:    { value: '+300K', label: { ar: 'مستخدم', en: 'Users' } },
    year:      '2024',
  },
  {
    id: 2,
    name:        { ar: 'تطبيق توصيل سريع',           en: 'Rapid Delivery App' },
    category:    { ar: 'تطبيق جوال',                 en: 'Mobile App' },
    description: {
      ar: 'iOS وAndroid لتتبع الطلبات لحظياً مع نظام GPS فوري وواجهة مستخدم بسيطة جداً.',
      en: 'iOS & Android real-time order tracking with live GPS and ultra-clean UI.',
    },
    video:     '/videos/tech/delivery.mp4',
    poster:    '/images/portfolio/tech/delivery.jpg',
    tech:      ['Flutter', 'Firebase', 'Google Maps API'],
    metric:    { value: '+50K', label: { ar: 'طلب/يوم', en: 'Daily Orders' } },
    year:      '2024',
  },
  {
    id: 3,
    name:        { ar: 'نظام إدارة الموارد البشرية', en: 'HR Management System' },
    category:    { ar: 'برمجيات مؤسسية',             en: 'Enterprise Software' },
    description: {
      ar: 'منصة شاملة لإدارة الموظفين والرواتب والإجازات والأداء لمؤسسات الأعمال الكبيرة.',
      en: 'End-to-end staff, payroll, leave & performance platform for large enterprises.',
    },
    video:     '/videos/tech/hrms.mp4',
    poster:    '/images/portfolio/tech/hrms.jpg',
    tech:      ['Angular', 'Python', 'Django', 'Docker'],
    metric:    { value: '15+', label: { ar: 'شركة كبرى', en: 'Enterprises' } },
    year:      '2023',
  },
]

/* ════════════════ مكوّن بطاقة المشروع ════════════════ */
function TechCard({ project, isRTL }: { project: (typeof TECH_PROJECTS)[0]; isRTL: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  const togglePlay = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) { v.play(); setPlaying(true) }
    else          { v.pause(); setPlaying(false) }
  }

  return (
    <article className="tech-project-card" style={{ opacity: 0, transform: 'translateY(60px)' }}>
      {/* ── فيديو الديمو ── */}
      <div
        className="relative w-full aspect-video rounded-3xl overflow-hidden border border-white/5 cursor-pointer mb-10 group/video"
        onClick={togglePlay}
      >
        <video
          ref={videoRef}
          src={project.video}
          poster={project.poster}
          loop
          playsInline
          className="w-full h-full object-cover"
          onEnded={() => setPlaying(false)}
        />
        {/* Gradient Overlay */}
        <div className={cn(
          'absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent transition-opacity duration-500',
          playing ? 'opacity-0' : 'opacity-100'
        )} />

        {/* Play/Pause Button */}
        <div className={cn(
          'absolute inset-0 flex items-center justify-center transition-opacity duration-300',
          playing ? 'opacity-0 group-hover/video:opacity-100' : 'opacity-100'
        )}>
          <div className="w-20 h-20 rounded-full border border-[#63A59F]/40 bg-black/60 backdrop-blur-md flex items-center justify-center shadow-[0_0_50px_rgba(99,165,159,0.2)] group-hover/video:scale-110 group-hover/video:border-[#63A59F] transition-all duration-300">
            {playing ? (
              <svg className="w-6 h-6 text-[#63A59F]" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg className="w-7 h-7 text-[#63A59F] ml-1" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </div>
        </div>

        {/* Year Badge */}
        <span className="absolute top-5 left-5 font-mono text-xs text-white/50 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full border border-white/10">
          {project.year}
        </span>
        {/* Category Badge */}
        <span className="absolute top-5 right-5 font-mono text-xs text-[#63A59F] bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full border border-[#63A59F]/30">
          {project.category[isRTL ? 'ar' : 'en']}
        </span>
      </div>

      {/* ── تفاصيل المشروع ── */}
      <div className={cn('flex flex-col md:flex-row justify-between items-start gap-8', isRTL && 'md:flex-row-reverse text-right')}>
        <div className="flex-1 min-w-0">
          <h3 className="text-3xl md:text-4xl font-black tracking-tight text-white mb-4">
            {project.name[isRTL ? 'ar' : 'en']}
          </h3>
          <p className="text-white/35 text-base md:text-lg leading-relaxed mb-6 max-w-2xl">
            {project.description[isRTL ? 'ar' : 'en']}
          </p>
          <div className={cn('flex flex-wrap gap-2', isRTL && 'justify-end')}>
            {project.tech.map((t) => (
              <span key={t} className="font-mono text-xs px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/8 text-white/35 hover:border-[#63A59F]/30 hover:text-[#63A59F] transition-colors duration-300">
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="shrink-0 text-center border border-[#63A59F]/15 bg-[#63A59F]/5 rounded-2xl px-8 py-6">
          <p className="text-5xl font-black text-[#63A59F] font-mono leading-none">{project.metric.value}</p>
          <p className="font-mono text-xs text-white/25 uppercase tracking-widest mt-2">{project.metric.label[isRTL ? 'ar' : 'en']}</p>
        </div>
      </div>
    </article>
  )
}

/* ════════════════ القسم الرئيسي ════════════════ */
export default function DeptTech() {
  const { isRTL } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.tech-project-card').forEach((card) => {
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
    <section ref={sectionRef} className="relative w-full bg-[#03080A] text-white py-32 overflow-hidden">
      {/* Decorative Top Line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#63A59F]/25 to-transparent" />
      <div className="absolute top-20 right-0 w-[600px] h-[600px] bg-[#63A59F]/4 rounded-full blur-[200px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 md:px-12 relative z-10">
        {/* ── Header ── */}
        <header className={cn('mb-24', isRTL && 'text-right')}>
          <span className="font-mono text-xs text-[#63A59F] uppercase tracking-[0.5em] mb-6 block">
            01 &nbsp;// &nbsp;{isRTL ? 'قسم التقنية' : 'Technology'}
          </span>
          <h2 className="font-black leading-[0.85] tracking-tighter mb-8 text-[clamp(5rem,15vw,12rem)]"
              style={{ color: 'transparent', backgroundImage: 'linear-gradient(180deg,#fff 40%,rgba(255,255,255,0.1))', WebkitBackgroundClip: 'text', backgroundClip: 'text' }}>
            TECH
          </h2>
          <p className="text-xl md:text-2xl text-white/30 font-light max-w-2xl leading-relaxed">
            {isRTL
              ? 'نبني بنى تحتية صلبة، وتطبيقات ذكية سريعة، وأنظمة سحابية تتحمل الملايين.'
              : 'Rock-solid infrastructures, blazing-fast apps & cloud systems built to handle millions.'}
          </p>
        </header>

        {/* ── Project Cards ── */}
        <div className="flex flex-col gap-32">
          {TECH_PROJECTS.map((p) => <TechCard key={p.id} project={p} isRTL={isRTL} />)}
        </div>
      </div>
    </section>
  )
}
