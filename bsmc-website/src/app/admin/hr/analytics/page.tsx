'use client'

import { useState, useEffect, useCallback } from 'react'

/* ── Types ──────────────────────────────────────────────── */
type Employee = {
  id: string; name: string; department: string; status: string
  basicSalary: number; housingAllowance: number; transportAllowance: number
  foodAllowance: number; phoneAllowance: number; otherAllowances: number
  hireDate: string; contractType: string; gender: string
}
type Attendance = { employeeId: string; date: string; status: string }
type Leave = { employeeId: string; type: string; status: string; days: number; startDate: string }
type Payroll = { employeeId: string; month: string; grossSalary: number; netSalary: number; status: string }
type Loan = { status: string; amount: number; deductedSoFar: number }
type Warning = { type: string }

const SAR = (v: number) => (v || 0).toLocaleString('ar-SA', { maximumFractionDigits: 0 })
const gross = (e: Employee) => (e.basicSalary || 0) + (e.housingAllowance || 0) + (e.transportAllowance || 0) + (e.foodAllowance || 0) + (e.phoneAllowance || 0) + (e.otherAllowances || 0)

const CONTRACT_LABELS: Record<string, string> = {
  full_time: 'دوام كامل', part_time: 'دوام جزئي',
  temporary: 'مؤقت', contractor: 'مستقل', intern: 'متدرب',
}

function years(date: string) {
  return ((Date.now() - new Date(date).getTime()) / (365.25 * 24 * 3600 * 1000))
}

/* Gratuity calc per Saudi Labor Law */
function gratuity(e: Employee) {
  const y = years(e.hireDate)
  if (y < 2) return 0
  const daily = (e.basicSalary || 0) / 30
  let g = 0
  const first5 = Math.min(y, 5)
  const after5 = Math.max(0, y - 5)
  g += first5 * 15 * daily
  g += after5 * 30 * daily
  return Math.round(g)
}

function Bar({ pct, color = '#63A59F' }: { pct: number; color?: string }) {
  return (
    <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(100, pct)}%`, background: color }} />
    </div>
  )
}

/* ── Main ───────────────────────────────────────────────── */
export default function HRAnalyticsPage() {
  const [employees, setEmployees]     = useState<Employee[]>([])
  const [attendance, setAttendance]   = useState<Attendance[]>([])
  const [leaves, setLeaves]           = useState<Leave[]>([])
  const [payroll, setPayroll]         = useState<Payroll[]>([])
  const [loans, setLoans]             = useState<Loan[]>([])
  const [warnings, setWarnings]       = useState<Warning[]>([])
  const [loading, setLoading]         = useState(true)
  const [activeTab, setActiveTab]     = useState<'overview' | 'salary' | 'attendance' | 'gratuity'>('overview')

  const load = useCallback(async () => {
    const [e, a, l, p, ln, w] = await Promise.all([
      fetch('/api/admin/data?section=hr_employees').then(r => r.ok ? r.json() : []),
      fetch('/api/admin/data?section=hr_attendance').then(r => r.ok ? r.json() : []),
      fetch('/api/admin/data?section=hr_leaves').then(r => r.ok ? r.json() : []),
      fetch('/api/admin/data?section=hr_payroll').then(r => r.ok ? r.json() : []),
      fetch('/api/admin/data?section=hr_loans').then(r => r.ok ? r.json() : []),
      fetch('/api/admin/data?section=hr_warnings').then(r => r.ok ? r.json() : []),
    ])
    setEmployees(e); setAttendance(a); setLeaves(l); setPayroll(p); setLoans(ln); setWarnings(w)
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  if (loading) return <div dir="rtl" className="text-center py-20 text-white/30">جار تحميل التحليلات...</div>

  const active = employees.filter(e => e.status === 'active')
  const totalSalary = active.reduce((a, e) => a + gross(e), 0)
  const avgSalary = active.length ? Math.round(totalSalary / active.length) : 0

  // By department
  const deptMap: Record<string, { count: number; salarySum: number }> = {}
  employees.forEach(e => {
    if (!deptMap[e.department]) deptMap[e.department] = { count: 0, salarySum: 0 }
    deptMap[e.department].count++
    deptMap[e.department].salarySum += gross(e)
  })
  const depts = Object.entries(deptMap).sort((a, b) => b[1].count - a[1].count)
  const maxDeptCount = Math.max(1, ...depts.map(([, d]) => d.count))

  // By contract
  const contractMap: Record<string, number> = {}
  employees.forEach(e => { contractMap[e.contractType] = (contractMap[e.contractType] || 0) + 1 })

  // Attendance this month
  const thisMonth = new Date().toISOString().slice(0, 7)
  const thisMonthAtt = attendance.filter(a => a.date.startsWith(thisMonth))
  const attPresent = thisMonthAtt.filter(a => a.status === 'present').length
  const attAbsent = thisMonthAtt.filter(a => a.status === 'absent').length
  const attLate = thisMonthAtt.filter(a => a.status === 'late').length
  const attTotal = attPresent + attAbsent + attLate || 1

  // Leaves this month
  const pendingLeaves = leaves.filter(l => l.status === 'pending').length
  const approvedThisMonth = leaves.filter(l => l.status === 'approved' && l.startDate?.startsWith(thisMonth)).length

  // Loans
  const activeLoans = loans.filter(l => l.status === 'active')
  const loanBalance = activeLoans.reduce((a, l) => a + (l.amount - (l.deductedSoFar || 0)), 0)

  // Gratuity
  const totalGratuity = employees.filter(e => e.hireDate).reduce((a, e) => a + gratuity(e), 0)

  // Tenure groups
  const tenureGroups = [
    { label: 'أقل من سنة', count: employees.filter(e => e.hireDate && years(e.hireDate) < 1).length },
    { label: '1–3 سنوات',  count: employees.filter(e => e.hireDate && years(e.hireDate) >= 1 && years(e.hireDate) < 3).length },
    { label: '3–5 سنوات',  count: employees.filter(e => e.hireDate && years(e.hireDate) >= 3 && years(e.hireDate) < 5).length },
    { label: 'أكثر من 5',  count: employees.filter(e => e.hireDate && years(e.hireDate) >= 5).length },
  ]
  const maxTenure = Math.max(1, ...tenureGroups.map(g => g.count))

  const TABS = [
    { id: 'overview', label: 'نظرة عامة' },
    { id: 'salary', label: 'الرواتب' },
    { id: 'attendance', label: 'الحضور' },
    { id: 'gratuity', label: 'نهاية الخدمة' },
  ] as const

  return (
    <div dir="rtl" className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">إحصائيات الموارد البشرية</h1>
        <p className="text-white/40 text-sm">تحليلات شاملة لبيانات الموظفين والرواتب والحضور</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { l: 'إجمالي الموظفين', v: employees.length, s: `${active.length} نشط`, c: 'text-white' },
          { l: 'إجمالي الرواتب الشهرية', v: `${SAR(totalSalary)} ر.س`, s: `متوسط: ${SAR(avgSalary)}`, c: 'text-[#63A59F]' },
          { l: 'مكافأة نهاية الخدمة المقدّرة', v: `${SAR(totalGratuity)} ر.س`, s: `${employees.filter(e => gratuity(e) > 0).length} موظف مستحق`, c: 'text-amber-400' },
          { l: 'إجمالي السلف المتبقية', v: `${SAR(loanBalance)} ر.س`, s: `${activeLoans.length} قرض نشط`, c: 'text-red-400' },
        ].map(k => (
          <div key={k.l} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4 text-center">
            <p className="text-white/35 text-[10px] mb-2">{k.l}</p>
            <p className={`font-black text-xl ${k.c}`}>{k.v}</p>
            <p className="text-white/30 text-[10px] mt-1">{k.s}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white/[0.03] border border-white/[0.08] rounded-xl p-1 w-fit">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${activeTab === t.id ? 'bg-[#63A59F] text-black font-bold' : 'text-white/45 hover:text-white'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* By Department */}
          <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-6">
            <h3 className="text-white font-bold mb-4">الموظفون حسب القسم</h3>
            <div className="space-y-3">
              {depts.map(([dept, d]) => (
                <div key={dept}>
                  <div className="flex justify-between mb-1">
                    <span className="text-white/65 text-sm">{dept}</span>
                    <span className="text-white/50 text-xs">{d.count} موظف</span>
                  </div>
                  <Bar pct={(d.count / maxDeptCount) * 100} />
                </div>
              ))}
            </div>
          </div>

          {/* By Contract */}
          <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-6">
            <h3 className="text-white font-bold mb-4">حسب نوع العقد</h3>
            <div className="space-y-3">
              {Object.entries(contractMap).map(([k, count]) => (
                <div key={k}>
                  <div className="flex justify-between mb-1">
                    <span className="text-white/65 text-sm">{CONTRACT_LABELS[k] || k}</span>
                    <span className="text-white/50 text-xs">{count} موظف</span>
                  </div>
                  <Bar pct={(count / Math.max(1, employees.length)) * 100} color="#8B5CF6" />
                </div>
              ))}
            </div>
          </div>

          {/* Status breakdown */}
          <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-6">
            <h3 className="text-white font-bold mb-4">حالة الموظفين</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { l: 'نشط',            v: employees.filter(e => e.status === 'active').length,     c: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
                { l: 'في إجازة',       v: employees.filter(e => e.status === 'on_leave').length,   c: 'text-amber-400',   bg: 'bg-amber-500/10 border-amber-500/20' },
                { l: 'غير نشط',        v: employees.filter(e => e.status === 'inactive').length,   c: 'text-white/40',    bg: 'bg-white/5 border-white/10' },
                { l: 'منتهي الخدمة',   v: employees.filter(e => e.status === 'terminated').length, c: 'text-red-400',     bg: 'bg-red-500/10 border-red-500/20' },
              ].map(s => (
                <div key={s.l} className={`border rounded-xl p-3 text-center ${s.bg}`}>
                  <p className={`font-black text-3xl ${s.c}`}>{s.v}</p>
                  <p className="text-white/40 text-xs mt-1">{s.l}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Warnings this month */}
          <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-6">
            <h3 className="text-white font-bold mb-4">الإنذارات والإجازات</h3>
            <div className="space-y-3">
              {[
                { l: 'إجمالي الإنذارات',       v: warnings.length,      c: 'text-orange-400' },
                { l: 'إنذارات نهائية',          v: warnings.filter((w: { type: string }) => w.type === 'final').length, c: 'text-red-400' },
                { l: 'إجازات قيد الموافقة',    v: pendingLeaves,         c: 'text-amber-400' },
                { l: 'إجازات موافق عليها هذا الشهر', v: approvedThisMonth, c: 'text-emerald-400' },
              ].map(s => (
                <div key={s.l} className="flex justify-between items-center py-2 border-b border-white/[0.04]">
                  <span className="text-white/55 text-sm">{s.l}</span>
                  <span className={`font-bold ${s.c}`}>{s.v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Salary Tab */}
      {activeTab === 'salary' && (
        <div className="space-y-4">
          <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-6">
            <h3 className="text-white font-bold mb-5">الرواتب الإجمالية حسب القسم</h3>
            <div className="space-y-4">
              {depts.map(([dept, d]) => {
                const pct = (d.salarySum / Math.max(1, totalSalary)) * 100
                return (
                  <div key={dept}>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-white/65 text-sm">{dept} ({d.count} موظف)</span>
                      <span className="text-[#63A59F] font-mono font-bold text-sm">{SAR(d.salarySum)} ر.س</span>
                    </div>
                    <Bar pct={pct} />
                  </div>
                )
              })}
            </div>
          </div>

          {/* Salary ranges */}
          <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-6">
            <h3 className="text-white font-bold mb-5">توزيع الرواتب</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { l: 'أقل من 5k',   r: [0, 5000] },
                { l: '5k – 10k',    r: [5000, 10000] },
                { l: '10k – 20k',   r: [10000, 20000] },
                { l: 'أكثر من 20k', r: [20000, Infinity] },
              ].map(b => {
                const count = employees.filter(e => { const g = gross(e); return g >= b.r[0] && g < b.r[1] }).length
                return (
                  <div key={b.l} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 text-center">
                    <p className="text-white/35 text-xs mb-2">{b.l}</p>
                    <p className="text-white font-black text-2xl">{count}</p>
                    <p className="text-white/25 text-[10px] mt-1">موظف</p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Attendance Tab */}
      {activeTab === 'attendance' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { l: 'حضور هذا الشهر', v: attPresent, pct: (attPresent / attTotal) * 100, c: 'text-emerald-400', bar: '#10b981' },
              { l: 'غياب',           v: attAbsent,  pct: (attAbsent / attTotal) * 100,  c: 'text-red-400',    bar: '#ef4444' },
              { l: 'تأخر',           v: attLate,    pct: (attLate / attTotal) * 100,    c: 'text-amber-400',  bar: '#f59e0b' },
              { l: 'صافي الحضور',   v: `${Math.round((attPresent / attTotal) * 100)}%`, pct: (attPresent / attTotal) * 100, c: 'text-[#63A59F]', bar: '#63A59F' },
            ].map(s => (
              <div key={s.l} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4 text-center">
                <p className="text-white/35 text-[10px] mb-2">{s.l}</p>
                <p className={`font-black text-3xl ${s.c}`}>{s.v}</p>
                <div className="mt-3">
                  <Bar pct={s.pct} color={s.bar} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gratuity Tab */}
      {activeTab === 'gratuity' && (
        <div className="space-y-4">
          <div className="bg-amber-500/5 border border-amber-500/15 rounded-xl p-4 text-sm">
            <p className="text-amber-400 font-bold mb-1">📌 معادلة مكافأة نهاية الخدمة — نظام العمل السعودي</p>
            <p className="text-white/55">السنوات 1-5: 15 يوم راتب أساسي / سنة · السنوات 5+: 30 يوم راتب أساسي / سنة · أقل من سنتين: لا يستحق</p>
          </div>

          {/* Tenure breakdown */}
          <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-6">
            <h3 className="text-white font-bold mb-4">توزيع سنوات الخدمة</h3>
            <div className="space-y-3">
              {tenureGroups.map(g => (
                <div key={g.label}>
                  <div className="flex justify-between mb-1">
                    <span className="text-white/65 text-sm">{g.label}</span>
                    <span className="text-white/50 text-xs">{g.count} موظف</span>
                  </div>
                  <Bar pct={(g.count / maxTenure) * 100} color="#f59e0b" />
                </div>
              ))}
            </div>
          </div>

          {/* Per-employee gratuity table */}
          <div className="bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-white/[0.06]">
              <h3 className="text-white font-bold">مكافأة نهاية الخدمة المقدّرة لكل موظف</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    {['الموظف', 'تاريخ التعيين', 'سنوات الخدمة', 'الراتب الأساسي', 'المكافأة المقدّرة'].map(h => (
                      <th key={h} className="text-right text-white/35 text-xs font-mono py-3 pr-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...employees].filter(e => e.hireDate)
                    .sort((a, b) => gratuity(b) - gratuity(a))
                    .map(emp => {
                      const g = gratuity(emp)
                      const y = years(emp.hireDate)
                      return (
                        <tr key={emp.id} className="border-b border-white/[0.04] hover:bg-white/[0.02]">
                          <td className="py-3 pr-4">
                            <p className="text-white font-medium">{emp.name}</p>
                            <p className="text-white/35 text-[10px]">{emp.department}</p>
                          </td>
                          <td className="py-3 pr-4 text-white/50 text-xs">{emp.hireDate}</td>
                          <td className="py-3 pr-4 text-white/70 text-xs font-bold">{y.toFixed(1)} سنة</td>
                          <td className="py-3 pr-4 text-white/60 text-xs font-mono">{SAR(emp.basicSalary || 0)} ر.س</td>
                          <td className="py-3 pr-4">
                            <span className={`font-black font-mono ${g > 0 ? 'text-amber-400' : 'text-white/25'}`}>{g > 0 ? `${SAR(g)} ر.س` : 'لا يستحق بعد'}</span>
                          </td>
                        </tr>
                      )
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
