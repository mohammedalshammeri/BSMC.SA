'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams } from 'next/navigation'

/* ── Types ─────────────────────────────────────────────────── */
type EmployeeInfo = {
  id: string; empId: string; name: string; nameEn: string; photo: string
  gender: string; department: string; jobTitle: string; hireDate: string
  contractType: string; contractEndDate: string; workLocation: string; directManager: string
  status: string; phone: string; email: string; nationality: string
  basicSalary: number; housingAllowance: number; transportAllowance: number
  foodAllowance: number; phoneAllowance: number; otherAllowances: number
  grossSalary: number; bankName: string; ibanMasked: string
}
type Payroll = {
  id: string; month: string; grossSalary: number; netSalary: number; status: string; paidAt: string
  basicSalary: number; housingAllowance: number; transportAllowance: number
  foodAllowance: number; phoneAllowance: number; otherAllowances: number
  bonus: number; overtimePay: number
  deductionAbsence: number; deductionLate: number; deductionAdvance: number; deductionOther: number
}
type Leave = {
  id: string; type: string; startDate: string; endDate: string
  days: number; reason: string; status: string; approvedAt: string
}
type Attendance = {
  id: string; date: string; checkIn: string; checkOut: string
  status: string; lateMinutes: number; overtimeHours: number
}
type Performance = {
  id: string; period: string; reviewDate: string; reviewerName: string
  workQuality: number; punctuality: number; teamwork: number; communication: number; initiative: number
  overallRating: number; comments: string; goals: string
}
type LeaveBalance = {
  annualTotal: number; annualUsed: number; annualRemaining: number
  sickTotal: number; sickUsed: number; sickRemaining: number
}
type AttStats = { present: number; absent: number; late: number; overtime: number }
type PortalData = {
  employee: EmployeeInfo
  latestPayroll: Payroll | null
  leaves: Leave[]
  leaveBalance: LeaveBalance
  attendance: Attendance[]
  attStats: AttStats
  performance: Performance[]
  yearsOfService: number
  nextAnniversaryDays: number
}

/* ── Helpers ───────────────────────────────────────────────── */
const SAR = (v: number) => (v || 0).toLocaleString('ar-SA', { maximumFractionDigits: 0 })
const CONTRACT_MAP: Record<string, string> = {
  full_time: 'دوام كامل', part_time: 'دوام جزئي', temporary: 'عقد مؤقت', contractor: 'مستقل', intern: 'متدرب',
}
const LEAVE_TYPE: Record<string, { label: string; color: string }> = {
  annual:    { label: 'سنوية',      color: 'text-emerald-400' },
  sick:      { label: 'مرضية',      color: 'text-amber-400' },
  emergency: { label: 'طارئة',      color: 'text-red-400' },
  maternity: { label: 'أمومة',      color: 'text-pink-400' },
  paternity: { label: 'أبوة',       color: 'text-sky-400' },
  unpaid:    { label: 'بدون أجر',   color: 'text-white/50' },
  other:     { label: 'أخرى',       color: 'text-purple-400' },
}
const ATT_STATUS: Record<string, { label: string; dot: string }> = {
  present:     { label: 'حاضر',           dot: 'bg-emerald-500' },
  absent:      { label: 'غائب',           dot: 'bg-red-500' },
  late:        { label: 'متأخر',          dot: 'bg-amber-500' },
  early_leave: { label: 'انصرف مبكراً',   dot: 'bg-orange-500' },
  holiday:     { label: 'إجازة رسمية',    dot: 'bg-blue-500' },
  weekend:     { label: 'إجازة أسبوعية', dot: 'bg-white/30' },
}
const LEAVE_STATUS: Record<string, { label: string; color: string; border: string; bg: string }> = {
  pending:  { label: 'قيد المراجعة', color: 'text-amber-400',   border: 'border-amber-500/25',   bg: 'bg-amber-500/8' },
  approved: { label: 'موافق عليها',  color: 'text-emerald-400', border: 'border-emerald-500/25', bg: 'bg-emerald-500/8' },
  rejected: { label: 'مرفوضة',       color: 'text-red-400',     border: 'border-red-500/25',     bg: 'bg-red-500/8' },
}
function Stars({ r }: { r: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < Math.round(r) ? 'text-amber-400' : 'text-white/15'}>★</span>
      ))}
    </div>
  )
}
function ratingColor(r: number) {
  if (r >= 4.5) return 'text-emerald-400'
  if (r >= 3.5) return 'text-[var(--bsmc-gold)]'
  if (r >= 2.5) return 'text-amber-400'
  return 'text-orange-400'
}

/* ── Progress Bar ─────────────────────────────────────────── */
function ProgressBar({ used, total, color }: { used: number; total: number; color: string }) {
  const pct = total > 0 ? Math.min(100, (used / total) * 100) : 0
  return (
    <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}

/* ── Stat Card ────────────────────────────────────────────── */
function StatCard({ label, value, sub, color = 'text-white' }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div className="bg-white/[0.04] border border-white/[0.08] rounded-2xl p-5 text-center">
      <p className="text-white/40 text-xs mb-2">{label}</p>
      <p className={`text-3xl font-black ${color}`}>{value}</p>
      {sub && <p className="text-white/30 text-xs mt-1">{sub}</p>}
    </div>
  )
}

/* ── Section wrapper ──────────────────────────────────────── */
function Section({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-white/[0.06]">
        <span className="text-xl">{icon}</span>
        <h2 className="text-white font-bold text-base">{title}</h2>
      </div>
      <div className="p-6">{children}</div>
    </div>
  )
}

/* ── Main ──────────────────────────────────────────────────── */
export default function EmployeePortalPage() {
  const { token } = useParams<{ token: string }>()
  const [data, setData] = useState<PortalData | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'overview' | 'salary' | 'leaves' | 'attendance' | 'performance' | 'requests' | 'settings'>('overview')

  // Requests tab state
  const [requests, setRequests] = useState<{ id: string; type: string; details: string; status: string; createdAt: string }[]>([])
  const [reqForm, setReqForm] = useState({ type: 'leave', details: '' })
  const [reqSubmitting, setReqSubmitting] = useState(false)
  const [reqMsg, setReqMsg] = useState<{ ok: boolean; text: string } | null>(null)

  // Settings/edit state
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [editForm, setEditForm] = useState({ phone: '', email: '', address: '', emergencyName: '', emergencyPhone: '', emergencyRelation: '' })
  const [editSaving, setEditSaving] = useState(false)
  const [editMsg, setEditMsg] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    fetch(`/api/employee/portal/${token}`)
      .then(r => r.json())
      .then(d => {
        if (d.error) setError(d.error)
        else setData(d)
        setLoading(false)
      })
      .catch(() => { setError('حدث خطأ في الاتصال'); setLoading(false) })
  }, [token])

  // Sync edit form when data loads
  useEffect(() => {
    if (data?.employee) {
      const e = data.employee as any
      setEditForm({
        phone: e.phone || '', email: e.email || '', address: e.address || '',
        emergencyName: e.emergencyName || '', emergencyPhone: e.emergencyPhone || '', emergencyRelation: e.emergencyRelation || '',
      })
    }
  }, [data])

  const handlePhotoUpload = useCallback(async (file: File) => {
    if (!data) return
    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!['jpg', 'jpeg', 'png', 'webp'].includes(ext || '')) return
    if (file.size > 5 * 1024 * 1024) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('folder', 'images/employees')
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      if (res.ok) {
        const { url } = await res.json()
        setData(prev => prev ? { ...prev, employee: { ...prev.employee, photo: url } } : prev)
      }
    } catch { /* ignore */ }
    setUploading(false)
  }, [data])

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!data) return
    setEditSaving(true); setEditMsg(null)
    try {
      const res = await fetch(`/api/employee/portal/${token}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      })
      if (res.ok) {
        const updated = await res.json()
        if (updated.employee) {
          setData(prev => prev ? { ...prev, employee: { ...prev.employee, ...updated.employee } } : prev)
        }
        setEditMsg({ ok: true, text: 'تم حفظ البيانات بنجاح ✓' })
      } else {
        setEditMsg({ ok: false, text: 'حدث خطأ في الحفظ' })
      }
    } catch {
      setEditMsg({ ok: false, text: 'تعذّر الاتصال بالخادم' })
    }
    setEditSaving(false)
  }

  if (loading) return (
    <div className="min-h-screen bg-[#0E0E18] flex items-center justify-center" dir="rtl">
      <div className="text-center">
        <div className="w-16 h-16 rounded-2xl bg-[var(--bsmc-gold)]/20 flex items-center justify-center mx-auto mb-4 animate-pulse">
          <span className="text-3xl">👤</span>
        </div>
        <p className="text-white/50">جاري التحميل...</p>
      </div>
    </div>
  )

  if (error || !data) return (
    <div className="min-h-screen bg-[#0E0E18] flex items-center justify-center" dir="rtl">
      <div className="text-center max-w-sm px-6">
        <p className="text-5xl mb-4">🔒</p>
        <h1 className="text-white font-bold text-xl mb-2">تعذّر الوصول</h1>
        <p className="text-white/45 text-sm">{error || 'الرابط غير صحيح أو منتهي الصلاحية'}</p>
      </div>
    </div>
  )

  const { employee: emp, latestPayroll: lp, leaves, leaveBalance: lb, attendance, attStats, performance, yearsOfService, nextAnniversaryDays } = data

  const loadRequests = async () => {
    const res = await fetch(`/api/employee/portal/requests?token=${token}`)
    if (res.ok) setRequests(await res.json())
  }

  const submitRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reqForm.details.trim()) return
    setReqSubmitting(true); setReqMsg(null)
    try {
      const r = await fetch('/api/employee/portal/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, ...reqForm }),
      })
      if (r.ok) {
        setReqMsg({ ok: true, text: 'تم إرسال طلبك بنجاح وسيتم مراجعته من قبل الإدارة' })
        setReqForm({ type: 'leave', details: '' })
        loadRequests()
      } else {
        setReqMsg({ ok: false, text: 'حدث خطأ أثناء إرسال الطلب' })
      }
    } catch {
      setReqMsg({ ok: false, text: 'تعذّر الاتصال بالخادم' })
    }
    setReqSubmitting(false)
  }

  const TABS = [
    { id: 'overview',    label: 'نظرة عامة',   icon: '🏠' },
    { id: 'salary',      label: 'الراتب',       icon: '💰' },
    { id: 'leaves',      label: 'الإجازات',     icon: '🌴' },
    { id: 'attendance',  label: 'الحضور',       icon: '📅' },
    { id: 'performance', label: 'تقييم الأداء', icon: '⭐' },
    { id: 'requests',    label: 'طلباتي',        icon: '📝' },
    { id: 'settings',    label: 'بياناتي',        icon: '⚙️' },
  ] as const

  return (
    <div className="min-h-screen bg-[#0E0E18]" dir="rtl">
      {/* Top banner */}
      <div className="bg-gradient-to-l from-[var(--bsmc-gold)]/30 via-[#0E0E18] to-[#0E0E18] border-b border-white/[0.06]">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[var(--bsmc-gold)] flex items-center justify-center">
            <span className="text-black font-black text-sm">B</span>
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-none">BSMC</p>
            <p className="text-white/35 text-[10px]">بوابة الموظف</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Profile card */}
        <div className="bg-gradient-to-l from-[var(--bsmc-gold)]/10 to-white/[0.02] border border-[var(--bsmc-gold)]/20 rounded-3xl p-6">
          <div className="flex flex-wrap items-start gap-5">
            {/* Avatar — clickable for upload */}
            <div className="relative group cursor-pointer shrink-0" onClick={() => fileInputRef.current?.click()}>
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--bsmc-gold)]/60 to-[var(--bsmc-gold)]/20 border border-[var(--bsmc-gold)]/30 flex items-center justify-center text-3xl font-black text-white overflow-hidden">
                {emp.photo
                  ? <img src={emp.photo} alt={emp.name} className="w-20 h-20 rounded-2xl object-cover" />
                  : emp.name?.[0]}
              </div>
              <div className="absolute inset-0 rounded-2xl bg-white/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                {uploading ? <span className="text-white/80 text-xs animate-pulse">⏳</span> : <span className="text-white/80 text-lg">📷</span>}
              </div>
              <input ref={fileInputRef} type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden"
                onChange={e => { if (e.target.files?.[0]) handlePhotoUpload(e.target.files[0]) }} />
            </div>
            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-white text-2xl font-black">{emp.name}</p>
              {emp.nameEn && <p className="text-white/40 text-sm mt-0.5">{emp.nameEn}</p>}
              <p className="text-[var(--bsmc-gold)] font-medium mt-1">{emp.jobTitle}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                <span className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-1 text-white/60 text-xs">{emp.department}</span>
                <span className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-1 text-white/60 text-xs">{emp.workLocation}</span>
                <span className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-1 text-white/60 text-xs font-mono">{emp.empId}</span>
                <span className={`rounded-xl px-3 py-1 text-xs font-medium border ${emp.status === 'active' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/10 text-white/40'}`}>
                  {emp.status === 'active' ? '● نشط' : emp.status === 'on_leave' ? '○ في إجازة' : emp.status}
                </span>
              </div>
            </div>
            {/* Years badge */}
            <div className="text-center shrink-0">
              <p className="text-[var(--bsmc-gold)] font-black text-4xl leading-none">{yearsOfService}</p>
              <p className="text-white/40 text-xs mt-1">سنوات الخدمة</p>
              {nextAnniversaryDays <= 30 && (
                <p className="text-amber-400 text-[10px] mt-1">🎂 {nextAnniversaryDays} يوم للذكرى السنوية</p>
              )}
            </div>
          </div>

          {/* Quick info row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5 pt-5 border-t border-white/[0.06]">
            {[
              { label: 'تاريخ التعيين', value: emp.hireDate || '—' },
              { label: 'نوع العقد', value: CONTRACT_MAP[emp.contractType] || emp.contractType },
              { label: 'المشرف المباشر', value: emp.directManager || '—' },
              { label: 'البريد الإلكتروني', value: emp.email || '—' },
            ].map(row => (
              <div key={row.label}>
                <p className="text-white/30 text-[10px] font-mono uppercase mb-0.5">{row.label}</p>
                <p className="text-white/70 text-sm truncate">{row.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex overflow-x-auto gap-1 bg-white/[0.03] border border-white/[0.08] rounded-2xl p-1">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`flex-1 min-w-fit px-4 py-2.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${activeTab === t.id ? 'bg-[var(--bsmc-gold)] text-black font-bold' : 'text-white/45 hover:text-white'}`}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW TAB ─────────────────────────────────── */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <StatCard label="الراتب الإجمالي الشهري" value={`${SAR(emp.grossSalary)} ر.س`} color="text-[var(--bsmc-gold)]" />
              <StatCard label="إجازة سنوية متبقية" value={lb.annualRemaining} sub={`من أصل ${lb.annualTotal} يوم`} color="text-emerald-400" />
              <StatCard label="حضور هذا الشهر" value={attStats.present} sub={`${attStats.late} تأخر · ${attStats.absent} غياب`} color="text-blue-400" />
              <StatCard label="آخر تقييم أداء" value={performance[0] ? `${performance[0].overallRating.toFixed(1)}/5` : '—'} sub={performance[0]?.period} color={performance[0] ? ratingColor(performance[0].overallRating) : 'text-white/30'} />
            </div>

            {/* Salary preview */}
            {lp && (
              <Section title="آخر راتب مستلم" icon="💳">
                <div className="flex flex-wrap justify-between items-start gap-6">
                  <div className="space-y-2 flex-1 min-w-[220px]">
                    {[
                      { l: 'الراتب الأساسي', v: lp.basicSalary, c: 'text-white' },
                      { l: 'إجمالي البدلات', v: (lp.housingAllowance||0)+(lp.transportAllowance||0)+(lp.foodAllowance||0)+(lp.phoneAllowance||0)+(lp.otherAllowances||0), c: 'text-white/70' },
                      { l: 'مكافأة', v: lp.bonus, c: 'text-emerald-400' },
                      { l: 'الخصومات', v: -((lp.deductionAbsence||0)+(lp.deductionLate||0)+(lp.deductionAdvance||0)+(lp.deductionOther||0)), c: 'text-red-400' },
                    ].map(row => row.v !== 0 && (
                      <div key={row.l} className="flex justify-between">
                        <span className="text-white/45 text-sm">{row.l}</span>
                        <span className={`${row.c} font-mono text-sm`}>{row.v < 0 ? `-${SAR(-row.v)}` : SAR(row.v)} ر.س</span>
                      </div>
                    ))}
                    <div className="flex justify-between pt-3 border-t border-white/[0.08]">
                      <span className="text-white font-bold">صافي الراتب</span>
                      <span className="text-[var(--bsmc-gold)] font-black text-xl font-mono">{SAR(lp.netSalary)} ر.س</span>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-white/30 text-xs mb-1">{lp.month}</p>
                    <span className={`text-xs font-medium border px-3 py-1 rounded-full ${lp.status === 'paid' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : lp.status === 'confirmed' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' : 'bg-amber-500/10 border-amber-500/20 text-amber-400'}`}>
                      {lp.status === 'paid' ? '✓ تم الدفع' : lp.status === 'confirmed' ? 'مؤكد' : 'قيد المعالجة'}
                    </span>
                    {lp.paidAt && <p className="text-white/25 text-[10px] mt-1">{lp.paidAt}</p>}
                  </div>
                </div>
              </Section>
            )}

            {/* Leave balance */}
            <Section title="رصيد الإجازات" icon="🌴">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-white/60 text-sm">إجازة سنوية</span>
                    <span className="text-sm"><span className="text-emerald-400 font-bold">{lb.annualRemaining}</span> <span className="text-white/35">/ {lb.annualTotal} يوم متبقية</span></span>
                  </div>
                  <ProgressBar used={lb.annualUsed} total={lb.annualTotal} color="#10b981" />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-white/60 text-sm">إجازة مرضية</span>
                    <span className="text-sm"><span className="text-amber-400 font-bold">{lb.sickRemaining}</span> <span className="text-white/35">/ {lb.sickTotal} يوم متبقية</span></span>
                  </div>
                  <ProgressBar used={lb.sickUsed} total={lb.sickTotal} color="#f59e0b" />
                </div>
              </div>
            </Section>

            {/* Performance latest */}
            {performance.length > 0 && (
              <Section title="آخر تقييم أداء" icon="⭐">
                <div className="flex flex-wrap gap-4 items-start">
                  <div className="text-center shrink-0">
                    <p className={`text-5xl font-black ${ratingColor(performance[0].overallRating)}`}>{performance[0].overallRating.toFixed(1)}</p>
                    <Stars r={performance[0].overallRating} />
                    <p className="text-white/30 text-xs mt-1">{performance[0].period}</p>
                  </div>
                  <div className="flex-1 min-w-[200px] space-y-2">
                    {[
                      { l: 'جودة العمل',    v: performance[0].workQuality },
                      { l: 'الالتزام',       v: performance[0].punctuality },
                      { l: 'العمل الجماعي', v: performance[0].teamwork },
                      { l: 'التواصل',        v: performance[0].communication },
                      { l: 'المبادرة',       v: performance[0].initiative },
                    ].map(row => (
                      <div key={row.l} className="flex items-center gap-3">
                        <span className="text-white/40 text-xs w-24 shrink-0">{row.l}</span>
                        <div className="flex-1 h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${(row.v / 5) * 100}%`, background: row.v >= 4 ? '#10b981' : row.v >= 3 ? 'var(--bsmc-gold)' : '#f59e0b' }} />
                        </div>
                        <span className="text-white/50 text-xs w-4">{row.v}</span>
                      </div>
                    ))}
                  </div>
                  {performance[0].goals && (
                    <div className="bg-[var(--bsmc-gold)]/5 border border-[var(--bsmc-gold)]/15 rounded-xl p-4 w-full">
                      <p className="text-[var(--bsmc-gold)]/60 text-[10px] font-mono mb-1">الأهداف القادمة</p>
                      <p className="text-white/65 text-sm">{performance[0].goals}</p>
                    </div>
                  )}
                </div>
              </Section>
            )}
          </div>
        )}

        {/* ── SALARY TAB ───────────────────────────────────── */}
        {activeTab === 'salary' && (
          <div className="space-y-4">
            {/* Salary breakdown */}
            <Section title="تفاصيل الراتب الشهري" icon="💰">
              <div className="space-y-3">
                {[
                  { label: 'الراتب الأساسي', value: emp.basicSalary, color: 'text-white', big: false },
                  { label: 'بدل السكن', value: emp.housingAllowance, color: 'text-white/70', big: false },
                  { label: 'بدل النقل', value: emp.transportAllowance, color: 'text-white/70', big: false },
                  { label: 'بدل الطعام', value: emp.foodAllowance, color: 'text-white/70', big: false },
                  { label: 'بدل الهاتف', value: emp.phoneAllowance, color: 'text-white/70', big: false },
                  { label: 'بدلات أخرى', value: emp.otherAllowances, color: 'text-white/70', big: false },
                ].filter(r => r.value > 0).map(row => (
                  <div key={row.label} className="flex justify-between items-center py-2 border-b border-white/[0.05]">
                    <span className="text-white/55 text-sm">{row.label}</span>
                    <span className={`${row.color} font-mono text-sm`}>{SAR(row.value)} <span className="text-white/30 text-xs">ر.س</span></span>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-2">
                  <span className="text-white font-bold">الإجمالي الشهري</span>
                  <span className="text-[var(--bsmc-gold)] font-black text-2xl font-mono">{SAR(emp.grossSalary)} <span className="text-sm font-medium">ر.س</span></span>
                </div>
              </div>
              {(emp.bankName || emp.ibanMasked) && (
                <div className="mt-5 pt-5 border-t border-white/[0.06] grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-white/30 text-[10px] font-mono uppercase mb-1">البنك</p>
                    <p className="text-white/70 text-sm">{emp.bankName || '—'}</p>
                  </div>
                  <div>
                    <p className="text-white/30 text-[10px] font-mono uppercase mb-1">رقم الحساب</p>
                    <p className="text-white/70 text-sm font-mono">{emp.ibanMasked || '—'}</p>
                  </div>
                </div>
              )}
            </Section>

            {/* Payroll history */}
            <Section title="سجل الرواتب" icon="📋">
              {data.latestPayroll === null && <p className="text-white/30 text-center py-4">لا يوجد سجل رواتب بعد</p>}
              <div className="space-y-2">
                {/* We only get latestPayroll; to show history we'd need all — for now show what we have */}
                {lp && (
                  <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-white font-bold">{lp.month}</p>
                      <span className={`text-xs font-medium border px-2.5 py-0.5 rounded-full ${lp.status === 'paid' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : lp.status === 'confirmed' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' : 'bg-amber-500/10 border-amber-500/20 text-amber-400'}`}>
                        {lp.status === 'paid' ? '✓ تم الصرف' : lp.status === 'confirmed' ? 'مؤكد' : 'قيد المعالجة'}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <p className="text-white/35 text-[10px]">إجمالي المستحقات</p>
                        <p className="text-white/80 font-mono font-bold">{SAR(lp.grossSalary)}</p>
                      </div>
                      <div>
                        <p className="text-white/35 text-[10px]">الاستقطاعات</p>
                        <p className="text-red-400 font-mono font-bold">{SAR((lp.deductionAbsence||0)+(lp.deductionLate||0)+(lp.deductionAdvance||0)+(lp.deductionOther||0))}</p>
                      </div>
                      <div>
                        <p className="text-white/35 text-[10px]">صافي الراتب</p>
                        <p className="text-[var(--bsmc-gold)] font-mono font-black text-lg">{SAR(lp.netSalary)}</p>
                      </div>
                    </div>
                    {(lp.bonus > 0 || lp.overtimePay > 0) && (
                      <div className="flex gap-3 mt-3 pt-3 border-t border-white/[0.06]">
                        {lp.bonus > 0 && <span className="text-emerald-400 text-xs">✓ مكافأة: {SAR(lp.bonus)} ر.س</span>}
                        {lp.overtimePay > 0 && <span className="text-blue-400 text-xs">⏱ إضافي: {SAR(lp.overtimePay)} ر.س</span>}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Section>
          </div>
        )}

        {/* ── LEAVES TAB ───────────────────────────────────── */}
        {activeTab === 'leaves' && (
          <div className="space-y-4">
            {/* Balance cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-emerald-500/5 border border-emerald-500/15 rounded-2xl p-5 text-center">
                <p className="text-emerald-400/70 text-xs mb-2">الإجازة السنوية المتبقية</p>
                <p className="text-emerald-400 font-black text-4xl">{lb.annualRemaining}</p>
                <p className="text-white/30 text-xs mt-1">يوم من أصل {lb.annualTotal}</p>
                <ProgressBar used={lb.annualUsed} total={lb.annualTotal} color="#10b981" />
              </div>
              <div className="bg-amber-500/5 border border-amber-500/15 rounded-2xl p-5 text-center">
                <p className="text-amber-400/70 text-xs mb-2">الإجازة المرضية المتبقية</p>
                <p className="text-amber-400 font-black text-4xl">{lb.sickRemaining}</p>
                <p className="text-white/30 text-xs mt-1">يوم من أصل {lb.sickTotal}</p>
                <ProgressBar used={lb.sickUsed} total={lb.sickTotal} color="#f59e0b" />
              </div>
            </div>

            {/* Leaves list */}
            <Section title="سجل الإجازات" icon="📆">
              {leaves.length === 0 ? (
                <p className="text-white/30 text-center py-6">لا يوجد طلبات إجازة</p>
              ) : (
                <div className="space-y-2">
                  {leaves.map(l => {
                    const lt = LEAVE_TYPE[l.type] || { label: l.type, color: 'text-white/50' }
                    const st = LEAVE_STATUS[l.status] || { label: l.status, color: 'text-white/50', border: 'border-white/10', bg: 'bg-white/5' }
                    return (
                      <div key={l.id} className={`${st.bg} border ${st.border} rounded-xl p-4 flex items-start justify-between gap-3`}>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`${lt.color} text-xs font-medium`}>{lt.label}</span>
                            <span className="text-white/20">·</span>
                            <span className="text-[var(--bsmc-gold)] font-bold text-sm">{l.days} يوم</span>
                          </div>
                          <p className="text-white/55 text-xs">{l.startDate} ← {l.endDate}</p>
                          {l.reason && <p className="text-white/35 text-xs mt-1 italic">"{l.reason}"</p>}
                        </div>
                        <span className={`${st.color} text-[10px] font-medium shrink-0 border ${st.border} px-2 py-0.5 rounded-full`}>{st.label}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </Section>
          </div>
        )}

        {/* ── ATTENDANCE TAB ───────────────────────────────── */}
        {activeTab === 'attendance' && (
          <div className="space-y-4">
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <StatCard label="حضور هذا الشهر" value={attStats.present} color="text-emerald-400" />
              <StatCard label="غياب" value={attStats.absent} color="text-red-400" />
              <StatCard label="تأخر" value={attStats.late} color="text-amber-400" />
              <StatCard label="ساعات إضافية" value={attStats.overtime} color="text-blue-400" />
            </div>

            {/* Attendance log */}
            <Section title="سجل الحضور الأخير" icon="📋">
              {attendance.length === 0 ? (
                <p className="text-white/30 text-center py-6">لا يوجد سجل حضور</p>
              ) : (
                <div className="space-y-1.5">
                  {attendance.slice(0, 30).map(a => {
                    const st = ATT_STATUS[a.status] || { label: a.status, dot: 'bg-white/30' }
                    return (
                      <div key={a.id} className="flex items-center gap-3 py-2 border-b border-white/[0.04]">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${st.dot}`} />
                        <span className="text-white/50 text-xs font-mono w-24 shrink-0">{a.date}</span>
                        <span className="text-white/65 text-xs flex-1">{st.label}</span>
                        {a.checkIn && (
                          <span className="text-white/35 text-xs font-mono">{a.checkIn}{a.checkOut ? ` — ${a.checkOut}` : ''}</span>
                        )}
                        {a.lateMinutes > 0 && <span className="text-amber-400/70 text-[10px]">+{a.lateMinutes}د</span>}
                        {a.overtimeHours > 0 && <span className="text-blue-400/70 text-[10px]">{a.overtimeHours}س إضافي</span>}
                      </div>
                    )
                  })}
                </div>
              )}
            </Section>
          </div>
        )}

        {/* ── PERFORMANCE TAB ──────────────────────────────── */}
        {activeTab === 'performance' && (
          <div className="space-y-4">
            {performance.length === 0 ? (
              <div className="text-center py-16 text-white/30">
                <p className="text-4xl mb-3">⭐</p>
                <p>لا يوجد تقييمات أداء بعد</p>
              </div>
            ) : (
              performance.map(rev => (
                <Section key={rev.id} title={`تقييم الفترة: ${rev.period}`} icon="📊">
                  <div className="flex flex-wrap gap-6 items-start">
                    <div className="text-center shrink-0">
                      <p className={`text-5xl font-black ${ratingColor(rev.overallRating)}`}>{rev.overallRating.toFixed(1)}</p>
                      <Stars r={rev.overallRating} />
                      <p className={`text-sm font-bold mt-1 ${ratingColor(rev.overallRating)}`}>
                        {rev.overallRating >= 4.5 ? 'ممتاز' : rev.overallRating >= 3.5 ? 'جيد جداً' : rev.overallRating >= 2.5 ? 'جيد' : rev.overallRating >= 1.5 ? 'مقبول' : 'يحتاج تحسين'}
                      </p>
                      <p className="text-white/25 text-[10px] mt-1">{rev.reviewDate}</p>
                      {rev.reviewerName && <p className="text-white/25 text-[10px]">بواسطة: {rev.reviewerName}</p>}
                    </div>
                    <div className="flex-1 min-w-[200px] space-y-3">
                      {[
                        { label: 'جودة العمل', value: rev.workQuality },
                        { label: 'الالتزام بالمواعيد', value: rev.punctuality },
                        { label: 'العمل الجماعي', value: rev.teamwork },
                        { label: 'مهارات التواصل', value: rev.communication },
                        { label: 'روح المبادرة', value: rev.initiative },
                      ].map(row => (
                        <div key={row.label}>
                          <div className="flex justify-between mb-1">
                            <span className="text-white/50 text-xs">{row.label}</span>
                            <div className="flex items-center gap-1.5">
                              <Stars r={row.value} />
                              <span className={`text-xs font-bold ${ratingColor(row.value)}`}>{row.value}/5</span>
                            </div>
                          </div>
                          <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                            <div className="h-full rounded-full transition-all" style={{ width: `${(row.value / 5) * 100}%`, background: row.value >= 4 ? '#10b981' : row.value >= 3 ? 'var(--bsmc-gold)' : '#f59e0b' }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {rev.comments && (
                    <div className="mt-5 pt-5 border-t border-white/[0.06]">
                      <p className="text-white/30 text-[10px] font-mono uppercase mb-2">ملاحظات المُقيِّم</p>
                      <p className="text-white/65 text-sm leading-relaxed">{rev.comments}</p>
                    </div>
                  )}
                  {rev.goals && (
                    <div className="mt-4 bg-[var(--bsmc-gold)]/5 border border-[var(--bsmc-gold)]/15 rounded-xl p-4">
                      <p className="text-[var(--bsmc-gold)]/60 text-[10px] font-mono uppercase mb-2">أهداف الفترة القادمة</p>
                      <p className="text-white/65 text-sm leading-relaxed">{rev.goals}</p>
                    </div>
                  )}
                </Section>
              ))
            )}
          </div>
        )}

        {/* Requests Tab */}
        {activeTab === 'requests' && (
          <div className="space-y-4" onClick={requests.length === 0 ? loadRequests : undefined}>
            <Section title="تقديم طلب جديد" icon="📝">
              <form onSubmit={submitRequest} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-white/40 text-xs font-mono uppercase tracking-wider">نوع الطلب</label>
                  <select value={reqForm.type} onChange={e => setReqForm(p => ({ ...p, type: e.target.value }))}
                    className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none w-full cursor-pointer">
                    <option value="leave">طلب إجازة</option>
                    <option value="loan">طلب سلفة</option>
                    <option value="certificate">شهادة راتب / خبرة</option>
                    <option value="complaint">شكوى أو ملاحظة</option>
                    <option value="other">طلب آخر</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-white/40 text-xs font-mono uppercase tracking-wider">تفاصيل الطلب *</label>
                  <textarea required value={reqForm.details} onChange={e => setReqForm(p => ({ ...p, details: e.target.value }))}
                    className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none w-full h-28 resize-none placeholder-white/20"
                    placeholder="اكتب تفاصيل طلبك هنا..." />
                </div>
                {reqMsg && (
                  <div className={`border rounded-xl p-3 text-sm ${reqMsg.ok ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                    {reqMsg.text}
                  </div>
                )}
                <button type="submit" disabled={reqSubmitting}
                  className="w-full bg-[var(--bsmc-gold)] text-black font-bold rounded-xl py-3 text-sm hover:bg-[#7ABFB9] transition-colors disabled:opacity-50">
                  {reqSubmitting ? 'جار الإرسال...' : 'إرسال الطلب'}
                </button>
              </form>
            </Section>

            <Section title="طلباتي السابقة" icon="📋">
              <button onClick={loadRequests} className="text-[var(--bsmc-gold)] text-xs mb-4 underline">تحديث القائمة</button>
              {requests.length === 0 ? (
                <p className="text-white/30 text-sm text-center py-6">لا يوجد طلبات سابقة</p>
              ) : (
                <div className="space-y-2">
                  {[...requests].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(r => {
                    const TYPE_LABELS: Record<string, string> = { leave: 'إجازة', loan: 'سلفة', certificate: 'شهادة', complaint: 'شكوى', other: 'آخر' }
                    const ST_CFG: Record<string, { label: string; color: string }> = {
                      pending:  { label: 'قيد المراجعة', color: 'text-amber-400' },
                      approved: { label: 'موافق',        color: 'text-emerald-400' },
                      rejected: { label: 'مرفوض',        color: 'text-red-400' },
                    }
                    const st = ST_CFG[r.status] || ST_CFG.pending
                    return (
                      <div key={r.id} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-white/60 text-xs font-medium">{TYPE_LABELS[r.type] || r.type}</span>
                          <span className={`text-[10px] font-bold ${st.color}`}>{st.label}</span>
                        </div>
                        <p className="text-white/50 text-xs leading-relaxed">{r.details}</p>
                        <p className="text-white/25 text-[10px] mt-2">{new Date(r.createdAt).toLocaleDateString('ar-SA')}</p>
                      </div>
                    )
                  })}
                </div>
              )}
            </Section>
          </div>
        )}

        {/* ── SETTINGS TAB ─────────────────────────────────── */}
        {activeTab === 'settings' && (
          <div className="space-y-4">
            {/* Photo upload section */}
            <Section title="الصورة الشخصية" icon="📷">
              <div className="flex items-center gap-5">
                <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[var(--bsmc-gold)]/60 to-[var(--bsmc-gold)]/20 border-2 border-[var(--bsmc-gold)]/40 flex items-center justify-center text-4xl font-black text-white overflow-hidden">
                    {emp.photo
                      ? <img src={emp.photo} alt={emp.name} className="w-24 h-24 rounded-2xl object-cover" />
                      : emp.name?.[0]}
                  </div>
                  <div className="absolute inset-0 rounded-2xl bg-white/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    {uploading ? <span className="animate-pulse text-white">⏳</span> : <span className="text-white text-lg">📷</span>}
                  </div>
                </div>
                <div>
                  <p className="text-white/70 text-sm font-medium">اضغط على الصورة لتغييرها</p>
                  <p className="text-white/30 text-xs mt-1">JPG, PNG أو WebP — حد أقصى 5MB</p>
                </div>
              </div>
            </Section>

            {/* Editable fields */}
            <Section title="البيانات الشخصية" icon="✏️">
              <form onSubmit={saveProfile} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-white/40 text-xs font-mono uppercase tracking-wider">رقم الجوال</label>
                    <input type="tel" value={editForm.phone} onChange={e => setEditForm(p => ({ ...p, phone: e.target.value }))}
                      className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none w-full focus:border-[var(--bsmc-gold)]/50 transition-colors" dir="ltr" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-white/40 text-xs font-mono uppercase tracking-wider">البريد الإلكتروني</label>
                    <input type="email" value={editForm.email} onChange={e => setEditForm(p => ({ ...p, email: e.target.value }))}
                      className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none w-full focus:border-[var(--bsmc-gold)]/50 transition-colors" dir="ltr" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-white/40 text-xs font-mono uppercase tracking-wider">العنوان</label>
                  <input type="text" value={editForm.address} onChange={e => setEditForm(p => ({ ...p, address: e.target.value }))}
                    className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none w-full focus:border-[var(--bsmc-gold)]/50 transition-colors" />
                </div>

                <div className="pt-4 border-t border-white/[0.06]">
                  <p className="text-white/50 text-xs font-bold mb-3">🚨 جهات الاتصال الطارئة</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-white/40 text-xs font-mono uppercase tracking-wider">الاسم</label>
                      <input type="text" value={editForm.emergencyName} onChange={e => setEditForm(p => ({ ...p, emergencyName: e.target.value }))}
                        className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none w-full focus:border-[var(--bsmc-gold)]/50 transition-colors" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-white/40 text-xs font-mono uppercase tracking-wider">رقم الهاتف</label>
                      <input type="tel" value={editForm.emergencyPhone} onChange={e => setEditForm(p => ({ ...p, emergencyPhone: e.target.value }))}
                        className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none w-full focus:border-[var(--bsmc-gold)]/50 transition-colors" dir="ltr" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-white/40 text-xs font-mono uppercase tracking-wider">صلة القرابة</label>
                      <input type="text" value={editForm.emergencyRelation} onChange={e => setEditForm(p => ({ ...p, emergencyRelation: e.target.value }))}
                        className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none w-full focus:border-[var(--bsmc-gold)]/50 transition-colors" />
                    </div>
                  </div>
                </div>

                {editMsg && (
                  <div className={`border rounded-xl p-3 text-sm ${editMsg.ok ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                    {editMsg.text}
                  </div>
                )}
                <button type="submit" disabled={editSaving}
                  className="w-full bg-[var(--bsmc-gold)] text-black font-bold rounded-xl py-3 text-sm hover:bg-[#7ABFB9] transition-colors disabled:opacity-50">
                  {editSaving ? 'جار الحفظ...' : 'حفظ التغييرات'}
                </button>
              </form>
            </Section>

            {/* Read-only info */}
            <Section title="معلومات لا يمكن تعديلها" icon="🔒">
              <p className="text-white/30 text-xs mb-4">هذه البيانات يتم تعديلها من قبل إدارة الموارد البشرية فقط</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { l: 'الاسم', v: emp.name },
                  { l: 'رقم الموظف', v: emp.empId },
                  { l: 'القسم', v: emp.department },
                  { l: 'المسمى الوظيفي', v: emp.jobTitle },
                  { l: 'تاريخ التعيين', v: emp.hireDate },
                  { l: 'نوع العقد', v: CONTRACT_MAP[emp.contractType] || emp.contractType },
                  { l: 'الجنسية', v: emp.nationality },
                  { l: 'موقع العمل', v: emp.workLocation },
                  { l: 'المشرف المباشر', v: emp.directManager },
                ].map(row => (
                  <div key={row.l}>
                    <p className="text-white/25 text-[10px] font-mono uppercase mb-0.5">{row.l}</p>
                    <p className="text-white/50 text-sm">{row.v || '—'}</p>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        )}

        {/* Footer */}
        <div className="text-center py-4">
          <p className="text-white/20 text-xs">BSMC · بوابة الموظف الخاصة · هذه الصفحة سرية ومخصصة لك فقط</p>
        </div>
      </div>
    </div>
  )
}
