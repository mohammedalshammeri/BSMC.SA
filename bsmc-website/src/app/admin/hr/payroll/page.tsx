'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { cn } from '@/lib/utils'
import { deleteAdminItem, upsertAdminItem } from '@/lib/adminDataClient'

/* ── Types ──────────────────────────────────────────────── */
type PayrollStatus = 'pending' | 'confirmed' | 'paid'
type Payroll = {
  id: string; month: string; employeeId: string; employeeName: string; department: string
  basicSalary: number; housingAllowance: number; transportAllowance: number
  foodAllowance: number; phoneAllowance: number; otherAllowances: number
  bonus: number; overtimePay: number
  deductionAbsence: number; deductionLate: number; deductionAdvance: number; deductionOther: number
  grossSalary: number; netSalary: number
  status: PayrollStatus; paidAt: string; notes: string; createdAt: string
}
type Employee = {
  id: string; empId: string; name: string; department: string; status: string
  basicSalary: number; housingAllowance: number; transportAllowance: number
  foodAllowance: number; phoneAllowance: number; otherAllowances: number
}

/* ── Constants ──────────────────────────────────────────── */
const STATUS_CFG: Record<PayrollStatus, { label: string; color: string; bg: string; border: string; next: PayrollStatus | null; nextLabel: string }> = {
  pending:   { label: 'قيد المعالجة', color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20',   next: 'confirmed', nextLabel: 'تأكيد' },
  confirmed: { label: 'مؤكد',          color: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20',    next: 'paid',      nextLabel: 'تسجيل دفع' },
  paid:      { label: 'تم الدفع',       color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', next: null,        nextLabel: '' },
}
const SAR = (v: number) => (v || 0).toLocaleString('ar-SA', { maximumFractionDigits: 0 })
function calcGross(p: Partial<Payroll>) {
  return (p.basicSalary||0) + (p.housingAllowance||0) + (p.transportAllowance||0) + (p.foodAllowance||0) + (p.phoneAllowance||0) + (p.otherAllowances||0) + (p.bonus||0) + (p.overtimePay||0)
}
function calcNet(p: Partial<Payroll>) {
  return calcGross(p) - (p.deductionAbsence||0) - (p.deductionLate||0) - (p.deductionAdvance||0) - (p.deductionOther||0)
}
function printPayslip(p: Payroll) {
  const w = window.open('', '_blank')!
  w.document.write(`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>قسيمة راتب — ${p.employeeName}</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Segoe UI',sans-serif;padding:32px;background:#fff;color:#1a1a2e}
.slip{max-width:580px;margin:auto;border:2px solid #63A59F;border-radius:12px;overflow:hidden}
.head{background:linear-gradient(135deg,#1a1a2e,#0f3460);color:white;padding:24px;display:flex;justify-content:space-between;align-items:start}
.co{font-size:22px;font-weight:900;color:#63A59F}.sub{font-size:11px;opacity:.6;margin-top:4px}
.mo{font-size:18px;font-weight:700;text-align:left}.pay{font-size:11px;opacity:.6;text-align:left;margin-top:4px}
.emp{padding:20px;background:#f8f9fa;display:flex;gap:16px;border-bottom:2px solid #eee}
.av{width:56px;height:56px;border-radius:50%;background:#63A59F;display:flex;align-items:center;justify-content:center;color:white;font-size:24px;font-weight:900;flex-shrink:0}
.en{font-size:16px;font-weight:800}.et{font-size:12px;color:#63A59F;margin-top:2px}.ed{font-size:11px;color:#888}
.body{padding:20px}table{width:100%;border-collapse:collapse;margin-bottom:16px}
th{text-align:right;font-size:11px;color:#888;text-transform:uppercase;letter-spacing:.5px;padding-bottom:8px;border-bottom:1px solid #eee}
td{padding:7px 0;border-bottom:1px dotted #eee;font-size:13px}
td:last-child{text-align:left;font-weight:600}
.total{background:#f0fdf4;border-radius:8px;padding:14px;display:flex;justify-content:space-between;align-items:center}
.tl{font-size:14px;font-weight:700;color:#065f46}.tv{font-size:28px;font-weight:900;color:#059669}
.footer{background:#1a1a2e;color:white;padding:12px 24px;text-align:center;font-size:10px;opacity:.6}
@media print{body{padding:0}.slip{border-radius:0}}</style></head><body>
<div class="slip">
  <div class="head">
    <div><div class="co">BSMC</div><div class="sub">Business Solutions Marketing</div></div>
    <div><div class="mo">قسيمة راتب</div><div class="pay">${p.month}</div></div>
  </div>
  <div class="emp">
    <div class="av">${p.employeeName?.[0]??'?'}</div>
    <div>
      <div class="en">${p.employeeName}</div>
      <div class="et">${p.department||'—'}</div>
      <div class="ed">الحالة: ${STATUS_CFG[p.status]?.label}</div>
    </div>
  </div>
  <div class="body">
    <table>
      <tr><th>المستحقات</th><th></th></tr>
      <tr><td>الراتب الأساسي</td><td>${SAR(p.basicSalary)} ر.س</td></tr>
      ${p.housingAllowance?`<tr><td>بدل السكن</td><td>${SAR(p.housingAllowance)} ر.س</td></tr>`:''}
      ${p.transportAllowance?`<tr><td>بدل النقل</td><td>${SAR(p.transportAllowance)} ر.س</td></tr>`:''}
      ${p.foodAllowance?`<tr><td>بدل الطعام</td><td>${SAR(p.foodAllowance)} ر.س</td></tr>`:''}
      ${p.phoneAllowance?`<tr><td>بدل الهاتف</td><td>${SAR(p.phoneAllowance)} ر.س</td></tr>`:''}
      ${p.otherAllowances?`<tr><td>بدلات أخرى</td><td>${SAR(p.otherAllowances)} ر.س</td></tr>`:''}
      ${p.bonus?`<tr><td>مكافأة</td><td>${SAR(p.bonus)} ر.س</td></tr>`:''}
      ${p.overtimePay?`<tr><td>أجر إضافي</td><td>${SAR(p.overtimePay)} ر.س</td></tr>`:''}
      <tr style="font-weight:800"><td>إجمالي المستحقات</td><td>${SAR(p.grossSalary)} ر.س</td></tr>
    </table>
    ${(p.deductionAbsence||p.deductionLate||p.deductionAdvance||p.deductionOther)?`
    <table>
      <tr><th>الاستقطاعات</th><th></th></tr>
      ${p.deductionAbsence?`<tr><td>خصم الغياب</td><td style="color:#dc2626">−${SAR(p.deductionAbsence)} ر.س</td></tr>`:''}
      ${p.deductionLate?`<tr><td>خصم التأخر</td><td style="color:#dc2626">−${SAR(p.deductionLate)} ر.س</td></tr>`:''}
      ${p.deductionAdvance?`<tr><td>سلفة</td><td style="color:#dc2626">−${SAR(p.deductionAdvance)} ر.س</td></tr>`:''}
      ${p.deductionOther?`<tr><td>خصومات أخرى</td><td style="color:#dc2626">−${SAR(p.deductionOther)} ر.س</td></tr>`:''}
    </table>`:''}
    <div class="total">
      <div class="tl">صافي الراتب</div>
      <div class="tv">${SAR(p.netSalary)} ر.س</div>
    </div>
  </div>
  <div class="footer">تم الإنشاء بواسطة نظام BSMC للموارد البشرية · bsmc.sa</div>
</div>
<script>window.onload=()=>{window.print();window.close()}</script>
</body></html>`)
  w.document.close()
}

/* ── Main Component ─────────────────────────────────────── */
export default function PayrollPage() {
  const now = new Date()
  const [month, setMonth] = useState(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`)
  const [payroll, setPayroll]     = useState<Payroll[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading]     = useState(true)
  const [generating, setGenerating] = useState(false)
  const [editRec, setEditRec]     = useState<Payroll | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving]       = useState(false)
  const [form, setForm] = useState({
    bonus: 0, overtimePay: 0,
    deductionAbsence: 0, deductionLate: 0, deductionAdvance: 0, deductionOther: 0,
    notes: '',
  })

  const load = useCallback(async () => {
    const [p, e] = await Promise.all([
      fetch('/api/admin/data?section=hr_payroll').then(r => r.json()).catch(() => []),
      fetch('/api/admin/data?section=hr_employees').then(r => r.json()).catch(() => []),
    ])
    setPayroll(Array.isArray(p) ? p : [])
    setEmployees(Array.isArray(e) ? e : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  /* filtered by month */
  const monthPayroll = useMemo(() => payroll.filter(p => p.month === month), [payroll, month])
  const activeEmps = useMemo(() => employees.filter(e => e.status === 'active'), [employees])

  /* generate payroll for month */
  const generatePayroll = async () => {
    if (!confirm(`إنشاء كشف رواتب لشهر ${month}؟ سيتم إضافة الموظفين غير الموجودين فقط.`)) return
    setGenerating(true)
    try {
      const created: Payroll[] = []
      for (const emp of activeEmps) {
        const exists = payroll.some(p => p.month === month && p.employeeId === emp.id) || created.some(p => p.month === month && p.employeeId === emp.id)
        if (!exists) {
          const gross = (emp.basicSalary||0) + (emp.housingAllowance||0) + (emp.transportAllowance||0) + (emp.foodAllowance||0) + (emp.phoneAllowance||0) + (emp.otherAllowances||0)
          const saved = await upsertAdminItem('hr_payroll', {
          id: `${Date.now()}-${emp.id}`, month, employeeId: emp.id, employeeName: emp.name, department: emp.department,
          basicSalary: emp.basicSalary||0, housingAllowance: emp.housingAllowance||0, transportAllowance: emp.transportAllowance||0,
          foodAllowance: emp.foodAllowance||0, phoneAllowance: emp.phoneAllowance||0, otherAllowances: emp.otherAllowances||0,
          bonus: 0, overtimePay: 0, deductionAbsence: 0, deductionLate: 0, deductionAdvance: 0, deductionOther: 0,
          grossSalary: gross, netSalary: gross, status: 'pending', paidAt: '', notes: '', createdAt: new Date().toISOString(),
          } as Payroll)
          created.push(saved)
        }
      }
      setPayroll(prev => [...prev, ...created])
    } finally {
      setGenerating(false)
    }
  }

  const openEdit = (rec: Payroll) => {
    setForm({ bonus: rec.bonus, overtimePay: rec.overtimePay, deductionAbsence: rec.deductionAbsence, deductionLate: rec.deductionLate, deductionAdvance: rec.deductionAdvance, deductionOther: rec.deductionOther, notes: rec.notes })
    setEditRec(rec); setShowModal(true)
  }

  const handleSave = async (ev: React.FormEvent) => {
    ev.preventDefault(); if (!editRec) return
    setSaving(true)
    try {
      const merged = { ...editRec, ...form }
      const saved = await upsertAdminItem('hr_payroll', { ...merged, grossSalary: calcGross(merged), netSalary: calcNet(merged) })
      setPayroll(prev => prev.map(p => p.id === editRec.id ? saved : p))
      setShowModal(false)
    } finally {
      setSaving(false)
    }
  }

  const advanceStatus = async (id: string) => {
    const rec = payroll.find(p => p.id === id)
    if (!rec) return
    const cfg = STATUS_CFG[rec.status]
    if (!cfg.next) return
    const paidAt = cfg.next === 'paid' ? (prompt('تاريخ الدفع:', new Date().toISOString().slice(0, 10)) ?? '') : ''
    if (cfg.next === 'paid' && !paidAt) return
    const saved = await upsertAdminItem('hr_payroll', { ...rec, status: cfg.next!, paidAt })
    setPayroll(prev => prev.map(p => p.id === id ? saved : p))
  }

  const deleteRec = async (id: string) => {
    if (!confirm('حذف هذا السجل؟')) return
    await deleteAdminItem('hr_payroll', id)
    setPayroll(prev => prev.filter(p => p.id !== id))
  }

  const exportCSV = () => {
    const headers = ['الموظف', 'القسم', 'الشهر', 'الراتب الأساسي', 'المكافأة', 'إجمالي المستحقات', 'إجمالي الخصومات', 'صافي الراتب', 'الحالة']
    const rows = monthPayroll.map(p => [p.employeeName, p.department, p.month, p.basicSalary, p.bonus, p.grossSalary, (p.deductionAbsence+p.deductionLate+p.deductionAdvance+p.deductionOther), p.netSalary, STATUS_CFG[p.status].label])
    const csv = '\uFEFF' + [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    a.download = `رواتب-${month}.csv`; a.click(); URL.revokeObjectURL(a.href)
  }

  const summary = useMemo(() => ({
    totalGross: monthPayroll.reduce((s, p) => s + p.grossSalary, 0),
    totalNet:   monthPayroll.reduce((s, p) => s + p.netSalary, 0),
    totalDed:   monthPayroll.reduce((s, p) => s + p.deductionAbsence + p.deductionLate + p.deductionAdvance + p.deductionOther, 0),
    paid:       monthPayroll.filter(p => p.status === 'paid').length,
    pending:    monthPayroll.filter(p => p.status === 'pending').length,
    confirmed:  monthPayroll.filter(p => p.status === 'confirmed').length,
  }), [monthPayroll])

  return (
    <div dir="rtl" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">كشف الرواتب</h1>
          <p className="text-white/40 text-sm mt-0.5">معالجة ودفع رواتب الموظفين</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input type="month" value={month} onChange={e => setMonth(e.target.value)}
            className="bg-[#181824] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50" />
          <button onClick={exportCSV} disabled={monthPayroll.length === 0} className="text-white/50 hover:text-white disabled:opacity-30 text-xs border border-white/10 hover:border-white/20 px-4 py-2.5 rounded-xl transition-all">↓ CSV</button>
          <button onClick={generatePayroll} disabled={generating || activeEmps.length === 0}
            className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] disabled:opacity-50 transition-colors">
            {generating ? '...' : '⚡ إنشاء كشف الرواتب'}
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
        {[
          { label: 'إجمالي المستحقات', value: `${SAR(summary.totalGross)} ر.س`, color: 'text-white' },
          { label: 'إجمالي الخصومات', value: `${SAR(summary.totalDed)} ر.س`, color: 'text-red-400' },
          { label: 'صافي الرواتب',    value: `${SAR(summary.totalNet)} ر.س`, color: 'text-[#63A59F]' },
          { label: 'قيد المعالجة',    value: summary.pending, color: 'text-amber-400' },
          { label: 'مؤكد',            value: summary.confirmed, color: 'text-blue-400' },
          { label: 'تم الدفع',        value: summary.paid, color: 'text-emerald-400' },
        ].map(s => (
          <div key={s.label} className="bg-[#181824] border border-white/[0.08] rounded-xl p-3 text-center">
            <p className="text-white/35 text-[10px]">{s.label}</p>
            <p className={`font-bold text-base ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-white/30">جار التحميل...</div>
      ) : monthPayroll.length === 0 ? (
        <div className="text-center py-16 text-white/30">
          <p className="text-4xl mb-3">💰</p>
          <p className="text-base mb-1">لا يوجد كشف رواتب لهذا الشهر</p>
          <p className="text-xs text-white/20">اضغط "إنشاء كشف الرواتب" لإنشاء سجلات تلقائية لجميع الموظفين النشطين</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06]">
                {['الموظف', 'الراتب الأساسي', 'البدلات', 'المكافأة', 'الخصومات', 'الإجمالي', 'الصافي', 'الحالة', ''].map(h => (
                  <th key={h} className="text-right text-white/35 text-xs font-mono py-3 pr-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {monthPayroll.map(p => {
                const st = STATUS_CFG[p.status]
                const allowances = (p.housingAllowance||0)+(p.transportAllowance||0)+(p.foodAllowance||0)+(p.phoneAllowance||0)+(p.otherAllowances||0)
                const deductions = (p.deductionAbsence||0)+(p.deductionLate||0)+(p.deductionAdvance||0)+(p.deductionOther||0)
                return (
                  <tr key={p.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 pr-2">
                      <p className="text-white font-medium">{p.employeeName}</p>
                      <p className="text-white/30 text-[10px]">{p.department}</p>
                    </td>
                    <td className="py-3 text-white/70 font-mono text-xs">{SAR(p.basicSalary)}</td>
                    <td className="py-3 text-white/55 font-mono text-xs">{SAR(allowances)}</td>
                    <td className="py-3 text-emerald-400 font-mono text-xs">{p.bonus ? `+${SAR(p.bonus)}` : '—'}</td>
                    <td className="py-3 text-red-400 font-mono text-xs">{deductions ? `-${SAR(deductions)}` : '—'}</td>
                    <td className="py-3 text-white/80 font-mono font-bold text-xs">{SAR(p.grossSalary)}</td>
                    <td className="py-3 text-[#63A59F] font-mono font-bold text-sm">{SAR(p.netSalary)}</td>
                    <td className="py-3">
                      <span className={cn('text-[10px] border px-2 py-0.5 rounded-full', st.bg, st.border, st.color)}>{st.label}</span>
                    </td>
                    <td className="py-3">
                      <div className="flex gap-1.5 justify-end">
                        {st.next && (
                          <button onClick={() => advanceStatus(p.id)} className={cn('text-[10px] border px-2.5 py-1 rounded-xl transition-colors', st.bg, st.border, st.color, 'hover:opacity-80')}>{st.nextLabel}</button>
                        )}
                        <button onClick={() => openEdit(p)} className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1 rounded-xl transition-all">✎</button>
                        <button onClick={() => printPayslip(p)} className="text-white/30 hover:text-white text-xs border border-white/10 hover:border-white/20 px-2 py-1 rounded-xl transition-all">🖨</button>
                        <button onClick={() => deleteRec(p.id)} className="text-white/20 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-2 py-1 rounded-xl transition-all">✕</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-white/10">
                <td className="py-3 text-white/50 text-xs font-bold pr-2">المجموع ({monthPayroll.length} موظف)</td>
                <td className="py-3 font-mono font-bold text-white/60 text-xs">{SAR(monthPayroll.reduce((s,p)=>s+p.basicSalary,0))}</td>
                <td colSpan={3} />
                <td className="py-3 font-mono font-bold text-white/80 text-xs">{SAR(summary.totalGross)}</td>
                <td className="py-3 font-mono font-bold text-[#63A59F] text-sm">{SAR(summary.totalNet)}</td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {/* Edit Payslip Modal */}
      {showModal && editRec && (
        <div className="fixed inset-0 bg-white/70 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-md p-6" dir="rtl">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h2 className="text-white font-bold">تعديل قسيمة الراتب</h2>
                <p className="text-white/40 text-xs mt-0.5">{editRec.employeeName} — {editRec.month}</p>
              </div>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="bg-white/[0.03] rounded-xl p-4">
                <p className="text-white/40 text-xs font-mono mb-3 uppercase">الراتب الأساسي والبدلات (من ملف الموظف)</p>
                <div className="grid grid-cols-2 gap-y-1.5 text-xs">
                  {[
                    ['الراتب الأساسي', editRec.basicSalary],
                    ['بدل السكن', editRec.housingAllowance],
                    ['بدل النقل', editRec.transportAllowance],
                    ['بدل الطعام', editRec.foodAllowance],
                    ['بدل الهاتف', editRec.phoneAllowance],
                    ['بدلات أخرى', editRec.otherAllowances],
                  ].map(([l, v]) => (
                    <div key={String(l)} className="flex justify-between pr-2">
                      <span className="text-white/40">{l}</span>
                      <span className="text-white/70 font-mono">{SAR(+v)} ر.س</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-white/40 text-[11px] font-mono mb-2 uppercase">الإضافات</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-white/30 text-[10px] mb-1">مكافأة</label>
                    <input type="number" min={0} value={form.bonus} onChange={e => setForm(p => ({ ...p, bonus: +e.target.value }))} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
                  </div>
                  <div>
                    <label className="block text-white/30 text-[10px] mb-1">أجر إضافي</label>
                    <input type="number" min={0} value={form.overtimePay} onChange={e => setForm(p => ({ ...p, overtimePay: +e.target.value }))} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
                  </div>
                </div>
              </div>
              <div>
                <p className="text-white/40 text-[11px] font-mono mb-2 uppercase">الاستقطاعات</p>
                <div className="grid grid-cols-2 gap-3">
                  {[['deductionAbsence','خصم غياب'],['deductionLate','خصم تأخر'],['deductionAdvance','سلفة'],['deductionOther','خصومات أخرى']].map(([k, l]) => (
                    <div key={k}>
                      <label className="block text-white/30 text-[10px] mb-1">{l}</label>
                      <input type="number" min={0} value={(form as Record<string,number|string>)[k] as number}
                        onChange={e => setForm(p => ({ ...p, [k]: +e.target.value }))}
                        className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
                    </div>
                  ))}
                </div>
              </div>
              {/* Live calc preview */}
              <div className="bg-[#63A59F]/8 border border-[#63A59F]/20 rounded-xl p-3">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-white/45">الإجمالي</span>
                  <span className="text-white/80 font-mono">{SAR(calcGross({ ...editRec, ...form }))} ر.س</span>
                </div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-white/45">الاستقطاعات</span>
                  <span className="text-red-400 font-mono">−{SAR((form.deductionAbsence||0)+(form.deductionLate||0)+(form.deductionAdvance||0)+(form.deductionOther||0))} ر.س</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2">
                  <span className="text-[#63A59F] font-bold">صافي الراتب</span>
                  <span className="text-[#63A59F] font-bold text-lg font-mono">{SAR(calcNet({ ...editRec, ...form }))} ر.س</span>
                </div>
              </div>
              <div>
                <label className="block text-white/40 text-[11px] font-mono mb-1.5 uppercase">ملاحظات</label>
                <input type="text" value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 border border-white/10 text-white/60 hover:text-white rounded-xl text-sm py-2.5">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl text-sm py-2.5 hover:bg-[#7ABFB9] disabled:opacity-50 transition-colors">
                  {saving ? '...' : 'حفظ التعديلات'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
