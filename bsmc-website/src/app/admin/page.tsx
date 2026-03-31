'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useAdmin } from './context'

type Stats = {
  tech: number; marketing: number; events: number
  blog: number; careers: number; applications: number; leads: number
}

/* ══ SVG Icon ═══════════════════════════════════════════════ */
function Ic({ d, size = 18 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}

const I = {
  code:      'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
  bullhorn:  'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z',
  calendar:  'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
  edit:      'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
  briefcase: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  users:     'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
  crm:       'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  hr:        'M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  finance:   'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
  chart:     'M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z',
  tasks:     'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
  arrow:     'M17 8l4 4m0 0l-4 4m4-4H3',
  arrowUp:   'M5 15l7-7 7 7',
}

/* ══ Animated Counter ══════════════════════════════════════ */
function Counter({ value, loading }: { value: number; loading: boolean }) {
  const [display, setDisplay] = useState(0)
  const prev = useRef(0)
  useEffect(() => {
    if (loading) return
    const start = prev.current
    const end = value
    if (start === end) return
    let t: number | null = null
    const step = (ts: number) => {
      if (!t) t = ts
      const p = Math.min((ts - t) / 700, 1)
      const ease = 1 - Math.pow(1 - p, 3)
      setDisplay(Math.round(start + (end - start) * ease))
      if (p < 1) requestAnimationFrame(step)
      else prev.current = end
    }
    requestAnimationFrame(step)
  }, [value, loading])
  if (loading) return <span className="inline-block w-8 h-7 bg-white/10 rounded animate-pulse align-middle" />
  return <span>{display}</span>
}

/* ══ KPI Hero Card (featured — blue gradient) ════════════ */
function KpiHero({ label, sub, value, icon, loading }: {
  label: string; sub: string; value: number; icon: string; loading: boolean
}) {
  return (
    <div className="relative flex flex-col justify-between rounded-[28px] p-7 overflow-hidden text-right border border-white/70 backdrop-blur-xl"
      style={{
        background: 'linear-gradient(180deg, rgba(20,20,24,0.96) 0%, rgba(44,44,52,0.9) 100%)',
        boxShadow: '0 22px 60px rgba(15, 23, 42, 0.16)',
        minHeight: '132px',
      }}>
      <div className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-white/8 pointer-events-none blur-md" />
      <div className="absolute -bottom-8 -right-8 w-32 h-32 rounded-full bg-white/5 pointer-events-none blur-sm" />
      <div className="relative flex items-start justify-between gap-2">
        <div className="w-12 h-12 rounded-[18px] bg-white/12 border border-white/10 flex items-center justify-center text-white shrink-0">
          <Ic d={icon} size={22} />
        </div>
        <span className="text-[12px] font-semibold px-3 py-1.5 rounded-full bg-white/12 border border-white/10 text-white/90 shrink-0 leading-none flex items-center">
          +12.4%
        </span>
      </div>
      <div className="relative mt-6 text-right">
        <p className="text-white/65 text-[13px] font-medium mb-1">{label}</p>
        <p className="text-4xl font-semibold text-white tabular-nums leading-none tracking-[-0.04em]">
          <Counter value={value} loading={loading} />
        </p>
      </div>
    </div>
  )
}

/* ══ KPI Card (regular) ════════════════════════════════════ */
function KpiCard({ label, sub, value, accent, icon, loading, href }: {
  label: string; sub: string; value: number; accent: string; icon: string; loading: boolean; href?: string
}) {
  const inner = (
    <div className="relative flex flex-col justify-between rounded-[28px] p-7 overflow-hidden bg-white/74 shadow-[0_18px_50px_rgba(15,23,42,0.07)] border border-white/70 backdrop-blur-xl transition-all hover:-translate-y-[2px] hover:shadow-[0_22px_56px_rgba(15,23,42,0.09)] text-right"
      style={{ minHeight: '132px' }}>
      <div className="relative flex items-start justify-between gap-2">
        <div className="w-12 h-12 rounded-[18px] flex items-center justify-center shrink-0 border border-white/80"
          style={{ background: 'linear-gradient(180deg, #FFFFFF 0%, #F3F6FB 100%)', color: '#111827' }}>
          <Ic d={icon} size={22} />
        </div>
        <span className="flex items-center gap-1 text-[12px] font-semibold px-3 py-1.5 rounded-full shrink-0 leading-none bg-[#F8FAFC] text-[#6B7280] border border-slate-200/80">
          <Ic d={I.arrowUp} size={10} />
          {sub}
        </span>
      </div>
      <div className="relative mt-6 text-right">
        <p className="text-[#6B7280] text-[13px] font-medium mb-1">{label}</p>
        <p className="text-3xl font-semibold tabular-nums leading-none tracking-[-0.04em] text-[#111827]">
          <Counter value={value} loading={loading} />
        </p>
      </div>
    </div>
  )
  return href
    ? <Link href={href} className="block hover:-translate-y-1 transition-transform duration-300">{inner}</Link>
    : inner
}

/* ══ Content Row Card ══════════════════════════════════════ */
function ContentRow({ href, label, sub, count, accent, icon, loading }: {
  href: string; label: string; sub: string; count: number; accent: string; icon: string; loading: boolean
}) {
  return (
    <Link href={href}
      className="group flex items-center gap-4 rounded-[22px] px-5 py-4 transition-all duration-200 hover:-translate-y-[2px] bg-white/72 border border-white/70 backdrop-blur-xl shadow-[0_14px_36px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_42px_rgba(15,23,42,0.08)] text-right">
      <div className="w-12 h-12 rounded-[18px] flex items-center justify-center shrink-0 bg-[linear-gradient(180deg,#FFFFFF_0%,#F3F6FB_100%)] border border-white/80 text-[#111827] transition-colors group-hover:bg-[#111827] group-hover:text-white">
        <Ic d={icon} size={20} />
      </div>
      <div className="flex-1 min-w-0 text-right">
        <p className="text-[#2B3674] font-bold text-[14px] leading-snug">{label}</p>
        <p className="text-[#A3AED0] text-[12px] mt-0.5 truncate">{sub}</p>
      </div>
      <div className="shrink-0 min-w-[2.5rem] text-left">
        <p className="text-2xl font-semibold tabular-nums leading-none tracking-[-0.03em] text-[#111827]">
          <Counter value={count} loading={loading} />
        </p>
        <p className="text-[#94A3B8] text-[11px] font-medium mt-1">سجل</p>
      </div>
    </Link>
  )
}

/* ══ Quick Link ════════════════════════════════════════════ */
function QuickLink({ href, label, sub, accent }: { href: string; label: string; sub: string; accent: string }) {
  return (
    <Link href={href}
      className="group flex items-center gap-4 px-5 py-4 border-b border-white/70 last:border-0 transition-colors duration-200 hover:bg-white/60 text-right">
      <span className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm" style={{ background: accent }} />
      <div className="flex-1 min-w-0 text-right">
        <p className="text-[#2B3674] font-bold text-[14px] leading-snug">{label}</p>
        <p className="text-[#A3AED0] text-[12px] truncate mt-0.5">{sub}</p>
      </div>
      <span className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 text-[#6B7280] scale-x-[-1]">
        <Ic d={I.arrow} size={16} />
      </span>
    </Link>
  )
}

/* ══ Module Card ═══════════════════════════════════════════ */
function ModuleCard({ href, label, sub, icon, accent }: { href: string; label: string; sub: string; icon: string; accent: string }) {
  return (
    <Link href={href}
      className="group relative flex items-center gap-4 rounded-[24px] px-5 py-4 overflow-hidden transition-all duration-300 hover:-translate-y-1 bg-white/74 shadow-[0_16px_42px_rgba(15,23,42,0.06)] border border-white/70 backdrop-blur-xl text-right">
      <div className="relative w-12 h-12 rounded-[18px] flex items-center justify-center shrink-0 bg-[linear-gradient(180deg,#FFFFFF_0%,#F3F6FB_100%)] border border-white/80 text-[#111827] transition-transform duration-300 group-hover:scale-105">
        <Ic d={icon} size={20} />
      </div>
      <div className="relative min-w-0 flex-1 text-right">
        <p className="text-[#2B3674] font-bold text-[15px] leading-tight">{label}</p>
        <p className="text-[#A3AED0] text-[12px] mt-1 truncate">{sub}</p>
      </div>
      <span className="relative opacity-0 transform -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 shrink-0 text-[#6B7280] scale-x-[-1]">
        <Ic d={I.arrow} size={16} />
      </span>
    </Link>
  )
}

/* ══ Section Label ═════════════════════════════════════════ */
function SectionLabel({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-3">
      <div className="text-right">
        <h2 className="text-[#2B3674] font-black text-[18px] leading-tight">{title}</h2>
        {sub && <p className="text-[#A3AED0] text-[13px] font-medium mt-1">{sub}</p>}
      </div>
      <button className="text-[#4B5563] text-[13px] font-semibold bg-white/72 px-4 py-1.5 rounded-full border border-white/70 hover:bg-white transition-colors shadow-[0_8px_18px_rgba(15,23,42,0.04)]">
        عرض الكل
      </button>
    </div>
  )
}

/* ══ Main ══════════════════════════════════════════════════ */
export default function AdminHome() {
  const { user } = useAdmin()
  const [stats, setStats] = useState<Stats>({ tech:0, marketing:0, events:0, blog:0, careers:0, applications:0, leads:0 })
  const [loading, setLoading] = useState(true)
  const [time, setTime] = useState('')
  const [date, setDate] = useState('')

  useEffect(() => {
    const tick = () => {
      setTime(new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }))
      setDate(new Date().toLocaleDateString('ar-SA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))
    }
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id)
  }, [])

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/data?section=tech').then(r=>r.json()).catch(()=>[]),
      fetch('/api/admin/data?section=marketing').then(r=>r.json()).catch(()=>[]),
      fetch('/api/admin/data?section=events').then(r=>r.json()).catch(()=>[]),
      fetch('/api/admin/data?section=blog').then(r=>r.json()).catch(()=>[]),
      fetch('/api/admin/data?section=careers').then(r=>r.json()).catch(()=>[]),
      fetch('/api/applications').then(r=>r.json()).catch(()=>[]),
      fetch('/api/leads').then(r=>r.json()).catch(()=>[]),
    ]).then(([tech,marketing,events,blog,careers,applications,leads]) => {
      setStats({
        tech:         Array.isArray(tech)         ? tech.length         : 0,
        marketing:    Array.isArray(marketing)    ? marketing.length    : 0,
        events:       Array.isArray(events)       ? events.length       : 0,
        blog:         Array.isArray(blog)         ? blog.length         : 0,
        careers:      Array.isArray(careers)      ? careers.length      : 0,
        applications: Array.isArray(applications) ? applications.length : 0,
        leads:        Array.isArray(leads)        ? leads.length        : 0,
      })
      setLoading(false)
    })
  }, [])

  const total = stats.tech + stats.marketing + stats.events + stats.blog + stats.careers
  const h = new Date().getHours()
  const greeting = h < 12 ? 'صباح الخير' : h < 17 ? 'مساء الخير' : 'مساء النور'

  return (
    <div className="w-full pb-8 space-y-6 text-right" dir="rtl">

      {/* ══ Header ══════════════════════════════════════════ */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="text-right">
          <h1 className="text-[32px] font-semibold text-[#111827] leading-tight tracking-[-0.04em]">
            {greeting}{user?.name ? <>, <span className="text-[#374151]"> {user.name}</span></> : null}
          </h1>
          <p className="text-[#94A3B8] text-sm mt-1 font-medium">{date}</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-[22px] bg-white/72 backdrop-blur-xl shadow-[0_14px_36px_rgba(15,23,42,0.05)] shrink-0 border border-white/70">
          <span className="w-2.5 h-2.5 rounded-full bg-[#111827] animate-pulse shadow-sm" />
          <span className="font-mono text-[#111827] font-semibold text-sm tabular-nums mt-0.5">{time}</span>
        </div>
      </div>

      {/* ══ KPI Row (4 cards — hero + 3 regular) ═══════════ */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <KpiHero
          label="إجمالي المحتوى المنشور"
          sub="نظرة عامة"
          value={total}
          icon={I.chart}
          loading={loading}
        />
        <KpiCard label="طلبات التوظيف"  sub="واردة"   value={stats.applications} accent="#4318FF" icon={I.briefcase} loading={loading} href="/admin/applications" />
        <KpiCard label="عملاء محتملون"  sub="جديد"    value={stats.leads}        accent="#4318FF" icon={I.users}     loading={loading} href="/admin/leads" />
        <KpiCard label="وظائف متاحة"    sub="نشطة"    value={stats.careers}      accent="#4318FF" icon={I.tasks}     loading={loading} href="/admin/careers" />
      </div>

      {/* ══ Content rows + Quick Links ══════════════════════ */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Content rows — 2 cols */}
        <div className="xl:col-span-2 component-card bg-white/74 rounded-[30px] p-7 shadow-[0_18px_50px_rgba(15,23,42,0.06)] border border-white/70 backdrop-blur-xl">
          <SectionLabel title="المنتجات والإحصائيات" sub="نظرة سريعة على جميع الأقسام النشطة في الموقع" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ContentRow href="/admin/tech"      label="التقنية والابتكار" sub="مشاريع البرمجة والتطوير"   count={stats.tech}      accent="#4318FF" icon={I.code}      loading={loading} />
            <ContentRow href="/admin/marketing" label="التسويق الرقمي"  sub="الحملات والأعمال البصرية"  count={stats.marketing} accent="#4318FF" icon={I.bullhorn}  loading={loading} />
            <ContentRow href="/admin/events"    label="إدارة الفعاليات"   sub="تغطية المعارض والمؤتمرات" count={stats.events}    accent="#4318FF" icon={I.calendar}  loading={loading} />
            <ContentRow href="/admin/blog"      label="المدونة والمقالات"  sub="المحتوى النصي والتدوينات"  count={stats.blog}      accent="#4318FF" icon={I.edit}      loading={loading} />
            <ContentRow href="/admin/careers"   label="الوظائف المتاحة"   sub="إدارة الشواغر الحالية"    count={stats.careers}   accent="#4318FF" icon={I.briefcase} loading={loading} />
            <ContentRow href="/admin/leads"     label="قاعدة العملاء"    sub="طلبات التواصل الواردة"     count={stats.leads}     accent="#4318FF" icon={I.users}     loading={loading} />
          </div>
        </div>

        {/* Quick Links — 1 col */}
        <div className="flex flex-col gap-6">
          <div className="bg-white/74 rounded-[30px] p-7 shadow-[0_18px_50px_rgba(15,23,42,0.06)] border border-white/70 backdrop-blur-xl flex-1">
            <SectionLabel title="الوصول السريع" sub="أهم الإجراءات والروابط المختصرة" />
            <div className="rounded-[24px] overflow-hidden bg-[linear-gradient(180deg,#FFFFFF_0%,#F7F9FC_100%)] border border-white/80">
              <QuickLink href="/admin/tech"             label="إضافة مشروع تقني جديد" sub="تحديث قسم التقنية"        accent="#4318FF" />
              <QuickLink href="/admin/blog"             label="كتابة مقال جديد"      sub="نشر محتوى في المدونة"   accent="#4318FF" />
              <QuickLink href="/admin/careers"          label="إنشاء إعلان وظيفي"    sub="البحث عن كفاءات"        accent="#4318FF" />
              <QuickLink href="/admin/crm"              label="لوحة إدارة الصفقات"   sub="نظام إدارة العملاء"       accent="#4318FF" />
              <QuickLink href="/admin/finance/invoices" label="الفوترة والمستندات"     sub="إدارة الجانب المالي"       accent="#4318FF" />
            </div>
          </div>
        </div>

      </div>

      {/* ══ System Modules ══════════════════════════════════ */}
      <div className="bg-white/74 rounded-[30px] p-7 shadow-[0_18px_50px_rgba(15,23,42,0.06)] border border-white/70 backdrop-blur-xl">
        <SectionLabel title="الأنظمة الفرعية (وحدات الإدارة)" sub="الوصول السريع للأنظمة المتخصصة" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <ModuleCard href="/admin/crm"     label="العملاء (CRM)"    sub="إدارة الصفقات والمبيعات"  icon={I.crm}     accent="#4318FF" />
          <ModuleCard href="/admin/hr"      label="الموارد البشرية"   sub="شؤون الموظفين والرواتب" icon={I.hr}      accent="#4318FF" />
          <ModuleCard href="/admin/finance" label="الإدارة المالية"   sub="الفواتير والمصروفات"    icon={I.finance} accent="#4318FF" />
          <ModuleCard href="/admin/social"  label="التواصل الاجتماعي" sub="جدولة ونشر المحتوى"   icon={I.calendar}accent="#4318FF" />
        </div>
      </div>

    </div>
  )
}
