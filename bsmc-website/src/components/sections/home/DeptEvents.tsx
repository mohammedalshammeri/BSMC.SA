'use client'

import { useRef, useEffect, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Image from 'next/image'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger)

/* ════════════════════════════════════════════════════════════════════════
 *  📁 كيف تضيف فعالياتك:
 *  - ضع صور الفعالية في:  /public/images/portfolio/events/اسم-الفعالية/
 *    (01.jpg, 02.jpg, 03.jpg, 04.jpg, ...)
 *  - ضع الفيديو في:       /public/videos/events/اسم-الفعالية.mp4
 *  - عدّل البيانات أدناه
 * ════════════════════════════════════════════════════════════════════════ */
const EVENTS_PROJECTS = [
  {
    id: 1,
    name:        { ar: 'مؤتمر قمة الابتكار التقني', en: 'Tech Innovation Summit' },
    type:        { ar: 'مؤتمر دولي',                 en: 'International Conference' },
    location:    { ar: 'حائل، المملكة العربية السعودية', en: 'Hail, Saudi Arabia' },
    description: {
      ar: 'نظمنا مؤتمراً دولياً لقادة التقنية مع أكثر من 10,000 زائر، منصات عرض تقنية، وضيوف شرف من كبار الشركات العالمية.',
      en: 'Organized a world-class tech conference for 10,000+ attendees with exhibition stages, VIP guests from leading global companies.',
    },
    video:  '/videos/events/tech-summit.mp4',
    images: [
      '/images/portfolio/events/tech-summit/01.jpg',
      '/images/portfolio/events/tech-summit/02.jpg',
      '/images/portfolio/events/tech-summit/03.jpg',
      '/images/portfolio/events/tech-summit/04.jpg',
    ],
    metric: { value: '10K+', label: { ar: 'زائر', en: 'Visitors' } },
    tags:   ['Conference Management', 'AV Production', 'VIP Protocol', 'Live Streaming'],
    year:   '2024',
  },
  {
    id: 2,
    name:        { ar: 'مهرجان الترفيه السنوي',    en: 'Annual Entertainment Festival' },
    type:        { ar: 'مهرجان وترفيه',              en: 'Festival & Entertainment' },
    location:    { ar: 'حائل', en: 'Hail' },
    description: {
      ar: 'مهرجان ترفيهي أسبوعي كامل — إدارة الفعالية بالكامل من إضاءة، وصوت، وضيوف، وتنسيق لوجستي دقيق.',
      en: 'A full-week entertainment festival — complete event management from lighting, sound, talent and precise logistics.',
    },
    video:  '/videos/events/festival.mp4',
    images: [
      '/images/portfolio/events/festival/01.jpg',
      '/images/portfolio/events/festival/02.jpg',
      '/images/portfolio/events/festival/03.jpg',
    ],
    metric: { value: '+5K', label: { ar: 'حضور/يوم', en: 'Daily Attendance' } },
    tags:   ['Stage Production', 'Lighting & Sound', 'Talent Management', 'Logistics'],
    year:   '2024',
  },
  {
    id: 3,
    name:        { ar: 'حفل إطلاق منتج فاخر',      en: 'Luxury Product Launch' },
    type:        { ar: 'حفل إطلاق',                  en: 'Launch Event' },
    location:    { ar: 'الرياض', en: 'Riyadh' },
    description: {
      ar: 'حفل إطلاق احترافي لمنتج فاخر بتجربة بصرية لا تُنسى — ديكور، إضاءة، وتغطية إعلامية كاملة.',
      en: 'A premium product launch event with unforgettable visual experience — decor, lighting & full media coverage.',
    },
    video:  '/videos/events/product-launch.mp4',
    images: [
      '/images/portfolio/events/product-launch/01.jpg',
      '/images/portfolio/events/product-launch/02.jpg',
    ],
    metric: { value: '100+', label: { ar: 'ضيف VIP', en: 'VIP Guests' } },
    tags:   ['Event Design', 'Decor & Branding', 'Media Coverage', 'Catering'],
    year:   '2023',
  },
]

/* ════════════════ معرض صور الفعالية ════════════════ */
function EventGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (images.length <= 1) return
    const timer = setInterval(() => setActive((p) => (p + 1) % images.length), 3000)
    return () => clearInterval(timer)
  }, [images.length])

  return (
    <div className="flex flex-col gap-2">
      <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-white/[0.03]">
        {images.map((img, i) => (
          <div key={i} className={cn('absolute inset-0 transition-opacity duration-700', i === active ? 'opacity-100' : 'opacity-0')}>
            <Image src={img} alt={`${name} ${i + 1}`} fill className="object-cover" sizes="(max-width:768px) 100vw, 50vw" />
          </div>
        ))}
        {/* Dots */}
        {images.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {images.map((_, i) => (
              <button key={i} onClick={() => setActive(i)}
                className={cn('w-1.5 h-1.5 rounded-full transition-all duration-300', i === active ? 'bg-[#63A59F] w-5' : 'bg-white/30')}
              />
            ))}
          </div>
        )}
      </div>
      {/* Thumbnails */}
      <div className="grid grid-cols-4 gap-2">
        {images.slice(0, 4).map((img, i) => (
          <button key={i} onClick={() => setActive(i)}
            className={cn('relative aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all duration-300',
              i === active ? 'border-[#63A59F]' : 'border-transparent opacity-40 hover:opacity-80')}
          >
            <Image src={img} alt="" fill className="object-cover" sizes="80px" />
          </button>
        ))}
      </div>
    </div>
  )
}

/* ════════════════ بطاقة الفعالية ════════════════ */
function EventCard({ project, isRTL }: { project: (typeof EVENTS_PROJECTS)[0]; isRTL: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [tab, setTab] = useState<'photos' | 'video'>('photos')

  const togglePlay = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) { v.play(); setPlaying(true) }
    else          { v.pause(); setPlaying(false) }
  }

  return (
    <article className="event-card" style={{ opacity: 0, transform: 'translateY(60px)' }}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">

        {/* ── Media ── */}
        <div>
          <div className="flex gap-1 mb-4 bg-white/[0.04] rounded-full p-1 w-fit border border-white/8">
            {(['photos', 'video'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={cn('px-4 py-1.5 rounded-full font-mono text-xs uppercase tracking-widest transition-all duration-300',
                  tab === t ? 'bg-[#63A59F] text-black' : 'text-white/40 hover:text-white')}
              >
                {t === 'photos' ? (isRTL ? 'صور' : 'Photos') : (isRTL ? 'فيديو' : 'Video')}
              </button>
            ))}
          </div>

          {tab === 'photos' && <EventGallery images={project.images} name={project.name.en} />}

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
            </div>
          )}
        </div>

        {/* ── Text ── */}
        <div className={cn('flex flex-col justify-center py-4', isRTL && 'text-right')}>
          <div className={cn('flex items-center gap-3 mb-6', isRTL && 'flex-row-reverse')}>
            <span className="font-mono text-xs text-[#63A59F]/70 uppercase tracking-[0.4em]">{project.type[isRTL ? 'ar' : 'en']}</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span className="font-mono text-xs text-white/25">{project.location[isRTL ? 'ar' : 'en']}</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span className="font-mono text-xs text-white/25">{project.year}</span>
          </div>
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
          <div className={cn('border-t border-white/8 pt-8')}>
            <p className="text-6xl font-black font-mono text-[#63A59F] leading-none">{project.metric.value}</p>
            <p className="font-mono text-xs text-white/25 uppercase tracking-widest mt-2">{project.metric.label[isRTL ? 'ar' : 'en']}</p>
          </div>
        </div>
      </div>

      <div className="mt-24 h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />
    </article>
  )
}

/* ════════════════ القسم الرئيسي ════════════════ */
export default function DeptEvents() {
  const { isRTL } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.event-card').forEach((card) => {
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
    <section ref={sectionRef} className="relative w-full bg-[#030407] text-white py-32 overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#63A59F]/20 to-transparent" />
      <div className="absolute bottom-20 right-0 w-[700px] h-[700px] bg-[#63A59F]/3 rounded-full blur-[200px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-6 md:px-12 relative z-10">
        {/* ── Header ── */}
        <header className={cn('mb-28', isRTL && 'text-right')}>
          <span className="font-mono text-xs text-[#63A59F] uppercase tracking-[0.5em] mb-6 block">
            03 &nbsp;// &nbsp;{isRTL ? 'قسم الفعاليات' : 'Events'}
          </span>
          <h2 className="font-black leading-[0.85] tracking-tighter mb-8 text-[clamp(4rem,12vw,11rem)]"
              style={{ color: 'transparent', backgroundImage: 'linear-gradient(180deg,#fff 40%,rgba(255,255,255,0.1))', WebkitBackgroundClip: 'text', backgroundClip: 'text' }}>
            EVENTS
          </h2>
          <p className="text-xl md:text-2xl text-white/30 font-light max-w-2xl leading-relaxed">
            {isRTL
              ? 'نصنع ذكريات لا تُنسى، من المؤتمرات الدولية إلى حفلات الإطلاق الفاخرة — ندير كل تفصيلة بدقة.'
              : 'We craft unforgettable experiences — from international conferences to luxury launch events, every detail managed with precision.'}
          </p>
        </header>

        {/* ── Event Cards ── */}
        <div className="flex flex-col gap-24">
          {EVENTS_PROJECTS.map((p) => <EventCard key={p.id} project={p} isRTL={isRTL} />)}
        </div>
      </div>
    </section>
  )
}
