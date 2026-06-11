'use client'

import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

type Project = {
  name: string
  category: string
  summary: string
  description: string
  visual: string
  tags: string[]
  services: string[]
  result: string
  color: string
}

const projects: Project[] = [
  {
    name: 'Food Solutions',
    category: 'التقنية',
    visual: '/images/Food Solutions.png',
    summary: 'منظومة رقمية تجعل تشغيل المطاعم أكثر وضوحًا وسرعة.',
    description:
      'نظام رقمي مخصص للمطاعم والكافيهات لإدارة الطلبات، القوائم، الفروع، وخدمات التوصيل بأسلوب مرن وقابل للتوسع.',
    tags: ['نظام مطاعم', 'لوحة تحكم', 'طلبات أونلاين', 'تجربة مستخدم'],
    services: ['تطوير النظام', 'تصميم الواجهة', 'لوحة تحكم', 'تجربة المستخدم'],
    result: 'تحويل إدارة المطاعم إلى تجربة رقمية منظمة وقابلة للنمو.',
    color: '#08242c',
  },
  {
    name: 'Bazar',
    category: 'التقنية',
    visual: '/images/Bazaar.png',
    summary: 'منصة تجارة إلكترونية تساعد التجار على البيع والنمو.',
    description:
      'منصة تجارة إلكترونية تساعد التجار على إنشاء متاجرهم وإدارة المنتجات والطلبات والمدفوعات بطريقة سهلة واحترافية.',
    tags: ['تجارة إلكترونية', 'منصة اشتراك', 'متاجر إلكترونية', 'إدارة الطلبات'],
    services: ['تطوير المنصة', 'بناء لوحة التحكم', 'إدارة المنتجات', 'تجربة الشراء'],
    result: 'منصة قابلة للتوسع تخدم التجار وتبسط إدارة المتاجر الإلكترونية.',
    color: '#0a2d37',
  },
  {
    name: 'King of the Market',
    category: 'التقنية',
    visual: '/pdfs/14.png',
    summary: 'تجربة رقمية منظمة لسوق السيارات والخدمات المرتبطة به.',
    description:
      'تطبيق سوق سيارات يربط المعارض، التجار، والأفراد داخل تجربة رقمية منظمة لعرض السيارات والخدمات المرتبطة بها.',
    tags: ['تطبيق جوال', 'سوق سيارات', 'تطبيقات الجوال', 'لوحة تحكم'],
    services: ['تطوير التطبيق', 'تصميم تجربة المستخدم', 'لوحة تحكم', 'نظام إعلانات'],
    result: 'تجربة رقمية متكاملة لسوق السيارات والخدمات المرتبطة به.',
    color: '#0c333f',
  },
  {
    name: 'قضية 222',
    category: 'التقنية',
    visual: '/images/Case222.png',
    summary: 'لعبة تحقيق عربية تجمع بين القصة، الأدلة، والتفاعل.',
    description:
      'لعبة رقمية عربية مبنية على الغموض والتحقيق، تقدم تجربة تفاعلية تعتمد على القصة، الأدلة، وحل الألغاز.',
    tags: ['لعبة رقمية', 'تجربة تفاعلية', 'قصة وتحقيق', 'تصميم واجهات'],
    services: ['تصميم اللعبة', 'بناء التجربة', 'تصميم الواجهات', 'تطوير المحتوى'],
    result: 'تجربة ترفيهية عربية مختلفة تجمع بين القصة والتفاعل والتحقيق.',
    color: '#061d24',
  },
  {
    name: 'حملات BSMC التسويقية',
    category: 'التسويق',
    visual: '/pdfs/9.png',
    summary: 'حملات تبني حضورًا أوضح ورسائل أكثر احترافية.',
    description:
      'إدارة حملات تسويقية متكاملة تشمل المحتوى، الإعلانات الممولة، تحسين الظهور، وبناء الرسائل الاتصالية للعلامات التجارية.',
    tags: ['حملات إعلانية', 'إدارة محتوى', 'سوشيال ميديا', 'تحسين الظهور'],
    services: ['إدارة الحملات', 'كتابة المحتوى', 'تصميم المنشورات', 'تحسين الظهور'],
    result: 'حضور رقمي أوضح ورسائل تسويقية أكثر احترافية.',
    color: '#08242c',
  },
  {
    name: 'فعاليات ومعسكرات جادة 30',
    category: 'الفعاليات والاحتفالات',
    visual: '/images/DSC08608.jpg',
    summary: 'تجارب ميدانية منظمة من التخطيط حتى لحظة التنفيذ.',
    description:
      'تنظيم وتنفيذ برامج تدريبية، معسكرات، وفعاليات احترافية داخل بيئة مجهزة، مع إدارة كاملة للتجربة من التخطيط إلى التنفيذ.',
    tags: ['تنظيم فعاليات', 'معسكرات تدريبية', 'إدارة تجربة', 'تشغيل ميداني'],
    services: ['تخطيط الفعاليات', 'إدارة التشغيل', 'تنظيم الحضور', 'تجربة المشاركين'],
    result: 'فعاليات منظمة تعكس صورة احترافية وتقدم تجربة واضحة للحضور.',
    color: '#0a2d37',
  },
]

const arabicNumbers = ['٠1', '٠2', '٠3', '٠4', '٠5', '٠6']

const ProjectCard = ({
  project,
  index,
  progress,
  targetScale,
}: {
  project: Project
  index: number
  progress: any
  targetScale: number
}) => {
  const containerRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'start start'],
  })

  const imageScale = useTransform(scrollYProgress, [0, 1], [1.15, 1])
  const cardScale = useTransform(progress, [index * 0.15, 1], [1, targetScale])

  return (
    <div
    style={{ marginTop: '200px' , marginBottom:'200px' }}
      ref={containerRef}
      className="sticky top-28 mx-auto flex h-[90vh] min-h-[720px] w-full items-center justify-center px-6 pt-8"    >
      <motion.div
        style={{ scale: cardScale, backgroundColor: project.color }}
        className="relative mx-auto flex h-full w-full max-w-[82rem] origin-center transform-gpu flex-col overflow-hidden rounded-[2.5rem] border border-[#D4AF37]/20 shadow-[0_2rem_5rem_rgba(0,0,0,0.4)]"
      >
        <div className="absolute inset-0 h-full w-full">
          <motion.img
            style={{ scale: imageScale }}
            src={project.visual}
            alt={project.name}
            className="h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-black/20" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,29,36,0.7)_0%,transparent_65%)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#061d24]/90 via-[#061d24]/20 to-transparent" />
        </div>

        <div 
        className="relative z-10 flex h-full flex-col items-center justify-center p-8 text-center sm:p-12 lg:p-16">
          <span
           className="mb-4 font-arabic-heading text-6xl font-black text-[#D4AF37]/40 sm:text-8xl">
            {arabicNumbers[index]}
          </span>

          <span
          className="mb-8 rounded-full border border-[#D4AF37]/50 bg-[#061d24]/60 px-6 py-2.5 font-arabic text-sm font-bold text-[#D4AF37] backdrop-blur-md">
            {project.category}
          </span>

          <div className="flex max-w-4xl flex-col items-center">
            <h2 
            className="font-arabic-heading text-5xl font-black leading-tight text-white drop-shadow-lg sm:text-7xl lg:text-8xl">
              {project.name}
            </h2>

            <p 
            className="mt-6 font-arabic text-xl font-medium leading-relaxed text-white/95 drop-shadow-md sm:text-2xl">
              {project.summary}
            </p>

            <div 
            className="mt-10 flex flex-wrap justify-center gap-9">
              {project.services.map((service) => (
                <span
                  key={service}
                  className="rounded-2xl border border-white/20 bg-black/30 px-5 py-2.5 font-arabic text-sm font-bold text-white backdrop-blur-md transition-colors hover:border-[#D4AF37]/50 hover:bg-[#D4AF37]/10"
                >
                  {service}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-12 max-w-2xl rounded-3xl border border-[#D4AF37]/30 bg-[#061d24]/70 p-6 backdrop-blur-md sm:p-8">
            <p 
            className="font-arabic text-sm font-bold text-[#D4AF37]">
              الأثر المحقق
            </p>

            <p className="mt-3 font-arabic text-lg font-medium leading-relaxed text-white">
              {project.result}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default function WorkGrid() {
  const containerRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  return (
    <main
      className="relative min-h-screen w-full overflow-x-hidden bg-[#0d3a47] px-4 pb-48 pt-32 text-center sm:px-8 sm:pt-40 lg:pt-48"
      dir="rtl"
    >
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute left-1/4 top-0 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D4AF37] opacity-[0.04] blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 h-[600px] w-[600px] translate-x-1/2 translate-y-1/2 rounded-full bg-black opacity-[0.15] blur-[150px]" />
        <div className="absolute inset-0 bg-[url('/images/noise.png')] opacity-[0.03] mix-blend-overlay" />
      </div>

      <section

      className="relative mx-auto flex w-full max-w-none flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative mb-20 flex w-full flex-col items-center justify-center text-center lg:mb-32"
        >
          
          <p 
          style={{marginTop:'500px'}}
          className="mb-6 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-6 py-2.5 font-arabic text-sm font-bold tracking-widest text-[#D4AF37] backdrop-blur-sm">
            نصنع الفارق
          </p>

          <h1 className="font-arabic-heading text-6xl font-black leading-tight text-white sm:text-8xl lg:text-[7rem]">
            روائع <span className="text-[#D4AF37]">أعمالنا</span>
          </h1>

          <p className="mx-auto mt-8 max-w-3xl font-arabic text-lg font-medium leading-relaxed text-white/80 sm:text-xl lg:text-2xl lg:leading-relaxed">
            نماذج من مشاريع صممتها ونفذتها BSMC في التقنية، التسويق، والفعاليات بأسلوب فخم، مبتكر، وقابل للنمو.
          </p>

          <div className="mt-16 flex flex-col items-center gap-4 opacity-60">
            <p className="font-arabic text-sm font-medium text-white/50">
              اكتشف المشاريع
            </p>

            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="h-12 w-[1px] bg-gradient-to-b from-[#D4AF37] to-transparent"
            />
          </div>
        </motion.div>

        <div ref={containerRef} className="relative w-full pb-20">
          {projects.map((project, i) => {
            const targetScale = 1 - (projects.length - i) * 0.02

            return (
              <ProjectCard
                key={project.name}
                project={project}
                index={i}
                progress={scrollYProgress}
                targetScale={targetScale}
              />
            )
          })}
        </div>
      </section>
    </main>
  )
}