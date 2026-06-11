'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/context/LanguageContext'
import { projects, type Project } from '@/content/projects'
import { cn } from '@/lib/utils'

const wideContainerStyle = {
  width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)',
  marginLeft: 'auto',
  marginRight: 'auto',
}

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
        <div
          className="absolute inset-x-0 bottom-0 pb-10 md:pb-16"
        >
          <div style={wideContainerStyle}>
          <div className="flex gap-3 mb-4 flex-wrap">
            {project.tags.map(tag => (
              <span key={tag} className="font-mono text-xs text-[var(--bsmc-modern-teal)]">{tag}</span>
            ))}
          </div>
          <h1 className={cn(
            'text-[var(--bsmc-deep-teal)] font-bold text-4xl md:text-7xl leading-tight',
            isRTL ? 'font-arabic' : ''
          )}>
            {project.title[lang]}
          </h1>
          <p className="font-mono text-[var(--bsmc-charcoal)]/70 text-sm mt-3">
            {project.year} — {project.client}
          </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <div className="mx-auto py-20" style={wideContainerStyle}>
        {/* Overview */}
        <div className="mb-16 grid gap-8 md:grid-cols-3">
          <div className="md:col-span-2">
            <p className="font-mono text-xs tracking-[0.3em] text-[var(--bsmc-modern-teal)] uppercase mb-4">
              {isRTL ? 'نظرة عامة' : 'Overview'}
            </p>
            <p className={cn('text-[var(--bsmc-deep-teal)] text-xl leading-relaxed', isRTL ? 'font-arabic' : '')}>
              {project.overview[lang]}
            </p>
          </div>
        </div>

        {/* Challenge / Solution */}
        <div className="grid md:grid-cols-2 gap-px bg-[var(--bsmc-modern-teal)]/10 mb-16">
          <div className="bg-[var(--bsmc-soft-teal)]/20 p-10">
            <p className="font-mono text-xs tracking-widest text-[var(--bsmc-modern-teal)] uppercase mb-4">
              {isRTL ? 'التحدي' : 'Challenge'}
            </p>
            <p className={cn('text-[var(--bsmc-charcoal)]/70 leading-relaxed', isRTL ? 'font-arabic' : '')}>
              {project.challenge[lang]}
            </p>
          </div>
          <div className="bg-[var(--bsmc-soft-teal)]/20 p-10">
            <p className="font-mono text-xs tracking-widest text-[var(--bsmc-modern-teal)] uppercase mb-4">
              {isRTL ? 'الحل' : 'Solution'}
            </p>
            <p className={cn('text-[var(--bsmc-charcoal)]/70 leading-relaxed', isRTL ? 'font-arabic' : '')}>
              {project.solution[lang]}
            </p>
          </div>
        </div>

        {/* Results */}
        <div className="border border-[var(--bsmc-gold)]/30 p-10 mb-20">
          <p className="font-mono text-xs tracking-[0.3em] text-[var(--bsmc-modern-teal)] uppercase mb-4">
            {isRTL ? 'النتائج' : 'Results'}
          </p>
          <p className={cn('text-[var(--bsmc-deep-teal)] text-xl leading-relaxed', isRTL ? 'font-arabic' : '')}>
            {project.results[lang]}
          </p>
        </div>

        {project.gallery.length > 0 && (
          <section className="mb-20">
            <div className="mb-10 flex flex-col gap-3 text-center">
              <p className="font-mono text-xs tracking-[0.3em] text-[var(--bsmc-modern-teal)] uppercase">
                {isRTL ? 'معرض المشروع' : 'Project Gallery'}
              </p>
              <h2 className={cn(
                'text-[var(--bsmc-deep-teal)] font-black leading-tight text-3xl md:text-5xl',
                isRTL ? 'font-arabic' : 'tracking-[-0.03em]'
              )}>
                {isRTL ? 'ملف الهوية البصرية' : 'Brand Identity Pages'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
              {project.gallery.map((image, index) => (
                <a
                  key={image}
                  href={image}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block overflow-hidden rounded-2xl border border-[var(--bsmc-soft-teal)]/70 bg-white shadow-[0_24px_80px_-36px_rgba(13,58,71,0.25)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_32px_100px_-36px_rgba(13,58,71,0.34)]"
                >
                  <div className="relative aspect-[16/10] w-full bg-[#F7FAFA]">
                    <Image
                      src={image}
                      alt={`${project.title[lang]} ${index + 1}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-contain p-3 transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="flex items-center justify-between px-5 py-4">
                    <span className={cn('text-sm font-bold text-[var(--bsmc-deep-teal)]', isRTL && 'font-arabic')}>
                      {isRTL ? `صفحة ${index + 1}` : `Page ${index + 1}`}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--bsmc-charcoal)]/55">
                      PNG
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Next project */}
      <div className="border-t border-[var(--bsmc-soft-teal)]">
        <Link
          href={`/work/${nextProject.slug}`}
          className="group block py-12 hover:bg-[var(--bsmc-modern-teal)]/10 transition-colors duration-300"
        >
          <div className="flex items-center justify-between" style={wideContainerStyle}>
            <div>
              <p className="font-mono text-xs text-[var(--bsmc-charcoal)]/70 tracking-widest uppercase mb-2">
                {isRTL ? 'المشروع التالي' : 'Next Project'}
              </p>
              <p className={cn('text-[var(--bsmc-deep-teal)] font-bold text-2xl md:text-4xl', isRTL ? 'font-arabic' : '')}>
                {nextProject.title[lang]}
              </p>
            </div>
            <span className="text-[var(--bsmc-modern-teal)] text-4xl transition-transform duration-300 group-hover:translate-x-4 rtl:group-hover:-translate-x-4 rtl:rotate-180">
              →
            </span>
          </div>
        </Link>
      </div>
    </>
  )
}
