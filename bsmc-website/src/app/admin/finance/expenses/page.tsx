'use client'

import { useState, useEffect, useCallback } from 'react'
import { deleteAdminItem, upsertAdminItem } from '@/lib/adminDataClient'

/* ── Types ──────────────────────────────────────────────── */
type Expense = {
  id: string
  date: string
  category: string
  description: string
  vendor: string
  amount: number
  paymentMethod: 'cash' | 'bank_transfer' | 'card' | 'cheque'
  reference: string
  status: 'pending' | 'approved' | 'rejected'
  addedBy: string
  notes: string
  createdAt: string
}

const CATS = ['رواتب', 'إيجار', 'مرافق', 'تسويق', 'معدات', 'سفر ومواصلات', 'صيانة', 'قرطاسية', 'ضيافة', 'رسوم وتراخيص', 'أخرى']
const PM_LABELS: Record<string, string> = { cash: 'نقدي', bank_transfer: 'تحويل بنكي', card: 'بطاقة', cheque: 'شيك' }
const STATUS_CFG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  pending:  { label: 'قيد المراجعة', color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20' },
  approved: { label: 'معتمد',         color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  rejected: { label: 'مرفوض',         color: 'text-red-400',     bg: 'bg-red-500/10',     border: 'border-red-500/20' },
}

const SAR = (v: number) => (v || 0).toLocaleString('ar-SA', { maximumFractionDigits: 0 })
const inputCls = 'bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 w-full placeholder-white/25'
const selectCls = `${inputCls} cursor-pointer`

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-white/45 text-xs font-mono uppercase tracking-wider">{label}</label>
      {children}
    </div>
  )
}

const emptyForm = (): Omit<Expense, 'id' | 'createdAt'> => ({
  date: new Date().toISOString().slice(0, 10),
  category: 'أخرى', description: '', vendor: '', amount: 0,
  paymentMethod: 'bank_transfer', reference: '',
  status: 'pending', addedBy: '', notes: '',
})

/* ── Main ───────────────────────────────────────────────── */
export default function ExpensesPage() {
  const [expenses, setExpenses]   = useState<Expense[]>([])
  const [loading, setLoading]     = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem]   = useState<Expense | null>(null)
  const [saving, setSaving]       = useState(false)
  const [form, setForm]           = useState(emptyForm())
  const [search, setSearch]       = useState('')
  const [filterCat, setFilterCat] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterMonth, setFilterMonth]   = useState(new Date().toISOString().slice(0, 7))

  const load = useCallback(async () => {
    const data = await fetch('/api/admin/data?section=finance_expenses').then(r => r.ok ? r.json() : [])
    setExpenses(data); setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault(); setSaving(true)
    try {
      const item: Expense = editItem
        ? { ...editItem, ...form }
        : { ...form, id: Date.now().toString(), createdAt: new Date().toISOString() }
      const saved = await upsertAdminItem('finance_expenses', item)
      setExpenses(prev => editItem ? prev.map(e => e.id === saved.id ? saved : e) : [...prev, saved])
      setShowModal(false)
    } finally {
      setSaving(false)
    }
  }

  const del = async (id: string) => {
    if (!confirm('حذف هذا المصروف؟')) return
    await deleteAdminItem('finance_expenses', id)
    setExpenses(prev => prev.filter(e => e.id !== id))
  }

  const setStatus = async (id: string, status: Expense['status']) => {
    const current = expenses.find(e => e.id === id)
    if (!current) return
    const saved = await upsertAdminItem('finance_expenses', { ...current, status })
    setExpenses(prev => prev.map(e => e.id === id ? saved : e))
  }

  const f = (k: string, v: string | number) => setForm(p => ({ ...p, [k]: v }))

  const filtered = expenses
    .filter(e => filterStatus === 'all' || e.status === filterStatus)
    .filter(e => filterCat === 'all' || e.category === filterCat)
    .filter(e => !filterMonth || e.date.startsWith(filterMonth))
    .filter(e => !search || e.description?.toLowerCase().includes(search.toLowerCase()) || e.vendor?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date))

  const monthTotal = filtered.filter(e => e.status === 'approved').reduce((a, e) => a + (e.amount || 0), 0)
  const pendingTotal = filtered.filter(e => e.status === 'pending').reduce((a, e) => a + (e.amount || 0), 0)

  // Category totals for the month
  const catTotals = CATS.map(cat => ({
    cat,
    total: expenses.filter(e => e.category === cat && e.date.startsWith(filterMonth) && e.status === 'approved').reduce((a, e) => a + e.amount, 0),
  })).filter(c => c.total > 0).sort((a, b) => b.total - a.total)
  const maxCat = Math.max(1, ...catTotals.map(c => c.total))

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">المصروفات</h1>
          <p className="text-white/40 text-sm">تتبع وإدارة مصروفات الشركة</p>
        </div>
        <button onClick={() => { setForm(emptyForm()); setEditItem(null); setShowModal(true) }}
          className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">
          + مصروف جديد
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { l: 'إجمالي المصروفات المعتمدة', v: `${SAR(monthTotal)} ر.س`, c: 'text-[#63A59F]' },
          { l: 'قيد المراجعة', v: `${SAR(pendingTotal)} ر.س`, c: 'text-amber-400' },
          { l: 'عدد المصروفات هذا الشهر', v: filtered.length, c: 'text-white' },
          { l: 'متوسط قيمة المصروف', v: filtered.length ? `${SAR(monthTotal / Math.max(1, filtered.filter(e => e.status === 'approved').length))} ر.س` : '–', c: 'text-blue-400' },
        ].map(s => (
          <div key={s.l} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4 text-center">
            <p className="text-white/35 text-[10px] mb-1">{s.l}</p>
            <p className={`font-bold text-lg ${s.c}`}>{s.v}</p>
          </div>
        ))}
      </div>

      {/* Category breakdown */}
      {catTotals.length > 0 && (
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
          <h3 className="text-white/60 text-xs font-mono uppercase tracking-widest mb-4">توزيع المصروفات حسب الفئة</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {catTotals.slice(0, 8).map(c => (
              <div key={c.cat}>
                <div className="flex justify-between mb-1 text-xs">
                  <span className="text-white/60">{c.cat}</span>
                  <span className="text-[#63A59F] font-mono font-bold">{SAR(c.total)} ر.س</span>
                </div>
                <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-[#63A59F] transition-all" style={{ width: `${(c.total / maxCat) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <input type="text" placeholder="بحث بالوصف أو المورد..." value={search} onChange={e => setSearch(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 w-56 placeholder-white/25" />
        <input type="month" value={filterMonth} onChange={e => setFilterMonth(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none cursor-pointer" />
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none cursor-pointer">
          <option value="all">كل الفئات</option>
          {CATS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none cursor-pointer">
          <option value="all">كل الحالات</option>
          {Object.entries(STATUS_CFG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">💸</p><p>لا يوجد مصروفات</p></div>
      ) : (
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  {['التاريخ', 'الفئة', 'الوصف / المورد', 'طريقة الدفع', 'المبلغ', 'الحالة', ''].map(h => (
                    <th key={h} className="text-right text-white/35 text-xs font-mono py-3 pr-4 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(expense => {
                  const st = STATUS_CFG[expense.status]
                  return (
                    <tr key={expense.id} className="border-b border-white/[0.04] hover:bg-white/[0.02]">
                      <td className="py-3 pr-4 text-white/50 text-xs whitespace-nowrap">{expense.date}</td>
                      <td className="py-3 pr-4 text-white/70 text-xs">{expense.category}</td>
                      <td className="py-3 pr-4">
                        <p className="text-white text-xs font-medium">{expense.description}</p>
                        {expense.vendor && <p className="text-white/35 text-[10px]">{expense.vendor}</p>}
                      </td>
                      <td className="py-3 pr-4 text-white/50 text-xs">{PM_LABELS[expense.paymentMethod] || expense.paymentMethod}</td>
                      <td className="py-3 pr-4">
                        <span className="text-[#63A59F] font-mono font-bold whitespace-nowrap">{SAR(expense.amount)} ر.س</span>
                      </td>
                      <td className="py-3 pr-4">
                        <span className={`text-[10px] border px-2 py-0.5 rounded-full ${st.color} ${st.bg} ${st.border}`}>{st.label}</span>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex gap-2 items-center">
                          {expense.status === 'pending' && (
                            <>
                              <button onClick={() => setStatus(expense.id, 'approved')}
                                className="text-emerald-400 border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/15 text-[10px] px-2 py-1 rounded-lg">✓</button>
                              <button onClick={() => setStatus(expense.id, 'rejected')}
                                className="text-red-400 border border-red-500/20 bg-red-500/5 hover:bg-red-500/15 text-[10px] px-2 py-1 rounded-lg">✕</button>
                            </>
                          )}
                          <button onClick={() => { setForm({ ...expense }); setEditItem(expense); setShowModal(true) }}
                            className="text-white/30 hover:text-[#63A59F] text-[10px] border border-white/10 px-2 py-1 rounded-lg">✎</button>
                          <button onClick={() => del(expense.id)}
                            className="text-white/20 hover:text-red-400 text-[10px] border border-white/10 px-2 py-1 rounded-lg">🗑</button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-white/70 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06] sticky top-0 bg-[#181824] z-10">
              <h2 className="text-white font-bold">{editItem ? 'تعديل المصروف' : 'إضافة مصروف جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Field label="التاريخ *">
                  <input required type="date" value={form.date} onChange={e => f('date', e.target.value)} className={inputCls} />
                </Field>
                <Field label="الفئة *">
                  <select required value={form.category} onChange={e => f('category', e.target.value)} className={selectCls}>
                    {CATS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="الوصف *">
                <input required type="text" value={form.description} onChange={e => f('description', e.target.value)} className={inputCls} placeholder="وصف المصروف..." />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="المورد / الجهة">
                  <input type="text" value={form.vendor} onChange={e => f('vendor', e.target.value)} className={inputCls} placeholder="اسم المورد..." />
                </Field>
                <Field label="المبلغ (ر.س) *">
                  <input required type="number" min="0.01" step="0.01" value={form.amount || ''} onChange={e => f('amount', +e.target.value)} className={inputCls} placeholder="0.00" />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="طريقة الدفع">
                  <select value={form.paymentMethod} onChange={e => f('paymentMethod', e.target.value)} className={selectCls}>
                    {Object.entries(PM_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </Field>
                <Field label="رقم المستند / المرجع">
                  <input type="text" value={form.reference} onChange={e => f('reference', e.target.value)} className={inputCls} placeholder="INV-001..." />
                </Field>
              </div>
              <Field label="الحالة">
                <select value={form.status} onChange={e => f('status', e.target.value)} className={selectCls}>
                  {Object.entries(STATUS_CFG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </Field>
              <Field label="ملاحظات">
                <textarea value={form.notes} onChange={e => f('notes', e.target.value)} className={`${inputCls} h-20 resize-none`} placeholder="ملاحظات..." />
              </Field>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm disabled:opacity-50">
                  {saving ? 'جار الحفظ...' : editItem ? 'حفظ' : 'إضافة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
