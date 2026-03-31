'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

/* ── Types ──────────────────────────────────────────────── */
type Employee = {
  id: string; empId: string; name: string; nameEn: string; photo: string
  gender: 'male' | 'female'; nationalId: string; birthDate: string
  nationality: string; maritalStatus: 'single' | 'married' | 'divorced' | 'widowed'
  department: string; jobTitle: string; hireDate: string
  contractType: 'full_time' | 'part_time' | 'temporary' | 'contractor' | 'intern'
  contractEndDate: string; workLocation: string; directManager: string
  status: 'active' | 'inactive' | 'on_leave' | 'terminated'
  basicSalary: number; housingAllowance: number; transportAllowance: number
  foodAllowance: number; phoneAllowance: number; otherAllowances: number
  bankName: string; iban: string
  phone: string; email: string; address: string
  emergencyName: string; emergencyPhone: string; emergencyRelation: string
  notes: string; createdAt: string; portalToken?: string
}
type Payroll = { id: string; month: string; employeeId: string; grossSalary: number; netSalary: number; status: string; paidAt: string; basicSalary: number; housingAllowance: number; transportAllowance: number; foodAllowance: number; phoneAllowance: number; otherAllowances: number; bonus: number; overtimePay: number; deductionAbsence: number; deductionLate: number; deductionAdvance: number; deductionOther: number }
type Leave = { id: string; employeeId: string; type: string; startDate: string; endDate: string; days: number; reason: string; status: string; approvedAt: string; createdAt: string }
type Attendance = { id: string; employeeId: string; date: string; checkIn: string; checkOut: string; status: string; lateMinutes: number; overtimeHours: number }
type Performance = { id: string; employeeId: string; period: string; reviewDate: string; reviewerName: string; workQuality: number; punctuality: number; teamwork: number; communication: number; initiative: number; overallRating: number; comments: string; goals: string; status: string }
type Loan = { id: string; employeeId: string; amount: number; reason: string; monthlyDeduction: number; startMonth: string; totalPaid: number; status: string; createdAt: string }
type Warning = { id: string; employeeId: string; type: string; date: string; reason: string; severity: string; status: string }
type Document = { id: string; employeeId: string; title: string; type: string; fileUrl: string; expiryDate: string; createdAt: string }

/* ── Constants ──────────────────────────────────────────── */
const CONTRACT_TYPES: Record<string, string> = { full_time: 'دوام كامل', part_time: 'دوام جزئي', temporary: 'عقد مؤقت', contractor: 'مستقل', intern: 'متدرب' }
const GENDER: Record<string, string> = { male: 'ذكر', female: 'أنثى' }
const MARITAL: Record<string, string> = { single: 'أعزب', married: 'متزوج', divorced: 'مطلق', widowed: 'أرمل' }
const EMP_STATUS: Record<string, { label: string; color: string; bg: string }> = {
  active:     { label: 'نشط',          color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
  inactive:   { label: 'غير نشط',      color: 'text-slate-500',   bg: 'bg-slate-50 border-slate-200' },
  on_leave:   { label: 'في إجازة',     color: 'text-amber-600',   bg: 'bg-amber-50 border-amber-200' },
  terminated: { label: 'منتهية خدمته', color: 'text-red-600',     bg: 'bg-red-50 border-red-200' },
}
const DEPT_COLORS: Record<string, string> = {
  'التقنية': '#3B82F6', 'التسويق': '#8B5CF6', 'المالية': '#10B981',
  'العمليات': '#F59E0B', 'الموارد البشرية': '#EC4899', 'المبيعات': '#63A59F',
  'خدمة العملاء': '#EF4444', 'الإدارة': '#6366F1',
}
const LEAVE_TYPES: Record<string, string> = { annual: 'سنوية', sick: 'مرضية', emergency: 'طارئة', maternity: 'أمومة', paternity: 'أبوة', unpaid: 'بدون أجر', other: 'أخرى' }
const SAR = (v: number) => (v || 0).toLocaleString('ar-SA', { maximumFractionDigits: 0 })

const TABS = [
  { id: 'overview',    label: 'نظرة عامة',   icon: '📋' },
  { id: 'attendance',  label: 'الحضور',      icon: '⏰' },
  { id: 'leaves',      label: 'الإجازات',    icon: '🏖️' },
  { id: 'payroll',     label: 'الرواتب',     icon: '💰' },
  { id: 'performance', label: 'الأداء',      icon: '⭐' },
  { id: 'loans',       label: 'القروض',      icon: '🏦' },
  { id: 'documents',   label: 'المستندات',   icon: '📄' },
  { id: 'warnings',    label: 'الإنذارات',   icon: '⚠️' },
  { id: 'settings',    label: 'الإعدادات',   icon: '⚙️' },
]

/* ── Mini Components ────────────────────────────────────── */
function StatCard({ label, value, sub, color = '#63A59F' }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-4 text-center shadow-sm">
      <p className="text-slate-400 text-xs mb-1">{label}</p>
      <p className="text-2xl font-black" style={{ color }}>{value}</p>
      {sub && <p className="text-slate-400 text-[10px] mt-0.5">{sub}</p>}
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string | number | undefined }) {
  return (
    <div className="flex justify-between items-center py-2.5 border-b border-slate-50 last:border-0">
      <span className="text-slate-400 text-sm">{label}</span>
      <span className="text-slate-700 text-sm font-medium">{value || '—'}</span>
    </div>
  )
}

function ProgressBar({ used, total, color }: { used: number; total: number; color: string }) {
  const pct = total > 0 ? Math.min(100, (used / total) * 100) : 0
  return (
    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}

function Stars({ r }: { r: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < Math.round(r) ? 'text-amber-400' : 'text-slate-200'}>★</span>
      ))}
    </div>
  )
}

function Badge({ text, color, bg }: { text: string; color: string; bg: string }) {
  return <span className={cn('text-[11px] font-medium border px-2.5 py-0.5 rounded-full', color, bg)}>{text}</span>
}

/* ── Main Profile Page ──────────────────────────────────── */
export default function EmployeeProfilePage() {
  const params = useParams()
  const router = useRouter()
  const empId = params.id as string

  const [emp, setEmp] = useState<Employee | null>(null)
  const [payroll, setPayroll] = useState<Payroll[]>([])
  const [leaves, setLeaves] = useState<Leave[]>([])
  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [performance, setPerformance] = useState<Performance[]>([])
  const [loans, setLoans] = useState<Loan[]>([])
  const [warnings, setWarnings] = useState<Warning[]>([])
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('overview')
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState<Partial<Employee>>({})
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    try {
      const [empRes, payRes, leaveRes, attRes, perfRes, loanRes, warnRes, docRes] = await Promise.all([
        fetch('/api/admin/data?section=hr_employees'),
        fetch('/api/admin/data?section=hr_payroll'),
        fetch('/api/admin/data?section=hr_leaves'),
        fetch('/api/admin/data?section=hr_attendance'),
        fetch('/api/admin/data?section=hr_performance'),
        fetch('/api/admin/data?section=hr_loans'),
        fetch('/api/admin/data?section=hr_warnings'),
        fetch('/api/admin/data?section=hr_documents'),
      ])
      const [emps, pay, lv, att, perf, ln, wrn, doc] = await Promise.all([
        empRes.ok ? empRes.json() : [], payRes.ok ? payRes.json() : [],
        leaveRes.ok ? leaveRes.json() : [], attRes.ok ? attRes.json() : [],
        perfRes.ok ? perfRes.json() : [], loanRes.ok ? loanRes.json() : [],
        warnRes.ok ? warnRes.json() : [], docRes.ok ? docRes.json() : [],
      ])
      const found = (emps as Employee[]).find(e => e.id === empId)
      if (found) {
        setEmp(found)
        setEditForm(found)
        setPayroll((pay as Payroll[]).filter(p => p.employeeId === empId).sort((a, b) => b.month.localeCompare(a.month)))
        setLeaves((lv as Leave[]).filter(l => l.employeeId === empId).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')))
        setAttendance((att as Attendance[]).filter(a => a.employeeId === empId).sort((a, b) => b.date.localeCompare(a.date)))
        setPerformance((perf as Performance[]).filter(p => p.employeeId === empId).sort((a, b) => b.reviewDate.localeCompare(a.reviewDate)))
        setLoans((ln as Loan[]).filter(l => l.employeeId === empId))
        setWarnings((wrn as Warning[]).filter(w => w.employeeId === empId))
        setDocuments((doc as Document[]).filter(d => d.employeeId === empId))
      }
    } catch { /* ignore */ }
    setLoading(false)
  }, [empId])

  useEffect(() => { load() }, [load])

  const handleSave = async () => {
    if (!emp) return
    setSaving(true)
    try {
      const res = await fetch('/api/admin/data?section=hr_employees')
      if (res.ok) {
        const all = (await res.json()) as Employee[]
        const updated = all.map(e => e.id === emp.id ? { ...e, ...editForm } : e)
        await fetch('/api/admin/data?section=hr_employees', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updated),
        })
        setEmp({ ...emp, ...editForm } as Employee)
        setEditing(false)
      }
    } catch { /* ignore */ }
    setSaving(false)
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-slate-200 border-t-[#63A59F] rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-400 text-sm">جار تحميل البيانات...</p>
      </div>
    </div>
  )

  if (!emp) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <p className="text-4xl mb-3">😟</p>
        <p className="text-slate-500 text-lg font-bold">الموظف غير موجود</p>
        <button onClick={() => router.push('/admin/hr/employees')} className="mt-4 text-[#63A59F] text-sm hover:underline">← العودة للموظفين</button>
      </div>
    </div>
  )

  const color = DEPT_COLORS[emp.department] || '#63A59F'
  const st = EMP_STATUS[emp.status] || EMP_STATUS.active
  const gross = (emp.basicSalary || 0) + (emp.housingAllowance || 0) + (emp.transportAllowance || 0) + (emp.foodAllowance || 0) + (emp.phoneAllowance || 0) + (emp.otherAllowances || 0)
  const yearsOfService = Math.max(0, ((Date.now() - new Date(emp.hireDate).getTime()) / (365.25 * 86400000)))

  /* Leave balances */
  const yr = new Date().getFullYear().toString()
  const usedAnnual = leaves.filter(l => l.type === 'annual' && l.status === 'approved' && l.startDate?.startsWith(yr)).reduce((s, l) => s + (l.days || 0), 0)
  const usedSick = leaves.filter(l => l.type === 'sick' && l.status === 'approved' && l.startDate?.startsWith(yr)).reduce((s, l) => s + (l.days || 0), 0)

  /* Attendance stats this month */
  const curMonth = new Date().toISOString().slice(0, 7)
  const monthAtt = attendance.filter(a => a.date?.startsWith(curMonth))
  const attStats = {
    present: monthAtt.filter(a => a.status === 'present').length,
    absent: monthAtt.filter(a => a.status === 'absent').length,
    late: monthAtt.filter(a => a.status === 'late').length,
    overtime: monthAtt.reduce((s, a) => s + (a.overtimeHours || 0), 0),
  }

  const avgRating = performance.length > 0 ? performance.reduce((s, p) => s + (p.overallRating || 0), 0) / performance.length : 0

  const f = (k: string, v: string | number) => setEditForm(p => ({ ...p, [k]: v }))
  const inputCls = 'w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 text-sm outline-none focus:border-[#63A59F] focus:ring-2 focus:ring-[#63A59F]/10 transition-all'
  const selectCls = 'w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 text-sm outline-none focus:border-[#63A59F]'

  return (
    <div dir="rtl" className="space-y-6 max-w-6xl mx-auto">
      {/* Back button */}
      <button onClick={() => router.push('/admin/hr/employees')} className="text-slate-400 hover:text-[#63A59F] text-sm transition-colors flex items-center gap-1">
        ← العودة لقائمة الموظفين
      </button>

      {/* Profile Header */}
      <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
        <div className="h-32 relative" style={{ background: `linear-gradient(135deg, ${color}40, ${color}15)` }}>
          <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 50%, white)` }} />
        </div>
        <div className="px-8 pb-6 -mt-16 relative">
          <div className="flex flex-col md:flex-row md:items-end gap-5">
            {/* Avatar */}
            <div className="w-28 h-28 rounded-3xl border-4 border-white shadow-lg flex items-center justify-center text-4xl font-black text-white shrink-0"
              style={{ background: `linear-gradient(135deg, ${color}, ${color}CC)` }}>
              {emp.photo ? <img src={emp.photo} alt={emp.name} className="w-full h-full rounded-3xl object-cover" /> : emp.name?.[0] ?? '?'}
            </div>
            {/* Info */}
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-1">
                <h1 className="text-2xl font-black text-slate-800">{emp.name}</h1>
                <Badge text={st.label} color={st.color} bg={st.bg} />
              </div>
              <p className="text-slate-500 text-sm">{emp.jobTitle} · {emp.department}</p>
              <div className="flex flex-wrap gap-4 mt-2 text-xs text-slate-400">
                <span>🆔 {emp.empId}</span>
                <span>📅 منذ {emp.hireDate}</span>
                <span>📍 {emp.workLocation || 'غير محدد'}</span>
                <span>📧 {emp.email || 'غير محدد'}</span>
              </div>
            </div>
            {/* Actions */}
            <div className="flex gap-2">
              <button onClick={() => setEditing(!editing)} className="bg-[#63A59F] text-white font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#579790] transition-colors shadow-sm">
                {editing ? 'إلغاء التعديل' : '✏️ تعديل البيانات'}
              </button>
              {emp.portalToken && (
                <a href={`/employee/${emp.portalToken}`} target="_blank" rel="noopener noreferrer" className="bg-slate-50 border border-slate-200 text-slate-600 px-4 py-2.5 rounded-xl text-sm hover:bg-slate-100 transition-colors">
                  ↗ البورتال
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard label="سنوات الخدمة" value={yearsOfService.toFixed(1)} sub="سنة" color={color} />
        <StatCard label="إجمالي الراتب" value={`${SAR(gross)}`} sub="ر.س / شهر" color="#10B981" />
        <StatCard label="الإجازات المتبقية" value={21 - usedAnnual} sub={`من 21 يوم`} color="#F59E0B" />
        <StatCard label="معدل الأداء" value={avgRating > 0 ? avgRating.toFixed(1) : '—'} sub="من 5.0" color="#8B5CF6" />
        <StatCard label="أيام الحضور" value={attStats.present} sub={`هذا الشهر`} color="#3B82F6" />
      </div>

      {/* Tabs */}
      <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
        <div className="flex overflow-x-auto border-b border-slate-100 px-2">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={cn('px-4 py-3 text-xs font-medium shrink-0 transition-all border-b-2 -mb-[1px] flex items-center gap-1.5',
                tab === t.id ? 'text-[#63A59F] border-[#63A59F] bg-[#63A59F]/5' : 'text-slate-400 border-transparent hover:text-slate-600')}>
              <span>{t.icon}</span> {t.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* ── Overview Tab ─── */}
          {tab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Personal Info */}
              <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">👤 البيانات الشخصية</h3>
                <div className="space-y-0">
                  <InfoRow label="الاسم بالعربي" value={emp.name} />
                  <InfoRow label="الاسم بالإنجليزي" value={emp.nameEn} />
                  <InfoRow label="الجنس" value={GENDER[emp.gender]} />
                  <InfoRow label="تاريخ الميلاد" value={emp.birthDate} />
                  <InfoRow label="الجنسية" value={emp.nationality} />
                  <InfoRow label="الحالة الاجتماعية" value={MARITAL[emp.maritalStatus]} />
                  <InfoRow label="رقم الهوية" value={emp.nationalId} />
                </div>
              </div>
              {/* Job Info */}
              <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">💼 البيانات الوظيفية</h3>
                <div className="space-y-0">
                  <InfoRow label="القسم" value={emp.department} />
                  <InfoRow label="المسمى الوظيفي" value={emp.jobTitle} />
                  <InfoRow label="تاريخ التعيين" value={emp.hireDate} />
                  <InfoRow label="نوع العقد" value={CONTRACT_TYPES[emp.contractType]} />
                  <InfoRow label="انتهاء العقد" value={emp.contractEndDate} />
                  <InfoRow label="موقع العمل" value={emp.workLocation} />
                  <InfoRow label="المشرف المباشر" value={emp.directManager} />
                </div>
              </div>
              {/* Financial */}
              <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">💰 البيانات المالية</h3>
                <div className="space-y-0">
                  <InfoRow label="الراتب الأساسي" value={`${SAR(emp.basicSalary)} ر.س`} />
                  <InfoRow label="بدل السكن" value={`${SAR(emp.housingAllowance)} ر.س`} />
                  <InfoRow label="بدل النقل" value={`${SAR(emp.transportAllowance)} ر.س`} />
                  <InfoRow label="بدل الطعام" value={`${SAR(emp.foodAllowance)} ر.س`} />
                  <InfoRow label="بدل الهاتف" value={`${SAR(emp.phoneAllowance)} ر.س`} />
                  <InfoRow label="بدلات أخرى" value={`${SAR(emp.otherAllowances)} ر.س`} />
                  <div className="flex justify-between items-center py-2.5 bg-[#63A59F]/5 rounded-xl px-3 mt-2">
                    <span className="text-[#63A59F] text-sm font-bold">إجمالي الراتب</span>
                    <span className="text-[#63A59F] text-lg font-black">{SAR(gross)} ر.س</span>
                  </div>
                </div>
              </div>
              {/* Contact & Emergency */}
              <div className="space-y-4">
                <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-5">
                  <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">📞 معلومات التواصل</h3>
                  <InfoRow label="الهاتف" value={emp.phone} />
                  <InfoRow label="البريد الإلكتروني" value={emp.email} />
                  <InfoRow label="العنوان" value={emp.address} />
                  <InfoRow label="البنك" value={emp.bankName} />
                  <InfoRow label="IBAN" value={emp.iban} />
                </div>
                {emp.emergencyName && (
                  <div className="bg-red-50/50 border border-red-100 rounded-2xl p-5">
                    <h3 className="text-sm font-bold text-red-700 mb-4 flex items-center gap-2">🆘 جهة الطوارئ</h3>
                    <InfoRow label="الاسم" value={emp.emergencyName} />
                    <InfoRow label="الهاتف" value={emp.emergencyPhone} />
                    <InfoRow label="صلة القرابة" value={emp.emergencyRelation} />
                  </div>
                )}
                {emp.notes && (
                  <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-5">
                    <h3 className="text-sm font-bold text-blue-700 mb-3">📝 ملاحظات</h3>
                    <p className="text-slate-600 text-sm whitespace-pre-wrap">{emp.notes}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Attendance Tab ─── */}
          {tab === 'attendance' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <StatCard label="حاضر" value={attStats.present} color="#10B981" />
                <StatCard label="غائب" value={attStats.absent} color="#EF4444" />
                <StatCard label="متأخر" value={attStats.late} color="#F59E0B" />
                <StatCard label="ساعات إضافية" value={attStats.overtime.toFixed(1)} color="#3B82F6" />
              </div>
              {attendance.length === 0 ? (
                <div className="text-center py-12 text-slate-400"><p className="text-3xl mb-2">⏰</p><p>لا يوجد سجلات حضور</p></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-slate-100">
                      <th className="text-right text-slate-400 text-xs py-3">التاريخ</th>
                      <th className="text-right text-slate-400 text-xs py-3">الحضور</th>
                      <th className="text-right text-slate-400 text-xs py-3">الانصراف</th>
                      <th className="text-right text-slate-400 text-xs py-3">الحالة</th>
                      <th className="text-right text-slate-400 text-xs py-3">تأخير</th>
                      <th className="text-right text-slate-400 text-xs py-3">إضافي</th>
                    </tr></thead>
                    <tbody>{attendance.slice(0, 30).map(a => {
                      const statusColors: Record<string, string> = { present: 'text-emerald-600 bg-emerald-50', absent: 'text-red-600 bg-red-50', late: 'text-amber-600 bg-amber-50' }
                      const statusLabels: Record<string, string> = { present: 'حاضر', absent: 'غائب', late: 'متأخر', early_leave: 'انصرف مبكراً' }
                      return (
                        <tr key={a.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                          <td className="py-3 text-slate-600 font-mono text-xs">{a.date}</td>
                          <td className="py-3 text-slate-600 text-xs">{a.checkIn || '—'}</td>
                          <td className="py-3 text-slate-600 text-xs">{a.checkOut || '—'}</td>
                          <td className="py-3"><span className={cn('text-[11px] px-2 py-0.5 rounded-full', statusColors[a.status] || 'text-slate-500 bg-slate-50')}>{statusLabels[a.status] || a.status}</span></td>
                          <td className="py-3 text-xs">{a.lateMinutes > 0 ? <span className="text-amber-600">{a.lateMinutes} د</span> : '—'}</td>
                          <td className="py-3 text-xs">{a.overtimeHours > 0 ? <span className="text-blue-600">{a.overtimeHours} س</span> : '—'}</td>
                        </tr>
                      )
                    })}</tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── Leaves Tab ─── */}
          {tab === 'leaves' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-5">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-bold text-emerald-700">إجازة سنوية</span>
                    <span className="text-emerald-600 font-bold">{21 - usedAnnual} / 21 يوم</span>
                  </div>
                  <ProgressBar used={usedAnnual} total={21} color="#10B981" />
                </div>
                <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-5">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-bold text-amber-700">إجازة مرضية</span>
                    <span className="text-amber-600 font-bold">{10 - usedSick} / 10 أيام</span>
                  </div>
                  <ProgressBar used={usedSick} total={10} color="#F59E0B" />
                </div>
              </div>
              {leaves.length === 0 ? (
                <div className="text-center py-12 text-slate-400"><p className="text-3xl mb-2">🏖️</p><p>لا يوجد طلبات إجازة</p></div>
              ) : (
                <div className="space-y-3">
                  {leaves.map(l => {
                    const statusColors: Record<string, { text: string; bg: string }> = {
                      pending: { text: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
                      approved: { text: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
                      rejected: { text: 'text-red-700', bg: 'bg-red-50 border-red-200' },
                    }
                    const statusLabels: Record<string, string> = { pending: 'قيد المراجعة', approved: 'موافق عليها', rejected: 'مرفوضة' }
                    const sc = statusColors[l.status] || statusColors.pending
                    return (
                      <div key={l.id} className="bg-white border border-slate-100 rounded-2xl p-4 flex flex-wrap items-center gap-4">
                        <div className="flex-1 min-w-[200px]">
                          <p className="text-slate-700 font-bold text-sm">{LEAVE_TYPES[l.type] || l.type}</p>
                          <p className="text-slate-400 text-xs mt-0.5">{l.startDate} → {l.endDate} · {l.days} يوم</p>
                          {l.reason && <p className="text-slate-500 text-xs mt-1">"{l.reason}"</p>}
                        </div>
                        <Badge text={statusLabels[l.status] || l.status} color={sc.text} bg={sc.bg} />
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── Payroll Tab ─── */}
          {tab === 'payroll' && (
            <div className="space-y-4">
              {payroll.length === 0 ? (
                <div className="text-center py-12 text-slate-400"><p className="text-3xl mb-2">💰</p><p>لا يوجد كشوف رواتب</p></div>
              ) : payroll.map(p => {
                const totalDeductions = (p.deductionAbsence || 0) + (p.deductionLate || 0) + (p.deductionAdvance || 0) + (p.deductionOther || 0)
                const totalEarnings = (p.basicSalary || 0) + (p.housingAllowance || 0) + (p.transportAllowance || 0) + (p.foodAllowance || 0) + (p.phoneAllowance || 0) + (p.otherAllowances || 0) + (p.bonus || 0) + (p.overtimePay || 0)
                return (
                  <div key={p.id} className="bg-white border border-slate-100 rounded-2xl p-5">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <p className="text-slate-700 font-bold">{p.month}</p>
                        <p className="text-slate-400 text-xs">{p.paidAt ? `صُرف: ${p.paidAt}` : 'لم يُصرف بعد'}</p>
                      </div>
                      <div className="text-left">
                        <p className="text-2xl font-black text-[#63A59F]">{SAR(p.netSalary)} <span className="text-sm">ر.س</span></p>
                        <Badge text={p.status === 'paid' ? 'مدفوع' : 'معلق'} color={p.status === 'paid' ? 'text-emerald-700' : 'text-amber-700'} bg={p.status === 'paid' ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-emerald-50/50 rounded-xl p-3">
                        <p className="text-emerald-600 text-xs font-bold mb-2">المستحقات</p>
                        <div className="space-y-1 text-xs">
                          <div className="flex justify-between"><span className="text-slate-500">أساسي</span><span className="text-slate-700">{SAR(p.basicSalary)}</span></div>
                          <div className="flex justify-between"><span className="text-slate-500">بدلات</span><span className="text-slate-700">{SAR((p.housingAllowance||0)+(p.transportAllowance||0)+(p.foodAllowance||0)+(p.phoneAllowance||0)+(p.otherAllowances||0))}</span></div>
                          {(p.bonus || 0) > 0 && <div className="flex justify-between"><span className="text-slate-500">مكافأة</span><span className="text-emerald-600">{SAR(p.bonus)}</span></div>}
                          {(p.overtimePay || 0) > 0 && <div className="flex justify-between"><span className="text-slate-500">إضافي</span><span className="text-blue-600">{SAR(p.overtimePay)}</span></div>}
                          <div className="flex justify-between font-bold border-t border-emerald-200 pt-1 mt-1"><span>الإجمالي</span><span>{SAR(totalEarnings)}</span></div>
                        </div>
                      </div>
                      <div className="bg-red-50/50 rounded-xl p-3">
                        <p className="text-red-600 text-xs font-bold mb-2">الخصومات</p>
                        <div className="space-y-1 text-xs">
                          {(p.deductionAbsence || 0) > 0 && <div className="flex justify-between"><span className="text-slate-500">غياب</span><span className="text-red-600">{SAR(p.deductionAbsence)}</span></div>}
                          {(p.deductionLate || 0) > 0 && <div className="flex justify-between"><span className="text-slate-500">تأخير</span><span className="text-red-600">{SAR(p.deductionLate)}</span></div>}
                          {(p.deductionAdvance || 0) > 0 && <div className="flex justify-between"><span className="text-slate-500">سلفة</span><span className="text-red-600">{SAR(p.deductionAdvance)}</span></div>}
                          {(p.deductionOther || 0) > 0 && <div className="flex justify-between"><span className="text-slate-500">أخرى</span><span className="text-red-600">{SAR(p.deductionOther)}</span></div>}
                          <div className="flex justify-between font-bold border-t border-red-200 pt-1 mt-1"><span>الإجمالي</span><span>{SAR(totalDeductions)}</span></div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* ── Performance Tab ─── */}
          {tab === 'performance' && (
            <div className="space-y-4">
              {performance.length === 0 ? (
                <div className="text-center py-12 text-slate-400"><p className="text-3xl mb-2">⭐</p><p>لا يوجد تقييمات أداء</p></div>
              ) : performance.map(p => (
                <div key={p.id} className="bg-white border border-slate-100 rounded-2xl p-5">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <p className="text-slate-700 font-bold">{p.period}</p>
                      <p className="text-slate-400 text-xs">بواسطة: {p.reviewerName} · {p.reviewDate}</p>
                    </div>
                    <div className="text-center">
                      <p className={cn('text-3xl font-black', p.overallRating >= 4 ? 'text-emerald-500' : p.overallRating >= 3 ? 'text-amber-500' : 'text-red-500')}>{p.overallRating.toFixed(1)}</p>
                      <Stars r={p.overallRating} />
                    </div>
                  </div>
                  <div className="grid grid-cols-5 gap-3">
                    {[
                      { l: 'جودة العمل', v: p.workQuality },
                      { l: 'الالتزام', v: p.punctuality },
                      { l: 'العمل الجماعي', v: p.teamwork },
                      { l: 'التواصل', v: p.communication },
                      { l: 'المبادرة', v: p.initiative },
                    ].map(item => (
                      <div key={item.l} className="text-center bg-slate-50 rounded-xl p-3">
                        <p className="text-slate-400 text-[10px] mb-1">{item.l}</p>
                        <p className="text-slate-700 font-bold">{item.v?.toFixed(1) || '—'}</p>
                        <ProgressBar used={item.v || 0} total={5} color={item.v >= 4 ? '#10B981' : item.v >= 3 ? '#F59E0B' : '#EF4444'} />
                      </div>
                    ))}
                  </div>
                  {p.comments && <p className="text-slate-500 text-sm mt-4 bg-slate-50 rounded-xl p-3">💬 {p.comments}</p>}
                  {p.goals && <p className="text-blue-600 text-sm mt-2 bg-blue-50 rounded-xl p-3">🎯 {p.goals}</p>}
                </div>
              ))}
            </div>
          )}

          {/* ── Loans Tab ─── */}
          {tab === 'loans' && (
            <div className="space-y-4">
              {loans.length === 0 ? (
                <div className="text-center py-12 text-slate-400"><p className="text-3xl mb-2">🏦</p><p>لا يوجد قروض أو سلف</p></div>
              ) : loans.map(l => (
                <div key={l.id} className="bg-white border border-slate-100 rounded-2xl p-5">
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <p className="text-slate-700 font-bold">{l.reason || 'قرض'}</p>
                      <p className="text-slate-400 text-xs">من: {l.startMonth} · {SAR(l.monthlyDeduction)} ر.س/شهر</p>
                    </div>
                    <div className="text-left">
                      <p className="text-xl font-black text-[#63A59F]">{SAR(l.amount)} ر.س</p>
                      <Badge text={l.status === 'active' ? 'نشط' : l.status === 'paid' ? 'مسدد' : l.status} color={l.status === 'active' ? 'text-amber-700' : 'text-emerald-700'} bg={l.status === 'active' ? 'bg-amber-50 border-amber-200' : 'bg-emerald-50 border-emerald-200'} />
                    </div>
                  </div>
                  <ProgressBar used={l.totalPaid || 0} total={l.amount} color="#63A59F" />
                  <p className="text-slate-400 text-xs mt-1">{SAR(l.totalPaid || 0)} / {SAR(l.amount)} مسدد</p>
                </div>
              ))}
            </div>
          )}

          {/* ── Documents Tab ─── */}
          {tab === 'documents' && (
            <div className="space-y-4">
              {documents.length === 0 ? (
                <div className="text-center py-12 text-slate-400"><p className="text-3xl mb-2">📄</p><p>لا يوجد مستندات</p></div>
              ) : documents.map(d => (
                <div key={d.id} className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-xl">📄</div>
                  <div className="flex-1">
                    <p className="text-slate-700 font-bold text-sm">{d.title}</p>
                    <p className="text-slate-400 text-xs">{d.type} {d.expiryDate ? `· ينتهي: ${d.expiryDate}` : ''}</p>
                  </div>
                  {d.fileUrl && (
                    <a href={d.fileUrl} target="_blank" rel="noopener noreferrer" className="text-[#63A59F] text-xs hover:underline">↓ تحميل</a>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* ── Warnings Tab ─── */}
          {tab === 'warnings' && (
            <div className="space-y-4">
              {warnings.length === 0 ? (
                <div className="text-center py-12 text-slate-400"><p className="text-3xl mb-2">✅</p><p>لا يوجد إنذارات — أحسنت!</p></div>
              ) : warnings.map(w => {
                const sevColors: Record<string, string> = { low: 'bg-amber-50 border-amber-200 text-amber-700', medium: 'bg-orange-50 border-orange-200 text-orange-700', high: 'bg-red-50 border-red-200 text-red-700' }
                const sevLabels: Record<string, string> = { low: 'بسيط', medium: 'متوسط', high: 'شديد' }
                return (
                  <div key={w.id} className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-4">
                    <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-lg">⚠️</div>
                    <div className="flex-1">
                      <p className="text-slate-700 font-bold text-sm">{w.type || 'إنذار'}</p>
                      <p className="text-slate-500 text-xs mt-0.5">{w.reason}</p>
                      <p className="text-slate-400 text-[10px] mt-0.5">{w.date}</p>
                    </div>
                    <Badge text={sevLabels[w.severity] || w.severity} color="" bg={sevColors[w.severity] || 'bg-slate-50 border-slate-200 text-slate-600'} />
                  </div>
                )
              })}
            </div>
          )}

          {/* ── Settings/Edit Tab ─── */}
          {tab === 'settings' && (
            <div className="space-y-6">
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                <p className="text-amber-800 text-sm font-bold">⚙️ تعديل بيانات الموظف</p>
                <p className="text-amber-700 text-xs mt-1">يمكنك تعديل البيانات الشخصية والوظيفية والمالية من هنا</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="text-slate-500 text-xs mb-1 block">الاسم الكامل (عربي)</label><input value={editForm.name || ''} onChange={e => f('name', e.target.value)} className={inputCls} /></div>
                <div><label className="text-slate-500 text-xs mb-1 block">الاسم الكامل (إنجليزي)</label><input value={editForm.nameEn || ''} onChange={e => f('nameEn', e.target.value)} className={inputCls} /></div>
                <div><label className="text-slate-500 text-xs mb-1 block">المسمى الوظيفي</label><input value={editForm.jobTitle || ''} onChange={e => f('jobTitle', e.target.value)} className={inputCls} /></div>
                <div><label className="text-slate-500 text-xs mb-1 block">القسم</label>
                  <select value={editForm.department || ''} onChange={e => f('department', e.target.value)} className={selectCls}>
                    {['التقنية', 'التسويق', 'المالية', 'العمليات', 'الموارد البشرية', 'المبيعات', 'خدمة العملاء', 'الإدارة'].map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div><label className="text-slate-500 text-xs mb-1 block">الهاتف</label><input value={editForm.phone || ''} onChange={e => f('phone', e.target.value)} className={inputCls} /></div>
                <div><label className="text-slate-500 text-xs mb-1 block">البريد الإلكتروني</label><input value={editForm.email || ''} onChange={e => f('email', e.target.value)} className={inputCls} /></div>
                <div><label className="text-slate-500 text-xs mb-1 block">الراتب الأساسي</label><input type="number" value={editForm.basicSalary || 0} onChange={e => f('basicSalary', +e.target.value)} className={inputCls} /></div>
                <div><label className="text-slate-500 text-xs mb-1 block">بدل السكن</label><input type="number" value={editForm.housingAllowance || 0} onChange={e => f('housingAllowance', +e.target.value)} className={inputCls} /></div>
                <div><label className="text-slate-500 text-xs mb-1 block">المشرف المباشر</label><input value={editForm.directManager || ''} onChange={e => f('directManager', e.target.value)} className={inputCls} /></div>
                <div><label className="text-slate-500 text-xs mb-1 block">موقع العمل</label><input value={editForm.workLocation || ''} onChange={e => f('workLocation', e.target.value)} className={inputCls} /></div>
                <div><label className="text-slate-500 text-xs mb-1 block">الحالة</label>
                  <select value={editForm.status || 'active'} onChange={e => f('status', e.target.value)} className={selectCls}>
                    {Object.entries(EMP_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
                <div><label className="text-slate-500 text-xs mb-1 block">رابط الصورة</label><input value={editForm.photo || ''} onChange={e => f('photo', e.target.value)} className={inputCls} placeholder="https://..." /></div>
              </div>
              <button onClick={handleSave} disabled={saving} className="bg-[#63A59F] text-white font-bold px-8 py-3 rounded-xl text-sm hover:bg-[#579790] disabled:opacity-50 transition-colors shadow-sm">
                {saving ? 'جار الحفظ...' : '💾 حفظ التغييرات'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
