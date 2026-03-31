'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/context/LanguageContext'
import { projects, type Project } from '@/content/projects'
import { cn } from '@/lib/utils'
import MagneticButton from '@/components/ui/MagneticButton'

export default function ProjectDetail({ project }: { project: Project }) {
  const { lang, isRTL } = useLanguage()

  const currentIndex = projects.findIndex(p => p.slug === project.slug)
  const nextProject  = projects[(currentIndex + 1) % projects.length]

  return (
    <>
      {/* Hero */}
      <section className="relative h-[70vh] overflow-hidden">
        <Image
          src={project.heroMedia}
          alt={project.title[lang]}
          fill
          className="object-cover"
          priority
          placeholder="blur"
          blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060e0c] via-[#060e0c]/40 to-transparent" />
        <div className={cn(
          'absolute bottom-0 p-8 md:p-16',
          isRTL && 'text-right right-0'
        )}>
          <div className={cn('flex gap-3 mb-4 flex-wrap', isRTL && 'justify-end')}>
            {project.tags.map(tag => (
              <span key={tag} className="font-mono text-xs text-[#63A59F]">{tag}</span>
            ))}
          </div>
          <h1 className={cn(
            'text-white font-bold text-4xl md:text-7xl leading-tight',
            isRTL ? 'font-arabic' : ''
          )}>
            {project.title[lang]}
          </h1>
          <p className="font-mono text-[#b4b4b4] text-sm mt-3">
            {project.year} — {project.client}
          </p>
        </div>
      </section>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 md:px-10 py-20">
        {/* Overview */}
        <div className={cn('mb-16 grid md:grid-cols-3 gap-8', isRTL && 'direction-rtl')}>
          <div className={cn('md:col-span-2', isRTL && 'text-right')}>
            <p className="font-mono text-xs tracking-[0.3em] text-[#63A59F] uppercase mb-4">
              {isRTL ? 'نظرة عامة' : 'Overview'}
            </p>
            <p className={cn('text-white text-xl leading-relaxed', isRTL ? 'font-arabic' : '')}>
              {project.overview[lang]}
            </p>
          </div>
        </div>

        {/* Challenge / Solution */}
        <div className={cn('grid md:grid-cols-2 gap-px bg-white/5 mb-16', isRTL && 'direction-rtl')}>
          <div className={cn('bg-[#103D47] p-10', isRTL && 'text-right')}>
            <p className="font-mono text-xs tracking-widest text-[#63A59F] uppercase mb-4">
              {isRTL ? 'التحدي' : 'Challenge'}
            </p>
            <p className={cn('text-[#b4b4b4] leading-relaxed', isRTL ? 'font-arabic' : '')}>
              {project.challenge[lang]}
            </p>
          </div>
          <div className={cn('bg-[#103D47] p-10', isRTL && 'text-right')}>
            <p className="font-mono text-xs tracking-widest text-[#63A59F] uppercase mb-4">
              {isRTL ? 'الحل' : 'Solution'}
            </p>
            <p className={cn('text-[#b4b4b4] leading-relaxed', isRTL ? 'font-arabic' : '')}>
              {project.solution[lang]}
            </p>
          </div>
        </div>

        {/* Results */}
        <div className={cn('border border-[#63A59F]/30 p-10 mb-20', isRTL && 'text-right')}>
          <p className="font-mono text-xs tracking-[0.3em] text-[#63A59F] uppercase mb-4">
            {isRTL ? 'النتائج' : 'Results'}
          </p>
          <p className={cn('text-white text-xl leading-relaxed', isRTL ? 'font-arabic' : '')}>
            {project.results[lang]}
          </p>
        </div>
      </div>

      {/* Next project */}
      <div className="border-t border-white/5">
        <Link
          href={`/work/${nextProject.slug}`}
          className="group flex items-center justify-between px-8 md:px-16 py-12 hover:bg-white/5 transition-colors duration-300"
        >
          <div className={cn(isRTL && 'text-right order-2')}>
            <p className="font-mono text-xs text-[#b4b4b4] tracking-widest uppercase mb-2">
              {isRTL ? 'المشروع التالي' : 'Next Project'}
            </p>
            <p className={cn('text-white font-bold text-2xl md:text-4xl', isRTL ? 'font-arabic' : '')}>
              {nextProject.title[lang]}
            </p>
          </div>
          <span className={cn(
            'text-[#63A59F] text-4xl transition-transform duration-300',
            'group-hover:translate-x-4',
            isRTL ? 'group-hover:-translate-x-4 rotate-180 order-1' : ''
          )}>
            →
          </span>
        </Link>
      </div>
    </>
  )
}
