'use client'

import { useState, useEffect, useCallback } from 'react'
import { deleteAdminItem, upsertAdminItem } from '@/lib/adminDataClient'

/* ── Types ─────────────────────────────────────────────── */
type LoanStatus = 'pending' | 'approved' | 'active' | 'fully_paid' | 'cancelled'
type Loan = {
  id: string; employeeId: string; employeeName: string; department: string
  type: 'advance' | 'loan'
  amount: number; approvedDate: string; months: number
  monthlyDeduction: number; deductedSoFar: number
  status: LoanStatus; reason: string; notes: string; createdAt: string
}
type Employee = { id: string; name: string; department: string; status: string }

/* ── Config ─────────────────────────────────────────────── */
const TYPE_CFG = {
  advance: { label: 'سلفة', color: 'text-blue-400',   bg: 'bg-blue-500/10',   border: 'border-blue-500/20' },
  loan:    { label: 'قرض',  color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
}
const STATUS_CFG: Record<LoanStatus, { label: string; color: string; bg: string; border: string }> = {
  pending:    { label: 'قيد المراجعة',    color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20' },
  approved:   { label: 'موافق عليه',      color: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20' },
  active:     { label: 'جاري الاستقطاع', color: 'text-[#63A59F]',   bg: 'bg-[#63A59F]/10',   border: 'border-[#63A59F]/20' },
  fully_paid: { label: 'سُدِّد بالكامل', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  cancelled:  { label: 'ملغى',            color: 'text-white/40',    bg: 'bg-white/5',        border: 'border-white/10' },
}
const SAR = (v: number) => (v || 0).toLocaleString('ar-SA', { maximumFractionDigits: 0 })
const inputCls = 'bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 w-full placeholder-white/25'
const selectCls = `${inputCls} cursor-pointer`
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><label className="text-white/45 text-xs font-mono uppercase tracking-wider">{label}</label>{children}</div>
}

function emptyForm(): Omit<Loan, 'id' | 'createdAt' | 'deductedSoFar' | 'monthlyDeduction'> {
  return { employeeId: '', employeeName: '', department: '', type: 'advance', amount: 0, approvedDate: new Date().toISOString().slice(0, 10), months: 1, status: 'pending', reason: '', notes: '' }
}

/* ── Main ───────────────────────────────────────────────── */
export default function LoansPage() {
  const [loans, setLoans] = useState<Loan[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState<Loan | null>(null)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [form, setForm] = useState(emptyForm())

  const load = useCallback(async () => {
    const [l, e] = await Promise.all([
      fetch('/api/admin/data?section=hr_loans').then(r => r.ok ? r.json() : []),
      fetch('/api/admin/data?section=hr_employees').then(r => r.ok ? r.json() : []),
    ])
    setLoans(l); setEmployees(e); setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault(); setSaving(true)
    try {
      const monthly = form.months > 0 ? Math.ceil(form.amount / form.months) : form.amount
      const item: Loan = editItem
        ? { ...editItem, ...form, monthlyDeduction: monthly }
        : { ...form, id: Date.now().toString(), monthlyDeduction: monthly, deductedSoFar: 0, createdAt: new Date().toISOString() }
      const saved = await upsertAdminItem('hr_loans', item)
      setLoans(prev => editItem ? prev.map(l => l.id === saved.id ? saved : l) : [...prev, saved])
      setShowModal(false)
    } finally {
      setSaving(false)
    }
  }

  const markInstallment = async (loan: Loan) => {
    const nd = Math.min((loan.deductedSoFar || 0) + (loan.monthlyDeduction || 0), loan.amount)
    const saved = await upsertAdminItem('hr_loans', { ...loan, deductedSoFar: nd, status: nd >= loan.amount ? 'fully_paid' : 'active' } as Loan)
    setLoans(prev => prev.map(l => l.id === loan.id ? saved : l))
  }

  const setStatus = async (id: string, status: LoanStatus) => {
    const current = loans.find(l => l.id === id)
    if (!current) return
    const saved = await upsertAdminItem('hr_loans', { ...current, status })
    setLoans(prev => prev.map(l => l.id === id ? saved : l))
  }

  const del = async (id: string) => {
    if (!confirm('حذف هذا السجل؟')) return
    await deleteAdminItem('hr_loans', id)
    setLoans(prev => prev.filter(l => l.id !== id))
  }

  const f = (k: string, v: string | number) => setForm(p => ({ ...p, [k]: v }))

  const filtered = loans
    .filter(l => filterStatus === 'all' || l.status === filterStatus)
    .filter(l => !search || l.employeeName?.toLowerCase().includes(search.toLowerCase()) || l.reason?.toLowerCase().includes(search.toLowerCase()))

  const activeTotal = loans.filter(l => ['active', 'approved'].includes(l.status)).reduce((a, l) => a + (l.amount - (l.deductedSoFar || 0)), 0)
  const monthlyTotal = loans.filter(l => l.status === 'active').reduce((a, l) => a + (l.monthlyDeduction || 0), 0)

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">السلف والقروض</h1>
          <p className="text-white/40 text-sm">إدارة طلبات السلف والقروض</p>
        </div>
        <button onClick={() => { setForm(emptyForm()); setEditItem(null); setShowModal(true) }}
          className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">
          + طلب جديد
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { l: 'إجمالي السجلات',    v: loans.length,                                              c: 'text-white' },
          { l: 'نشطة',              v: loans.filter(l => l.status === 'active').length,           c: 'text-[#63A59F]' },
          { l: 'إجمالي المتبقي',   v: `${SAR(activeTotal)} ر.س`,                                 c: 'text-amber-400' },
          { l: 'الاستقطاع الشهري', v: `${SAR(monthlyTotal)} ر.س`,                               c: 'text-blue-400' },
        ].map(s => (
          <div key={s.l} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4 text-center">
            <p className="text-white/35 text-[10px] mb-1">{s.l}</p>
            <p className={`font-bold text-lg ${s.c}`}>{s.v}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <input type="text" placeholder="بحث بالاسم أو السبب..." value={search} onChange={e => setSearch(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 w-56 placeholder-white/25" />
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none cursor-pointer">
          <option value="all">كل الحالات</option>
          {Object.entries(STATUS_CFG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">💰</p><p>لا يوجد سلف أو قروض</p></div>
      ) : (
        <div className="space-y-3">
          {filtered.map(loan => {
            const remaining = loan.amount - (loan.deductedSoFar || 0)
            const pct = loan.amount > 0 ? Math.min(100, ((loan.deductedSoFar || 0) / loan.amount) * 100) : 0
            const st = STATUS_CFG[loan.status]
            const ty = TYPE_CFG[loan.type]
            return (
              <div key={loan.id} className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="text-white font-bold">{loan.employeeName}</p>
                      <span className={`text-[10px] border px-2 py-0.5 rounded-full ${ty.color} ${ty.bg} ${ty.border}`}>{ty.label}</span>
                      <span className={`text-[10px] border px-2 py-0.5 rounded-full ${st.color} ${st.bg} ${st.border}`}>{st.label}</span>
                    </div>
                    <p className="text-white/40 text-xs">{loan.department} · {loan.approvedDate}</p>
                    {loan.reason && <p className="text-white/50 text-xs mt-1 italic">"{loan.reason}"</p>}
                  </div>
                  <div className="text-start">
                    <p className="text-white/35 text-[10px] mb-0.5">المبلغ الكلي</p>
                    <p className="text-[#63A59F] font-black text-2xl font-mono">{SAR(loan.amount)} <span className="text-sm font-medium">ر.س</span></p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-white/40">تم استقطاع: <span className="text-emerald-400 font-bold font-mono">{SAR(loan.deductedSoFar || 0)} ر.س</span></span>
                    <span className="text-white/40">متبقي: <span className="text-amber-400 font-bold font-mono">{SAR(remaining)} ر.س</span></span>
                  </div>
                  <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-[#63A59F] transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex gap-4 text-xs">
                    <span className="text-white/35">الأقساط: <span className="text-white/70 font-bold">{loan.months} شهر</span></span>
                    <span className="text-white/35">القسط الشهري: <span className="text-blue-400 font-mono font-bold">{SAR(loan.monthlyDeduction)} ر.س</span></span>
                  </div>
                  <div className="flex gap-2">
                    {loan.status === 'active' && (
                      <button onClick={() => markInstallment(loan)}
                        className="text-emerald-400 border border-emerald-500/25 bg-emerald-500/5 hover:bg-emerald-500/15 text-xs px-3 py-1.5 rounded-lg transition-all">
                        ✓ تسجيل قسط
                      </button>
                    )}
                    {loan.status === 'approved' && (
                      <button onClick={() => setStatus(loan.id, 'active')}
                        className="text-[#63A59F] border border-[#63A59F]/25 bg-[#63A59F]/5 hover:bg-[#63A59F]/15 text-xs px-3 py-1.5 rounded-lg transition-all">
                        ▶ تفعيل
                      </button>
                    )}
                    {loan.status === 'pending' && (
                      <button onClick={() => setStatus(loan.id, 'approved')}
                        className="text-blue-400 border border-blue-500/25 bg-blue-500/5 hover:bg-blue-500/15 text-xs px-3 py-1.5 rounded-lg transition-all">
                        ✓ موافقة
                      </button>
                    )}
                    <button onClick={() => { setForm({ ...loan }); setEditItem(loan); setShowModal(true) }}
                      className="text-white/40 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1.5 rounded-lg transition-all">✎</button>
                    <button onClick={() => del(loan.id)}
                      className="text-white/25 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-2 py-1.5 rounded-lg transition-all">✕</button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-white/70 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-md shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold">{editItem ? 'تعديل السلفة' : 'طلب سلفة / قرض جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl leading-none">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <Field label="الموظف *">
                <select required value={form.employeeId} onChange={e => {
                  const emp = employees.find(x => x.id === e.target.value)
                  setForm(p => ({ ...p, employeeId: emp?.id || '', employeeName: emp?.name || '', department: emp?.department || '' }))
                }} className={selectCls}>
                  <option value="">اختر موظفاً</option>
                  {employees.filter(e => e.status === 'active').map(e => <option key={e.id} value={e.id}>{e.name} — {e.department}</option>)}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="النوع">
                  <select value={form.type} onChange={e => f('type', e.target.value)} className={selectCls}>
                    <option value="advance">سلفة</option>
                    <option value="loan">قرض</option>
                  </select>
                </Field>
                <Field label="المبلغ (ر.س) *">
                  <input required type="number" min="1" value={form.amount || ''} onChange={e => f('amount', +e.target.value)} className={inputCls} placeholder="5000" />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="عدد الأقساط (شهر)">
                  <input type="number" min="1" max="36" value={form.months || ''} onChange={e => f('months', +e.target.value)} className={inputCls} placeholder="3" />
                </Field>
                <Field label="تاريخ الطلب">
                  <input type="date" value={form.approvedDate} onChange={e => f('approvedDate', e.target.value)} className={inputCls} />
                </Field>
              </div>
              {form.amount > 0 && form.months > 0 && (
                <div className="bg-[#63A59F]/5 border border-[#63A59F]/15 rounded-xl px-4 py-3 text-sm">
                  <span className="text-white/40">القسط الشهري: </span>
                  <span className="text-[#63A59F] font-black">{SAR(Math.ceil(form.amount / form.months))} ر.س</span>
                </div>
              )}
              <Field label="السبب">
                <input type="text" value={form.reason} onChange={e => f('reason', e.target.value)} className={inputCls} placeholder="سبب الطلب..." />
              </Field>
              <Field label="ملاحظات">
                <textarea value={form.notes} onChange={e => f('notes', e.target.value)} className={`${inputCls} h-20 resize-none`} placeholder="ملاحظات إضافية..." />
              </Field>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm hover:text-white transition-colors">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm hover:bg-[#7ABFB9] transition-colors disabled:opacity-50">
                  {saving ? 'جار الحفظ...' : editItem ? 'حفظ التعديلات' : 'إضافة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
