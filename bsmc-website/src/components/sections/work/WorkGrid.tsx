'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { gsap } from 'gsap'
import { projects } from '@/content/projects'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

type Filter = 'all' | 'marketing' | 'technology' | 'events'

export default function WorkGrid() {
  const { t, lang, isRTL } = useLanguage()
  const [active, setActive] = useState<Filter>('all')
  const gridRef = useRef<HTMLDivElement>(null)

  const filtered = active === 'all'
    ? projects
    : projects.filter(p => p.category === active)

  const filterKeys: { key: Filter; label: string }[] = [
    { key: 'all',        label: t.work.filters[0] },
    { key: 'marketing',  label: t.work.filters[1] },
    { key: 'technology', label: t.work.filters[2] },
    { key: 'events',     label: t.work.filters[3] },
  ]

  useEffect(() => {
    if (!gridRef.current) return
    gsap.fromTo(gridRef.current.querySelectorAll('.project-card'),
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.08 }
    )
  }, [active])

  return (
    <>
      {/* Hero */}
      <section className="min-h-[50vh] flex flex-col justify-end pb-16 px-6 md:px-10 pt-32">
        <div className={cn('max-w-7xl', isRTL && 'text-right mr-auto')}>
          <p className="font-mono text-xs tracking-[0.3em] text-[#63A59F] uppercase mb-6">
            {t.work.hero.label}
          </p>
          <h1 className={cn(
            'font-bold leading-[0.9] text-white mb-4',
            'text-[clamp(3rem,9vw,9rem)]',
            isRTL ? 'font-arabic' : ''
          )}>
            {t.work.hero.headline}
          </h1>
          <p className={cn('text-[#b4b4b4] text-lg', isRTL ? 'font-arabic' : '')}>
            {t.work.hero.sub}
          </p>
        </div>
      </section>

      {/* Filters */}
      <div className={cn(
        'px-6 md:px-10 flex flex-wrap gap-3 mb-12 border-t border-white/5 pt-8',
        isRTL && 'justify-end'
      )}>
        {filterKeys.map(f => (
          <button
            key={f.key}
            onClick={() => setActive(f.key)}
            className={cn(
              'px-5 py-2 rounded-full font-mono text-xs tracking-widest uppercase transition-all duration-300',
              active === f.key
                ? 'bg-[#63A59F] text-[#103D47]'
                : 'border border-white/20 text-[#b4b4b4] hover:border-white/50 hover:text-white',
              isRTL ? 'font-arabic text-sm' : ''
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div
        ref={gridRef}
        className="px-6 md:px-10 grid grid-cols-1 md:grid-cols-2 gap-4 pb-24"
      >
        {filtered.map((project, i) => (
          <Link
            key={project.id}
            href={`/work/${project.slug}`}
            className={cn(
              'project-card group relative overflow-hidden bg-[#0c2e36]',
              i === 0 ? 'md:col-span-2 aspect-[16/7]' : 'aspect-[4/5]'
            )}
          >
            <Image
              src={project.coverImage}
              alt={project.title[lang]}
              fill
              sizes={i === 0 ? '100vw' : '50vw'}
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              placeholder="blur"
              blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060e0c]/90 via-[#060e0c]/20 to-transparent opacity-70 group-hover:opacity-95 transition-opacity duration-500" />
            <div className={cn(
              'absolute bottom-0 p-6 md:p-8',
              isRTL && 'text-right right-0'
            )}>
              <div className={cn('flex gap-2 mb-2 flex-wrap', isRTL && 'justify-end')}>
                {project.tags.map(tag => (
                  <span key={tag} className="font-mono text-[10px] text-[#63A59F]">{tag}</span>
                ))}
              </div>
              <h3 className={cn(
                'text-white font-bold',
                i === 0 ? 'text-3xl md:text-5xl' : 'text-xl md:text-2xl',
                isRTL ? 'font-arabic' : ''
              )}>
                {project.title[lang]}
              </h3>
              <p className="font-mono text-xs text-[#b4b4b4] mt-2">{project.year}</p>
            </div>
          </Link>
        ))}
      </div>
    </>
  )
}
