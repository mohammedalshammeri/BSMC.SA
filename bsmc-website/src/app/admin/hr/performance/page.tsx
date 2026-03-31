'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { cn } from '@/lib/utils'

/* ── Types ──────────────────────────────────────────────── */
type ReviewStatus = 'draft' | 'completed'
type Review = {
  id: string; employeeId: string; employeeName: string; department: string
  period: string; reviewDate: string; reviewerName: string
  workQuality: number; punctuality: number; teamwork: number; communication: number; initiative: number
  overallRating: number; comments: string; goals: string
  status: ReviewStatus; createdAt: string
}
type Employee = { id: string; empId: string; name: string; department: string; status: string }

/* ── Constants ──────────────────────────────────────────── */
const CRITERIA: { key: keyof Review; label: string; icon: string }[] = [
  { key: 'workQuality',   label: 'جودة العمل',    icon: '✦' },
  { key: 'punctuality',   label: 'الالتزام',       icon: '⏱' },
  { key: 'teamwork',      label: 'العمل الجماعي', icon: '🤝' },
  { key: 'communication', label: 'التواصل',        icon: '💬' },
  { key: 'initiative',    label: 'المبادرة',       icon: '🚀' },
]
const PERIODS = ['Q1-2025', 'Q2-2025', 'Q3-2025', 'Q4-2025', 'Q1-2026', 'Q2-2026', 'Q3-2026', 'Q4-2026',
  'نصف سنوي 2025', 'سنوي 2025', 'نصف سنوي 2026', 'سنوي 2026']

const ratingLabel = (r: number) => ['', 'ضعيف جداً', 'ضعيف', 'متوسط', 'جيد', 'ممتاز'][Math.round(r)] ?? ''
const ratingColor = (r: number) => {
  if (r >= 4.5) return 'text-emerald-400'
  if (r >= 3.5) return 'text-[#63A59F]'
  if (r >= 2.5) return 'text-amber-400'
  if (r >= 1.5) return 'text-orange-400'
  return 'text-red-400'
}
function Stars({ rating, size = 'md' }: { rating: number; size?: 'sm' | 'md' | 'lg' }) {
  const sz = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-[13px]' : 'text-base'
  return (
    <div className={cn('flex gap-0.5', sz)}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < Math.round(rating) ? 'text-amber-400' : 'text-white/15'}>★</span>
      ))}
    </div>
  )
}
function StarSlider({ value, onChange, label, icon }: { value: number; onChange: (v: number) => void; label: string; icon: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-white/55 text-xs">{icon} {label}</span>
        <div className="flex items-center gap-2">
          <span className={cn('text-xs font-bold', ratingColor(value))}>{ratingLabel(value)}</span>
          <Stars rating={value} size="sm" />
        </div>
      </div>
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map(v => (
          <button key={v} type="button" onClick={() => onChange(v)}
            className={cn('flex-1 py-2 rounded-lg text-sm font-bold border transition-all',
              v <= value ? 'bg-amber-500/20 border-amber-500/30 text-amber-400 hover:bg-amber-500/30' : 'bg-white/[0.04] border-white/[0.06] text-white/25 hover:bg-white/[0.07] hover:border-white/15')}>
            {v}
          </button>
        ))}
      </div>
    </div>
  )
}

function calcOverall(form: { workQuality: number; punctuality: number; teamwork: number; communication: number; initiative: number }) {
  return +((form.workQuality + form.punctuality + form.teamwork + form.communication + form.initiative) / 5).toFixed(2)
}

/* ── Main Component ─────────────────────────────────────── */
export default function PerformancePage() {
  const [reviews, setReviews]     = useState<Review[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading]     = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editRev, setEditRev]     = useState<Review | null>(null)
  const [viewRev, setViewRev]     = useState<Review | null>(null)
  const [saving, setSaving]       = useState(false)
  const [empFilter, setEmpFilter] = useState('all')
  const [periodFilter, setPeriodFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | 'all'>('all')
  const [viewMode, setViewMode]   = useState<'list' | 'cards'>('list')
  const [form, setForm] = useState({
    employeeId: '', period: PERIODS[4], reviewDate: new Date().toISOString().slice(0, 10),
    reviewerName: '', workQuality: 3, punctuality: 3, teamwork: 3, communication: 3, initiative: 3,
    comments: '', goals: '', status: 'completed' as ReviewStatus,
  })

  const load = useCallback(async () => {
    const [r, e] = await Promise.all([
      fetch('/api/admin/data?section=hr_performance').then(res => res.json()).catch(() => []),
      fetch('/api/admin/data?section=hr_employees').then(res => res.json()).catch(() => []),
    ])
    setReviews(Array.isArray(r) ? r : [])
    setEmployees(Array.isArray(e) ? e : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const saveData = async (list: Review[]) => {
    await fetch('/api/admin/data?section=hr_performance', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list),
    })
  }

  const filtered = useMemo(() => reviews.filter(r => {
    if (empFilter !== 'all' && r.employeeId !== empFilter) return false
    if (periodFilter !== 'all' && r.period !== periodFilter) return false
    if (statusFilter !== 'all' && r.status !== statusFilter) return false
    return true
  }).sort((a, b) => b.reviewDate.localeCompare(a.reviewDate)), [reviews, empFilter, periodFilter, statusFilter])

  /* Per-employee averages */
  const empAverages = useMemo(() => {
    return employees.filter(e => e.status !== 'terminated').map(emp => {
      const empRevs = reviews.filter(r => r.employeeId === emp.id && r.status === 'completed')
      if (empRevs.length === 0) return { emp, avg: 0, count: 0 }
      const avg = empRevs.reduce((s, r) => s + r.overallRating, 0) / empRevs.length
      return { emp, avg: +avg.toFixed(2), count: empRevs.length }
    }).filter(e => e.count > 0).sort((a, b) => b.avg - a.avg)
  }, [employees, reviews])

  const openAdd = () => {
    setForm({ employeeId: '', period: PERIODS[4], reviewDate: new Date().toISOString().slice(0, 10), reviewerName: '', workQuality: 3, punctuality: 3, teamwork: 3, communication: 3, initiative: 3, comments: '', goals: '', status: 'completed' })
    setEditRev(null); setShowModal(true)
  }
  const openEdit = (r: Review) => {
    setForm({ employeeId: r.employeeId, period: r.period, reviewDate: r.reviewDate, reviewerName: r.reviewerName, workQuality: r.workQuality, punctuality: r.punctuality, teamwork: r.teamwork, communication: r.communication, initiative: r.initiative, comments: r.comments, goals: r.goals, status: r.status })
    setEditRev(r); setShowModal(true)
  }
  const sf = (k: string, v: number | string) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault(); setSaving(true)
    const emp = employees.find(e => e.id === form.employeeId)
    const overallRating = calcOverall(form)
    if (editRev) {
      const updated = reviews.map(r => r.id === editRev.id ? { ...r, ...form, overallRating, employeeName: emp?.name ?? '', department: emp?.department ?? '' } : r)
      await saveData(updated); setReviews(updated)
    } else {
      const newRev: Review = { ...form, id: Date.now().toString(), overallRating, employeeName: emp?.name ?? '', department: emp?.department ?? '', createdAt: new Date().toISOString() }
      const updated = [...reviews, newRev]
      await saveData(updated); setReviews(updated)
    }
    setSaving(false); setShowModal(false)
  }

  const deleteRev = async (id: string) => {
    if (!confirm('حذف هذا التقييم؟')) return
    const updated = reviews.filter(r => r.id !== id)
    await saveData(updated); setReviews(updated)
  }

  const exportCSV = () => {
    const headers = ['الموظف', 'القسم', 'الفترة', 'تاريخ التقييم', 'المُقيِّم', 'جودة العمل', 'الالتزام', 'العمل الجماعي', 'التواصل', 'المبادرة', 'التقييم الإجمالي']
    const rows = filtered.map(r => [r.employeeName, r.department, r.period, r.reviewDate, r.reviewerName, r.workQuality, r.punctuality, r.teamwork, r.communication, r.initiative, r.overallRating])
    const csv = '\uFEFF' + [headers, ...rows].map(row => row.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    a.download = `تقييم-الأداء.csv`; a.click(); URL.revokeObjectURL(a.href)
  }

  const avgOverall = reviews.length ? (reviews.filter(r => r.status === 'completed').reduce((s, r) => s + r.overallRating, 0) / Math.max(1, reviews.filter(r => r.status === 'completed').length)) : 0
  const allPeriods = [...new Set(reviews.map(r => r.period).filter(Boolean))]
  const activeEmps = employees.filter(e => e.status !== 'terminated')

  return (
    <div dir="rtl" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">تقييم الأداء</h1>
          <p className="text-white/40 text-sm mt-0.5">مراجعات الأداء الدورية للموظفين</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} disabled={reviews.length === 0} className="text-white/50 hover:text-white disabled:opacity-30 text-xs border border-white/10 hover:border-white/20 px-4 py-2.5 rounded-xl transition-all">↓ CSV</button>
          <button onClick={openAdd} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ تقييم جديد</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {[
          { label: 'إجمالي التقييمات', value: reviews.length, color: 'text-white' },
          { label: 'مكتملة', value: reviews.filter(r => r.status === 'completed').length, color: 'text-emerald-400' },
          { label: 'متوسط التقييم العام', value: avgOverall ? avgOverall.toFixed(1) + '/5' : '—', color: ratingColor(avgOverall) },
          { label: 'الموظفون المُقيَّمون', value: empAverages.length, color: 'text-[#63A59F]' },
        ].map(s => (
          <div key={s.label} className="bg-[#181824] border border-white/[0.08] rounded-xl p-3 text-center">
            <p className="text-white/35 text-[10px]">{s.label}</p>
            <p className={`font-bold text-xl ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Top performers */}
      {empAverages.length > 0 && (
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
          <h3 className="text-white font-bold text-sm mb-4">📊 متوسط التقييم لكل موظف</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {empAverages.slice(0, 6).map((item, i) => (
              <div key={item.emp.id} className="flex items-center gap-3 bg-white/[0.03] rounded-xl p-3">
                <div className={cn('w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0',
                  i === 0 ? 'bg-amber-500/20 text-amber-400' : i === 1 ? 'bg-white/10 text-white/60' : i === 2 ? 'bg-orange-500/15 text-orange-400' : 'bg-white/5 text-white/30')}>
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{item.emp.name}</p>
                  <p className="text-white/35 text-[10px]">{item.emp.department} — {item.count} تقييم</p>
                </div>
                <div className="text-left shrink-0">
                  <p className={cn('font-bold text-sm', ratingColor(item.avg))}>{item.avg.toFixed(1)}</p>
                  <Stars rating={item.avg} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="flex gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
          <button onClick={() => setViewMode('list')} className={cn('px-3 py-1 rounded-lg text-xs transition-all', viewMode === 'list' ? 'bg-[#63A59F] text-black font-bold' : 'text-white/50 hover:text-white')}>قائمة</button>
          <button onClick={() => setViewMode('cards')} className={cn('px-3 py-1 rounded-lg text-xs transition-all', viewMode === 'cards' ? 'bg-[#63A59F] text-black font-bold' : 'text-white/50 hover:text-white')}>بطاقات</button>
        </div>
        {(['all', 'completed', 'draft'] as const).map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={cn('px-4 py-1.5 rounded-xl text-xs border transition-all', statusFilter === s ? 'bg-[#63A59F] text-black font-bold border-[#63A59F]' : 'bg-white/[0.04] border-white/10 text-white/45 hover:border-white/20')}>
            {s === 'all' ? 'الكل' : s === 'completed' ? 'مكتملة' : 'مسودة'}
          </button>
        ))}
        <select value={empFilter} onChange={e => setEmpFilter(e.target.value)} className="bg-[#111119] border border-white/10 rounded-xl px-3 py-1.5 text-white text-xs outline-none focus:border-[#63A59F]/50">
          <option value="all">جميع الموظفين</option>
          {activeEmps.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
        <select value={periodFilter} onChange={e => setPeriodFilter(e.target.value)} className="bg-[#111119] border border-white/10 rounded-xl px-3 py-1.5 text-white text-xs outline-none focus:border-[#63A59F]/50">
          <option value="all">كل الفترات</option>
          {allPeriods.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-white/30"><p className="text-3xl mb-2">⭐</p><p>لا يوجد تقييمات</p></div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(rev => (
            <div key={rev.id} className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5 hover:border-white/12 transition-all">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-white font-bold">{rev.employeeName}</p>
                  <p className="text-white/40 text-xs mt-0.5">{rev.department}</p>
                </div>
                <span className={cn('text-[10px] border px-2 py-0.5 rounded-full', rev.status === 'completed' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/10 text-white/40')}>
                  {rev.status === 'completed' ? 'مكتمل' : 'مسودة'}
                </span>
              </div>
              <div className="flex items-center gap-3 mb-4">
                <p className={cn('text-3xl font-black', ratingColor(rev.overallRating))}>{rev.overallRating.toFixed(1)}</p>
                <div>
                  <Stars rating={rev.overallRating} size="md" />
                  <p className={cn('text-xs font-medium mt-0.5', ratingColor(rev.overallRating))}>{ratingLabel(rev.overallRating)}</p>
                </div>
              </div>
              <div className="space-y-1.5 mb-4">
                {CRITERIA.map(c => {
                  const v = rev[c.key] as number
                  return (
                    <div key={c.key} className="flex items-center gap-2">
                      <span className="text-white/30 text-[10px] w-24 shrink-0">{c.icon} {c.label}</span>
                      <div className="flex-1 h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: `${(v / 5) * 100}%`, background: v >= 4 ? '#10b981' : v >= 3 ? '#63A59F' : v >= 2 ? '#f59e0b' : '#ef4444' }} />
                      </div>
                      <span className="text-white/50 text-[10px] tabular-nums w-4 shrink-0">{v}</span>
                    </div>
                  )
                })}
              </div>
              <div className="flex items-center justify-between text-[10px] text-white/30 mb-3">
                <span>{rev.period}</span>
                <span>{rev.reviewDate}</span>
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => setViewRev(rev)} className="flex-1 bg-white/[0.04] border border-white/[0.06] text-white/50 hover:text-[#63A59F] hover:border-[#63A59F]/30 rounded-xl text-xs py-2 transition-all">تفاصيل</button>
                <button onClick={() => openEdit(rev)} className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-3 py-2 rounded-xl transition-all">✎</button>
                <button onClick={() => deleteRev(rev.id)} className="text-white/20 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-3 py-2 rounded-xl transition-all">✕</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06]">
                {['الموظف', 'الفترة', 'التاريخ', 'جودة العمل', 'الالتزام', 'العمل الجماعي', 'التواصل', 'المبادرة', 'الإجمالي', ''].map(h => (
                  <th key={h} className="text-right text-white/35 text-xs font-mono py-3 pr-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(rev => (
                <tr key={rev.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 pr-2">
                    <p className="text-white font-medium">{rev.employeeName}</p>
                    <p className="text-white/30 text-[10px]">{rev.department}</p>
                  </td>
                  <td className="py-3 text-white/50 text-xs">{rev.period}</td>
                  <td className="py-3 text-white/35 text-xs font-mono">{rev.reviewDate}</td>
                  {CRITERIA.map(c => (
                    <td key={c.key} className="py-3">
                      <div className="flex items-center gap-1">
                        <span className={cn('font-bold text-sm', ratingColor(rev[c.key] as number))}>{rev[c.key] as number}</span>
                        <Stars rating={rev[c.key] as number} size="sm" />
                      </div>
                    </td>
                  ))}
                  <td className="py-3">
                    <div className="flex items-center gap-1.5">
                      <span className={cn('font-black text-lg', ratingColor(rev.overallRating))}>{rev.overallRating.toFixed(1)}</span>
                      <Stars rating={rev.overallRating} size="sm" />
                    </div>
                  </td>
                  <td className="py-3">
                    <div className="flex gap-1.5 justify-end">
                      <button onClick={() => setViewRev(rev)} className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1 rounded-xl transition-all">👁</button>
                      <button onClick={() => openEdit(rev)} className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1 rounded-xl transition-all">✎</button>
                      <button onClick={() => deleteRev(rev.id)} className="text-white/20 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-2 py-1 rounded-xl transition-all">✕</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* View Details Drawer */}
      {viewRev && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setViewRev(null)} />
          <div className="fixed top-0 left-0 h-full w-full max-w-sm bg-[#12121E] border-r border-white/[0.08] z-50 overflow-y-auto p-6 shadow-2xl" dir="rtl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-white font-bold">تفاصيل التقييم</h2>
              <button onClick={() => setViewRev(null)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <div className="text-center mb-6">
              <p className={cn('text-5xl font-black mb-1', ratingColor(viewRev.overallRating))}>{viewRev.overallRating.toFixed(1)}</p>
              <Stars rating={viewRev.overallRating} size="lg" />
              <p className={cn('font-bold mt-1', ratingColor(viewRev.overallRating))}>{ratingLabel(viewRev.overallRating)}</p>
              <p className="text-white text-lg font-bold mt-3">{viewRev.employeeName}</p>
              <p className="text-white/40 text-xs">{viewRev.department}</p>
              <p className="text-white/30 text-xs mt-1">{viewRev.period} · {viewRev.reviewDate}</p>
            </div>
            <div className="space-y-3 mb-5">
              {CRITERIA.map(c => {
                const v = viewRev[c.key] as number
                return (
                  <div key={c.key}>
                    <div className="flex justify-between mb-1">
                      <span className="text-white/50 text-xs">{c.icon} {c.label}</span>
                      <div className="flex items-center gap-1.5">
                        <Stars rating={v} size="sm" />
                        <span className={cn('text-xs font-bold', ratingColor(v))}>{v}/5</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${(v/5)*100}%`, background: v >= 4 ? '#10b981' : v >= 3 ? '#63A59F' : v >= 2 ? '#f59e0b' : '#ef4444' }} />
                    </div>
                  </div>
                )
              })}
            </div>
            {viewRev.comments && (
              <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 mb-3">
                <p className="text-white/40 text-[10px] font-mono uppercase mb-1.5">تعليقات المُقيِّم</p>
                <p className="text-white/70 text-sm leading-relaxed">{viewRev.comments}</p>
              </div>
            )}
            {viewRev.goals && (
              <div className="bg-[#63A59F]/5 border border-[#63A59F]/15 rounded-xl p-4">
                <p className="text-[#63A59F]/60 text-[10px] font-mono uppercase mb-1.5">الأهداف القادمة</p>
                <p className="text-white/70 text-sm leading-relaxed">{viewRev.goals}</p>
              </div>
            )}
            {viewRev.reviewerName && (
              <p className="text-white/25 text-xs mt-4">المُقيِّم: {viewRev.reviewerName}</p>
            )}
            <button onClick={() => { setViewRev(null); openEdit(viewRev) }} className="w-full mt-5 bg-[#63A59F]/15 text-[#63A59F] border border-[#63A59F]/25 rounded-xl py-2.5 text-sm font-medium hover:bg-[#63A59F]/25 transition-colors">تعديل التقييم</button>
          </div>
        </>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center px-4 py-8 overflow-y-auto">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-lg shadow-2xl" dir="rtl">
            <div className="flex justify-between items-center p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold text-lg">{editRev ? 'تعديل التقييم' : 'إنشاء تقييم جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">الموظف *</label>
                  <select required value={form.employeeId} onChange={e => sf('employeeId', e.target.value)} className="w-full bg-[#111119] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50">
                    <option value="">اختر...</option>
                    {activeEmps.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">الفترة</label>
                  <select value={form.period} onChange={e => sf('period', e.target.value)} className="w-full bg-[#111119] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50">
                    {PERIODS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">تاريخ التقييم</label>
                  <input type="date" value={form.reviewDate} onChange={e => sf('reviewDate', e.target.value)} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
                </div>
                <div>
                  <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">اسم المُقيِّم</label>
                  <input type="text" value={form.reviewerName} onChange={e => sf('reviewerName', e.target.value)} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
                </div>
              </div>

              {/* Rating criteria */}
              <div className="bg-white/[0.03] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-white/40 text-xs font-mono uppercase">معايير التقييم</p>
                  <div className="flex items-center gap-2">
                    <p className={cn('font-black text-2xl', ratingColor(calcOverall(form)))}>{calcOverall(form).toFixed(1)}</p>
                    <div>
                      <Stars rating={calcOverall(form)} size="sm" />
                      <p className={cn('text-[10px]', ratingColor(calcOverall(form)))}>{ratingLabel(calcOverall(form))}</p>
                    </div>
                  </div>
                </div>
                {CRITERIA.map(c => (
                  <StarSlider key={c.key} value={form[c.key as keyof typeof form] as number} onChange={v => sf(c.key, v)} label={c.label} icon={c.icon} />
                ))}
              </div>

              <div>
                <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">تعليقات وملاحظات</label>
                <textarea value={form.comments} onChange={e => sf('comments', e.target.value)} rows={3} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 resize-none" />
              </div>
              <div>
                <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">الأهداف للفترة القادمة</label>
                <textarea value={form.goals} onChange={e => sf('goals', e.target.value)} rows={2} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 resize-none" />
              </div>
              <div>
                <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">حالة التقييم</label>
                <div className="flex gap-2">
                  {(['draft', 'completed'] as ReviewStatus[]).map(s => (
                    <button key={s} type="button" onClick={() => sf('status', s)}
                      className={cn('flex-1 py-2 rounded-xl text-xs font-medium border transition-all', form.status === s ? (s === 'completed' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25' : 'bg-white/10 text-white border-white/20') : 'bg-white/[0.04] text-white/40 border-white/[0.06] hover:border-white/15')}>
                      {s === 'completed' ? '✓ مكتمل' : '✎ مسودة'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 border border-white/10 text-white/60 hover:text-white rounded-xl text-sm py-2.5">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl text-sm py-2.5 hover:bg-[#7ABFB9] disabled:opacity-50 transition-colors">
                  {saving ? '...' : editRev ? 'حفظ التغييرات' : 'حفظ التقييم'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
