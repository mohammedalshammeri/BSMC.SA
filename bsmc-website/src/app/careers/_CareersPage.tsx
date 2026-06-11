'use client'

import { useState } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'
import Link from 'next/link'

/* ════════════════════════════════════════════════════════════════════════
 *  📌 أضف الوظائف المتاحة هنا — Add your open positions here
 * ════════════════════════════════════════════════════════════════════════ */
const OPEN_POSITIONS = [
  {
    id: 1,
    title:       { ar: 'مطوّر Full-Stack', en: 'Full-Stack Developer' },
    department:  { ar: 'قسم التقنية', en: 'Technology' },
    type:        { ar: 'دوام كامل', en: 'Full-time' },
    location:    { ar: 'حائل — أو عن بُعد', en: 'Hail, KSA — or Remote' },
    experience:  { ar: '+2 سنوات', en: '2+ years' },
    description: {
      ar: 'نبحث عن مطوّر Full-Stack محترف متمكن من React/Next.js في الواجهة، وNode.js أو Python في الخلفية، مع خبرة في قواعد البيانات وAWS أو المنصات السحابية.',
      en: 'We\'re looking for a skilled Full-Stack Developer proficient in React/Next.js on the frontend, Node.js or Python on the backend, databases, and cloud platforms.',
    },
    requirements: {
      ar: ['إتقان React و Next.js', 'خبرة في Node.js أو Python', 'معرفة بـ PostgreSQL أو MongoDB', 'خبرة في AWS أو Azure', 'كتابة كود نظيف وقابل للتوسعة'],
      en: ['Proficiency in React & Next.js', 'Experience with Node.js or Python', 'Knowledge of PostgreSQL or MongoDB', 'Familiarity with AWS or Azure', 'Clean, scalable code practices'],
    },
    benefits: {
      ar: ['راتب تنافسي يُناقش وجهاً لوجه', 'بيئة عمل مرنة وحديثة', 'فرص تطوير مستمر', 'مشاريع حقيقية كبرى'],
      en: ['Competitive salary (to be discussed)', 'Flexible, modern work environment', 'Continuous learning opportunities', 'Real-world large-scale projects'],
    },
    color: 'var(--bsmc-gold)',
  },
  {
    id: 2,
    title:       { ar: 'مدير حملات تسويق رقمي', en: 'Digital Marketing Manager' },
    department:  { ar: 'قسم التسويق', en: 'Marketing' },
    type:        { ar: 'دوام كامل', en: 'Full-time' },
    location:    { ar: 'حائل', en: 'Hail, KSA' },
    experience:  { ar: '+3 سنوات', en: '3+ years' },
    description: {
      ar: 'نريد شخصاً مهووساً بالبيانات وعاشقاً للأرقام، قادراً على قيادة حملات Google وMeta وTikTok بكفاءة عالية ورفع ROAS إلى أقصى مستوى.',
      en: 'We want a data-obsessed, performance-driven marketer to lead Google, Meta, and TikTok campaigns and consistently maximize ROAS.',
    },
    requirements: {
      ar: ['خبرة متعمقة في Google Ads وMeta Ads', 'إتقان تحليل البيانات (GA4, Meta Analytics)', 'مهارات كتابة إبداعية للإعلانات', 'خبرة في SEO وContent Strategy'],
      en: ['Deep experience in Google Ads & Meta Ads', 'Data analytics mastery (GA4, Meta Insights)', 'Creative ad copywriting skills', 'SEO & Content Strategy knowledge'],
    },
    benefits: {
      ar: ['راتب تنافسي + عمولة على الأداء', 'ميزانية إعلانية لإدارتها', 'بيئة عمل ديناميكية', 'نمو سريع في المسار المهني'],
      en: ['Competitive salary + performance bonus', 'Ad budget to manage', 'Dynamic work culture', 'Fast career growth'],
    },
    color: 'var(--bsmc-gold)',
  },
  {
    id: 3,
    title:       { ar: 'منسق فعاليات', en: 'Event Coordinator' },
    department:  { ar: 'قسم الفعاليات', en: 'Events' },
    type:        { ar: 'دوام كامل', en: 'Full-time' },
    location:    { ar: 'حائل', en: 'Hail, KSA' },
    experience:  { ar: '+1 سنة', en: '1+ year' },
    description: {
      ar: 'ندور على شخص دقيق ومنظم لتنسيق الفعاليات من الألف إلى الياء — التنسيق مع الموردين، إدارة اللوجستيات، والإشراف على التنفيذ يوم الحدث.',
      en: 'Looking for a detail-oriented coordinator to manage events end-to-end — vendor coordination, logistics management, and day-of execution oversight.',
    },
    requirements: {
      ar: ['خبرة في تنظيم الفعاليات', 'مهارات تواصل ممتازة', 'قدرة على العمل تحت ضغط', 'معرفة بإدارة الميزانيات'],
      en: ['Event planning experience', 'Excellent communication skills', 'Ability to work under pressure', 'Budget management knowledge'],
    },
    benefits: {
      ar: ['راتب تنافسي', 'العمل في فعاليات كبرى', 'تدريب مستمر', 'فريق داعم ومتعاون'],
      en: ['Competitive salary', 'Work on major events', 'Continuous training', 'Supportive team'],
    },
    color: 'var(--bsmc-gold)',
  },
  {
    id: 4,
    title:       { ar: 'مصمم جرافيك وموشن', en: 'Graphic & Motion Designer' },
    department:  { ar: 'التسويق والإبداع', en: 'Creative & Marketing' },
    type:        { ar: 'دوام كامل أو جزئي', en: 'Full-time or Freelance' },
    location:    { ar: 'عن بُعد أو حائل', en: 'Remote or Hail' },
    experience:  { ar: '+2 سنوات', en: '2+ years' },
    description: {
      ar: 'نريد مصمماً مبدعاً يمزج بين الجمال البصري والبعد الاستراتيجي — من الهوية البصرية إلى الموشن جرافيك للسوشيال ميديا وإنتاج الفيديو.',
      en: 'We want a creative designer who blends visual aesthetics with strategic thinking — from brand identity to social media motion graphics and video production.',
    },
    requirements: {
      ar: ['إتقان Adobe Creative Suite (Photoshop, Illustrator, After Effects)', 'خبرة في تصميم هوية بصرية', 'مهارات Motion Graphics', 'معرض أعمال قوي'],
      en: ['Mastery of Adobe Creative Suite', 'Brand identity design experience', 'Motion Graphics skills', 'Strong portfolio'],
    },
    benefits: {
      ar: ['راتب أو أتعاب تنافسية', 'حرية إبداعية كاملة', 'مشاريع متنوعة ومثيرة', 'بناء محفظة أعمال ضخمة'],
      en: ['Competitive pay', 'Full creative freedom', 'Diverse & exciting projects', 'Build a massive portfolio'],
    },
    color: 'var(--bsmc-gold)',
  },
]

/* ════════════════ نموذج التقديم ════════════════ */
function ApplicationForm({ position, isRTL, onClose }: { position: (typeof OPEN_POSITIONS)[0]; isRTL: boolean; onClose: () => void }) {
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', linkedin: '', message: '' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:     form.name,
          email:    form.email,
          phone:    form.phone,
          linkedin: form.linkedin,
          message:  form.message,
          jobTitle: `${position.title.ar} / ${position.title.en}`,
          jobId:    position.id,
        }),
      })
      if (res.ok) setSent(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 md:p-6" onClick={onClose}>
      <div
        className="bsmc-dark-card p-8 md:p-12 w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-white/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <p className="font-mono text-xs text-[var(--bsmc-gold)] uppercase tracking-widest mb-2">{position.department[isRTL ? 'ar' : 'en']}</p>
            <h3 className="text-2xl font-black text-white">{position.title[isRTL ? 'ar' : 'en']}</h3>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white transition-colors text-2xl font-light ml-4 mt-1">✕</button>
        </div>

        {sent ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-[var(--bsmc-gold)]/10 border border-[var(--bsmc-gold)]/30 flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-[var(--bsmc-gold)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            </div>
            <h4 className="text-xl font-bold text-white mb-2">{isRTL ? 'شكراً لتقديمك!' : 'Application Submitted!'}</h4>
            <p className="text-white/40">{isRTL ? 'سنتواصل معك قريباً' : "We'll be in touch soon"}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {[
              { id: 'name',     label: { ar: 'الاسم الكامل *',       en: 'Full Name *' },          type: 'text',  required: true },
              { id: 'email',    label: { ar: 'البريد الإلكتروني *',  en: 'Email Address *' },       type: 'email', required: true },
              { id: 'phone',    label: { ar: 'رقم الجوال',           en: 'Phone Number' },           type: 'tel',   required: false },
              { id: 'linkedin', label: { ar: 'رابط LinkedIn/Portfolio', en: 'LinkedIn/Portfolio URL' }, type: 'url', required: false },
            ].map((field) => (
              <div key={field.id}>
                <label className="block font-mono text-xs text-white/40 uppercase tracking-widest mb-2">{field.label[isRTL ? 'ar' : 'en']}</label>
                <input
                  type={field.type}
                  required={field.required}
                  value={form[field.id as keyof typeof form]}
                  onChange={(e) => setForm({ ...form, [field.id]: e.target.value })}
                  className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-5 py-4 text-white placeholder-white/20 focus:outline-none focus:border-[var(--bsmc-gold)]/50 transition-colors"
                  dir={['name', 'phone'].includes(field.id) && isRTL ? 'rtl' : 'ltr'}
                />
              </div>
            ))}
            <div>
              <label className="block font-mono text-xs text-white/40 uppercase tracking-widest mb-2">{isRTL ? 'رسالة تعريفية' : 'Cover Letter'}</label>
              <textarea
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-5 py-4 text-white placeholder-white/20 focus:outline-none focus:border-[var(--bsmc-gold)]/50 transition-colors resize-none"
                dir={isRTL ? 'rtl' : 'ltr'}
                placeholder={isRTL ? 'أخبرنا عن نفسك وسبب اهتمامك بهذه الوظيفة...' : 'Tell us about yourself and why you\'re interested in this role...'}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full py-4 btn-primary font-mono tracking-widest uppercase text-sm disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (isRTL ? 'جاري الإرسال...' : 'Sending...') : (isRTL ? 'إرسال الطلب' : 'Submit Application')}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

/* ════════════════ بطاقة الوظيفة ════════════════ */
function JobCard({ job, isRTL, onApply }: { job: (typeof OPEN_POSITIONS)[0]; isRTL: boolean; onApply: () => void }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className={cn('bsmc-dark-card overflow-hidden transition-all duration-500 hover:border-[var(--bsmc-gold)]/25', expanded && 'border-[var(--bsmc-gold)]/30')}>
      {/* Card Header */}
      <button
        className="w-full p-8 md:p-10 flex items-start gap-6 text-start hover:bg-white/[0.02] transition-colors"
        onClick={() => setExpanded((p) => !p)}
      >
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="font-mono text-xs text-[var(--bsmc-gold)] bg-[var(--bsmc-gold)]/10 px-3 py-1.5 rounded-full border border-[var(--bsmc-gold)]/20">
              {job.department[isRTL ? 'ar' : 'en']}
            </span>
            <span className="font-mono text-xs text-white/30 border border-white/10 px-3 py-1.5 rounded-full">{job.type[isRTL ? 'ar' : 'en']}</span>
            <span className="font-mono text-xs text-white/30">{job.location[isRTL ? 'ar' : 'en']}</span>
          </div>
          <h3 className="text-2xl md:text-3xl font-black text-white">{job.title[isRTL ? 'ar' : 'en']}</h3>
          <p className="text-white/35 mt-3 text-base leading-relaxed max-w-2xl">{job.description[isRTL ? 'ar' : 'en']}</p>
        </div>
        <div className={cn('w-10 h-10 rounded-full border border-white/10 flex items-center justify-center flex-shrink-0 mt-1 transition-transform duration-300', expanded && 'rotate-45')}>
          <svg className="w-4 h-4 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4"/></svg>
        </div>
      </button>

      {/* Expanded Details */}
      {expanded && (
        <div className="px-8 md:px-10 pb-10 border-t border-white/8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-8 mb-10">
            {/* Requirements */}
            <div>
              <h4 className="font-mono text-xs text-white/30 uppercase tracking-widest mb-4">{isRTL ? 'المتطلبات' : 'Requirements'}</h4>
              <ul className="flex flex-col gap-3">
                {job.requirements[isRTL ? 'ar' : 'en'].map((req, i) => (
                  <li key={i} className="flex items-start gap-3 text-white/50 text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--bsmc-gold)] mt-1.5 flex-shrink-0" />
                    {req}
                  </li>
                ))}
              </ul>
            </div>
            {/* Benefits */}
            <div>
              <h4 className="font-mono text-xs text-white/30 uppercase tracking-widest mb-4">{isRTL ? 'المزايا' : 'Benefits'}</h4>
              <ul className="flex flex-col gap-3">
                {job.benefits[isRTL ? 'ar' : 'en'].map((b, i) => (
                  <li key={i} className="flex items-start gap-3 text-white/50 text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--bsmc-gold)] mt-1.5 flex-shrink-0" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {/* Experience + Apply */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <p className="font-mono text-xs text-white/25 border border-white/10 px-4 py-2 rounded-full">
              {isRTL ? `الخبرة المطلوبة: ${job.experience.ar}` : `Experience: ${job.experience.en}`}
            </p>
            <button
              onClick={onApply}
              className="btn-primary px-8 py-4 font-mono text-sm uppercase tracking-widest"
            >
              {isRTL ? 'قدّم الآن →' : 'Apply Now →'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/* ════════════════ الصفحة الرئيسية ════════════════ */
export default function CareersPage() {
  const { isRTL } = useLanguage()
  const [applyingFor, setApplyingFor] = useState<(typeof OPEN_POSITIONS)[0] | null>(null)

  return (
    <main className="min-h-screen bsmc-dark-bg text-white">
      {/* ── Hero ── */}
      <section 
       style={{display: 'flex' , alignItems: 'center' , justifyContent: 'center'}}
       className="bsmc-hero-shell py-44 px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32 relative overflow-hidden">
        <div className="absolute top-0 right-1/3 w-[800px] h-[500px] bg-[var(--bsmc-gold)]/5 rounded-full blur-[200px] pointer-events-none" />
        <div 
         style={{marginBottom:'200px' , marginTop:'200px'}}
         className="max-w-5xl mx-auto relative z-10">
          <div>
            <Link href="/" className="font-mono text-xs text-[var(--bsmc-gold)]/60 uppercase tracking-widest hover:text-[var(--bsmc-gold)] transition-colors mb-8 inline-block">
              {isRTL ? '← الرئيسية' : '← Home'}
            </Link>
            <p className="font-mono text-xs text-[var(--bsmc-gold)] uppercase tracking-[0.5em] mb-8 block">BSMC // {isRTL ? 'الوظائف' : 'Careers'}</p>
            <h1 className="text-[clamp(3.5rem,11vw,9rem)] font-black leading-[1.05] tracking-tighter mb-10 text-gradient-gold py-2"
                style={{ color: 'transparent', backgroundImage: 'linear-gradient(180deg,#fff 40%,rgba(255,255,255,0.1))', WebkitBackgroundClip: 'text', backgroundClip: 'text' }}>
              {isRTL ? 'انضم للفريق' : 'Join the Team'}
            </h1>
            <p className="text-xl md:text-2xl text-white/80 font-light max-w-2xl leading-relaxed md:leading-loose">
              {isRTL
                ? 'نبني المستقبل — ونريدك معنا. نحن نبحث عن أشخاص طموحين يريدون صنع أثر حقيقي في السوق السعودي.'
                : 'We\'re building the future — and we want you with us. We look for ambitious people who want to make a real impact in the Saudi market.'}
            </p>
          </div>
        </div>
      </section>

      {/* ── Culture Strip ── */}
      <section 
      style={{display: 'flex' , alignItems: 'center' , justifyContent: 'center'}}
      className="py-24 px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32 border-y border-white/10 bg-black/10">
        <div 
        className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-12">
          {[
            {
              icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
                  <path d="M4 13 7 10l3 3 7-7"/><path d="M14 6h6v6"/><path d="M4 20h16"/>
                </svg>
              ),
              label: { ar: 'مشاريع حقيقية ضخمة', en: 'Real Big Projects' },
            },
            {
              icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
                  <circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>
                </svg>
              ),
              label: { ar: 'ثقافة الأداء أولاً', en: 'Performance Culture' },
            },
            {
              icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
                  <path d="M12 19V6"/><path d="m5 12 7-7 7 7"/><path d="M5 21h14"/>
                </svg>
              ),
              label: { ar: 'نمو مسار سريع', en: 'Fast Career Growth' },
            },
            {
              icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
                  <circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/>
                </svg>
              ),
              label: { ar: 'أثر على مستوى السعودية', en: 'Saudi-wide Impact' },
            },
          ].map((item) => (
            <div key={item.label.en} className="flex flex-col gap-4">
              <div className="w-12 h-12 rounded-2xl border border-[var(--bsmc-gold)]/25 bg-[var(--bsmc-gold)]/[0.06] text-[var(--bsmc-gold)] flex items-center justify-center">
                {item.icon}
              </div>
              <p className="font-medium text-white/75 text-sm leading-snug">{item.label[isRTL ? 'ar' : 'en']}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Open Positions ── */}
      <section
       style={{display: 'flex' , alignItems: 'center' , justifyContent: 'center'}}
        className="py-28 px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32">
        <div
         style={{marginBottom:'200px' , marginTop:'200px'}}
          className="max-w-5xl mx-auto">
          <div className="mb-16">
            <p className="font-mono text-xs text-[var(--bsmc-gold)]/80 uppercase tracking-widest mb-4">{isRTL ? 'الوظائف المتاحة' : 'Open Positions'}</p>
            <h2 className="text-4xl md:text-5xl font-black text-white">{OPEN_POSITIONS.length} {isRTL ? 'فرصة متاحة الآن' : 'Roles Available Now'}</h2>
          </div>

          <div className="flex flex-col gap-9">
            {OPEN_POSITIONS.map((job) => (
              <JobCard key={job.id} job={job} isRTL={isRTL} onApply={() => setApplyingFor(job)} />
            ))}
          </div>

          {/* Generic Apply */}
          <div 
           style={{ marginTop:'90px', width:'100%' , height:'300px' }}
           className="mt-16 bsmc-dark-card p-10 md:p-12 border border-white/5 bg-[#0C2D37]/40 shadow-xl rounded-2xl">
            <p 
            style={{marginBottom:'20px' , marginTop:'20px', marginLeft:'20px', marginRight:'20px' ,fontSize:'20px'}}
            className="font-mono text-xs text-white/40 uppercase tracking-widest mb-4">{isRTL ? 'لا تجد ما يناسبك؟' : "Don't see your role?"}</p>
            <h3 
            style={{marginBottom:'20px' , marginTop:'20px', marginLeft:'20px', marginRight:'20px'}}
            className="text-2xl md:text-3xl font-black text-white mb-4">{isRTL ? 'أرسل لنا سيرتك الذاتية' : 'Send an Open Application'}</h3>
            <p 
            style={{marginBottom:'20px' , marginTop:'20px', marginLeft:'20px', marginRight:'20px' , fontSize:'20px'}}
            className="text-white/60 mb-8 max-w-xl leading-relaxed">
              {isRTL
                ? 'إذا كنت موهوباً وتؤمن أنك تستطيع إضافة شيء لـ BSMC، أرسل لنا سيرتك الذاتية على الإيميل مباشرة.'
                : "If you're talented and believe you can add value to BSMC, send your CV directly to our email."}
            </p>
            <a
            style={{marginBottom:'0px' , marginTop:'10px', marginLeft:'20px', marginRight:'20px'}}
              href="mailto:careers@bsmc.sa"
              className="inline-flex items-center gap-3 px-8 py-4 border border-[var(--bsmc-gold)]/30 text-[var(--bsmc-gold)] rounded-xl hover:bg-[var(--bsmc-gold)] hover:text-black transition-all duration-300 font-mono text-sm uppercase tracking-widest"
            >
              careers@bsmc.sa
            </a>
          </div>
        </div>
      </section>

      {/* Application Modal */}
      {applyingFor && (
        <ApplicationForm position={applyingFor} isRTL={isRTL} onClose={() => setApplyingFor(null)} />
      )}
    </main>
  )
}
