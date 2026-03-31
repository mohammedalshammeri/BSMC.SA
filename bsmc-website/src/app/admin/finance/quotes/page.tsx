'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

type LineItem = { description: string; quantity: number; unitPrice: number }
type Quote = {
  id: string; number: string; clientName: string; clientPhone: string; clientEmail: string
  date: string; validUntil: string; items: LineItem[]; discount: number; tax: number
  status: 'draft' | 'sent' | 'accepted' | 'rejected'; notes: string; createdAt: string
}

const STATUS = {
  draft:    { label: 'مسودة',  color: 'text-white/40',  bg: 'bg-white/5 border-white/10' },
  sent:     { label: 'مرسل',   color: 'text-blue-400',  bg: 'bg-blue-500/10 border-blue-500/20' },
  accepted: { label: 'مقبول',  color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  rejected: { label: 'مرفوض', color: 'text-red-400',   bg: 'bg-red-500/10 border-red-500/20' },
}

const SAR = (v: number) => v.toLocaleString('ar-SA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function calcTotals(items: LineItem[], discount: number, tax: number) {
  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
  const discountAmt = subtotal * discount / 100
  const afterDiscount = subtotal - discountAmt
  const taxAmt = afterDiscount * tax / 100
  return { subtotal, discountAmt, afterDiscount, taxAmt, total: afterDiscount + taxAmt }
}

function genNumber(existing: Quote[]) {
  const year = new Date().getFullYear()
  const nums = existing.map(q => parseInt(q.number.split('-').pop() || '0')).filter(n => !isNaN(n))
  return `QUO-${year}-${String(Math.max(0, ...nums) + 1).padStart(3, '0')}`
}

function printQuote(q: Quote) {
  const t = calcTotals(q.items, q.discount, q.tax)
  const w = window.open('', '_blank')!
  w.document.write(`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>${q.number}</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;padding:40px;color:#1a1a2e;background:white;font-size:14px}
.header{display:flex;justify-content:space-between;align-items:flex-start;padding-bottom:24px;border-bottom:3px solid #63A59F;margin-bottom:28px}
.brand-name{font-size:26px;font-weight:900;color:#1a1a2e}.brand-sub{font-size:10px;color:#63A59F;letter-spacing:3px;text-transform:uppercase;margin-top:3px}
.brand-info{font-size:11px;color:#888;margin-top:10px;line-height:1.8}
.doc-type{font-size:22px;font-weight:800;text-align:left}.doc-number{font-size:13px;color:#63A59F;font-family:monospace;text-align:left;margin-top:4px}
.parties{display:flex;gap:24px;background:#f8f9ff;border-radius:10px;padding:20px;margin-bottom:28px}
.party{flex:1}.party-lbl{font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#aaa;margin-bottom:6px}
.party-name{font-size:16px;font-weight:700}.party-info{font-size:12px;color:#666;margin-top:3px;line-height:1.7}
.dates{text-align:left}.dates p{font-size:12px;color:#666;line-height:1.9}
table{width:100%;border-collapse:collapse;margin-bottom:24px}thead tr{background:#1a1a2e}
thead th{color:white;padding:10px 14px;text-align:right;font-size:12px}
tbody tr:nth-child(even){background:#f9f9ff}tbody td{padding:10px 14px;border-bottom:1px solid #eee;font-size:13px}
.totals-wrap{display:flex;justify-content:flex-end}.totals{width:280px}
.t-row{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #eee;font-size:13px;color:#555}
.t-grand{font-size:17px;font-weight:800;color:#1a1a2e;border-top:2px solid #63A59F;border-bottom:2px solid #63A59F;padding:10px 0;margin-top:4px}
.notes-box{background:#f8f9ff;border-right:3px solid #63A59F;padding:14px;margin-top:24px;border-radius:4px}
.notes-lbl{font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#aaa;margin-bottom:5px}
.footer{margin-top:40px;padding-top:20px;border-top:1px solid #eee;display:flex;justify-content:space-between;align-items:center}
.sig-box{width:120px;height:60px;border:1px dashed #ccc;border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:10px;color:#bbb}
@media print{body{padding:20px}}</style></head><body>
<div class="header">
  <div><div class="brand-name">BSMC</div><div class="brand-sub">Business Solutions Marketing</div>
  <div class="brand-info">حائل، المملكة العربية السعودية<br>info@bsmc.sa</div></div>
  <div><div class="doc-type">عرض سعر</div><div class="doc-number">${q.number}</div>
  <div class="dates" style="margin-top:10px"><p>تاريخ الإصدار: ${q.date}</p><p>صالح حتى: ${q.validUntil || 'غير محدد'}</p></div></div>
</div>
<div class="parties">
  <div class="party"><div class="party-lbl">مقدم لـ</div><div class="party-name">${q.clientName}</div>
  <div class="party-info">${q.clientPhone}<br>${q.clientEmail}</div></div>
  <div class="dates"><div class="party-lbl">الحالة</div><div class="party-name">${STATUS[q.status].label}</div></div>
</div>
<table><thead><tr><th>الوصف</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead><tbody>
${q.items.map(i => `<tr><td>${i.description}</td><td>${i.quantity}</td><td>${SAR(i.unitPrice)} ر.س</td><td>${SAR(i.quantity * i.unitPrice)} ر.س</td></tr>`).join('')}
</tbody></table>
<div class="totals-wrap"><div class="totals">
<div class="t-row"><span>الإجمالي الفرعي</span><span>${SAR(t.subtotal)} ر.س</span></div>
${t.discountAmt > 0 ? `<div class="t-row"><span>خصم (${q.discount}%)</span><span>- ${SAR(t.discountAmt)} ر.س</span></div>` : ''}
<div class="t-row"><span>ض.ق.م (${q.tax}%)</span><span>${SAR(t.taxAmt)} ر.س</span></div>
<div class="t-row t-grand"><span>الإجمالي الكلي</span><span>${SAR(t.total)} ر.س</span></div>
</div></div>
${q.notes ? `<div class="notes-box"><div class="notes-lbl">ملاحظات</div><div>${q.notes}</div></div>` : ''}
<div class="footer"><div class="sig-box">التوقيع والختم</div><div style="font-size:11px;color:#aaa;text-align:left">BSMC © ${new Date().getFullYear()}</div></div>
</body></html>`)
  w.document.close(); w.focus(); setTimeout(() => w.print(), 400)
}

const emptyForm = () => ({
  clientName: '', clientPhone: '', clientEmail: '', date: new Date().toISOString().slice(0, 10),
  validUntil: '', items: [{ description: '', quantity: 1, unitPrice: 0 }] as LineItem[],
  discount: 0, tax: 15, status: 'draft' as Quote['status'], notes: '',
})

export default function QuotesPage() {
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editQuote, setEditQuote] = useState<Quote | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [saving, setSaving] = useState(false)
  const [sendingEmail, setSendingEmail] = useState<string | null>(null)
  const [emailMsg, setEmailMsg] = useState<{id:string;ok:boolean;text:string} | null>(null)

  const sendEmail = async (q: Quote) => {
    setSendingEmail(q.id)
    setEmailMsg(null)
    try {
      const res = await fetch('/api/admin/email/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ docType: 'quote', docId: q.id }),
      })
      const data = await res.json()
      if (res.ok) {
        setQuotes(p => p.map(i => i.id === q.id ? { ...i, status: 'sent' } : i))
        setEmailMsg({ id: q.id, ok: true, text: '✓ تم الإرسال بنجاح' })
      } else {
        setEmailMsg({ id: q.id, ok: false, text: data.error ?? 'فشل الإرسال' })
      }
    } finally {
      setSendingEmail(null)
      setTimeout(() => setEmailMsg(null), 4000)
    }
  }

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/data?section=finance_quotes')
      if (res.ok) setQuotes(await res.json())
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const save = async (list: Quote[]) => {
    await fetch('/api/admin/data?section=finance_quotes', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(list),
    })
  }

  const openAdd = () => { setForm(emptyForm()); setEditQuote(null); setShowModal(true) }
  const openEdit = (q: Quote) => {
    setForm({ clientName: q.clientName, clientPhone: q.clientPhone, clientEmail: q.clientEmail, date: q.date, validUntil: q.validUntil, items: [...q.items], discount: q.discount, tax: q.tax, status: q.status, notes: q.notes })
    setEditQuote(q); setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let updated: Quote[]
    if (editQuote) {
      updated = quotes.map(q => q.id === editQuote.id ? { ...q, ...form } : q)
    } else {
      updated = [...quotes, { ...form, id: Date.now().toString(), number: genNumber(quotes), createdAt: new Date().toISOString() }]
    }
    await save(updated); setQuotes(updated); setSaving(false); setShowModal(false)
  }

  const deleteQuote = async (id: string) => {
    if (!confirm('حذف عرض السعر؟')) return
    const updated = quotes.filter(q => q.id !== id)
    await save(updated); setQuotes(updated)
  }

  const setItem = (idx: number, field: keyof LineItem, val: string | number) =>
    setForm(p => ({ ...p, items: p.items.map((it, i) => i === idx ? { ...it, [field]: field !== 'description' ? +val : val } : it) }))

  const addItem = () => setForm(p => ({ ...p, items: [...p.items, { description: '', quantity: 1, unitPrice: 0 }] }))
  const removeItem = (idx: number) => setForm(p => ({ ...p, items: p.items.filter((_, i) => i !== idx) }))

  const filtered = filterStatus === 'all' ? quotes : quotes.filter(q => q.status === filterStatus)
  const totalValue = quotes.reduce((s, q) => s + calcTotals(q.items, q.discount, q.tax).total, 0)
  const t = calcTotals(form.items, form.discount, form.tax)

  const exportCSV = () => {
    const rows = [
      ['الرقم', 'العميل', 'البريد الإلكتروني', 'الهاتف', 'التاريخ', 'صالح حتى', 'الحالة', 'الإجمالي (ر.س)', 'تاريخ الإنشاء'],
      ...quotes.map(q => {
        const tot = calcTotals(q.items, q.discount, q.tax).total
        return [q.number, q.clientName, q.clientEmail, q.clientPhone, q.date, q.validUntil, STATUS[q.status].label, tot.toFixed(2), q.createdAt.slice(0, 10)]
      }),
    ]
    const csv = '\uFEFF' + rows.map(r => r.map(f => `"${String(f ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    a.download = `عروض-أسعار-${new Date().toISOString().slice(0, 10)}.csv`
    a.click(); URL.revokeObjectURL(a.href)
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">عروض الأسعار</h1>
          <p className="text-white/40 text-sm mt-0.5">إنشاء وإدارة عروض الأسعار للعملاء</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="text-white/50 hover:text-white text-xs border border-white/10 hover:border-white/20 px-4 py-2.5 rounded-xl transition-all">↓ تصدير CSV</button>
          <button onClick={openAdd} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ عرض سعر جديد</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#181824] border border-white/[0.08] rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">إجمالي العروض</p>
          <p className="text-white font-bold text-2xl">{quotes.length}</p>
        </div>
        {(['sent', 'accepted', 'rejected'] as const).map(s => (
          <div key={s} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4">
            <p className="text-white/40 text-xs mb-1">{STATUS[s].label}</p>
            <p className={cn('font-bold text-2xl', STATUS[s].color)}>{quotes.filter(q => q.status === s).length}</p>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 bg-white/5 border border-white/10 rounded-xl p-1 w-fit">
        {[['all', 'الكل'], ...Object.entries(STATUS).map(([k, v]) => [k, v.label])].map(([v, l]) => (
          <button key={v} onClick={() => setFilterStatus(v)}
            className={cn('px-4 py-1.5 rounded-lg text-sm transition-all', filterStatus === v ? 'bg-[#63A59F] text-black font-semibold' : 'text-white/50 hover:text-white')}>
            {l}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">📄</p><p>لا توجد عروض أسعار</p></div>
      ) : (
        <div className="space-y-2">
          {filtered.map(q => {
            const totals = calcTotals(q.items, q.discount, q.tax)
            const s = STATUS[q.status]
            return (
              <div key={q.id} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4 flex flex-wrap items-center gap-4 hover:border-white/15 transition-all">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-white font-mono text-sm font-bold">{q.number}</span>
                    <span className={cn('text-xs border px-2 py-0.5 rounded-full', s.bg, s.color)}>{s.label}</span>
                  </div>
                  <p className="text-white font-medium">{q.clientName}</p>
                  <p className="text-white/35 text-xs">{q.date} {q.validUntil && `· صالح حتى ${q.validUntil}`}</p>
                </div>
                <div className="text-left">
                  <p className="text-[#63A59F] font-bold text-lg">{SAR(totals.total)} <span className="text-xs text-white/30">ر.س</span></p>
                  <p className="text-white/30 text-xs">{q.items.length} بند</p>
                </div>
                <div className="flex gap-2">
                  {emailMsg?.id === q.id && (
                    <span className={`text-xs px-2 py-1 rounded-lg ${emailMsg.ok ? 'text-emerald-400 bg-emerald-500/10' : 'text-red-400 bg-red-500/10'}`}>{emailMsg.text}</span>
                  )}
                  <button
                    onClick={() => sendEmail(q)}
                    disabled={sendingEmail === q.id || !q.clientEmail}
                    title={!q.clientEmail ? 'لا يوجد بريد إلكتروني' : 'إرسال عرض السعر بالبريد الإلكتروني'}
                    className="text-white/40 hover:text-blue-400 disabled:opacity-30 text-xs border border-white/10 hover:border-blue-500/30 px-3 py-1.5 rounded-lg transition-all">
                    {sendingEmail === q.id ? 'جار...' : '📧 إرسال'}
                  </button>
                  <button onClick={() => printQuote(q)} className="text-white/40 hover:text-white text-xs border border-white/10 hover:border-white/20 px-3 py-1.5 rounded-lg transition-all">🖨 طباعة</button>
                  <button onClick={() => openEdit(q)} className="text-white/40 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-3 py-1.5 rounded-lg transition-all">تعديل</button>
                  <button onClick={() => deleteQuote(q.id)} className="text-white/30 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-3 py-1.5 rounded-lg transition-all">حذف</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center px-4 overflow-y-auto py-8">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl p-6 w-full max-w-2xl shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-bold">{editQuote ? `تعديل ${editQuote.number}` : 'عرض سعر جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl leading-none">×</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Client info */}
              <fieldset className="border border-white/[0.08] rounded-xl p-4">
                <legend className="text-white/40 text-xs font-mono px-2">بيانات العميل</legend>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[['clientName', 'اسم العميل', 'text'], ['clientPhone', 'الهاتف', 'tel'], ['clientEmail', 'البريد الإلكتروني', 'email']].map(([k, l, t]) => (
                    <div key={k}>
                      <label className="block text-white/40 text-xs mb-1">{l}</label>
                      <input type={t} value={(form as any)[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
                        required={k === 'clientName'}
                        className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 transition-colors" />
                    </div>
                  ))}
                </div>
              </fieldset>

              {/* Dates & status */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[['date', 'تاريخ الإصدار', 'date'], ['validUntil', 'صالح حتى', 'date']].map(([k, l, t]) => (
                  <div key={k}>
                    <label className="block text-white/40 text-xs mb-1">{l}</label>
                    <input type={t} value={(form as any)[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
                      className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 transition-colors" />
                  </div>
                ))}
                <div>
                  <label className="block text-white/40 text-xs mb-1">الحالة</label>
                  <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value as any }))}
                    className="w-full bg-[#111119] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50">
                    {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
              </div>

              {/* Line items */}
              <fieldset className="border border-white/[0.08] rounded-xl p-4">
                <legend className="text-white/40 text-xs font-mono px-2">البنود</legend>
                <div className="space-y-2">
                  {form.items.map((item, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <input placeholder="الوصف" value={item.description} onChange={e => setItem(i, 'description', e.target.value)}
                        className="flex-1 bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-xs outline-none focus:border-[#63A59F]/50 min-w-0" />
                      <input type="number" placeholder="الكمية" min={1} value={item.quantity} onChange={e => setItem(i, 'quantity', e.target.value)}
                        className="w-16 bg-white/[0.06] border border-white/10 rounded-lg px-2 py-2 text-white text-xs outline-none focus:border-[#63A59F]/50 text-center" />
                      <input type="number" placeholder="السعر" min={0} step={0.01} value={item.unitPrice} onChange={e => setItem(i, 'unitPrice', e.target.value)}
                        className="w-24 bg-white/[0.06] border border-white/10 rounded-lg px-2 py-2 text-white text-xs outline-none focus:border-[#63A59F]/50 text-center" />
                      <span className="text-white/40 text-xs w-20 text-center font-mono">{SAR(item.quantity * item.unitPrice)}</span>
                      {form.items.length > 1 && (
                        <button type="button" onClick={() => removeItem(i)} className="text-red-400/40 hover:text-red-400 text-lg leading-none transition-colors">×</button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={addItem} className="text-[#63A59F] text-xs hover:underline mt-1">+ إضافة بند</button>
                </div>
              </fieldset>

              {/* Totals & discounts */}
              <div className="grid grid-cols-2 gap-3">
                {[['discount', 'خصم (%)'], ['tax', 'ض.ق.م (%)']].map(([k, l]) => (
                  <div key={k}>
                    <label className="block text-white/40 text-xs mb-1">{l}</label>
                    <input type="number" min={0} max={100} value={(form as any)[k]} onChange={e => setForm(p => ({ ...p, [k]: +e.target.value }))}
                      className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 transition-colors" />
                  </div>
                ))}
              </div>

              {/* Live totals preview */}
              <div className="bg-white/[0.04] rounded-xl p-4 space-y-1.5 text-sm text-left">
                <div className="flex justify-between text-white/50"><span>الإجمالي الفرعي</span><span className="font-mono">{SAR(t.subtotal)} ر.س</span></div>
                {t.discountAmt > 0 && <div className="flex justify-between text-amber-400/70"><span>الخصم</span><span className="font-mono">- {SAR(t.discountAmt)} ر.س</span></div>}
                <div className="flex justify-between text-white/50"><span>ض.ق.م ({form.tax}%)</span><span className="font-mono">{SAR(t.taxAmt)} ر.س</span></div>
                <div className="flex justify-between text-white font-bold text-base border-t border-white/10 pt-2 mt-1">
                  <span>الإجمالي الكلي</span><span className="font-mono text-[#63A59F]">{SAR(t.total)} ر.س</span>
                </div>
              </div>

              <div>
                <label className="block text-white/40 text-xs mb-1">ملاحظات</label>
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} rows={2}
                  className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 resize-none" />
              </div>

              <div className="flex gap-3">
                <button type="submit" disabled={saving}
                  className="flex-1 bg-[#63A59F] text-black font-bold py-3 rounded-xl hover:bg-[#7ABFB9] disabled:opacity-50 transition-colors">
                  {saving ? '...' : editQuote ? 'حفظ التغييرات' : 'إنشاء عرض السعر'}
                </button>
                <button type="button" onClick={() => setShowModal(false)}
                  className="px-6 bg-white/5 border border-white/10 text-white/60 hover:text-white rounded-xl transition-all text-sm">
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
