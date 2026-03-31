'use client'

import { useState, useEffect, useCallback } from 'react'

/* ── Types ─────────────────────────────────────────────── */
type LineItem = { description: string; quantity: number; unitPrice: number }

type RecurringInvoice = {
  id: string
  name: string
  clientName: string
  clientEmail: string
  clientPhone: string
  items: LineItem[]
  discount: number
  tax: number
  frequency: 'monthly' | 'quarterly' | 'biannual' | 'annual'
  startDate: string
  nextDueDate: string
  endDate: string
  autoGenerate: boolean
  status: 'active' | 'paused' | 'ended'
  lastGeneratedAt: string
  timesGenerated: number
  notes: string
  createdAt: string
}

type Invoice = {
  id: string; number: string; clientName: string; clientPhone: string; clientEmail: string
  date: string; dueDate: string; items: LineItem[]; discount: number; tax: number
  status: string; notes: string; relatedQuote: string; createdAt: string
}

/* ── Constants ─────────────────────────────────────────── */
const FREQ = {
  monthly:   { label: 'شهري',      days: 30,  color: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20' },
  quarterly: { label: 'ربع سنوي', days: 90,  color: 'text-purple-400',  bg: 'bg-purple-500/10',  border: 'border-purple-500/20' },
  biannual:  { label: 'نصف سنوي', days: 182, color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20' },
  annual:    { label: 'سنوي',      days: 365, color: 'text-[#63A59F]',   bg: 'bg-[#63A59F]/10',   border: 'border-[#63A59F]/20' },
}

const STATUS_CFG = {
  active: { label: 'نشط',      color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', dot: 'bg-emerald-500' },
  paused: { label: 'موقوف',    color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20',   dot: 'bg-amber-500' },
  ended:  { label: 'منتهي',    color: 'text-white/35',    bg: 'bg-white/5',        border: 'border-white/10',       dot: 'bg-white/25' },
}

const SAR = (v: number) => (v || 0).toLocaleString('ar-SA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function calcTotal(items: LineItem[], discount: number, tax: number) {
  const sub = items.reduce((s, i) => s + (i.quantity || 0) * (i.unitPrice || 0), 0)
  const after = sub - sub * (discount || 0) / 100
  return after + after * (tax || 0) / 100
}

function nextDate(from: string, freq: RecurringInvoice['frequency']) {
  const d = new Date(from)
  const days = FREQ[freq].days
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

function daysUntil(date: string) {
  return Math.ceil((new Date(date).getTime() - Date.now()) / (1000 * 3600 * 24))
}

function genInvoiceNumber(existing: Invoice[]) {
  const year = new Date().getFullYear()
  const nums = existing.map(i => parseInt(i.number?.split('-').pop() || '0')).filter(n => !isNaN(n))
  return `INV-${year}-${String(Math.max(0, ...nums) + 1).padStart(3, '0')}`
}

const inputCls  = 'bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 w-full placeholder-white/25'
const selectCls = `${inputCls} cursor-pointer`

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-white/40 text-xs font-mono uppercase tracking-wider">{label}</label>
      {children}
    </div>
  )
}

const emptyForm = (): Omit<RecurringInvoice, 'id' | 'createdAt' | 'lastGeneratedAt' | 'timesGenerated'> => ({
  name: '', clientName: '', clientEmail: '', clientPhone: '',
  items: [{ description: '', quantity: 1, unitPrice: 0 }],
  discount: 0, tax: 15,
  frequency: 'monthly',
  startDate: new Date().toISOString().slice(0, 10),
  nextDueDate: nextDate(new Date().toISOString().slice(0, 10), 'monthly'),
  endDate: '',
  autoGenerate: false,
  status: 'active',
  notes: '',
})

/* ── Main ─────────────────────────────────────────────── */
export default function RecurringInvoicesPage() {
  const [records, setRecords]       = useState<RecurringInvoice[]>([])
  const [loading, setLoading]       = useState(true)
  const [showModal, setShowModal]   = useState(false)
  const [editItem, setEditItem]     = useState<RecurringInvoice | null>(null)
  const [saving, setSaving]         = useState(false)
  const [generating, setGenerating] = useState<string | null>(null)
  const [generated, setGenerated]   = useState<string | null>(null)
  const [form, setForm]             = useState(emptyForm())
  const [filterStatus, setFilterStatus] = useState('all')

  const load = useCallback(async () => {
    const data = await fetch('/api/admin/data?section=finance_recurring_invoices').then(r => r.ok ? r.json() : [])
    setRecords(data)
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const persist = (list: RecurringInvoice[]) =>
    fetch('/api/admin/data?section=finance_recurring_invoices', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list),
    })

  /* ── Submit form ── */
  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    setSaving(true)
    // auto-set nextDueDate from startDate + freq if creating
    const formWithNext = {
      ...form,
      nextDueDate: form.nextDueDate || nextDate(form.startDate, form.frequency),
    }
    const next = editItem
      ? records.map(r => r.id === editItem.id ? { ...editItem, ...formWithNext } : r)
      : [...records, {
          ...formWithNext,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
          lastGeneratedAt: '',
          timesGenerated: 0,
        }]
    await persist(next)
    setRecords(next)
    setSaving(false)
    setShowModal(false)
  }

  /* ── Generate invoice now ── */
  const generateNow = async (rec: RecurringInvoice) => {
    setGenerating(rec.id)
    try {
      // load existing invoices
      const invoices: Invoice[] = await fetch('/api/admin/data?section=finance_invoices').then(r => r.ok ? r.json() : [])
      const today = new Date().toISOString().slice(0, 10)
      const dueD  = nextDate(today, rec.frequency)
      const newInv: Invoice = {
        id: Date.now().toString(),
        number: genInvoiceNumber(invoices),
        clientName: rec.clientName,
        clientPhone: rec.clientPhone,
        clientEmail: rec.clientEmail,
        date: today,
        dueDate: dueD,
        items: rec.items,
        discount: rec.discount,
        tax: rec.tax,
        status: 'draft',
        notes: `فاتورة متكررة — ${rec.name}${rec.notes ? '\n' + rec.notes : ''}`,
        relatedQuote: '',
        createdAt: new Date().toISOString(),
      }
      await fetch('/api/admin/data?section=finance_invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify([...invoices, newInv]),
      })
      // update recurring record
      const updated = records.map(r => r.id === rec.id ? {
        ...r,
        lastGeneratedAt: new Date().toISOString(),
        timesGenerated: (r.timesGenerated || 0) + 1,
        nextDueDate: nextDate(today, rec.frequency),
      } : r)
      await persist(updated)
      setRecords(updated)
      setGenerated(newInv.number)
      setTimeout(() => setGenerated(null), 4000)
    } catch { /* silent fail */ }
    setGenerating(null)
  }

  /* ── Toggle status ── */
  const toggleStatus = async (id: string, status: RecurringInvoice['status']) => {
    const next = records.map(r => r.id === id ? { ...r, status } : r)
    await persist(next); setRecords(next)
  }

  const del = async (id: string) => {
    if (!confirm('حذف هذا القالب المتكرر؟')) return
    const next = records.filter(r => r.id !== id)
    await persist(next); setRecords(next)
  }

  const f = (k: string, v: unknown) => setForm(p => ({ ...p, [k]: v }))
  const addItem = () => setForm(p => ({ ...p, items: [...p.items, { description: '', quantity: 1, unitPrice: 0 }] }))
  const removeItem = (i: number) => setForm(p => ({ ...p, items: p.items.filter((_, idx) => idx !== i) }))
  const setItem = (i: number, k: string, v: string | number) =>
    setForm(p => ({ ...p, items: p.items.map((it, idx) => idx === i ? { ...it, [k]: v } : it) }))

  const filtered = records.filter(r => filterStatus === 'all' || r.status === filterStatus)
  const active = records.filter(r => r.status === 'active')
  const monthlyRevenue = active.reduce((a, r) => {
    const total = calcTotal(r.items, r.discount, r.tax)
    const multiplier = r.frequency === 'monthly' ? 1 : r.frequency === 'quarterly' ? 1/3 : r.frequency === 'biannual' ? 1/6 : 1/12
    return a + total * multiplier
  }, 0)

  // overdue check: nextDueDate in the past and status=active
  const overdue = active.filter(r => daysUntil(r.nextDueDate) < 0)
  const dueSoon = active.filter(r => { const d = daysUntil(r.nextDueDate); return d >= 0 && d <= 7 })

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">الفواتير المتكررة</h1>
          <p className="text-white/40 text-sm">قوالب تتكرر تلقائياً وتولّد فواتير دورية</p>
        </div>
        <button onClick={() => { setForm(emptyForm()); setEditItem(null); setShowModal(true) }}
          className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">
          + قالب جديد
        </button>
      </div>

      {/* Generated toast */}
      {generated && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 flex items-center gap-3 text-emerald-400">
          <span className="text-xl">✓</span>
          <p className="font-medium">تم توليد الفاتورة <span className="font-mono font-black">{generated}</span> بنجاح وأُضيفت لقائمة الفواتير</p>
        </div>
      )}

      {/* Alerts */}
      {overdue.length > 0 && (
        <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 flex items-center gap-3">
          <span className="text-red-400 text-xl">⚠</span>
          <p className="text-red-400 text-sm font-medium">{overdue.length} فاتورة متكررة تجاوز موعد توليدها — يرجى المراجعة</p>
        </div>
      )}
      {dueSoon.length > 0 && (
        <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 flex items-center gap-3">
          <span className="text-amber-400 text-xl">🔔</span>
          <p className="text-amber-400 text-sm font-medium">{dueSoon.length} فاتورة تستحق خلال 7 أيام</p>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { l: 'قوالب نشطة',              v: active.length,                           c: 'text-emerald-400' },
          { l: 'إيراد شهري تقديري',        v: `${SAR(monthlyRevenue)} ر.س`,           c: 'text-[#63A59F]' },
          { l: 'تستحق هذا الأسبوع',        v: dueSoon.length + overdue.length,        c: overdue.length > 0 ? 'text-red-400' : 'text-amber-400' },
          { l: 'إجمالي الفواتير المولّدة', v: records.reduce((a, r) => a + (r.timesGenerated || 0), 0), c: 'text-blue-400' },
        ].map(s => (
          <div key={s.l} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4 text-center">
            <p className="text-white/35 text-[10px] mb-1">{s.l}</p>
            <p className={`font-black text-2xl ${s.c}`}>{s.v}</p>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 bg-white/[0.03] border border-white/[0.08] rounded-xl p-1 w-fit">
        {[['all', `الكل (${records.length})`], ['active', `نشط (${active.length})`], ['paused', 'موقوف'], ['ended', 'منتهي']].map(([v, l]) => (
          <button key={v} onClick={() => setFilterStatus(v)}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${filterStatus === v ? 'bg-[#63A59F] text-black font-bold' : 'text-white/45 hover:text-white'}`}>
            {l}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30">
          <p className="text-4xl mb-3">🔄</p>
          <p>لا يوجد قوالب فواتير متكررة بعد</p>
          <p className="text-xs mt-2">أضف قالباً للعملاء الذين لديهم اشتراكات أو خدمات دورية</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(rec => {
            const freq = FREQ[rec.frequency]
            const st = STATUS_CFG[rec.status]
            const total = calcTotal(rec.items, rec.discount, rec.tax)
            const days = daysUntil(rec.nextDueDate)
            const isOverdue = days < 0 && rec.status === 'active'
            const isSoon = days >= 0 && days <= 7 && rec.status === 'active'

            return (
              <div key={rec.id} className={`bg-[#181824] border rounded-2xl p-5 transition-all ${isOverdue ? 'border-red-500/30' : isSoon ? 'border-amber-500/20' : 'border-white/[0.08]'}`}>
                <div className="flex flex-wrap items-start gap-4">
                  {/* Main info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className={`w-2 h-2 rounded-full ${st.dot} shrink-0`} />
                      <h3 className="text-white font-bold text-base">{rec.name}</h3>
                      <span className={`text-[10px] border px-2 py-0.5 rounded-full ${freq.color} ${freq.bg} ${freq.border}`}>{freq.label}</span>
                      <span className={`text-[10px] border px-2 py-0.5 rounded-full ${st.color} ${st.bg} ${st.border}`}>{st.label}</span>
                    </div>

                    <p className="text-[#63A59F] text-sm font-medium">{rec.clientName}</p>
                    {rec.clientEmail && <p className="text-white/35 text-xs mt-0.5">{rec.clientEmail}</p>}

                    <div className="flex flex-wrap gap-4 mt-3 text-xs">
                      <div>
                        <p className="text-white/30 mb-0.5">المبلغ</p>
                        <p className="text-white font-mono font-bold">{SAR(total)} ر.س</p>
                      </div>
                      <div>
                        <p className="text-white/30 mb-0.5">الموعد القادم</p>
                        <p className={`font-bold ${isOverdue ? 'text-red-400' : isSoon ? 'text-amber-400' : 'text-white/70'}`}>
                          {rec.nextDueDate}
                          {isOverdue && ' ⚠ متأخر'}
                          {isSoon && !isOverdue && ` (${days} يوم)`}
                        </p>
                      </div>
                      <div>
                        <p className="text-white/30 mb-0.5">مولّد</p>
                        <p className="text-white/60">{rec.timesGenerated || 0} مرة</p>
                      </div>
                      {rec.lastGeneratedAt && (
                        <div>
                          <p className="text-white/30 mb-0.5">آخر توليد</p>
                          <p className="text-white/50">{rec.lastGeneratedAt.slice(0, 10)}</p>
                        </div>
                      )}
                    </div>

                    {rec.items.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {rec.items.slice(0, 3).map((item, i) => (
                          <span key={i} className="text-[10px] bg-white/[0.04] border border-white/[0.06] px-2 py-0.5 rounded-lg text-white/45">
                            {item.description} × {item.quantity}
                          </span>
                        ))}
                        {rec.items.length > 3 && <span className="text-[10px] text-white/25">+{rec.items.length - 3} أخرى</span>}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 shrink-0">
                    {rec.status !== 'ended' && (
                      <button onClick={() => generateNow(rec)}
                        disabled={generating === rec.id}
                        className={`text-xs font-bold px-4 py-2 rounded-xl border transition-all disabled:opacity-50 ${
                          isOverdue
                            ? 'bg-red-500/15 border-red-500/30 text-red-400 hover:bg-red-500/25'
                            : 'bg-[#63A59F]/10 border-[#63A59F]/25 text-[#63A59F] hover:bg-[#63A59F]/20'
                        }`}>
                        {generating === rec.id ? '⏳ جار...' : '⬇ توليد فاتورة الآن'}
                      </button>
                    )}
                    <div className="flex gap-1">
                      {rec.status === 'active' && (
                        <button onClick={() => toggleStatus(rec.id, 'paused')}
                          className="text-[10px] border border-amber-500/20 text-amber-400 bg-amber-500/5 hover:bg-amber-500/15 px-2 py-1.5 rounded-lg flex-1">
                          ⏸ إيقاف
                        </button>
                      )}
                      {rec.status === 'paused' && (
                        <button onClick={() => toggleStatus(rec.id, 'active')}
                          className="text-[10px] border border-emerald-500/20 text-emerald-400 bg-emerald-500/5 hover:bg-emerald-500/15 px-2 py-1.5 rounded-lg flex-1">
                          ▶ تشغيل
                        </button>
                      )}
                      {rec.status !== 'ended' && (
                        <button onClick={() => toggleStatus(rec.id, 'ended')}
                          className="text-[10px] border border-white/10 text-white/30 hover:text-white/60 px-2 py-1.5 rounded-lg">
                          ■ إنهاء
                        </button>
                      )}
                      <button onClick={() => { setForm({ ...rec }); setEditItem(rec); setShowModal(true) }}
                        className="text-[10px] border border-white/10 text-white/30 hover:text-[#63A59F] px-2 py-1.5 rounded-lg">✎</button>
                      <button onClick={() => del(rec.id)}
                        className="text-[10px] border border-white/10 text-white/20 hover:text-red-400 px-2 py-1.5 rounded-lg">🗑</button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06] sticky top-0 bg-[#181824] z-10">
              <h2 className="text-white font-bold">{editItem ? 'تعديل القالب المتكرر' : 'قالب فاتورة متكررة جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl leading-none">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Template name + client */}
              <Field label="اسم القالب *">
                <input required type="text" value={form.name} onChange={e => f('name', e.target.value)}
                  className={inputCls} placeholder="اشتراك شهري — العميل..." />
              </Field>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Field label="اسم العميل *">
                  <input required type="text" value={form.clientName} onChange={e => f('clientName', e.target.value)} className={inputCls} />
                </Field>
                <Field label="البريد الإلكتروني">
                  <input type="email" value={form.clientEmail} onChange={e => f('clientEmail', e.target.value)} className={inputCls} />
                </Field>
                <Field label="رقم الهاتف">
                  <input type="text" value={form.clientPhone} onChange={e => f('clientPhone', e.target.value)} className={inputCls} />
                </Field>
              </div>

              {/* Frequency + dates */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Field label="التكرار *">
                  <select value={form.frequency}
                    onChange={e => {
                      f('frequency', e.target.value)
                      f('nextDueDate', nextDate(form.startDate, e.target.value as RecurringInvoice['frequency']))
                    }}
                    className={selectCls}>
                    {Object.entries(FREQ).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </Field>
                <Field label="تاريخ البداية">
                  <input type="date" value={form.startDate}
                    onChange={e => { f('startDate', e.target.value); f('nextDueDate', nextDate(e.target.value, form.frequency)) }}
                    className={inputCls} />
                </Field>
                <Field label="الموعد القادم">
                  <input type="date" value={form.nextDueDate} onChange={e => f('nextDueDate', e.target.value)} className={inputCls} />
                </Field>
                <Field label="تاريخ الانتهاء">
                  <input type="date" value={form.endDate} onChange={e => f('endDate', e.target.value)} className={inputCls} />
                </Field>
              </div>

              {/* Tax/discount + status */}
              <div className="grid grid-cols-3 gap-3">
                <Field label="خصم %">
                  <input type="number" min="0" max="100" step="0.01" value={form.discount}
                    onChange={e => f('discount', +e.target.value)} className={inputCls} />
                </Field>
                <Field label="ضريبة %">
                  <input type="number" min="0" max="100" step="0.01" value={form.tax}
                    onChange={e => f('tax', +e.target.value)} className={inputCls} />
                </Field>
                <Field label="الحالة">
                  <select value={form.status} onChange={e => f('status', e.target.value)} className={selectCls}>
                    {Object.entries(STATUS_CFG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </Field>
              </div>

              {/* Line items */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-white/40 text-xs font-mono uppercase tracking-wider">بنود الفاتورة *</label>
                  <button type="button" onClick={addItem}
                    className="text-[#63A59F] text-xs border border-[#63A59F]/30 px-3 py-1 rounded-lg hover:bg-[#63A59F]/10">+ بند</button>
                </div>
                {form.items.map((item, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <input type="text" placeholder="الوصف..." value={item.description}
                      onChange={e => setItem(i, 'description', e.target.value)}
                      className={`${inputCls} flex-[3]`} />
                    <input type="number" min="1" placeholder="الكمية" value={item.quantity}
                      onChange={e => setItem(i, 'quantity', +e.target.value)}
                      className={`${inputCls} w-20 flex-shrink-0`} />
                    <input type="number" min="0" step="0.01" placeholder="السعر" value={item.unitPrice}
                      onChange={e => setItem(i, 'unitPrice', +e.target.value)}
                      className={`${inputCls} w-28 flex-shrink-0`} />
                    {form.items.length > 1 && (
                      <button type="button" onClick={() => removeItem(i)}
                        className="text-white/25 hover:text-red-400 text-lg shrink-0 px-1">×</button>
                    )}
                  </div>
                ))}
                {/* Preview total */}
                <div className="flex justify-end mt-1">
                  <span className="text-[#63A59F] text-xs font-mono font-bold border border-[#63A59F]/20 bg-[#63A59F]/5 px-3 py-1 rounded-lg">
                    المجموع: {SAR(calcTotal(form.items, form.discount, form.tax))} ر.س
                  </span>
                </div>
              </div>

              <Field label="ملاحظات">
                <textarea value={form.notes} onChange={e => f('notes', e.target.value)}
                  className={`${inputCls} h-16 resize-none`} placeholder="ملاحظات تُضاف للفاتورة عند التوليد..." />
              </Field>

              <label className="flex items-center gap-3 cursor-pointer group">
                <div className={`w-10 h-5 rounded-full transition-all ${form.autoGenerate ? 'bg-[#63A59F]' : 'bg-white/10'}`}
                  onClick={() => f('autoGenerate', !form.autoGenerate)}>
                  <div className={`w-5 h-5 rounded-full bg-white shadow transition-all ${form.autoGenerate ? 'translate-x-5' : 'translate-x-0'}`} />
                </div>
                <span className="text-white/60 text-sm group-hover:text-white/80">توليد تلقائي عند حلول الموعد</span>
              </label>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm">إلغاء</button>
                <button type="submit" disabled={saving}
                  className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm disabled:opacity-50">
                  {saving ? 'جار الحفظ...' : editItem ? 'حفظ التعديلات' : 'إنشاء القالب'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
