'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

type Employee = {
  id: string; empId: string; name: string; department: string; jobTitle: string
  status: 'active' | 'inactive' | 'on_leave' | 'terminated'
  contractType: string; hireDate: string; basicSalary: number
  housingAllowance: number; transportAllowance: number; foodAllowance: number
  phoneAllowance: number; otherAllowances: number
}
type Leave = { id: string; employeeName: string; type: string; startDate: string; endDate: string; days: number; status: 'pending' | 'approved' | 'rejected' }
type Payroll = { id: string; month: string; employeeName: string; netSalary: number; status: string }
type Attendance = { id: string; date: string; status: 'present' | 'absent' | 'late' | 'early_leave' }
type Review = { id: string; employeeName: string; period: string; overallRating: number }

const DEPT_COLORS: Record<string, string> = {
  'التقنية': '#3B82F6', 'التسويق': '#8B5CF6', 'المالية': '#10B981',
  'العمليات': '#F59E0B', 'الموارد البشرية': '#EC4899', 'المبيعات': '#63A59F',
  'خدمة العملاء': '#EF4444', 'الإدارة': '#6366F1',
}

const LEAVE_TYPES: Record<string, string> = {
  annual: 'سنوية', sick: 'مرضية', emergency: 'طارئة', maternity: 'أمومة', paternity: 'أبوة', unpaid: 'بدون راتب', other: 'أخرى',
}

const HR_LINKS = [
  { href: '/admin/hr/employees',   label: 'الموظفون',        emoji: '👤', color: 'bg-blue-500/10 border-blue-500/20 text-blue-400' },
  { href: '/admin/hr/attendance',  label: 'الحضور والغياب',  emoji: '🕐', color: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' },
  { href: '/admin/hr/leaves',      label: 'الإجازات',        emoji: '🌴', color: 'bg-amber-500/10 border-amber-500/20 text-amber-400' },
  { href: '/admin/hr/payroll',     label: 'الرواتب',         emoji: '💰', color: 'bg-[#63A59F]/10 border-[#63A59F]/20 text-[#63A59F]' },
  { href: '/admin/hr/performance', label: 'تقييم الأداء',    emoji: '⭐', color: 'bg-purple-500/10 border-purple-500/20 text-purple-400' },
]

const SAR = (v: number) => v.toLocaleString('ar-SA', { maximumFractionDigits: 0 })

export default function HRDashboard() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [leaves, setLeaves] = useState<Leave[]>([])
  const [payroll, setPayroll] = useState<Payroll[]>([])
  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const [eRes, lRes, pRes, aRes, rRes] = await Promise.all([
        fetch('/api/admin/data?section=hr_employees'),
        fetch('/api/admin/data?section=hr_leaves'),
        fetch('/api/admin/data?section=hr_payroll'),
        fetch('/api/admin/data?section=hr_attendance'),
        fetch('/api/admin/data?section=hr_performance'),
      ])
      const [eData, lData, pData, aData, rData] = await Promise.all([
        eRes.ok ? eRes.json() : [],
        lRes.ok ? lRes.json() : [],
        pRes.ok ? pRes.json() : [],
        aRes.ok ? aRes.json() : [],
        rRes.ok ? rRes.json() : [],
      ])
      setEmployees(eData); setLeaves(lData); setPayroll(pData); setAttendance(aData); setReviews(rData)
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const today = new Date().toISOString().slice(0, 10)
  const thisMonth = new Date().toISOString().slice(0, 7)

  const activeEmployees = employees.filter(e => e.status === 'active')
  const onLeaveToday = leaves.filter(l => l.status === 'approved' && l.startDate <= today && l.endDate >= today)
  const pendingLeaves = leaves.filter(l => l.status === 'pending')
  const newThisMonth = employees.filter(e => e.hireDate?.startsWith(thisMonth))
  const thisMonthPayroll = payroll.filter(p => p.month === thisMonth)
  const totalMonthlyCost = thisMonthPayroll.reduce((s, p) => s + p.netSalary, 0)

  // Today's attendance
  const todayAtt = attendance.filter(a => a.date === today)
  const presentToday = todayAtt.filter(a => a.status === 'present' || a.status === 'late').length
  const absentToday = activeEmployees.length - presentToday - onLeaveToday.length

  // Department breakdown
  const deptMap: Record<string, number> = {}
  employees.forEach(e => { if (e.status !== 'terminated') deptMap[e.department] = (deptMap[e.department] || 0) + 1 })
  const deptEntries = Object.entries(deptMap).sort((a, b) => b[1] - a[1])
  const maxDept = Math.max(...deptEntries.map(([, v]) => v), 1)

  // Recent hires
  const recentHires = [...employees].sort((a, b) => b.hireDate.localeCompare(a.hireDate)).slice(0, 5)

  // Upcoming contract renewals (employees with contractType = temporary)
  const in30 = new Date(); in30.setDate(in30.getDate() + 30)
  // Performance average
  const avgRating = reviews.length > 0 ? (reviews.reduce((s, r) => s + (r.overallRating || 0), 0) / reviews.length).toFixed(1) : '—'

  if (loading) return <div className="flex items-center justify-center min-h-[300px] text-white/30">جار التحميل...</div>

  return (
    <div dir="rtl" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">الموارد البشرية</h1>
          <p className="text-white/40 text-sm mt-0.5">نظام شامل لإدارة الموارد البشرية</p>
        </div>
        <Link href="/admin/hr/employees"
          className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">
          + إضافة موظف
        </Link>
      </div>

      {/* Quick Navigation */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {HR_LINKS.map(l => (
          <Link key={l.href} href={l.href}
            className={cn('flex items-center gap-3 p-4 rounded-xl border transition-all hover:scale-[1.02]', l.color)}>
            <span className="text-2xl">{l.emoji}</span>
            <span className="font-semibold text-sm">{l.label}</span>
          </Link>
        ))}
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#181824] border border-white/[0.08] rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">إجمالي الموظفين</p>
          <p className="text-white font-bold text-3xl">{employees.filter(e => e.status !== 'terminated').length}</p>
          <p className="text-white/25 text-[11px] mt-1">نشط: {activeEmployees.length}</p>
        </div>
        <div className="bg-[#181824] border border-emerald-500/15 rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">حضور اليوم</p>
          <p className="text-emerald-400 font-bold text-3xl">{presentToday}</p>
          <p className="text-white/25 text-[11px] mt-1">غائب: {Math.max(0, absentToday)}</p>
        </div>
        <div className="bg-[#181824] border border-amber-500/15 rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">طلبات الإجازة المعلقة</p>
          <p className="text-amber-400 font-bold text-3xl">{pendingLeaves.length}</p>
          <p className="text-white/25 text-[11px] mt-1">في إجازة الآن: {onLeaveToday.length}</p>
        </div>
        <div className="bg-[#181824] border border-[#63A59F]/15 rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">تكلفة الرواتب / شهر</p>
          <p className="text-[#63A59F] font-bold text-xl">{SAR(totalMonthlyCost)} <span className="text-xs text-white/30">ر.س</span></p>
          <p className="text-white/25 text-[11px] mt-1">{thisMonthPayroll.length} موظف محسوب</p>
        </div>
      </div>

      {/* Extra KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#181824] border border-white/[0.06] rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">موظفون جدد هذا الشهر</p>
          <p className="text-blue-400 font-bold text-2xl">{newThisMonth.length}</p>
        </div>
        <div className="bg-[#181824] border border-white/[0.06] rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">متوسط تقييم الأداء</p>
          <p className="text-purple-400 font-bold text-2xl">{avgRating} <span className="text-xs text-white/30">/ 5</span></p>
        </div>
        <div className="bg-[#181824] border border-white/[0.06] rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">إجازات مقبولة هذا الشهر</p>
          <p className="text-emerald-400 font-bold text-2xl">
            {leaves.filter(l => l.status === 'approved' && l.startDate?.startsWith(thisMonth)).length}
          </p>
        </div>
        <div className="bg-[#181824] border border-white/[0.06] rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">الأقسام</p>
          <p className="text-white font-bold text-2xl">{deptEntries.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Department Breakdown */}
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
          <h2 className="text-white font-bold text-sm mb-4">توزيع الموظفين بالأقسام</h2>
          {deptEntries.length === 0 ? (
            <p className="text-white/25 text-sm text-center py-4">لا توجد بيانات</p>
          ) : (
            <div className="space-y-2.5">
              {deptEntries.map(([dept, count]) => (
                <div key={dept} className="flex items-center gap-3">
                  <span className="text-white/60 text-xs w-28 shrink-0 truncate">{dept}</span>
                  <div className="flex-1 h-2 bg-white/[0.05] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${(count / maxDept) * 100}%`, backgroundColor: DEPT_COLORS[dept] || '#63A59F' }} />
                  </div>
                  <span className="text-white/40 text-xs w-6 shrink-0 text-left">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Leave Requests */}
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold text-sm">طلبات الإجازة المعلقة</h2>
            <Link href="/admin/hr/leaves" className="text-[#63A59F] text-xs hover:underline">عرض الكل</Link>
          </div>
          {pendingLeaves.length === 0 ? (
            <p className="text-white/25 text-sm text-center py-4">✓ لا توجد طلبات معلقة</p>
          ) : (
            <div className="space-y-2">
              {pendingLeaves.slice(0, 5).map(l => (
                <div key={l.id} className="flex items-center gap-3 bg-white/[0.03] rounded-xl px-3 py-2.5">
                  <div className="w-8 h-8 rounded-full bg-amber-500/15 flex items-center justify-center text-sm shrink-0">
                    {l.employeeName?.[0] ?? '؟'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-xs font-medium truncate">{l.employeeName}</p>
                    <p className="text-white/35 text-[10px]">{LEAVE_TYPES[l.type] ?? l.type} · {l.days} يوم · {l.startDate}</p>
                  </div>
                  <span className="text-amber-400 text-[10px] border border-amber-500/20 bg-amber-500/10 rounded-full px-2 py-0.5">معلق</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Recent Hires */}
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold text-sm">آخر التعيينات</h2>
            <Link href="/admin/hr/employees" className="text-[#63A59F] text-xs hover:underline">عرض الكل</Link>
          </div>
          {recentHires.length === 0 ? (
            <p className="text-white/25 text-sm text-center py-4">لا توجد بيانات</p>
          ) : (
            <div className="space-y-2">
              {recentHires.map(e => (
                <div key={e.id} className="flex items-center gap-3 bg-white/[0.03] rounded-xl px-3 py-2.5">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 text-white"
                    style={{ background: DEPT_COLORS[e.department] || '#63A59F' }}>
                    {e.name?.[0] ?? '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-xs font-medium truncate">{e.name}</p>
                    <p className="text-white/35 text-[10px]">{e.jobTitle} · {e.department}</p>
                  </div>
                  <span className="text-white/30 text-[10px]">{e.hireDate}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Today's Attendance Summary */}
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold text-sm">ملخص الحضور اليوم</h2>
            <Link href="/admin/hr/attendance" className="text-[#63A59F] text-xs hover:underline">التفاصيل</Link>
          </div>
          <div className="space-y-3">
            {[
              { label: 'حاضر', count: presentToday, color: '#10B981', bg: 'bg-emerald-500/10 border-emerald-500/20' },
              { label: 'غائب', count: Math.max(0, absentToday), color: '#EF4444', bg: 'bg-red-500/10 border-red-500/20' },
              { label: 'في إجازة', count: onLeaveToday.length, color: '#F59E0B', bg: 'bg-amber-500/10 border-amber-500/20' },
              { label: 'لم يُسجَّل', count: Math.max(0, activeEmployees.length - presentToday - onLeaveToday.length - Math.max(0, absentToday)), color: '#6B7280', bg: 'bg-white/5 border-white/10' },
            ].map(x => (
              <div key={x.label} className={cn('flex items-center justify-between p-3 rounded-lg border', x.bg)}>
                <span className="text-white/70 text-sm">{x.label}</span>
                <span className="font-bold text-lg" style={{ color: x.color }}>{x.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
