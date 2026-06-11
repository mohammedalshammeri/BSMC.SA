'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { cn } from '@/lib/utils'
import { deleteAdminItem, upsertAdminItem } from '@/lib/adminDataClient'

/* ── Types ──────────────────────────────────────────────────── */
type AttendanceStatus = 'present' | 'absent' | 'late' | 'early_leave' | 'holiday' | 'weekend'
type Attendance = {
  id: string; employeeId: string; date: string
  checkIn: string; checkOut: string; status: AttendanceStatus
  lateMinutes: number; overtimeHours: number; notes: string
}
type Employee = { id: string; empId: string; name: string; department: string; status: string }

/* ── Constants ───────────────────────────────────────────────── */
const STATUS_CONFIG: Record<AttendanceStatus, { label: string; bg: string; text: string; dot: string }> = {
  present:     { label: 'حاضر',       bg: 'bg-emerald-500/20', text: 'text-emerald-400', dot: 'bg-emerald-500' },
  absent:      { label: 'غائب',       bg: 'bg-red-500/20',     text: 'text-red-400',     dot: 'bg-red-500' },
  late:        { label: 'متأخر',      bg: 'bg-amber-500/20',   text: 'text-amber-400',   dot: 'bg-amber-500' },
  early_leave: { label: 'انصرف مبكراً', bg: 'bg-orange-500/20', text: 'text-orange-400',  dot: 'bg-orange-500' },
  holiday:     { label: 'إجازة رسمية',   bg: 'bg-blue-500/20',  text: 'text-blue-400',   dot: 'bg-blue-500' },
  weekend:     { label: 'إجازة أسبوعية', bg: 'bg-white/10',    text: 'text-white/40',    dot: 'bg-white/30' },
}
const MONTH_NAMES = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']

function pad(v: number) { return String(v).padStart(2, '0') }
function daysInMonth(y: number, m: number) { return new Date(y, m + 1, 0).getDate() }
function dayName(y: number, m: number, d: number) {
  const n = new Date(y, m, d).getDay()
  return ['أح','إث','ثل','أر','خم','جم','سب'][n]
}
function isWeekend(y: number, m: number, d: number) {
  const n = new Date(y, m, d).getDay()
  return n === 5 || n === 6
}

/* ── Main ────────────────────────────────────────────────────── */
export default function AttendancePage() {
  const now = new Date()
  const [year, setYear]   = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [employees, setEmployees]   = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [empFilter, setEmpFilter] = useState('all')
  const [deptFilter, setDeptFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editRec, setEditRec] = useState<Attendance | null>(null)
  const [form, setForm] = useState({
    employeeId: '', date: new Date().toISOString().slice(0, 10),
    checkIn: '09:00', checkOut: '17:00', status: 'present' as AttendanceStatus,
    lateMinutes: 0, overtimeHours: 0, notes: '',
  })
  const [saving, setSaving] = useState(false)
  const [bulkDate, setBulkDate] = useState(new Date().toISOString().slice(0, 10))
  const [showBulk, setShowBulk] = useState(false)

  const load = useCallback(async () => {
    const [a, e] = await Promise.all([
      fetch('/api/admin/data?section=hr_attendance').then(r => r.json()).catch(() => []),
      fetch('/api/admin/data?section=hr_employees').then(r => r.json()).catch(() => []),
    ])
    setAttendance(Array.isArray(a) ? a : [])
    setEmployees(Array.isArray(e) ? e : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  /* month navigation */
  const prevMonth = () => { if (month === 0) { setYear(y => y - 1); setMonth(11) } else setMonth(m => m - 1) }
  const nextMonth = () => { if (month === 11) { setYear(y => y + 1); setMonth(0) } else setMonth(m => m + 1) }

  /* compute days */
  const days = useMemo(() => Array.from({ length: daysInMonth(year, month) }, (_, i) => i + 1), [year, month])

  /* filtered employees */
  const activeEmps = useMemo(() => employees.filter(e => {
    if (e.status === 'terminated') return false
    if (empFilter !== 'all' && e.id !== empFilter) return false
    if (deptFilter !== 'all' && e.department !== deptFilter) return false
    return true
  }), [employees, empFilter, deptFilter])

  /* lookup attendance */
  const getRecord = useCallback((empId: string, day: number): Attendance | null => {
    const dateStr = `${year}-${pad(month + 1)}-${pad(day)}`
    return attendance.find(a => a.employeeId === empId && a.date === dateStr) || null
  }, [attendance, year, month])

  /* auto-determine status for unrecorded days */
  const resolveStatus = (empId: string, day: number): AttendanceStatus | null => {
    const rec = getRecord(empId, day)
    if (rec) return rec.status
    const dateStr = `${year}-${pad(month + 1)}-${pad(day)}`
    if (new Date(dateStr) > new Date()) return null
    if (isWeekend(year, month, day)) return 'weekend'
    return null
  }

  /* stats for current month */
  const monthStats = useMemo(() => {
    const prefix = `${year}-${pad(month + 1)}`
    const recs = attendance.filter(a => a.date.startsWith(prefix))
    return {
      present: recs.filter(r => r.status === 'present').length,
      absent:  recs.filter(r => r.status === 'absent').length,
      late:    recs.filter(r => r.status === 'late').length,
      holiday: recs.filter(r => r.status === 'holiday').length,
    }
  }, [attendance, year, month])

  const openAdd = (empId = '', date = '') => {
    setForm({ employeeId: empId, date: date || new Date().toISOString().slice(0, 10), checkIn: '09:00', checkOut: '17:00', status: 'present', lateMinutes: 0, overtimeHours: 0, notes: '' })
    setEditRec(null); setShowModal(true)
  }
  const openEdit = (rec: Attendance) => {
    setForm({ employeeId: rec.employeeId, date: rec.date, checkIn: rec.checkIn, checkOut: rec.checkOut, status: rec.status, lateMinutes: rec.lateMinutes, overtimeHours: rec.overtimeHours, notes: rec.notes })
    setEditRec(rec); setShowModal(true)
  }
  const cellClick = (empId: string, day: number) => {
    const rec = getRecord(empId, day)
    const dateStr = `${year}-${pad(month + 1)}-${pad(day)}`
    if (rec) openEdit(rec)
    else openAdd(empId, dateStr)
  }

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault(); setSaving(true)
    try {
      const existing = attendance.find(a => a.employeeId === form.employeeId && a.date === form.date)
      const item: Attendance = editRec
        ? { ...editRec, ...form }
        : { ...form, id: existing?.id ?? Date.now().toString() }
      const saved = await upsertAdminItem('hr_attendance', item)
      setAttendance(prev => {
        const withoutDuplicate = prev.filter(a => !(a.employeeId === saved.employeeId && a.date === saved.date && a.id !== saved.id))
        return withoutDuplicate.some(a => a.id === saved.id)
          ? withoutDuplicate.map(a => a.id === saved.id ? saved : a)
          : [...withoutDuplicate, saved]
      })
      setShowModal(false)
    } finally {
      setSaving(false)
    }
  }

  const deleteRec = async (id: string) => {
    await deleteAdminItem('hr_attendance', id)
    setAttendance(prev => prev.filter(a => a.id !== id))
  }

  /* bulk mark: set all active employees for a day */
  const handleBulk = async (status: AttendanceStatus) => {
    let updated = [...attendance]
    for (const emp of activeEmps) {
      const existing = updated.find(a => a.employeeId === emp.id && a.date === bulkDate)
      const item: Attendance = existing
        ? { ...existing, status }
        : { id: `${Date.now()}-${emp.id}`, employeeId: emp.id, date: bulkDate, checkIn: status === 'present' ? '09:00' : '', checkOut: status === 'present' ? '17:00' : '', status, lateMinutes: 0, overtimeHours: 0, notes: '' }
      const saved = await upsertAdminItem('hr_attendance', item)
      if (existing) {
        updated = updated.map(a => a.id === existing.id ? saved : a)
      } else {
        updated.push(saved)
      }
    }
    setAttendance(updated); setShowBulk(false)
  }

  /* export attendance CSV for current view */
  const exportCSV = () => {
    const prefix = `${year}-${pad(month + 1)}`
    const recs = attendance.filter(a => a.date.startsWith(prefix))
    const headers = ['رقم الموظف', 'اسم الموظف', 'التاريخ', 'وقت الحضور', 'وقت الانصراف', 'الحالة', 'دقائق التأخر', 'ساعات الإضافي', 'ملاحظات']
    const rows = recs.map(r => {
      const emp = employees.find(e => e.id === r.employeeId)
      return [emp?.empId ?? '', emp?.name ?? '', r.date, r.checkIn, r.checkOut, STATUS_CONFIG[r.status]?.label ?? r.status, r.lateMinutes, r.overtimeHours, r.notes]
    })
    const csv = '\uFEFF' + [headers, ...rows].map(row => row.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    a.download = `حضور-${year}-${pad(month+1)}.csv`; a.click(); URL.revokeObjectURL(a.href)
  }

  const departments = [...new Set(employees.map(e => e.department).filter(Boolean))]

  return (
    <div dir="rtl" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">الحضور والغياب</h1>
          <p className="text-white/40 text-sm mt-0.5">تتبع يومي لحضور الموظفين</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowBulk(true)} className="text-white/50 hover:text-white text-xs border border-white/10 hover:border-white/20 px-4 py-2.5 rounded-xl transition-all">⚡ تسجيل جماعي</button>
          <button onClick={exportCSV} className="text-white/50 hover:text-white text-xs border border-white/10 hover:border-white/20 px-4 py-2.5 rounded-xl transition-all">↓ CSV</button>
          <button onClick={() => openAdd()} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ تسجيل</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {[
          { label: 'حضور هذا الشهر', value: monthStats.present, color: 'text-emerald-400' },
          { label: 'غياب',           value: monthStats.absent,  color: 'text-red-400' },
          { label: 'متأخر',          value: monthStats.late,    color: 'text-amber-400' },
          { label: 'إجازات رسمية',   value: monthStats.holiday, color: 'text-blue-400' },
        ].map(s => (
          <div key={s.label} className="bg-[#181824] border border-white/[0.08] rounded-xl p-3 text-center">
            <p className="text-white/35 text-[10px]">{s.label}</p>
            <p className={`font-bold text-2xl ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Month navigator */}
        <div className="flex items-center gap-1 bg-[#181824] border border-white/[0.08] rounded-xl px-1 py-1">
          <button onClick={prevMonth} className="text-white/50 hover:text-white px-2 py-1 rounded-lg hover:bg-white/5 text-sm">◀</button>
          <span className="text-white font-medium text-sm px-2 min-w-[120px] text-center">{MONTH_NAMES[month]} {year}</span>
          <button onClick={nextMonth} className="text-white/50 hover:text-white px-2 py-1 rounded-lg hover:bg-white/5 text-sm">▶</button>
        </div>
        <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} className="bg-[#111119] border border-white/10 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-[#63A59F]/50">
          <option value="all">كل الأقسام</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={empFilter} onChange={e => setEmpFilter(e.target.value)} className="bg-[#111119] border border-white/10 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-[#63A59F]/50">
          <option value="all">جميع الموظفين</option>
          {employees.filter(e => e.status !== 'terminated').map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
        {/* Legend */}
        <div className="mr-auto flex gap-2 flex-wrap">
          {Object.entries(STATUS_CONFIG).map(([k, v]) => (
            <div key={k} className="flex items-center gap-1">
              <div className={cn('w-2 h-2 rounded-full', v.dot)} />
              <span className="text-white/30 text-[10px]">{v.label}</span>
            </div>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-white/30">جار التحميل...</div>
      ) : activeEmps.length === 0 ? (
        <div className="text-center py-12 text-white/30"><p className="text-3xl mb-2">📅</p><p>لا يوجد موظفون</p></div>
      ) : (
        /* Attendance Grid Table */
        <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#181824]">
          <table className="w-full text-xs border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-white/[0.08]">
                <th className="sticky right-0 bg-[#181824] z-10 text-right text-white/40 font-mono py-3 px-4 min-w-[180px] border-l border-white/[0.06]">الموظف</th>
                {days.map(d => (
                  <th key={d} className={cn('text-center font-mono py-2 px-1 min-w-[32px]', isWeekend(year, month, d) ? 'text-white/20' : 'text-white/40')}>
                    <div>{d}</div>
                    <div className="text-[9px]">{dayName(year, month, d)}</div>
                  </th>
                ))}
                <th className="text-center text-white/40 font-mono py-3 px-3 border-r border-white/[0.06]">ملخص</th>
              </tr>
            </thead>
            <tbody>
              {activeEmps.map(emp => {
                const empRecs = days.map(d => {
                  const status = resolveStatus(emp.id, d)
                  const rec = getRecord(emp.id, d)
                  return { d, status, rec }
                })
                const present = empRecs.filter(r => r.status === 'present').length
                const absent  = empRecs.filter(r => r.status === 'absent').length
                const late    = empRecs.filter(r => r.status === 'late').length
                return (
                  <tr key={emp.id} className="border-b border-white/[0.04] hover:bg-white/[0.015] transition-colors">
                    <td className="sticky right-0 bg-[#181824] z-10 py-2 px-4 border-l border-white/[0.06]">
                      <p className="text-white font-medium truncate max-w-[140px]">{emp.name}</p>
                      <p className="text-white/30 text-[10px]">{emp.department}</p>
                    </td>
                    {empRecs.map(({ d, status, rec }) => (
                      <td key={d} className="p-0.5" title={rec ? `${STATUS_CONFIG[status!]?.label || ''} — ${rec.checkIn || ''} → ${rec.checkOut || ''}` : undefined}>
                        <button onClick={() => cellClick(emp.id, d)}
                          className={cn('w-7 h-7 rounded-md flex items-center justify-center transition-all hover:opacity-80 hover:scale-110 text-[10px]',
                            status ? STATUS_CONFIG[status].bg : 'bg-white/[0.02] hover:bg-white/5',
                            !status && 'cursor-pointer')}>
                          {status === 'present'     && <span className="text-emerald-400">✓</span>}
                          {status === 'absent'      && <span className="text-red-400">✕</span>}
                          {status === 'late'        && <span className="text-amber-400">!</span>}
                          {status === 'early_leave' && <span className="text-orange-400">↩</span>}
                          {status === 'holiday'     && <span className="text-blue-400">★</span>}
                          {status === 'weekend'     && <span className="text-white/20">—</span>}
                          {!status && <span className="text-white/15">·</span>}
                        </button>
                      </td>
                    ))}
                    <td className="px-3 py-2 text-center border-r border-white/[0.06]">
                      <div className="flex gap-1 justify-center text-[10px]">
                        <span className="text-emerald-400">{present}✓</span>
                        <span className="text-red-400">{absent}✕</span>
                        {late > 0 && <span className="text-amber-400">{late}!</span>}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Bulk Modal */}
      {showBulk && (
        <div className="fixed inset-0 bg-white/70 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-sm p-6" dir="rtl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-white font-bold">تسجيل جماعي</h2>
              <button onClick={() => setShowBulk(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <p className="text-white/50 text-xs mb-4">سيتم تطبيق الحالة على جميع الموظفين الظاهرين في الفلتر الحالي ({activeEmps.length} موظف)</p>
            <div className="mb-4">
              <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">التاريخ</label>
              <input type="date" value={bulkDate} onChange={e => setBulkDate(e.target.value)} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['present', 'absent', 'late', 'holiday', 'weekend'] as AttendanceStatus[]).map(s => {
                const cfg = STATUS_CONFIG[s]
                return (
                  <button key={s} onClick={() => handleBulk(s)} className={cn('py-2.5 rounded-xl text-xs font-medium border transition-all hover:opacity-80', cfg.bg, cfg.text, 'border-white/10')}>
                    {cfg.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-white/70 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-md p-6" dir="rtl">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-white font-bold">{editRec ? 'تعديل السجل' : 'تسجيل حضور'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">الموظف *</label>
                <select required value={form.employeeId} onChange={e => setForm(p => ({ ...p, employeeId: e.target.value }))} className="w-full bg-[#111119] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50">
                  <option value="">اختر موظف...</option>
                  {employees.filter(e => e.status !== 'terminated').map(e => <option key={e.id} value={e.id}>{e.name} — {e.empId}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">التاريخ *</label>
                <input required type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
              </div>
              <div>
                <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">الحالة</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(Object.entries(STATUS_CONFIG) as [AttendanceStatus, typeof STATUS_CONFIG[AttendanceStatus]][]).map(([k, v]) => (
                    <button key={k} type="button" onClick={() => setForm(p => ({ ...p, status: k }))}
                      className={cn('py-2 rounded-lg text-[11px] font-medium border transition-all', form.status === k ? cn(v.bg, v.text, 'border-white/20') : 'bg-white/[0.04] text-white/40 border-white/[0.06] hover:border-white/15')}>
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
              {(form.status === 'present' || form.status === 'late' || form.status === 'early_leave') && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">وقت الحضور</label>
                    <input type="time" value={form.checkIn} onChange={e => setForm(p => ({ ...p, checkIn: e.target.value }))} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
                  </div>
                  <div>
                    <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">وقت الانصراف</label>
                    <input type="time" value={form.checkOut} onChange={e => setForm(p => ({ ...p, checkOut: e.target.value }))} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
                  </div>
                </div>
              )}
              {form.status === 'late' && (
                <div>
                  <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">دقائق التأخر</label>
                  <input type="number" min={0} value={form.lateMinutes} onChange={e => setForm(p => ({ ...p, lateMinutes: +e.target.value }))} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
                </div>
              )}
              {form.status === 'present' && (
                <div>
                  <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">ساعات الإضافي</label>
                  <input type="number" min={0} step={0.5} value={form.overtimeHours} onChange={e => setForm(p => ({ ...p, overtimeHours: +e.target.value }))} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
                </div>
              )}
              <div>
                <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">ملاحظات</label>
                <input type="text" value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
              </div>
              <div className="flex gap-2 pt-2">
                {editRec && <button type="button" onClick={() => { deleteRec(editRec.id); setShowModal(false) }} className="px-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm py-2.5 hover:bg-red-500/20 transition-colors">حذف</button>}
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 border border-white/10 text-white/60 hover:text-white rounded-xl text-sm py-2.5">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl text-sm py-2.5 hover:bg-[#7ABFB9] disabled:opacity-50 transition-colors">
                  {saving ? '...' : editRec ? 'حفظ' : 'تسجيل'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
