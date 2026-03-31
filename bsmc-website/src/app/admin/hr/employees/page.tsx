'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

/* ── Types ──────────────────────────────────────────────── */
export type Employee = {
  id: string; empId: string; name: string; nameEn: string; photo: string
  gender: 'male' | 'female'; nationalId: string; birthDate: string
  nationality: string; maritalStatus: 'single' | 'married' | 'divorced' | 'widowed'
  // Job
  department: string; jobTitle: string; hireDate: string
  contractType: 'full_time' | 'part_time' | 'temporary' | 'contractor' | 'intern'
  contractEndDate: string; workLocation: string; directManager: string
  status: 'active' | 'inactive' | 'on_leave' | 'terminated'
  // Financial
  basicSalary: number; housingAllowance: number; transportAllowance: number
  foodAllowance: number; phoneAllowance: number; otherAllowances: number
  bankName: string; iban: string
  // Contact
  phone: string; email: string; address: string
  // Emergency
  emergencyName: string; emergencyPhone: string; emergencyRelation: string
  notes: string; createdAt: string
  portalToken?: string
}

/* ── Constants ──────────────────────────────────────────── */
const DEPARTMENTS = ['التقنية', 'التسويق', 'المالية', 'العمليات', 'الموارد البشرية', 'المبيعات', 'خدمة العملاء', 'الإدارة', 'أخرى']
const CONTRACT_TYPES = { full_time: 'دوام كامل', part_time: 'دوام جزئي', temporary: 'عقد مؤقت', contractor: 'مستقل', intern: 'متدرب' }
const GENDER = { male: 'ذكر', female: 'أنثى' }
const MARITAL = { single: 'أعزب', married: 'متزوج', divorced: 'مطلق', widowed: 'أرمل' }
const EMP_STATUS = {
  active:     { label: 'نشط',        color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  inactive:   { label: 'غير نشط',    color: 'text-white/40',    bg: 'bg-white/5 border-white/10' },
  on_leave:   { label: 'في إجازة',   color: 'text-amber-400',   bg: 'bg-amber-500/10 border-amber-500/20' },
  terminated: { label: 'منتهية خدمته', color: 'text-red-400',   bg: 'bg-red-500/10 border-red-500/20' },
}
const DEPT_COLORS: Record<string, string> = {
  'التقنية': '#3B82F6', 'التسويق': '#8B5CF6', 'المالية': '#10B981',
  'العمليات': '#F59E0B', 'الموارد البشرية': '#EC4899', 'المبيعات': '#63A59F',
  'خدمة العملاء': '#EF4444', 'الإدارة': '#6366F1',
}
const SAR = (v: number) => v.toLocaleString('ar-SA', { maximumFractionDigits: 0 })

const empty = (): Omit<Employee, 'id' | 'empId' | 'createdAt'> => ({
  name: '', nameEn: '', photo: '', gender: 'male', nationalId: '', birthDate: '',
  nationality: 'سعودي', maritalStatus: 'single',
  department: 'التقنية', jobTitle: '', hireDate: new Date().toISOString().slice(0, 10),
  contractType: 'full_time', contractEndDate: '', workLocation: 'حائل', directManager: '',
  status: 'active',
  basicSalary: 0, housingAllowance: 0, transportAllowance: 0,
  foodAllowance: 0, phoneAllowance: 0, otherAllowances: 0,
  bankName: '', iban: '',
  phone: '', email: '', address: '',
  emergencyName: '', emergencyPhone: '', emergencyRelation: '',
  notes: '',
})

function genEmpId(existing: Employee[]) {
  const nums = existing.map(e => parseInt(e.empId.replace('EMP-', '') || '0')).filter(n => !isNaN(n))
  return `EMP-${String(Math.max(0, ...nums) + 1).padStart(3, '0')}`
}

function totalAllowances(e: Employee) {
  return (e.housingAllowance || 0) + (e.transportAllowance || 0) + (e.foodAllowance || 0) + (e.phoneAllowance || 0) + (e.otherAllowances || 0)
}

function grossSalary(e: Employee) { return (e.basicSalary || 0) + totalAllowances(e) }

/* ── Field Component ───────────────────────────────────── */
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase tracking-wider">{label}</label>
      {children}
    </div>
  )
}
const inputCls = 'w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 transition-colors placeholder-white/20'
const selectCls = 'w-full bg-[#111119] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50'

/* ── Print Employee Card ─────────────────────────────── */
function printEmployee(e: Employee) {
  const w = window.open('', '_blank')!
  w.document.write(`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>بطاقة موظف - ${e.name}</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Segoe UI',sans-serif;padding:40px;background:white;color:#1a1a2e}
.card{border:2px solid #63A59F;border-radius:16px;padding:28px;max-width:500px;margin:auto}
.header{display:flex;align-items:center;gap:16px;margin-bottom:20px;padding-bottom:20px;border-bottom:2px solid #eee}
.avatar{width:72px;height:72px;border-radius:50%;background:#63A59F;display:flex;align-items:center;justify-content:center;color:white;font-size:28px;font-weight:900;flex-shrink:0}
.name{font-size:20px;font-weight:800}.title{font-size:13px;color:#63A59F;margin-top:3px}.dept{font-size:12px;color:#888;margin-top:2px}
.badge{display:inline-block;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:600;background:#d1fae5;color:#065f46;margin-top:6px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:16px}
.row{display:flex;flex-direction:column;gap:2px}.lbl{font-size:10px;color:#aaa;text-transform:uppercase;letter-spacing:1px}.val{font-size:13px;font-weight:600}
.footer{text-align:center;margin-top:24px;padding-top:16px;border-top:1px solid #eee;font-size:10px;color:#ccc}
@media print{body{padding:20px}}</style></head><body>
<div class="card">
  <div class="header">
    <div class="avatar">${e.name?.[0] ?? '?'}</div>
    <div>
      <div class="name">${e.name}</div>
      <div class="title">${e.jobTitle}</div>
      <div class="dept">${e.department}</div>
      <div class="badge">${EMP_STATUS[e.status]?.label ?? e.status}</div>
    </div>
    <div style="margin-right:auto;text-align:left">
      <div style="font-size:22px;font-weight:900;color:#63A59F">${e.empId}</div>
      <div style="font-size:10px;color:#aaa">رقم الموظف</div>
    </div>
  </div>
  <div class="grid">
    <div class="row"><span class="lbl">تاريخ التعيين</span><span class="val">${e.hireDate}</span></div>
    <div class="row"><span class="lbl">نوع العقد</span><span class="val">${CONTRACT_TYPES[e.contractType] ?? e.contractType}</span></div>
    <div class="row"><span class="lbl">الهاتف</span><span class="val">${e.phone || '—'}</span></div>
    <div class="row"><span class="lbl">البريد الإلكتروني</span><span class="val">${e.email || '—'}</span></div>
    <div class="row"><span class="lbl">الراتب الأساسي</span><span class="val">${SAR(e.basicSalary)} ر.س</span></div>
    <div class="row"><span class="lbl">إجمالي الراتب</span><span class="val">${SAR(grossSalary(e))} ر.س</span></div>
    <div class="row"><span class="lbl">رقم الهوية الوطنية</span><span class="val">${e.nationalId || '—'}</span></div>
    <div class="row"><span class="lbl">موقع العمل</span><span class="val">${e.workLocation || '—'}</span></div>
  </div>
  <div class="footer">BSMC — Business Solutions Marketing · bsmc.sa</div>
</div>
<script>window.onload=()=>{window.print();window.close()}</script>
</body></html>`)
  w.document.close()
}

/* ── Export CSV ─────────────────────────────────────── */
function exportCSV(employees: Employee[]) {
  const headers = ['رقم الموظف', 'الاسم', 'القسم', 'المسمى الوظيفي', 'تاريخ التعيين', 'نوع العقد', 'الحالة', 'الراتب الأساسي', 'إجمالي الراتب', 'الهاتف', 'البريد الإلكتروني']
  const rows = employees.map(e => [
    e.empId, e.name, e.department, e.jobTitle, e.hireDate,
    CONTRACT_TYPES[e.contractType] ?? e.contractType,
    EMP_STATUS[e.status]?.label ?? e.status,
    e.basicSalary, grossSalary(e), e.phone, e.email,
  ])
  const csv = '\uFEFF' + [headers, ...rows].map(r => r.map(f => `"${String(f ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  a.download = `موظفون-${new Date().toISOString().slice(0, 10)}.csv`
  a.click(); URL.revokeObjectURL(a.href)
}

/* ── Form Tabs ──────────────────────────────────────── */
const TABS = [
  { id: 'personal', label: '👤 الشخصية' },
  { id: 'job',      label: '💼 الوظيفة' },
  { id: 'finance',  label: '💰 المالية' },
  { id: 'contact',  label: '📞 التواصل' },
  { id: 'emergency',label: '🆘 الطوارئ' },
]

/* ── Main Component ─────────────────────────────────── */
export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading]   = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editEmp, setEditEmp]   = useState<Employee | null>(null)
  const [form, setForm]         = useState(empty())
  const [tab, setTab]           = useState('personal')
  const [saving, setSaving]     = useState(false)
  const [search, setSearch]     = useState('')
  const [filterDept, setFilterDept]     = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterContract, setFilterContract] = useState('all')
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')
  const [viewEmp, setViewEmp]   = useState<Employee | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/data?section=hr_employees')
    if (res.ok) setEmployees(await res.json())
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const save = async (list: Employee[]) => {
    await fetch('/api/admin/data?section=hr_employees', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list),
    })
  }

  const openAdd = () => { setForm(empty()); setEditEmp(null); setTab('personal'); setShowModal(true) }
  const openEdit = (e: Employee) => {
    setForm({ ...e }); setEditEmp(e); setTab('personal'); setShowModal(true)
  }

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault(); setSaving(true)
    let updated: Employee[]
    if (editEmp) {
      updated = employees.map(e => e.id === editEmp.id ? { ...e, ...form } : e)
    } else {
      const portalToken = Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
      updated = [...employees, { ...form, id: Date.now().toString(), empId: genEmpId(employees), portalToken, createdAt: new Date().toISOString() }]
    }
    await save(updated); setEmployees(updated); setSaving(false); setShowModal(false)
  }

  const deleteEmp = async (id: string) => {
    if (!confirm('هل تريد حذف هذا الموظف؟')) return
    const updated = employees.filter(e => e.id !== id)
    await save(updated); setEmployees(updated)
  }

  const copyPortalLink = async (emp: Employee) => {
    let token = emp.portalToken
    if (!token) {
      // Generate token for existing employees that don't have one yet
      token = Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
      const updated = employees.map(e => e.id === emp.id ? { ...e, portalToken: token } : e)
      await save(updated); setEmployees(updated)
    }
    navigator.clipboard.writeText(`${window.location.origin}/employee/${token}`)
    setCopiedId(emp.id); setTimeout(() => setCopiedId(null), 2000)
  }

  const f = (k: string, v: string | number) => setForm(p => ({ ...p, [k]: v }))

  const filtered = employees.filter(e => {
    const q = search.toLowerCase()
    if (q && !e.name?.toLowerCase().includes(q) && !e.empId?.toLowerCase().includes(q) && !e.jobTitle?.toLowerCase().includes(q) && !e.email?.toLowerCase().includes(q)) return false
    if (filterDept !== 'all' && e.department !== filterDept) return false
    if (filterStatus !== 'all' && e.status !== filterStatus) return false
    if (filterContract !== 'all' && e.contractType !== filterContract) return false
    return true
  })

  const departments = [...new Set(employees.map(e => e.department).filter(Boolean))]

  return (
    <div dir="rtl" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">الموظفون</h1>
          <p className="text-white/40 text-sm mt-0.5">إدارة شاملة لملفات الموظفين</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => exportCSV(employees)} className="text-white/50 hover:text-white text-xs border border-white/10 hover:border-white/20 px-4 py-2.5 rounded-xl transition-all">↓ CSV</button>
          <button onClick={openAdd} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ موظف جديد</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
        {[
          { label: 'الإجمالي', value: employees.length, color: 'text-white' },
          { label: 'نشط', value: employees.filter(e => e.status === 'active').length, color: 'text-emerald-400' },
          { label: 'في إجازة', value: employees.filter(e => e.status === 'on_leave').length, color: 'text-amber-400' },
          { label: 'غير نشط', value: employees.filter(e => e.status === 'inactive').length, color: 'text-white/40' },
          { label: 'منتهية خدمته', value: employees.filter(e => e.status === 'terminated').length, color: 'text-red-400' },
        ].map(s => (
          <div key={s.label} className="bg-[#181824] border border-white/[0.08] rounded-xl p-3 text-center">
            <p className="text-white/35 text-[10px]">{s.label}</p>
            <p className={`font-bold text-xl ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <input
          type="text" placeholder="بحث بالاسم، الرقم، المسمى..." value={search} onChange={e => setSearch(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 w-56 placeholder-white/25"
        />
        <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className={cn(selectCls, 'w-36 py-2')}>
          <option value="all">كل الأقسام</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className={cn(selectCls, 'w-32 py-2')}>
          <option value="all">كل الحالات</option>
          {Object.entries(EMP_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <select value={filterContract} onChange={e => setFilterContract(e.target.value)} className={cn(selectCls, 'w-36 py-2')}>
          <option value="all">كل العقود</option>
          {Object.entries(CONTRACT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <div className="mr-auto flex gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
          <button onClick={() => setViewMode('grid')} className={cn('px-3 py-1 rounded-lg text-xs transition-all', viewMode === 'grid' ? 'bg-[#63A59F] text-black font-bold' : 'text-white/50 hover:text-white')}>⊞ بطاقات</button>
          <button onClick={() => setViewMode('table')} className={cn('px-3 py-1 rounded-lg text-xs transition-all', viewMode === 'table' ? 'bg-[#63A59F] text-black font-bold' : 'text-white/50 hover:text-white')}>☰ جدول</button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">👤</p><p>لا يوجد موظفون</p></div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(emp => {
            const st = EMP_STATUS[emp.status]
            const color = DEPT_COLORS[emp.department] || '#63A59F'
            return (
              <div key={emp.id} className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5 hover:border-white/15 transition-all group">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl font-black text-white shrink-0"
                    style={{ background: `linear-gradient(135deg, ${color}80, ${color}40)`, border: `1px solid ${color}40` }}>
                    {emp.photo ? <img src={emp.photo} alt={emp.name} className="w-12 h-12 rounded-xl object-cover" /> : emp.name?.[0] ?? '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-bold truncate">{emp.name}</p>
                    <p className="text-white/45 text-xs truncate mt-0.5">{emp.jobTitle}</p>
                    <p className="text-[10px] font-mono mt-0.5" style={{ color }}>{emp.empId}</p>
                  </div>
                </div>
                <div className="space-y-1.5 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white/35 text-xs">القسم</span>
                    <span className="text-xs font-medium" style={{ color }}>{emp.department}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/35 text-xs">تاريخ التعيين</span>
                    <span className="text-white/60 text-xs">{emp.hireDate || '—'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/35 text-xs">الراتب الإجمالي</span>
                    <span className="text-[#63A59F] text-xs font-mono font-bold">{SAR(grossSalary(emp))} ر.س</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn('text-[10px] border px-2 py-0.5 rounded-full flex-1 text-center', st.bg, st.color)}>{st.label}</span>
                  <Link href={`/admin/hr/employees/${emp.id}`} className="text-white/30 hover:text-[#63A59F] text-[11px] border border-white/10 hover:border-[#63A59F]/30 px-2 py-1 rounded-lg transition-all">📋</Link>
                  <button onClick={() => setViewEmp(emp)} className="text-white/30 hover:text-[#63A59F] text-[11px] border border-white/10 hover:border-[#63A59F]/30 px-2 py-1 rounded-lg transition-all">👁</button>
                  <button onClick={() => openEdit(emp)} className="text-white/30 hover:text-[#63A59F] text-[11px] border border-white/10 hover:border-[#63A59F]/30 px-2 py-1 rounded-lg transition-all">✎</button>
                  <button onClick={() => printEmployee(emp)} className="text-white/30 hover:text-white text-[11px] border border-white/10 hover:border-white/20 px-2 py-1 rounded-lg transition-all">🖨</button>
                  <button
                    title='نسخ رابط البروفايل'
                    onClick={() => copyPortalLink(emp)}
                    className={`text-[11px] border px-2 py-1 rounded-lg transition-all ${
                      copiedId === emp.id ? 'text-emerald-400 border-emerald-500/30' : 'text-white/30 hover:text-[#63A59F] border-white/10 hover:border-[#63A59F]/30'
                    }`}>{copiedId === emp.id ? '✓' : '🔗'}</button>
                  <button onClick={() => deleteEmp(emp.id)} className="text-white/20 hover:text-red-400 text-[11px] border border-white/10 hover:border-red-500/30 px-2 py-1 rounded-lg transition-all">✕</button>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="text-right text-white/35 text-xs font-mono py-3 pr-2">الرقم</th>
                <th className="text-right text-white/35 text-xs font-mono py-3">الموظف</th>
                <th className="text-right text-white/35 text-xs font-mono py-3">القسم</th>
                <th className="text-right text-white/35 text-xs font-mono py-3">المسمى الوظيفي</th>
                <th className="text-right text-white/35 text-xs font-mono py-3">تاريخ التعيين</th>
                <th className="text-right text-white/35 text-xs font-mono py-3">الراتب الإجمالي</th>
                <th className="text-right text-white/35 text-xs font-mono py-3">الحالة</th>
                <th className="text-right text-white/35 text-xs font-mono py-3">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(emp => {
                const st = EMP_STATUS[emp.status]
                const color = DEPT_COLORS[emp.department] || '#63A59F'
                return (
                  <tr key={emp.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 pr-2 font-mono text-xs text-white/40">{emp.empId}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
                          style={{ background: `${color}30`, border: `1px solid ${color}40` }}>
                          {emp.name?.[0] ?? '?'}
                        </div>
                        <div>
                          <p className="text-white font-medium">{emp.name}</p>
                          <p className="text-white/30 text-[10px]">{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-xs" style={{ color }}>{emp.department}</td>
                    <td className="py-3 text-white/60 text-xs">{emp.jobTitle}</td>
                    <td className="py-3 text-white/40 text-xs font-mono">{emp.hireDate}</td>
                    <td className="py-3 text-[#63A59F] font-bold font-mono text-xs">{SAR(grossSalary(emp))} ر.س</td>
                    <td className="py-3">
                      <span className={cn('text-[10px] border px-2 py-0.5 rounded-full', st.bg, st.color)}>{st.label}</span>
                    </td>
                    <td className="py-3">
                      <div className="flex gap-1.5">
                        <button onClick={() => setViewEmp(emp)} className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1 rounded-lg transition-all">👁</button>
                        <button onClick={() => openEdit(emp)} className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1 rounded-lg transition-all">✎</button>
                        <button onClick={() => printEmployee(emp)} className="text-white/30 hover:text-white text-xs border border-white/10 hover:border-white/20 px-2 py-1 rounded-lg transition-all">🖨</button>
                        <button
                          title='نسخ رابط البروفايل'
                          onClick={() => copyPortalLink(emp)}
                          className={`text-xs border px-2 py-1 rounded-lg transition-all ${
                            copiedId === emp.id ? 'text-emerald-400 border-emerald-500/30' : 'text-white/30 hover:text-[#63A59F] border-white/10 hover:border-[#63A59F]/30'
                          }`}>{copiedId === emp.id ? '✓ نُسخ' : '🔗 رابط'}</button>
                        <button onClick={() => deleteEmp(emp.id)} className="text-white/20 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-2 py-1 rounded-lg transition-all">✕</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* View Profile Drawer */}
      {viewEmp && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setViewEmp(null)} />
          <div className="fixed top-0 left-0 h-full w-full max-w-md bg-[#12121E] border-r border-white/[0.08] z-50 overflow-y-auto p-6 shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-white font-bold">ملف الموظف</h2>
              <button onClick={() => setViewEmp(null)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <div className="text-center mb-6">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-black text-white mx-auto mb-3"
                style={{ background: `linear-gradient(135deg, ${DEPT_COLORS[viewEmp.department] || '#63A59F'}80, ${DEPT_COLORS[viewEmp.department] || '#63A59F'}40)` }}>
                {viewEmp.name?.[0] ?? '?'}
              </div>
              <p className="text-white text-xl font-bold">{viewEmp.name}</p>
              <p className="text-white/50 text-sm">{viewEmp.jobTitle}</p>
              <p className="text-[11px] font-mono mt-1" style={{ color: DEPT_COLORS[viewEmp.department] || '#63A59F' }}>{viewEmp.empId} · {viewEmp.department}</p>
              <span className={cn('inline-block mt-2 text-[11px] border px-3 py-0.5 rounded-full', EMP_STATUS[viewEmp.status]?.bg, EMP_STATUS[viewEmp.status]?.color)}>
                {EMP_STATUS[viewEmp.status]?.label}
              </span>
            </div>
            <div className="space-y-3">
              {[
                { l: 'تاريخ التعيين', v: viewEmp.hireDate },
                { l: 'نوع العقد', v: CONTRACT_TYPES[viewEmp.contractType] },
                { l: 'موقع العمل', v: viewEmp.workLocation },
                { l: 'المشرف المباشر', v: viewEmp.directManager },
                { l: 'الهاتف', v: viewEmp.phone },
                { l: 'البريد الإلكتروني', v: viewEmp.email },
                { l: 'رقم الهوية', v: viewEmp.nationalId },
                { l: 'تاريخ الميلاد', v: viewEmp.birthDate },
                { l: 'الجنسية', v: viewEmp.nationality },
              ].map(row => row.v && (
                <div key={row.l} className="flex justify-between py-2 border-b border-white/[0.05]">
                  <span className="text-white/40 text-sm">{row.l}</span>
                  <span className="text-white/80 text-sm">{row.v}</span>
                </div>
              ))}
              <div className="bg-white/[0.03] rounded-xl p-4 mt-2">
                <p className="text-white/40 text-xs font-mono mb-3 uppercase tracking-wider">المعلومات المالية</p>
                {[
                  { l: 'الراتب الأساسي', v: `${SAR(viewEmp.basicSalary)} ر.س` },
                  { l: 'بدل السكن', v: `${SAR(viewEmp.housingAllowance)} ر.س` },
                  { l: 'بدل النقل', v: `${SAR(viewEmp.transportAllowance)} ر.س` },
                  { l: 'بدل الطعام', v: `${SAR(viewEmp.foodAllowance)} ر.س` },
                  { l: 'بدل الهاتف', v: `${SAR(viewEmp.phoneAllowance)} ر.س` },
                  { l: 'إجمالي الراتب', v: `${SAR(grossSalary(viewEmp))} ر.س` },
                ].map(row => (
                  <div key={row.l} className="flex justify-between py-1.5">
                    <span className="text-white/40 text-xs">{row.l}</span>
                    <span className={row.l === 'إجمالي الراتب' ? 'text-[#63A59F] font-bold text-sm' : 'text-white/60 text-xs'}>{row.v}</span>
                  </div>
                ))}
              </div>
              {viewEmp.emergencyName && (
                <div className="bg-red-500/5 border border-red-500/15 rounded-xl p-4">
                  <p className="text-red-400/70 text-xs font-mono mb-2 uppercase tracking-wider">جهة الطوارئ</p>
                  <p className="text-white/70 text-sm">{viewEmp.emergencyName} ({viewEmp.emergencyRelation})</p>
                  <p className="text-white/45 text-sm">{viewEmp.emergencyPhone}</p>
                </div>
              )}
            </div>
            <div className="mt-4 bg-[#63A59F]/5 border border-[#63A59F]/15 rounded-xl p-4">
              <p className="text-[#63A59F]/60 text-[10px] font-mono uppercase mb-2">رابط البروفايل الشخصي</p>
              {viewEmp.portalToken ? (
                <div className="flex items-center gap-2">
                  <p className="text-white/40 text-[10px] font-mono flex-1 truncate">/employee/{viewEmp.portalToken.slice(0, 12)}…</p>
                  <button
                    onClick={() => copyPortalLink(viewEmp)}
                    className={`shrink-0 text-xs px-3 py-1.5 rounded-lg border transition-all ${
                      copiedId === viewEmp.id ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/5' : 'text-[#63A59F] border-[#63A59F]/25 hover:bg-[#63A59F]/10'
                    }`}>{copiedId === viewEmp.id ? '✓ نُسخ' : '🔗 نسخ الرابط'}</button>
                  <a href={`/employee/${viewEmp.portalToken}`} target="_blank" rel="noopener noreferrer"
                    className="shrink-0 text-xs px-3 py-1.5 rounded-lg border border-white/10 text-white/40 hover:text-white hover:border-white/20 transition-all">↗ فتح</a>
                </div>
              ) : (
                <button
                  onClick={() => copyPortalLink(viewEmp)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-[#63A59F]/25 text-[#63A59F] hover:bg-[#63A59F]/10 transition-colors">
                  🔗 إنشاء رابط البروفايل ونسخه
                </button>
              )}
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={() => { setViewEmp(null); openEdit(viewEmp) }} className="flex-1 bg-[#63A59F]/15 text-[#63A59F] border border-[#63A59F]/25 rounded-xl py-2.5 text-sm font-medium hover:bg-[#63A59F]/25 transition-colors">تعديل</button>
              <button onClick={() => { printEmployee(viewEmp) }} className="px-4 bg-white/5 border border-white/10 text-white/60 rounded-xl text-sm hover:text-white transition-colors">🖨 طباعة</button>
            </div>
          </div>
        </>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center px-4 overflow-y-auto py-8">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-2xl shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold text-lg">{editEmp ? `تعديل: ${editEmp.name}` : 'إضافة موظف جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl leading-none">×</button>
            </div>
            {/* Tabs */}
            <div className="flex overflow-x-auto border-b border-white/[0.06]">
              {TABS.map(t => (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={cn('px-5 py-3 text-xs font-medium shrink-0 transition-all border-b-2 -mb-[1px]',
                    tab === t.id ? 'text-[#63A59F] border-[#63A59F]' : 'text-white/40 border-transparent hover:text-white/70')}>
                  {t.label}
                </button>
              ))}
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Personal */}
              {tab === 'personal' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="الاسم الكامل (عربي) *"><input required type="text" value={form.name} onChange={e => f('name', e.target.value)} className={inputCls} placeholder="أحمد محمد العمري" /></Field>
                  <Field label="الاسم الكامل (إنجليزي)"><input type="text" value={form.nameEn} onChange={e => f('nameEn', e.target.value)} className={inputCls} placeholder="Ahmed Mohammed" /></Field>
                  <Field label="الجنس">
                    <select value={form.gender} onChange={e => f('gender', e.target.value)} className={selectCls}>
                      {Object.entries(GENDER).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </Field>
                  <Field label="الحالة الاجتماعية">
                    <select value={form.maritalStatus} onChange={e => f('maritalStatus', e.target.value)} className={selectCls}>
                      {Object.entries(MARITAL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </Field>
                  <Field label="رقم الهوية الوطنية"><input type="text" value={form.nationalId} onChange={e => f('nationalId', e.target.value)} className={inputCls} placeholder="1XXXXXXXXX" /></Field>
                  <Field label="تاريخ الميلاد"><input type="date" value={form.birthDate} onChange={e => f('birthDate', e.target.value)} className={inputCls} /></Field>
                  <Field label="الجنسية"><input type="text" value={form.nationality} onChange={e => f('nationality', e.target.value)} className={inputCls} placeholder="سعودي" /></Field>
                  <Field label="رابط الصورة (اختياري)"><input type="url" value={form.photo} onChange={e => f('photo', e.target.value)} className={inputCls} placeholder="https://example.com/photo.jpg" /></Field>
                </div>
              )}
              {/* Job */}
              {tab === 'job' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="القسم *">
                    <select value={form.department} onChange={e => f('department', e.target.value)} className={selectCls}>
                      {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </Field>
                  <Field label="المسمى الوظيفي *"><input required type="text" value={form.jobTitle} onChange={e => f('jobTitle', e.target.value)} className={inputCls} placeholder="مطور ويب" /></Field>
                  <Field label="تاريخ التعيين *"><input required type="date" value={form.hireDate} onChange={e => f('hireDate', e.target.value)} className={inputCls} /></Field>
                  <Field label="نوع العقد">
                    <select value={form.contractType} onChange={e => f('contractType', e.target.value)} className={selectCls}>
                      {Object.entries(CONTRACT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </Field>
                  <Field label="تاريخ انتهاء العقد"><input type="date" value={form.contractEndDate} onChange={e => f('contractEndDate', e.target.value)} className={inputCls} /></Field>
                  <Field label="موقع العمل"><input type="text" value={form.workLocation} onChange={e => f('workLocation', e.target.value)} className={inputCls} placeholder="حائل - المقر الرئيسي" /></Field>
                  <Field label="المشرف المباشر"><input type="text" value={form.directManager} onChange={e => f('directManager', e.target.value)} className={inputCls} placeholder="اسم المشرف" /></Field>
                  <Field label="حالة الموظف">
                    <select value={form.status} onChange={e => f('status', e.target.value)} className={selectCls}>
                      {Object.entries(EMP_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>
                  </Field>
                </div>
              )}
              {/* Finance */}
              {tab === 'finance' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="الراتب الأساسي (ر.س) *"><input required type="number" min={0} value={form.basicSalary} onChange={e => f('basicSalary', +e.target.value)} className={inputCls} /></Field>
                    <Field label="بدل السكن (ر.س)"><input type="number" min={0} value={form.housingAllowance} onChange={e => f('housingAllowance', +e.target.value)} className={inputCls} /></Field>
                    <Field label="بدل النقل (ر.س)"><input type="number" min={0} value={form.transportAllowance} onChange={e => f('transportAllowance', +e.target.value)} className={inputCls} /></Field>
                    <Field label="بدل الطعام (ر.س)"><input type="number" min={0} value={form.foodAllowance} onChange={e => f('foodAllowance', +e.target.value)} className={inputCls} /></Field>
                    <Field label="بدل الهاتف (ر.س)"><input type="number" min={0} value={form.phoneAllowance} onChange={e => f('phoneAllowance', +e.target.value)} className={inputCls} /></Field>
                    <Field label="بدلات أخرى (ر.س)"><input type="number" min={0} value={form.otherAllowances} onChange={e => f('otherAllowances', +e.target.value)} className={inputCls} /></Field>
                  </div>
                  <div className="bg-[#63A59F]/8 border border-[#63A59F]/20 rounded-xl p-4 flex justify-between items-center">
                    <span className="text-white/60 text-sm">إجمالي الراتب الشهري</span>
                    <span className="text-[#63A59F] font-bold text-xl">{SAR((form.basicSalary || 0) + (form.housingAllowance || 0) + (form.transportAllowance || 0) + (form.foodAllowance || 0) + (form.phoneAllowance || 0) + (form.otherAllowances || 0))} ر.س</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="اسم البنك"><input type="text" value={form.bankName} onChange={e => f('bankName', e.target.value)} className={inputCls} placeholder="بنك الراجحي" /></Field>
                    <Field label="رقم IBAN"><input type="text" value={form.iban} onChange={e => f('iban', e.target.value)} className={inputCls} placeholder="SA0000000000000000000000" /></Field>
                  </div>
                </div>
              )}
              {/* Contact */}
              {tab === 'contact' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="رقم الهاتف"><input type="tel" value={form.phone} onChange={e => f('phone', e.target.value)} className={inputCls} placeholder="0500000000" /></Field>
                  <Field label="البريد الإلكتروني"><input type="email" value={form.email} onChange={e => f('email', e.target.value)} className={inputCls} placeholder="employee@bsmc.sa" /></Field>
                  <div className="md:col-span-2">
                    <Field label="العنوان"><input type="text" value={form.address} onChange={e => f('address', e.target.value)} className={inputCls} placeholder="حائل، الحي، الشارع" /></Field>
                  </div>
                  <div className="md:col-span-2">
                    <Field label="ملاحظات"><textarea value={form.notes} onChange={e => f('notes', e.target.value)} rows={3} className={cn(inputCls, 'resize-none')} /></Field>
                  </div>
                </div>
              )}
              {/* Emergency */}
              {tab === 'emergency' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="اسم جهة الاتصال في حالات الطوارئ"><input type="text" value={form.emergencyName} onChange={e => f('emergencyName', e.target.value)} className={inputCls} placeholder="اسم الشخص" /></Field>
                  <Field label="هاتف الطوارئ"><input type="tel" value={form.emergencyPhone} onChange={e => f('emergencyPhone', e.target.value)} className={inputCls} placeholder="0500000000" /></Field>
                  <Field label="صلة القرابة"><input type="text" value={form.emergencyRelation} onChange={e => f('emergencyRelation', e.target.value)} className={inputCls} placeholder="أب / أخ / زوج" /></Field>
                </div>
              )}
              {/* Navigation between tabs */}
              <div className="flex justify-between items-center pt-2">
                <button type="button"
                  onClick={() => { const i = TABS.findIndex(t => t.id === tab); if (i > 0) setTab(TABS[i-1].id) }}
                  className={cn('text-white/50 text-sm hover:text-white transition', TABS[0].id === tab && 'invisible')}>
                  ← السابق
                </button>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setShowModal(false)} className="px-5 bg-white/5 border border-white/10 text-white/60 hover:text-white rounded-xl text-sm py-2.5">إلغاء</button>
                  {TABS[TABS.length - 1].id === tab ? (
                    <button type="submit" disabled={saving} className="px-6 bg-[#63A59F] text-black font-bold rounded-xl text-sm py-2.5 hover:bg-[#7ABFB9] disabled:opacity-50 transition-colors">
                      {saving ? '...' : editEmp ? 'حفظ التغييرات' : 'إضافة الموظف'}
                    </button>
                  ) : (
                    <button type="button"
                      onClick={() => { const i = TABS.findIndex(t => t.id === tab); if (i < TABS.length - 1) setTab(TABS[i+1].id) }}
                      className="px-6 bg-[#63A59F]/20 text-[#63A59F] border border-[#63A59F]/30 rounded-xl text-sm py-2.5 hover:bg-[#63A59F]/30 transition-colors">
                      التالي →
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
