'use client'

import { useState, useEffect, useCallback } from 'react'

/* ── Types ──────────────────────────────────────────────── */
type AuditEntry = {
  id: string
  timestamp: string
  user: string
  action: string
  section: string
  target: string
  details: string
  ip?: string
}

const ACTION_CFG: Record<string, { color: string; bg: string; border: string; icon: string }> = {
  create: { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', icon: '➕' },
  update: { color: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20',    icon: '✏️' },
  delete: { color: 'text-red-400',     bg: 'bg-red-500/10',     border: 'border-red-500/20',     icon: '🗑' },
  login:  { color: 'text-[#63A59F]',   bg: 'bg-[#63A59F]/10',   border: 'border-[#63A59F]/20',   icon: '🔐' },
  export: { color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20',   icon: '📤' },
  other:  { color: 'text-white/50',    bg: 'bg-white/5',        border: 'border-white/10',       icon: '📋' },
}

const SECTION_LABELS: Record<string, string> = {
  hr_employees: 'الموظفون', hr_attendance: 'الحضور', hr_leaves: 'الإجازات',
  hr_payroll: 'الرواتب', hr_loans: 'السلف', hr_warnings: 'الإنذارات',
  hr_documents: 'الوثائق', hr_onboarding: 'الاستقبال',
  finance_invoices: 'الفواتير', finance_quotes: 'العروض', finance_contracts: 'العقود',
  finance_expenses: 'المصروفات',
  crm_clients: 'العملاء', crm_deals: 'الصفقات', crm_email_templates: 'قوالب البريد',
  leads: 'العملاء المحتملون', blog: 'المدونة', events: 'الفعاليات',
  marketing: 'التسويق', careers: 'الوظائف', applications: 'الطلبات',
  users: 'المستخدمون',
}

function formatTime(ts: string) {
  try {
    const d = new Date(ts)
    const date = d.toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' })
    const time = d.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })
    return { date, time }
  } catch {
    return { date: ts, time: '' }
  }
}

function relative(ts: string) {
  const diff = Date.now() - new Date(ts).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'الآن'
  if (mins < 60) return `منذ ${mins} دقيقة`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `منذ ${hrs} ساعة`
  const days = Math.floor(hrs / 24)
  return `منذ ${days} يوم`
}

export default function AuditLogPage() {
  const [entries, setEntries]     = useState<AuditEntry[]>([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [filterAction, setFilterAction] = useState('all')
  const [filterSection, setFilterSection] = useState('all')
  const [filterDate, setFilterDate]     = useState('')

  const load = useCallback(async () => {
    const data = await fetch('/api/admin/data?section=audit_log').then(r => r.ok ? r.json() : [])
    setEntries([...data].sort((a: AuditEntry, b: AuditEntry) => b.timestamp.localeCompare(a.timestamp)))
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const filtered = entries
    .filter(e => filterAction === 'all' || e.action === filterAction)
    .filter(e => filterSection === 'all' || e.section === filterSection)
    .filter(e => !filterDate || e.timestamp.startsWith(filterDate))
    .filter(e => !search || [e.user, e.target, e.details, e.section].some(s => s?.toLowerCase().includes(search.toLowerCase())))

  const sections = [...new Set(entries.map(e => e.section))].filter(Boolean)
  const stats = Object.entries(ACTION_CFG).map(([k]) => ({ action: k, count: entries.filter(e => e.action === k).length })).filter(s => s.count > 0)

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">سجل النشاط</h1>
          <p className="text-white/40 text-sm">سجل كامل بجميع العمليات في النظام</p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="text-white/40 border border-white/10 px-4 py-2 rounded-xl text-sm hover:text-white transition-colors">↻ تحديث</button>
        </div>
      </div>

      {/* Stats */}
      <div className="flex flex-wrap gap-2">
        {stats.map(s => {
          const cfg = ACTION_CFG[s.action] || ACTION_CFG.other
          return (
            <div key={s.action} className={`border rounded-xl px-4 py-2 text-center ${cfg.bg} ${cfg.border}`}>
              <span className="text-lg">{cfg.icon}</span>
              <span className={`font-bold mx-2 ${cfg.color}`}>{s.count}</span>
              <span className={`text-xs ${cfg.color}`}>{s.action}</span>
            </div>
          )
        })}
        {entries.length === 0 && !loading && (
          <div className="text-white/30 text-sm py-1">لا يوجد سجلات بعد — ستظهر هنا عند تفعيل التسجيل</div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <input type="text" placeholder="بحث..." value={search} onChange={e => setSearch(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 w-52 placeholder-white/25" />
        <select value={filterAction} onChange={e => setFilterAction(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none cursor-pointer">
          <option value="all">كل الإجراءات</option>
          {Object.keys(ACTION_CFG).map(k => <option key={k} value={k}>{k}</option>)}
        </select>
        <select value={filterSection} onChange={e => setFilterSection(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none cursor-pointer">
          <option value="all">كل الأقسام</option>
          {sections.map(s => <option key={s} value={s}>{SECTION_LABELS[s] || s}</option>)}
        </select>
        <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none cursor-pointer" />
        {(filterAction !== 'all' || filterSection !== 'all' || filterDate || search) && (
          <button onClick={() => { setFilterAction('all'); setFilterSection('all'); setFilterDate(''); setSearch('') }}
            className="text-white/40 text-xs border border-white/10 px-3 py-2 rounded-xl hover:text-white">إعادة ضبط</button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30">
          <p className="text-4xl mb-3">📋</p>
          <p>لا يوجد سجلات</p>
          <p className="text-xs mt-2 text-white/20">السجل يُعبَّأ تلقائياً عند إجراء عمليات في النظام</p>
        </div>
      ) : (
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden">
          <div className="px-5 py-3 border-b border-white/[0.06] flex items-center justify-between">
            <span className="text-white/35 text-xs">{filtered.length} سجل</span>
          </div>
          <div className="divide-y divide-white/[0.04]">
            {filtered.map(entry => {
              const cfg = ACTION_CFG[entry.action] || ACTION_CFG.other
              const { date, time } = formatTime(entry.timestamp)
              return (
                <div key={entry.id} className="px-5 py-3 hover:bg-white/[0.02] flex items-start gap-4">
                  <div className="mt-0.5">
                    <span className={`text-xs border px-2 py-0.5 rounded-full ${cfg.color} ${cfg.bg} ${cfg.border} whitespace-nowrap`}>
                      {cfg.icon} {entry.action}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-white text-sm font-medium">{entry.target || '—'}</span>
                      {entry.section && (
                        <span className="text-white/30 text-[10px] border border-white/10 px-1.5 py-0.5 rounded">
                          {SECTION_LABELS[entry.section] || entry.section}
                        </span>
                      )}
                    </div>
                    {entry.details && <p className="text-white/40 text-xs mt-0.5">{entry.details}</p>}
                    <div className="flex gap-3 mt-1 text-[10px] text-white/25">
                      {entry.user && <span>👤 {entry.user}</span>}
                      {entry.ip && <span>🌐 {entry.ip}</span>}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-white/25 text-[10px]">{date}</p>
                    <p className="text-white/40 text-xs font-mono">{time}</p>
                    <p className="text-white/20 text-[10px] mt-0.5">{relative(entry.timestamp)}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
