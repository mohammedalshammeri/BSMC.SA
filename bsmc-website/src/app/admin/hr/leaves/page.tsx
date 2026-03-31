'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { cn } from '@/lib/utils'

/* ── Types ──────────────────────────────────────────────── */
type LeaveType = 'annual' | 'sick' | 'emergency' | 'maternity' | 'paternity' | 'unpaid' | 'other'
type LeaveStatus = 'pending' | 'approved' | 'rejected'
type Leave = {
  id: string; employeeId: string; employeeName: string
  type: LeaveType; startDate: string; endDate: string; days: number
  reason: string; status: LeaveStatus; approvedBy: string; approvedAt: string
  notes: string; createdAt: string
}
type Employee = { id: string; empId: string; name: string; department: string; status: string; hireDate: string }

/* ── Constants ──────────────────────────────────────────── */
const LEAVE_TYPES: Record<LeaveType, { label: string; color: string; bg: string; border: string; annual: number }> = {
  annual:    { label: 'سنوية',          color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', annual: 21 },
  sick:      { label: 'مرضية',          color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20',   annual: 30 },
  emergency: { label: 'طارئة',          color: 'text-red-400',     bg: 'bg-red-500/10',     border: 'border-red-500/20',     annual: 5 },
  maternity: { label: 'أمومة',          color: 'text-pink-400',    bg: 'bg-pink-500/10',    border: 'border-pink-500/20',    annual: 70 },
  paternity: { label: 'أبوة',           color: 'text-sky-400',     bg: 'bg-sky-500/10',     border: 'border-sky-500/20',     annual: 3 },
  unpaid:    { label: 'بدون أجر',       color: 'text-white/45',    bg: 'bg-white/5',         border: 'border-white/10',      annual: 0 },
  other:     { label: 'أخرى',           color: 'text-purple-400',  bg: 'bg-purple-500/10',  border: 'border-purple-500/20',  annual: 0 },
}
const STATUS_CFG: Record<LeaveStatus, { label: string; color: string; bg: string; border: string }> = {
  pending:  { label: 'قيد المراجعة', color: 'text-amber-400',   bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
  approved: { label: 'موافق عليها',  color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  rejected: { label: 'مرفوضة',       color: 'text-red-400',     bg: 'bg-red-500/10', border: 'border-red-500/20' },
}
const calcDays = (start: string, end: string) => {
  if (!start || !end) return 0
  const ms = new Date(end).getTime() - new Date(start).getTime()
  return Math.max(0, Math.floor(ms / 86400000) + 1)
}

/* ── Main Component ─────────────────────────────────────── */
export default function LeavesPage() {
  const [leaves, setLeaves]       = useState<Leave[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading]     = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editLeave, setEditLeave] = useState<Leave | null>(null)
  const [showBalance, setShowBalance] = useState(false)
  const [saving, setSaving]       = useState(false)
  const [statusFilter, setStatusFilter] = useState<LeaveStatus | 'all'>('all')
  const [typeFilter, setTypeFilter]     = useState<LeaveType | 'all'>('all')
  const [empFilter, setEmpFilter]       = useState('all')
  const [form, setForm] = useState({
    employeeId: '', type: 'annual' as LeaveType,
    startDate: '', endDate: '', reason: '', notes: '',
  })

  const load = useCallback(async () => {
    const [l, e] = await Promise.all([
      fetch('/api/admin/data?section=hr_leaves').then(r => r.json()).catch(() => []),
      fetch('/api/admin/data?section=hr_employees').then(r => r.json()).catch(() => []),
    ])
    setLeaves(Array.isArray(l) ? l : [])
    setEmployees(Array.isArray(e) ? e : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const saveData = async (list: Leave[]) => {
    await fetch('/api/admin/data?section=hr_leaves', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list),
    })
  }

  const filtered = useMemo(() => leaves.filter(l => {
    if (statusFilter !== 'all' && l.status !== statusFilter) return false
    if (typeFilter !== 'all' && l.type !== typeFilter) return false
    if (empFilter !== 'all' && l.employeeId !== empFilter) return false
    return true
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [leaves, statusFilter, typeFilter, empFilter])

  /* Annual balance per employee */
  const balances = useMemo(() => {
    const currYear = new Date().getFullYear()
    return employees.filter(e => e.status === 'active').map(emp => {
      const usedAnnual = leaves.filter(l => l.employeeId === emp.id && l.type === 'annual' && l.status === 'approved' && l.startDate.startsWith(String(currYear))).reduce((s, l) => s + (l.days || 0), 0)
      const usedSick   = leaves.filter(l => l.employeeId === emp.id && l.type === 'sick'   && l.status === 'approved' && l.startDate.startsWith(String(currYear))).reduce((s, l) => s + (l.days || 0), 0)
      return { emp, usedAnnual, remainingAnnual: Math.max(0, 21 - usedAnnual), usedSick, remainingSick: Math.max(0, 30 - usedSick) }
    })
  }, [employees, leaves])

  const openAdd = () => {
    setForm({ employeeId: '', type: 'annual', startDate: '', endDate: '', reason: '', notes: '' })
    setEditLeave(null); setShowModal(true)
  }
  const openEdit = (l: Leave) => {
    setForm({ employeeId: l.employeeId, type: l.type, startDate: l.startDate, endDate: l.endDate, reason: l.reason, notes: l.notes })
    setEditLeave(l); setShowModal(true)
  }

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault(); setSaving(true)
    const emp = employees.find(e => e.id === form.employeeId)
    const days = calcDays(form.startDate, form.endDate)
    if (editLeave) {
      const updated = leaves.map(l => l.id === editLeave.id ? { ...l, ...form, days, employeeName: emp?.name ?? '' } : l)
      await saveData(updated); setLeaves(updated)
    } else {
      const newLeave: Leave = { ...form, id: Date.now().toString(), employeeName: emp?.name ?? '', days, status: 'pending', approvedBy: '', approvedAt: '', createdAt: new Date().toISOString() }
      const updated = [...leaves, newLeave]
      await saveData(updated); setLeaves(updated)
    }
    setSaving(false); setShowModal(false)
  }

  const updateStatus = async (id: string, status: LeaveStatus) => {
    const updated = leaves.map(l => l.id === id ? { ...l, status, approvedAt: new Date().toISOString(), approvedBy: 'المدير' } : l)
    await saveData(updated); setLeaves(updated)
  }

  const deleteLeave = async (id: string) => {
    if (!confirm('هل تريد حذف طلب الإجازة؟')) return
    const updated = leaves.filter(l => l.id !== id)
    await saveData(updated); setLeaves(updated)
  }

  const stats = useMemo(() => ({
    total:    leaves.length,
    pending:  leaves.filter(l => l.status === 'pending').length,
    approved: leaves.filter(l => l.status === 'approved').length,
    rejected: leaves.filter(l => l.status === 'rejected').length,
    totalDays: leaves.filter(l => l.status === 'approved').reduce((s, l) => s + l.days, 0),
  }), [leaves])

  const days = form.startDate && form.endDate ? calcDays(form.startDate, form.endDate) : 0
  const activeEmps = employees.filter(e => e.status !== 'terminated')

  return (
    <div dir="rtl" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">الإجازات</h1>
          <p className="text-white/40 text-sm mt-0.5">إدارة طلبات إجازات الموظفين</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowBalance(true)} className="text-white/50 hover:text-white text-xs border border-white/10 hover:border-white/20 px-4 py-2.5 rounded-xl transition-all">📊 رصيد الإجازات</button>
          <button onClick={openAdd} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ طلب إجازة</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
        {[
          { label: 'إجمالي الطلبات', value: stats.total, color: 'text-white' },
          { label: 'قيد المراجعة',   value: stats.pending, color: 'text-amber-400' },
          { label: 'موافق عليها',    value: stats.approved, color: 'text-emerald-400' },
          { label: 'مرفوضة',         value: stats.rejected, color: 'text-red-400' },
          { label: 'أيام مُعتمدة',   value: stats.totalDays, color: 'text-[#63A59F]' },
        ].map(s => (
          <div key={s.label} className="bg-[#181824] border border-white/[0.08] rounded-xl p-3 text-center">
            <p className="text-white/35 text-[10px]">{s.label}</p>
            <p className={`font-bold text-xl ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Types breakdown */}
      <div className="grid grid-cols-3 md:grid-cols-7 gap-2">
        {(Object.entries(LEAVE_TYPES) as [LeaveType, typeof LEAVE_TYPES[LeaveType]][]).map(([k, v]) => {
          const cnt = leaves.filter(l => l.type === k && l.status === 'approved').length
          return (
            <button key={k} onClick={() => setTypeFilter(typeFilter === k ? 'all' : k)}
              className={cn('rounded-xl p-2 border text-center transition-all text-xs', typeFilter === k ? cn(v.bg, v.border, v.color) : 'bg-white/[0.03] border-white/[0.06] text-white/40 hover:border-white/15')}>
              <p className="font-bold text-base">{cnt}</p>
              <p>{v.label}</p>
            </button>
          )
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'pending', 'approved', 'rejected'] as const).map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={cn('px-4 py-1.5 rounded-xl text-xs border transition-all', statusFilter === s ? 'bg-[#63A59F] text-black font-bold border-[#63A59F]' : 'bg-white/[0.04] border-white/10 text-white/45 hover:border-white/20')}>
            {s === 'all' ? `الكل (${stats.total})` : `${STATUS_CFG[s].label} (${stats[s]})`}
          </button>
        ))}
        <select value={empFilter} onChange={e => setEmpFilter(e.target.value)} className="bg-[#111119] border border-white/10 rounded-xl px-3 py-1.5 text-white text-xs outline-none focus:border-[#63A59F]/50">
          <option value="all">جميع الموظفين</option>
          {activeEmps.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-white/30"><p className="text-3xl mb-2">🌴</p><p>لا يوجد طلبات إجازة</p></div>
      ) : (
        <div className="space-y-2">
          {filtered.map(leave => {
            const lt = LEAVE_TYPES[leave.type]
            const st = STATUS_CFG[leave.status]
            return (
              <div key={leave.id} className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5 hover:border-white/12 transition-all">
                <div className="flex flex-wrap items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className={cn('text-[11px] border px-2.5 py-0.5 rounded-full font-medium', lt.bg, lt.border, lt.color)}>{lt.label}</span>
                      <span className={cn('text-[11px] border px-2.5 py-0.5 rounded-full font-medium', st.bg, st.border, st.color)}>{st.label}</span>
                      <span className="text-[#63A59F] font-bold text-sm">{leave.days} يوم</span>
                    </div>
                    <p className="text-white font-bold">{leave.employeeName}</p>
                    <p className="text-white/40 text-xs mt-1">{leave.startDate} ← {leave.endDate}</p>
                    {leave.reason && <p className="text-white/55 text-sm mt-2">"{leave.reason}"</p>}
                    {leave.approvedBy && leave.status !== 'pending' && (
                      <p className="text-white/25 text-[10px] mt-1">
                        {leave.status === 'approved' ? '✓ موافق بواسطة' : '✕ رُفض بواسطة'}: {leave.approvedBy} — {leave.approvedAt?.slice(0,10)}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 items-end">
                    {leave.status === 'pending' && (
                      <div className="flex gap-1.5">
                        <button onClick={() => updateStatus(leave.id, 'approved')} className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-3 py-1.5 rounded-xl text-xs font-medium hover:bg-emerald-500/25 transition-colors">✓ موافقة</button>
                        <button onClick={() => updateStatus(leave.id, 'rejected')} className="bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-xl text-xs font-medium hover:bg-red-500/20 transition-colors">✕ رفض</button>
                      </div>
                    )}
                    <div className="flex gap-1.5">
                      <button onClick={() => openEdit(leave)} className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2.5 py-1.5 rounded-xl transition-all">✎</button>
                      <button onClick={() => deleteLeave(leave.id)} className="text-white/20 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-2.5 py-1.5 rounded-xl transition-all">✕</button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Balance Modal */}
      {showBalance && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center px-4 overflow-y-auto py-8">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-2xl shadow-2xl" dir="rtl">
            <div className="flex justify-between items-center p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold">رصيد الإجازات — {new Date().getFullYear()}</h2>
              <button onClick={() => setShowBalance(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <div className="p-6 space-y-2">
              {balances.length === 0 ? (
                <p className="text-white/40 text-center py-8">لا يوجد موظفون نشطون</p>
              ) : balances.map(b => (
                <div key={b.emp.id} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-white font-medium">{b.emp.name}</p>
                    <p className="text-white/40 text-xs">{b.emp.department}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-white/35 text-[10px] mb-1 uppercase font-mono">إجازة سنوية</p>
                      <div className="h-2 bg-white/[0.08] rounded-full overflow-hidden mb-1">
                        <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${Math.min(100, (b.usedAnnual / 21) * 100)}%` }} />
                      </div>
                      <p className="text-xs"><span className="text-emerald-400 font-bold">{b.remainingAnnual}</span> <span className="text-white/40">/ 21 يوم متبقية</span></p>
                    </div>
                    <div>
                      <p className="text-white/35 text-[10px] mb-1 uppercase font-mono">إجازة مرضية</p>
                      <div className="h-2 bg-white/[0.08] rounded-full overflow-hidden mb-1">
                        <div className="h-full bg-amber-500 rounded-full transition-all" style={{ width: `${Math.min(100, (b.usedSick / 30) * 100)}%` }} />
                      </div>
                      <p className="text-xs"><span className="text-amber-400 font-bold">{b.remainingSick}</span> <span className="text-white/40">/ 30 يوم متبقية</span></p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-md p-6" dir="rtl">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-white font-bold">{editLeave ? 'تعديل طلب الإجازة' : 'طلب إجازة جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">الموظف *</label>
                <select required value={form.employeeId} onChange={e => setForm(p => ({ ...p, employeeId: e.target.value }))} className="w-full bg-[#111119] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50">
                  <option value="">اختر موظف...</option>
                  {activeEmps.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">نوع الإجازة</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(Object.entries(LEAVE_TYPES) as [LeaveType, typeof LEAVE_TYPES[LeaveType]][]).map(([k, v]) => (
                    <button key={k} type="button" onClick={() => setForm(p => ({ ...p, type: k }))}
                      className={cn('py-2 rounded-lg text-[11px] font-medium border transition-all', form.type === k ? cn(v.bg, v.border, v.color) : 'bg-white/[0.04] text-white/40 border-white/[0.06] hover:border-white/15')}>
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">من تاريخ *</label>
                  <input required type="date" value={form.startDate} onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
                </div>
                <div>
                  <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">إلى تاريخ *</label>
                  <input required type="date" value={form.endDate} min={form.startDate} onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
                </div>
              </div>
              {days > 0 && (
                <div className="bg-[#63A59F]/8 border border-[#63A59F]/20 rounded-xl p-3 text-center">
                  <span className="text-[#63A59F] font-bold text-xl">{days}</span>
                  <span className="text-white/50 text-sm mr-1">يوم</span>
                </div>
              )}
              <div>
                <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">السبب</label>
                <textarea value={form.reason} onChange={e => setForm(p => ({ ...p, reason: e.target.value }))} rows={3} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 resize-none" />
              </div>
              <div>
                <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">ملاحظات إضافية</label>
                <input type="text" value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 border border-white/10 text-white/60 hover:text-white rounded-xl text-sm py-2.5">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl text-sm py-2.5 hover:bg-[#7ABFB9] disabled:opacity-50 transition-colors">
                  {saving ? '...' : editLeave ? 'حفظ التغييرات' : 'تقديم الطلب'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
