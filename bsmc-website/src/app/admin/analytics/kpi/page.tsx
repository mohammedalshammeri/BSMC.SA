'use client'

import { useState, useEffect, useCallback } from 'react'

/* ── SVG Chart Components ──────────────────── */
function MiniBar({ data, height = 80 }: { data: { label: string; value: number; color?: string }[]; height?: number }) {
  const max = Math.max(...data.map(d => d.value), 1)
  return (
    <div className="flex items-end gap-1.5" style={{ height }}>
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full rounded-t-md transition-all duration-500" style={{ height: `${(d.value / max) * 100}%`, minHeight: 2, background: d.color || '#63A59F' }} />
          <span className="text-[9px] text-slate-400 truncate w-full text-center">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

function DonutChart({ data, size = 120 }: { data: { label: string; value: number; color?: string }[]; size?: number }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1
  const r = size / 2 - 10; const cx = size / 2; const cy = size / 2
  let accum = 0
  return (
    <svg width={size} height={size} className="mx-auto">
      {data.map((d, i) => {
        const start = accum; const pct = d.value / total; accum += pct
        if (pct === 0) return null
        const a1 = 2 * Math.PI * start - Math.PI / 2; const a2 = 2 * Math.PI * (start + pct) - Math.PI / 2
        const la = pct > 0.5 ? 1 : 0
        const path = `M ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} A ${r} ${r} 0 ${la} 1 ${cx + r * Math.cos(a2)} ${cy + r * Math.sin(a2)} L ${cx} ${cy} Z`
        return <path key={i} d={path} fill={d.color || '#63A59F'} opacity={0.85} />
      })}
      <circle cx={cx} cy={cy} r={r * 0.6} fill="white" />
      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" className="text-lg font-black fill-slate-800">{total}</text>
    </svg>
  )
}

function SparkLine({ data, color = '#63A59F' }: { data: number[]; color?: string }) {
  if (data.length < 2) return null
  const max = Math.max(...data); const min = Math.min(...data)
  const range = max - min || 1; const w = 180; const h = 48
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * (h - 4) - 2}`).join(' ')
  return (
    <svg width={w} height={h} className="mt-1">
      <polyline points={pts} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function KPIDashboardPage() {
  const [data, setData] = useState<Record<string, any[]>>({})
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const sections = ['hr_employees', 'crm_clients', 'finance_invoices', 'crm_deals', 'events', 'leads', 'tickets']
    const results = await Promise.all(
      sections.map(s => fetch(`/api/admin/data?section=${s}`).then(r => r.ok ? r.json() : []).catch(() => []))
    )
    const map: Record<string, any[]> = {}
    sections.forEach((s, i) => map[s] = Array.isArray(results[i]) ? results[i] : [])
    setData(map); setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  if (loading) return <div className="text-center py-20 text-slate-400">جار تحميل البيانات...</div>

  const emp = data.hr_employees || []; const cli = data.crm_clients || []
  const inv = data.finance_invoices || []; const deals = data.crm_deals || []
  const events = data.events || []; const leads = data.leads || []; const tickets = data.tickets || []

  const totalRevenue = inv.reduce((s: number, i: any) => s + (Number(i.total) || 0), 0)
  const paidInv = inv.filter((i: any) => i.status === 'paid')
  const paidRev = paidInv.reduce((s: number, i: any) => s + (Number(i.total) || 0), 0)
  const activeDeals = deals.filter((d: any) => !['closed_won', 'closed_lost', 'won', 'lost'].includes(d.stage))
  const wonDeals = deals.filter((d: any) => d.stage === 'closed_won' || d.stage === 'won')
  const convRate = leads.length > 0 ? Math.round((cli.length / leads.length) * 100) : 0
  const activeEmp = emp.filter((e: any) => e.status === 'active')
  const openTickets = tickets.filter((t: any) => t.status === 'open' || t.status === 'in_progress')

  const kpis = [
    { icon: '💰', label: 'إجمالي الإيرادات', value: `${(totalRevenue / 1000).toFixed(0)}K`, sub: 'ريال', color: '#10B981', change: 12 },
    { icon: '✅', label: 'المحصّل', value: `${(paidRev / 1000).toFixed(0)}K`, sub: `${paidInv.length} فاتورة`, color: '#3B82F6', change: 8 },
    { icon: '👤', label: 'العملاء', value: cli.length, sub: `${leads.length} محتمل`, color: '#6366F1', change: 5 },
    { icon: '🤝', label: 'صفقات نشطة', value: activeDeals.length, sub: `${wonDeals.length} مكتملة`, color: '#F59E0B' },
    { icon: '📅', label: 'الفعاليات', value: events.length, sub: 'فعالية', color: '#EC4899' },
    { icon: '👥', label: 'الموظفين', value: activeEmp.length, sub: `من ${emp.length}`, color: '#8B5CF6' },
    { icon: '🎫', label: 'تذاكر مفتوحة', value: openTickets.length, sub: `${tickets.length} إجمالي`, color: '#14B8A6' },
    { icon: '📊', label: 'معدل التحويل', value: `${convRate}%`, sub: 'محتمل → عميل', color: '#F97316', change: 2 },
  ]

  const dealStages = [
    { label: 'تنقيب', value: deals.filter((d: any) => ['prospecting', 'new'].includes(d.stage)).length, color: '#3B82F6' },
    { label: 'تأهيل', value: deals.filter((d: any) => d.stage === 'qualification').length, color: '#6366F1' },
    { label: 'عرض', value: deals.filter((d: any) => d.stage === 'proposal').length, color: '#F59E0B' },
    { label: 'تفاوض', value: deals.filter((d: any) => d.stage === 'negotiation').length, color: '#EC4899' },
    { label: 'فوز', value: wonDeals.length, color: '#10B981' },
    { label: 'خسارة', value: deals.filter((d: any) => ['closed_lost', 'lost'].includes(d.stage)).length, color: '#EF4444' },
  ]

  const invStatus = [
    { label: 'مدفوعة', value: paidInv.length, color: '#10B981' },
    { label: 'معلقة', value: inv.filter((i: any) => i.status === 'pending').length, color: '#F59E0B' },
    { label: 'متأخرة', value: inv.filter((i: any) => i.status === 'overdue').length, color: '#EF4444' },
    { label: 'مسودة', value: inv.filter((i: any) => i.status === 'draft').length, color: '#94A3B8' },
  ]

  const depts = Array.from(new Set(emp.map((e: any) => e.department || 'غير محدد')))
  const deptData = depts.map((d, i) => ({
    label: String(d), value: emp.filter((e: any) => (e.department || 'غير محدد') === d).length,
    color: ['#3B82F6', '#10B981', '#F59E0B', '#EC4899', '#6366F1', '#14B8A6', '#F97316', '#8B5CF6'][i % 8],
  }))

  const sparkRev = inv.slice(0, 12).map((i: any) => Number(i.total) || 0)

  /* ── Smart Alerts ──────────────────── */
  const overdueInv = inv.filter((i: any) => i.status === 'overdue')
  const highPriorityTickets = openTickets.filter((t: any) => t.priority === 'high' || t.priority === 'urgent' || t.priority === 'عاجل')
  const lostDeals = deals.filter((d: any) => d.stage === 'closed_lost' || d.stage === 'lost')
  const lostPct = deals.length > 0 ? Math.round((lostDeals.length / deals.length) * 100) : 0
  const collectionRate = totalRevenue > 0 ? Math.round((paidRev / totalRevenue) * 100) : 100
  const inactiveEmp = emp.filter((e: any) => e.status === 'inactive' || e.status === 'on_leave' || e.status === 'terminated')

  type AlertLevel = 'critical' | 'warning' | 'info'
  const alerts: { level: AlertLevel; icon: string; title: string; message: string }[] = []

  if (overdueInv.length > 0) alerts.push({ level: 'critical', icon: '🔴', title: 'فواتير متأخرة', message: `${overdueInv.length} فاتورة متأخرة بقيمة ${overdueInv.reduce((s: number, i: any) => s + (Number(i.total) || 0), 0).toLocaleString('ar-SA')} ر.س` })
  if (highPriorityTickets.length > 0) alerts.push({ level: 'critical', icon: '🚨', title: 'تذاكر عاجلة', message: `${highPriorityTickets.length} تذكرة بأولوية عالية بحاجة للحل` })
  if (collectionRate < 60) alerts.push({ level: 'critical', icon: '💸', title: 'معدل التحصيل منخفض', message: `معدل التحصيل ${collectionRate}% — يجب متابعة الفواتير المعلقة` })
  else if (collectionRate < 80) alerts.push({ level: 'warning', icon: '⚠️', title: 'معدل التحصيل', message: `معدل التحصيل ${collectionRate}% — يُنصح بتحسين المتابعة` })
  if (lostPct > 40) alerts.push({ level: 'warning', icon: '📉', title: 'معدل خسارة مرتفع', message: `${lostPct}% من الصفقات خاسرة (${lostDeals.length} صفقة)` })
  if (convRate < 20 && leads.length >= 5) alerts.push({ level: 'warning', icon: '🎯', title: 'معدل تحويل منخفض', message: `${convRate}% فقط من العملاء المحتملين تحولوا لعملاء فعليين` })
  if (openTickets.length > 10) alerts.push({ level: 'warning', icon: '🎫', title: 'تراكم التذاكر', message: `${openTickets.length} تذكرة مفتوحة — خطر تراكم` })
  if (inactiveEmp.length > 0) alerts.push({ level: 'info', icon: 'ℹ️', title: 'موظفون غير نشطين', message: `${inactiveEmp.length} موظف بحالة غير نشطة أو في إجازة` })
  if (events.length === 0) alerts.push({ level: 'info', icon: '📅', title: 'لا يوجد فعاليات', message: 'لا توجد فعاليات مسجلة — يُنصح بالتخطيط للفعاليات القادمة' })
  if (alerts.length === 0) alerts.push({ level: 'info', icon: '✅', title: 'أداء ممتاز', message: 'جميع المؤشرات ضمن النطاق الطبيعي' })

  const alertColors: Record<AlertLevel, { bg: string; border: string; text: string }> = {
    critical: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700' },
    warning: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700' },
    info: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700' },
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">لوحة مؤشرات الأداء</h1>
        <p className="text-slate-400 text-sm">نظرة شاملة على مقاييس الأداء الرئيسية</p>
      </div>

      {/* Smart Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-bold text-slate-700 flex items-center gap-2">🔔 تنبيهات ذكية <span className="text-[10px] font-normal text-slate-400">{alerts.filter(a => a.level === 'critical').length > 0 ? `${alerts.filter(a => a.level === 'critical').length} حرجة` : 'لا يوجد حرجة'}</span></h2>
          {alerts.map((a, i) => (
            <div key={i} className={`flex items-start gap-3 p-3 rounded-xl border ${alertColors[a.level].bg} ${alertColors[a.level].border}`}>
              <span className="text-lg shrink-0">{a.icon}</span>
              <div>
                <p className={`text-xs font-bold ${alertColors[a.level].text}`}>{a.title}</p>
                <p className="text-[11px] text-slate-600 mt-0.5">{a.message}</p>
              </div>
              <span className={`mr-auto text-[9px] px-2 py-0.5 rounded-full font-bold ${a.level === 'critical' ? 'bg-red-100 text-red-600' : a.level === 'warning' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}`}>
                {a.level === 'critical' ? 'حرج' : a.level === 'warning' ? 'تحذير' : 'معلومة'}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {kpis.map(k => (
          <div key={k.label} className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-lg">{k.icon}</span>
              {k.change !== undefined && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${k.change >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                  {k.change >= 0 ? '↑' : '↓'} {Math.abs(k.change)}%
                </span>
              )}
            </div>
            <p className="text-2xl font-black" style={{ color: k.color }}>{k.value}</p>
            <p className="text-slate-400 text-xs mt-0.5">{k.label}</p>
            <p className="text-slate-300 text-[10px]">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-700 mb-1">خط أنابيب الصفقات</h3>
          <p className="text-[10px] text-slate-400 mb-3">{deals.length} صفقة</p>
          <MiniBar data={dealStages} height={100} />
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-700 mb-1">حالة الفواتير</h3>
          <p className="text-[10px] text-slate-400 mb-3">{inv.length} فاتورة</p>
          <DonutChart data={invStatus} />
          <div className="flex flex-wrap gap-2 mt-3 justify-center">
            {invStatus.map(d => <span key={d.label} className="flex items-center gap-1 text-[10px] text-slate-500"><span className="w-2 h-2 rounded-full" style={{ background: d.color }} />{d.label}</span>)}
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-700 mb-1">توزيع الأقسام</h3>
          <p className="text-[10px] text-slate-400 mb-3">{emp.length} موظف</p>
          <DonutChart data={deptData} />
          <div className="flex flex-wrap gap-2 mt-3 justify-center">
            {deptData.slice(0, 5).map(d => <span key={d.label} className="flex items-center gap-1 text-[10px] text-slate-500"><span className="w-2 h-2 rounded-full" style={{ background: d.color }} />{d.label}</span>)}
          </div>
        </div>
      </div>

      {/* Revenue Trend + Recent */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-700 mb-1">اتجاه الإيرادات</h3>
          <p className="text-[10px] text-slate-400 mb-2">آخر الفواتير</p>
          <SparkLine data={sparkRev} color="#10B981" />
          <p className="text-lg font-black text-emerald-600 mt-2">{totalRevenue.toLocaleString('ar-SA')} <span className="text-xs font-normal text-slate-400">ر.س</span></p>
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-700 mb-3">آخر العملاء</h3>
          <div className="space-y-2">
            {cli.slice(0, 5).map((c: any, i: number) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#63A59F] to-[#4A8A84] flex items-center justify-center text-white text-[10px] font-bold shrink-0">
                  {(c.name || c.company || '?').charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-700 truncate">{c.name || c.company}</p>
                  <p className="text-[10px] text-slate-400">{c.email || c.phone || '—'}</p>
                </div>
              </div>
            ))}
            {cli.length === 0 && <p className="text-slate-400 text-xs">لا يوجد عملاء</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
