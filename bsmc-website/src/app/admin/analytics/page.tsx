'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'

/* ─── Types ──────────────────────────────────────────────── */
type Deal = {
  id: string; clientName: string; value: number
  stage: 'new' | 'proposal' | 'negotiation' | 'won' | 'lost'
  createdAt: string
}
type Invoice = {
  id: string; clientName: string; number: string
  date: string; items: { quantity: number; unitPrice: number }[]
  discount: number; tax: number; status: string; createdAt: string
}
type Client = { id: string; status: string; createdAt: string }
type Lead = { id: string; status?: string; createdAt: string }
type SocialPost = { id: string; platform: string; status: string; createdAt: string }
type Task = { id: string; status: 'todo' | 'inprogress' | 'done'; dueDate: string; createdAt: string }

const SAR = (v: number) => v.toLocaleString('ar-SA', { style: 'currency', currency: 'SAR', maximumFractionDigits: 0 })

/* ─── helpers ─────────────────────────────────────────────── */
function calcInvoiceTotal(inv: Invoice) {
  const sub = inv.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
  const after = sub * (1 - inv.discount / 100)
  return after * (1 + inv.tax / 100)
}

function byMonth(items: { createdAt: string }[], months = 6) {
  const result: Record<string, number> = {}
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    result[key] = 0
  }
  for (const item of items) {
    const key = item.createdAt.substring(0, 7)
    if (key in result) result[key]++
  }
  return result
}

function revenueByMonth(invoices: Invoice[], months = 6) {
  const result: Record<string, number> = {}
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    result[key] = 0
  }
  for (const inv of invoices) {
    if (inv.status !== 'paid') continue
    const key = (inv.date || inv.createdAt).substring(0, 7)
    if (key in result) result[key] += calcInvoiceTotal(inv)
  }
  return result
}

function monthLabel(key: string) {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('ar-SA', { month: 'short' })
}

/* ─── Bar Chart ───────────────────────────────────────────── */
function BarChart({
  data, color, formatValue = String, height = 140,
}: {
  data: Record<string, number>; color: string; formatValue?: (v: number) => string; height?: number
}) {
  const entries = Object.entries(data)
  const max = Math.max(...entries.map(([, v]) => v), 1)
  return (
    <div className="flex items-end gap-1.5" style={{ height }}>
      {entries.map(([key, val]) => {
        const pct = (val / max) * 100
        return (
          <div key={key} className="flex-1 flex flex-col items-center gap-1 group relative" style={{ minWidth: 0 }}>
            {/* Tooltip */}
            <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 hidden group-hover:flex flex-col items-center z-10 pointer-events-none">
              <div className="bg-[#0e0e1a] border border-white/15 rounded-lg px-2 py-1 text-[10px] text-white whitespace-nowrap shadow-xl">
                {formatValue(val)}
              </div>
              <div className="w-px h-2 bg-white/10" />
            </div>
            {/* Bar */}
            <div className="w-full rounded-t-md transition-all duration-500 min-h-[2px]"
              style={{ height: `${Math.max(pct, 2)}%`, background: `${color}${val > 0 ? 'cc' : '20'}` }} />
            {/* Label */}
            <span className="text-[9px] text-white/25 font-mono truncate w-full text-center">{monthLabel(key)}</span>
          </div>
        )
      })}
    </div>
  )
}

/* ─── Donut / Ring chart ──────────────────────────────────── */
function RingChart({ segments, size = 80 }: { segments: { value: number; color: string; label: string }[]; size?: number }) {
  const total = segments.reduce((s, x) => s + x.value, 0)
  let offset = 0
  const r = 30
  const circum = 2 * Math.PI * r
  if (total === 0) {
    return (
      <div style={{ width: size, height: size }} className="flex items-center justify-center">
        <svg width={size} height={size} viewBox="0 0 80 80">
          <circle cx="40" cy="40" r={r} fill="none" stroke="white" strokeWidth="10" strokeOpacity="0.07" />
        </svg>
      </div>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" style={{ transform: 'rotate(-90deg)' }}>
      {segments.map((seg, i) => {
        const frac = seg.value / total
        const dash = frac * circum
        const gap = circum - dash
        const el = (
          <circle key={i} cx="40" cy="40" r={r} fill="none"
            stroke={seg.color} strokeWidth="10"
            strokeDasharray={`${dash} ${gap}`}
            strokeDashoffset={-offset * circum / total}
            strokeOpacity={seg.value > 0 ? 0.85 : 0}
          />
        )
        offset += seg.value
        return el
      })}
    </svg>
  )
}

/* ─── Main ────────────────────────────────────────────────── */
export default function AnalyticsPage() {
  const [deals,   setDeals]   = useState<Deal[]>([])
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [leads,   setLeads]   = useState<Lead[]>([])
  const [posts,   setPosts]   = useState<SocialPost[]>([])
  const [tasks,   setTasks]   = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [period,  setPeriod]  = useState<3 | 6 | 12>(6)

  const load = useCallback(async () => {
    try {
      const get = (s: string) => fetch(`/api/admin/data?section=${s}`).then(r => r.ok ? r.json() : []).catch(() => [])
      const getPublic = (s: string) => fetch(`/api/${s}`).then(r => r.ok ? r.json() : []).catch(() => [])
      const [d, inv, cl, lv, sp, tk] = await Promise.all([
        get('crm_deals'), get('finance_invoices'), get('crm_clients'),
        getPublic('leads'), get('social_posts'), get('tasks'),
      ])
      setDeals(d); setInvoices(inv); setClients(cl)
      setLeads(lv); setPosts(sp); setTasks(tk)
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  /* ─── Computed KPIs ─────────────────────────────────── */
  const totalRevenue   = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + calcInvoiceTotal(i), 0)
  const pendingRevenue = invoices.filter(i => i.status === 'sent').reduce((s, i) => s + calcInvoiceTotal(i), 0)
  const wonDeals   = deals.filter(d => d.stage === 'won').length
  const lostDeals  = deals.filter(d => d.stage === 'lost').length
  const activeDeals = deals.filter(d => !['won', 'lost'].includes(d.stage)).length
  const pipelineValue = deals.filter(d => !['lost'].includes(d.stage)).reduce((s, d) => s + d.value, 0)
  const convRate     = deals.length > 0 ? Math.round((wonDeals / deals.length) * 100) : 0
  const activeClients = clients.filter(c => c.status === 'active').length
  const pendingTasks  = tasks.filter(t => t.status !== 'done').length
  const overdueTasks  = tasks.filter(t => t.status !== 'done' && t.dueDate && new Date(t.dueDate) < new Date()).length

  /* ─── Chart data ─────────────────────────────────── */
  const revChart   = revenueByMonth(invoices, period)
  const leadsChart = byMonth(leads, period)
  const postsChart = byMonth(posts, period)

  /* ─── Deal stage dist ────────────────────────────── */
  const stageColors: Record<string, string> = {
    new: '#6B7280', proposal: '#3B82F6', negotiation: '#F59E0B', won: '#10B981', lost: '#EF4444',
  }
  const stageLabels: Record<string, string> = {
    new: 'جديد', proposal: 'مقترح', negotiation: 'تفاوض', won: 'مكسوب', lost: 'خسران',
  }
  const stageDist = Object.entries(stageColors).map(([id, color]) => ({
    label: stageLabels[id], color,
    value: deals.filter(d => d.stage === (id as Deal['stage'])).length,
  }))

  /* ─── Invoice status dist ────────────────────────── */
  const invStatusColors: Record<string, string> = {
    draft: '#6B7280', sent: '#3B82F6', paid: '#10B981', overdue: '#EF4444',
  }
  const invStatusLabels: Record<string, string> = {
    draft: 'مسودة', sent: 'مرسلة', paid: 'مدفوعة', overdue: 'متأخرة',
  }
  const invDist = Object.entries(invStatusColors).map(([id, color]) => ({
    label: invStatusLabels[id], color,
    value: invoices.filter(i => i.status === id).length,
  }))

  /* ─── Top clients by invoice value ──────────────── */
  const clientRevMap: Record<string, number> = {}
  for (const inv of invoices) {
    if (inv.status !== 'paid') continue
    clientRevMap[inv.clientName] = (clientRevMap[inv.clientName] ?? 0) + calcInvoiceTotal(inv)
  }
  const topClients = Object.entries(clientRevMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  /* ─── Platform posting frequency ─────────────────── */
  const platformCount: Record<string, number> = {}
  for (const p of posts) {
    platformCount[p.platform] = (platformCount[p.platform] ?? 0) + 1
  }

  if (loading) return (
    <div dir="rtl" className="flex items-center justify-center py-32 text-white/30">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 border-2 border-[#63A59F] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm">جار تحليل البيانات...</p>
      </div>
    </div>
  )

  return (
    <div dir="rtl" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">لوحة التحليلات</h1>
          <p className="text-white/40 text-sm mt-0.5">نظرة شاملة على أداء الأعمال والإيرادات</p>
        </div>
        {/* Period selector */}
        <div className="flex gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
          {([3, 6, 12] as const).map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-all ${period === p ? 'bg-[#63A59F] text-black font-semibold' : 'text-white/50 hover:text-white'}`}>
              {p} أشهر
            </button>
          ))}
        </div>
      </div>

      {/* ── Top KPI Row ─────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'الإيرادات المحققة', value: SAR(totalRevenue), sub: 'فواتير مدفوعة',    accent: '#10B981', icon: '💰' },
          { label: 'إيرادات معلقة',    value: SAR(pendingRevenue), sub: 'فواتير مرسلة',   accent: '#F59E0B', icon: '⏳' },
          { label: 'قيمة المسار',      value: SAR(pipelineValue), sub: 'صفقات غير مكتملة', accent: '#3B82F6', icon: '📈' },
          { label: 'معدل التحويل',     value: `${convRate}%`,      sub: 'صفقات مكسوبة',   accent: '#A78BFA', icon: '🎯' },
        ].map(k => (
          <div key={k.label} className="bg-[#181824] border border-white/[0.08] rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-white/40 text-xs">{k.label}</p>
              <span className="text-lg">{k.icon}</span>
            </div>
            <p className="text-white font-bold text-xl leading-tight" style={{ color: k.accent }}>{k.value}</p>
            <p className="text-white/25 text-xs mt-0.5">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* ── Secondary KPIs ──────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {[
          { label: 'صفقات نشطة',  value: activeDeals,    color: '#3B82F6' },
          { label: 'صفقات مكسوبة', value: wonDeals,       color: '#10B981' },
          { label: 'صفقات خاسرة',  value: lostDeals,      color: '#EF4444' },
          { label: 'عملاء نشطون', value: activeClients,  color: '#63A59F' },
          { label: 'مهام معلقة',  value: pendingTasks,   color: '#F59E0B' },
          { label: 'مهام متأخرة', value: overdueTasks,   color: '#EF4444' },
        ].map(k => (
          <div key={k.label} className="bg-[#181824] border border-white/[0.08] rounded-xl p-3 text-center">
            <p className="text-2xl font-black" style={{ color: k.color }}>{k.value}</p>
            <p className="text-white/35 text-[11px] mt-0.5">{k.label}</p>
          </div>
        ))}
      </div>

      {/* ── Charts Row ──────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Revenue chart */}
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
          <p className="text-white font-semibold text-sm mb-1">الإيرادات الشهرية</p>
          <p className="text-white/30 text-xs mb-4">الفواتير المدفوعة — آخر {period} أشهر</p>
          <BarChart data={revChart} color="#10B981" formatValue={SAR} />
        </div>

        {/* Leads chart */}
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
          <p className="text-white font-semibold text-sm mb-1">العملاء المحتملون</p>
          <p className="text-white/30 text-xs mb-4">الطلبات الواردة — آخر {period} أشهر</p>
          <BarChart data={leadsChart} color="#F472B6" />
        </div>
      </div>

      {/* ── Donut Row ────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Deal stage distribution */}
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
          <p className="text-white font-semibold text-sm mb-4">توزيع مراحل الصفقات</p>
          <div className="flex items-center gap-6">
            <div className="relative shrink-0">
              <RingChart segments={stageDist} size={90} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-white font-bold text-lg leading-none">{deals.length}</p>
                <p className="text-white/30 text-[9px]">صفقة</p>
              </div>
            </div>
            <div className="flex-1 space-y-1.5 min-w-0">
              {stageDist.filter(s => s.value > 0).map(s => (
                <div key={s.label} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: s.color }} />
                    <span className="text-white/50 text-xs truncate">{s.label}</span>
                  </div>
                  <span className="text-white/70 text-xs font-mono shrink-0">{s.value}</span>
                </div>
              ))}
              {deals.length === 0 && <p className="text-white/20 text-xs">لا توجد صفقات</p>}
            </div>
          </div>
        </div>

        {/* Invoice status distribution */}
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
          <p className="text-white font-semibold text-sm mb-4">توزيع حالات الفواتير</p>
          <div className="flex items-center gap-6">
            <div className="relative shrink-0">
              <RingChart segments={invDist} size={90} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-white font-bold text-lg leading-none">{invoices.length}</p>
                <p className="text-white/30 text-[9px]">فاتورة</p>
              </div>
            </div>
            <div className="flex-1 space-y-1.5 min-w-0">
              {invDist.filter(s => s.value > 0).map(s => (
                <div key={s.label} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: s.color }} />
                    <span className="text-white/50 text-xs truncate">{s.label}</span>
                  </div>
                  <span className="text-white/70 text-xs font-mono shrink-0">{s.value}</span>
                </div>
              ))}
              {invoices.length === 0 && <p className="text-white/20 text-xs">لا توجد فواتير</p>}
            </div>
          </div>
        </div>

        {/* Social post activity */}
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
          <p className="text-white font-semibold text-sm mb-1">نشاط السوشيال ميديا</p>
          <p className="text-white/30 text-xs mb-4">المنشورات — آخر {period} أشهر</p>
          <BarChart data={postsChart} color="#A78BFA" height={100} />
          {Object.keys(platformCount).length > 0 && (
            <div className="mt-3 pt-3 border-t border-white/[0.06] flex flex-wrap gap-x-3 gap-y-1">
              {Object.entries(platformCount).map(([pl, cnt]) => (
                <span key={pl} className="text-[10px] text-white/35">{pl}: {cnt}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom Row ─────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top clients */}
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-white font-semibold text-sm">أفضل العملاء إيراداً</p>
            <Link href="/admin/crm/clients" className="text-[#63A59F] text-xs hover:underline">عرض الكل</Link>
          </div>
          {topClients.length === 0 ? (
            <p className="text-white/20 text-xs text-center py-6">لا توجد بيانات فواتير مدفوعة بعد</p>
          ) : (
            <div className="space-y-3">
              {topClients.map(([name, rev], i) => {
                const pct = topClients[0][1] > 0 ? (rev / topClients[0][1]) * 100 : 0
                return (
                  <div key={name}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-white/20 text-xs font-mono w-4">{i + 1}</span>
                        <span className="text-white/70 text-sm truncate">{name}</span>
                      </div>
                      <span className="text-[#63A59F] text-xs font-mono shrink-0">{SAR(rev)}</span>
                    </div>
                    <div className="h-1 rounded-full bg-white/5">
                      <div className="h-full rounded-full bg-[#63A59F]/60 transition-all duration-700"
                        style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Recent activity / quick summary */}
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
          <p className="text-white font-semibold text-sm mb-4">ملخص سريع</p>
          <div className="space-y-3">
            {[
              {
                icon: '🤝', label: 'إجمالي الصفقات',
                value: `${deals.length} صفقة`,
                sub: `${wonDeals} مكسوبة · ${activeDeals} نشطة`,
                href: '/admin/crm',
              },
              {
                icon: '🧾', label: 'إجمالي الفواتير',
                value: `${invoices.length} فاتورة`,
                sub: `${invoices.filter(i => i.status === 'paid').length} مدفوعة · ${invoices.filter(i => i.status === 'overdue').length} متأخرة`,
                href: '/admin/finance/invoices',
              },
              {
                icon: '👥', label: 'قاعدة العملاء',
                value: `${clients.length} عميل`,
                sub: `${activeClients} نشط · ${clients.filter(c => c.status === 'prospect').length} مرتقب`,
                href: '/admin/crm/clients',
              },
              {
                icon: '📱', label: 'محتوى السوشيال',
                value: `${posts.length} منشور`,
                sub: `${posts.filter(p => p.status === 'scheduled').length} مجدول · ${posts.filter(p => p.status === 'published').length} منشور`,
                href: '/admin/social',
              },
            ].map(item => (
              <Link key={item.href} href={item.href}
                className="flex items-center gap-3 hover:bg-white/[0.04] -mx-2 px-2 py-1.5 rounded-xl transition-colors group">
                <span className="text-xl w-8 text-center shrink-0">{item.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-white/60 text-xs group-hover:text-white/80 transition-colors">{item.label}</p>
                    <p className="text-white/80 text-sm font-semibold shrink-0">{item.value}</p>
                  </div>
                  <p className="text-white/25 text-[10px] mt-0.5 truncate">{item.sub}</p>
                </div>
                <span className="text-white/15 group-hover:text-white/40 transition-colors text-sm">←</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
