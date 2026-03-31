'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

type LineItem = { description: string; quantity: number; unitPrice: number }
type PaymentEntry = { id: string; amount: number; method: string; date: string; ref?: string }
type Invoice = {
  id: string; number: string; clientName: string; clientPhone: string; clientEmail: string
  date: string; dueDate: string; items: LineItem[]; discount: number; tax: number
  status: 'draft' | 'sent' | 'paid' | 'overdue'; notes: string; relatedQuote: string; createdAt: string
  attachments?: string[]; paymentMethod?: string; paidAt?: string; paymentRef?: string
  payments?: PaymentEntry[]
}

const STATUS = {
  draft:   { label: 'مسودة',   color: 'text-white/40',   bg: 'bg-white/5 border-white/10' },
  sent:    { label: 'مرسلة',   color: 'text-blue-400',   bg: 'bg-blue-500/10 border-blue-500/20' },
  paid:    { label: 'مدفوعة',  color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  overdue: { label: 'متأخرة',  color: 'text-red-400',    bg: 'bg-red-500/10 border-red-500/20' },
}

const SAR = (v: number) => v.toLocaleString('ar-SA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function calcTotals(items: LineItem[], discount: number, tax: number) {
  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
  const discountAmt = subtotal * discount / 100
  const afterDiscount = subtotal - discountAmt
  const taxAmt = afterDiscount * tax / 100
  return { subtotal, discountAmt, afterDiscount, taxAmt, total: afterDiscount + taxAmt }
}

function genNumber(existing: Invoice[]) {
  const year = new Date().getFullYear()
  const nums = existing.map(inv => parseInt(inv.number.split('-').pop() || '0')).filter(n => !isNaN(n))
  return `INV-${year}-${String(Math.max(0, ...nums) + 1).padStart(3, '0')}`
}

function printInvoice(inv: Invoice) {
  const t = calcTotals(inv.items, inv.discount, inv.tax)
  const w = window.open('', '_blank')!
  w.document.write(`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>${inv.number}</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;padding:40px;color:#1a1a2e;background:white;font-size:14px}
.header{display:flex;justify-content:space-between;align-items:flex-start;padding-bottom:24px;border-bottom:3px solid #63A59F;margin-bottom:28px}
.brand-name{font-size:28px;font-weight:900}.brand-sub{font-size:10px;color:#63A59F;letter-spacing:3px;text-transform:uppercase;margin-top:3px}
.brand-info{font-size:11px;color:#888;margin-top:12px;line-height:1.9}
.doc-type{font-size:22px;font-weight:800;text-align:left;color:#63A59F}
.doc-number{font-size:15px;font-family:monospace;text-align:left;margin-top:6px;color:#1a1a2e;font-weight:700}
.parties{display:flex;gap:24px;background:#f8f9ff;border-radius:10px;padding:20px;margin-bottom:28px}
.party{flex:1}.party-lbl{font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#aaa;margin-bottom:6px}
.party-name{font-size:16px;font-weight:700}.party-info{font-size:12px;color:#666;margin-top:3px;line-height:1.7}
.dates{text-align:left}
table{width:100%;border-collapse:collapse;margin-bottom:24px}
thead tr{background:#1a1a2e}thead th{color:white;padding:11px 14px;text-align:right;font-size:12px;font-weight:600}
tbody tr:nth-child(even){background:#f9f9ff}
tbody td{padding:11px 14px;border-bottom:1px solid #eee;font-size:13px}
td.num{text-align:left;font-family:monospace}
.totals-wrap{display:flex;justify-content:flex-end;margin-bottom:28px}.totals{width:300px}
.t-row{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #eee;font-size:13px;color:#555}
.t-grand{font-size:18px;font-weight:800;border-top:3px solid #63A59F;border-bottom:3px solid #63A59F;padding:12px 0;margin-top:4px;color:#1a1a2e}
.watermark{${inv.status === 'paid' ? 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-30deg);font-size:80px;font-weight:900;color:#10B981;opacity:0.08;pointer-events:none;z-index:0;' : 'display:none'}}
.notes-box{background:#f8f9ff;border-right:4px solid #63A59F;padding:14px;border-radius:4px}
.notes-lbl{font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#aaa;margin-bottom:5px}
.footer{margin-top:40px;padding-top:18px;border-top:1px solid #eee;display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#aaa}
.footer-vat{font-weight:700;font-size:12px;color:#1a1a2e}
@media print{body{padding:20px}.no-print{display:none}}</style></head><body>
<div class="watermark">مدفوعة</div>
<div class="header">
  <div><div class="brand-name">BSMC</div><div class="brand-sub">Business Solutions Marketing</div>
  <div class="brand-info">حائل، المملكة العربية السعودية<br>info@bsmc.sa<br>الرقم الضريبي: 310XXXXXXXXX</div></div>
  <div><div class="doc-type">فاتورة ضريبية</div><div class="doc-number">${inv.number}</div>
  <div class="dates" style="margin-top:12px;font-size:12px;color:#666;line-height:1.9;text-align:left">
  <p>تاريخ الإصدار: <b>${inv.date}</b></p>
  <p>تاريخ الاستحقاق: <b>${inv.dueDate || 'عند الطلب'}</b></p>
  ${inv.relatedQuote ? `<p>عرض السعر: ${inv.relatedQuote}</p>` : ''}
  <p>الحالة: <b style="color:${inv.status === 'paid' ? '#10B981' : inv.status === 'overdue' ? '#EF4444' : '#3B82F6'}">${STATUS[inv.status].label}</b></p>
  </div></div>
</div>
<div class="parties">
  <div class="party"><div class="party-lbl">فاتورة من</div><div class="party-name">BSMC</div>
  <div class="party-info">شركة حلول الأعمال للتسويق<br>info@bsmc.sa</div></div>
  <div class="party"><div class="party-lbl">فاتورة إلى</div><div class="party-name">${inv.clientName}</div>
  <div class="party-info">${inv.clientPhone}<br>${inv.clientEmail}</div></div>
</div>
<table><thead><tr><th>الوصف</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead><tbody>
${inv.items.map((i, idx) => `<tr><td>${idx + 1}. ${i.description}</td><td class="num">${i.quantity}</td><td class="num">${SAR(i.unitPrice)} ر.س</td><td class="num">${SAR(i.quantity * i.unitPrice)} ر.س</td></tr>`).join('')}
</tbody></table>
<div class="totals-wrap"><div class="totals">
<div class="t-row"><span>الإجمالي الفرعي</span><span>${SAR(t.subtotal)} ر.س</span></div>
${t.discountAmt > 0 ? `<div class="t-row"><span>خصم (${inv.discount}%)</span><span style="color:#F59E0B">- ${SAR(t.discountAmt)} ر.س</span></div>` : ''}
<div class="t-row"><span>ضريبة القيمة المضافة (${inv.tax}%)</span><span>${SAR(t.taxAmt)} ر.س</span></div>
<div class="t-row t-grand"><span>الإجمالي المستحق</span><span>${SAR(t.total)} ر.س</span></div>
</div></div>
${inv.notes ? `<div class="notes-box"><div class="notes-lbl">ملاحظات</div><div style="font-size:13px;color:#555;margin-top:4px">${inv.notes}</div></div>` : ''}
<div class="footer"><div>شكراً لتعاملكم معنا</div><div class="footer-vat">م.ق.م 15% مشمولة في الإجمالي</div><div>BSMC © ${new Date().getFullYear()}</div></div>
</body></html>`)
  w.document.close(); w.focus(); setTimeout(() => w.print(), 400)
}

const emptyForm = () => ({
  clientName: '', clientPhone: '', clientEmail: '', date: new Date().toISOString().slice(0, 10),
  dueDate: '', items: [{ description: '', quantity: 1, unitPrice: 0 }] as LineItem[],
  discount: 0, tax: 15, status: 'draft' as Invoice['status'], notes: '', relatedQuote: '',
  attachments: [] as string[],
})

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editInvoice, setEditInvoice] = useState<Invoice | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [saving, setSaving] = useState(false)
  const [sendingEmail, setSendingEmail] = useState<string | null>(null)
  const [emailMsg, setEmailMsg] = useState<{id:string;ok:boolean;text:string} | null>(null)
  const [uploadingAtt, setUploadingAtt] = useState(false)
  const [showPayModal, setShowPayModal] = useState(false)
  const [payInvoice, setPayInvoice] = useState<Invoice | null>(null)
  const [payForm, setPayForm] = useState({ paymentMethod: 'bank_transfer', paidAt: '', reference: '' })
  const [payAmount, setPayAmount] = useState('')
  const [payingSaving, setPayingSaving] = useState(false)
  const [copiedPortal, setCopiedPortal] = useState<string | null>(null)

  const sendEmail = async (inv: Invoice) => {
    setSendingEmail(inv.id)
    setEmailMsg(null)
    try {
      const res = await fetch('/api/admin/email/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ docType: 'invoice', docId: inv.id }),
      })
      const data = await res.json()
      if (res.ok) {
        setInvoices(p => p.map(i => i.id === inv.id ? { ...i, status: 'sent' } : i))
        setEmailMsg({ id: inv.id, ok: true, text: '✓ تم الإرسال بنجاح' })
      } else {
        setEmailMsg({ id: inv.id, ok: false, text: data.error ?? 'فشل الإرسال' })
      }
    } finally {
      setSendingEmail(null)
      setTimeout(() => setEmailMsg(null), 4000)
    }
  }

  const openPayModal = (inv: Invoice) => {
    setPayInvoice(inv)
    setPayForm({ paymentMethod: 'bank_transfer', paidAt: new Date().toISOString().slice(0, 10), reference: '' })
    setPayAmount('')
    setShowPayModal(true)
  }

  const recordPayment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!payInvoice) return
    setPayingSaving(true)
    const total = calcTotals(payInvoice.items, payInvoice.discount, payInvoice.tax).total
    const existingPaid = (payInvoice.payments ?? []).reduce((s, p) => s + p.amount, 0)
    const remaining = Math.max(0, total - existingPaid)
    const amt = payAmount ? parseFloat(payAmount) : remaining
    const newPayment: PaymentEntry = {
      id: Date.now().toString(), amount: amt,
      method: payForm.paymentMethod, date: payForm.paidAt,
      ref: payForm.reference || undefined,
    }
    const allPayments = [...(payInvoice.payments ?? []), newPayment]
    const totalPaid = allPayments.reduce((s, p) => s + p.amount, 0)
    const fullyPaid = totalPaid >= total
    const updated = invoices.map(inv =>
      inv.id === payInvoice.id
        ? {
            ...inv,
            payments: allPayments,
            status: fullyPaid ? ('paid' as const) : inv.status,
            ...(fullyPaid ? { paidAt: payForm.paidAt, paymentMethod: payForm.paymentMethod, paymentRef: payForm.reference || undefined } : {}),
          }
        : inv
    )
    await save(updated); setInvoices(updated); setShowPayModal(false); setPayingSaving(false)
  }

  const copyPortalLink = async (inv: Invoice) => {
    try {
      const res = await fetch('/api/admin/data?section=crm_clients')
      if (!res.ok) return
      const clients: { name: string; email?: string; portalToken?: string }[] = await res.json()
      const client = clients.find(c =>
        c.name === inv.clientName || (inv.clientEmail && c.email === inv.clientEmail)
      )
      if (!client?.portalToken) {
        alert('لا يوجد رابط بوابة لهذا العميل. قم بإنشائه من صفحة العملاء أولاً.')
        return
      }
      await navigator.clipboard.writeText(`${window.location.origin}/client/${client.portalToken}`)
      setCopiedPortal(inv.id)
      setTimeout(() => setCopiedPortal(null), 2000)
    } catch {
      alert('تعذّر نسخ الرابط')
    }
  }

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/data?section=finance_invoices')
      if (res.ok) setInvoices(await res.json())
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const save = async (list: Invoice[]) => {
    await fetch('/api/admin/data?section=finance_invoices', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(list),
    })
  }

  const openAdd = () => { setForm(emptyForm()); setEditInvoice(null); setShowModal(true) }
  const openEdit = (inv: Invoice) => {
    setForm({ clientName: inv.clientName, clientPhone: inv.clientPhone, clientEmail: inv.clientEmail, date: inv.date, dueDate: inv.dueDate, items: [...inv.items], discount: inv.discount, tax: inv.tax, status: inv.status, notes: inv.notes, relatedQuote: inv.relatedQuote, attachments: [...(inv.attachments ?? [])] })
    setEditInvoice(inv); setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let updated: Invoice[]
    if (editInvoice) {
      updated = invoices.map(inv => inv.id === editInvoice.id ? { ...inv, ...form } : inv)
    } else {
      updated = [...invoices, { ...form, id: Date.now().toString(), number: genNumber(invoices), createdAt: new Date().toISOString() }]
    }
    await save(updated); setInvoices(updated); setSaving(false); setShowModal(false)
  }

  const deleteInvoice = async (id: string) => {
    if (!confirm('حذف هذه الفاتورة؟')) return
    const updated = invoices.filter(inv => inv.id !== id)
    await save(updated); setInvoices(updated)
  }

  const setItem = (idx: number, field: keyof LineItem, val: string | number) =>
    setForm(p => ({ ...p, items: p.items.map((it, i) => i === idx ? { ...it, [field]: field !== 'description' ? +val : val } : it) }))

  const addItem = () => setForm(p => ({ ...p, items: [...p.items, { description: '', quantity: 1, unitPrice: 0 }] }))
  const removeItem = (idx: number) => setForm(p => ({ ...p, items: p.items.filter((_, i) => i !== idx) }))

  const filtered = filterStatus === 'all' ? invoices : invoices.filter(inv => inv.status === filterStatus)
  const paidTotal = invoices.reduce((s, inv) => {
    if (inv.payments && inv.payments.length > 0) return s + inv.payments.reduce((ps, p) => ps + p.amount, 0)
    if (inv.status === 'paid') return s + calcTotals(inv.items, inv.discount, inv.tax).total
    return s
  }, 0)
  const pendingTotal = invoices.filter(inv => inv.status === 'sent' || inv.status === 'overdue').reduce((s, inv) => {
    const total = calcTotals(inv.items, inv.discount, inv.tax).total
    const paid = (inv.payments ?? []).reduce((ps, p) => ps + p.amount, 0)
    return s + Math.max(0, total - paid)
  }, 0)
  const t = calcTotals(form.items, form.discount, form.tax)

  const exportCSV = () => {
    const rows = [
      ['الرقم', 'العميل', 'البريد الإلكتروني', 'الهاتف', 'التاريخ', 'تاريخ الاستحقاق', 'الحالة', 'الإجمالي (ر.س)', 'تاريخ الإنشاء'],
      ...invoices.map(inv => {
        const tot = calcTotals(inv.items, inv.discount, inv.tax).total
        return [inv.number, inv.clientName, inv.clientEmail, inv.clientPhone, inv.date, inv.dueDate, STATUS[inv.status].label, tot.toFixed(2), inv.createdAt.slice(0, 10)]
      }),
    ]
    const csv = '\uFEFF' + rows.map(r => r.map(f => `"${String(f ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    a.download = `فواتير-${new Date().toISOString().slice(0, 10)}.csv`
    a.click(); URL.revokeObjectURL(a.href)
  }

  const sendReminder = async (inv: Invoice) => {
    setSendingEmail(inv.id); setEmailMsg(null)
    try {
      const res = await fetch('/api/admin/email/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ docType: 'reminder', docId: inv.id }),
      })
      const data = await res.json()
      setEmailMsg({ id: inv.id, ok: res.ok, text: res.ok ? '✓ تم إرسال التذكير' : (data.error ?? 'فشل الإرسال') })
    } finally {
      setSendingEmail(null)
      setTimeout(() => setEmailMsg(null), 4000)
    }
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">الفواتير</h1>
          <p className="text-white/40 text-sm mt-0.5">إنشاء وإدارة الفواتير الضريبية</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="text-white/50 hover:text-white text-xs border border-white/10 hover:border-white/20 px-4 py-2.5 rounded-xl transition-all">↓ تصدير CSV</button>
          <button onClick={openAdd} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ فاتورة جديدة</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#181824] border border-white/[0.08] rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">إجمالي الفواتير</p>
          <p className="text-white font-bold text-2xl">{invoices.length}</p>
        </div>
        <div className="bg-[#181824] border border-emerald-500/15 rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">المحصّل</p>
          <p className="text-emerald-400 font-bold text-lg">{SAR(paidTotal)} <span className="text-xs text-white/30">ر.س</span></p>
        </div>
        <div className="bg-[#181824] border border-amber-500/15 rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">المعلّق</p>
          <p className="text-amber-400 font-bold text-lg">{SAR(pendingTotal)} <span className="text-xs text-white/30">ر.س</span></p>
        </div>
        <div className="bg-[#181824] border border-red-500/15 rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">المتأخرة</p>
          <p className="text-red-400 font-bold text-2xl">{invoices.filter(inv => inv.status === 'overdue').length}</p>
        </div>
      </div>

      <div className="flex gap-1 bg-white/5 border border-white/10 rounded-xl p-1 w-fit">
        {[['all', 'الكل'], ...Object.entries(STATUS).map(([k, v]) => [k, v.label])].map(([v, l]) => (
          <button key={v} onClick={() => setFilterStatus(v)}
            className={cn('px-4 py-1.5 rounded-lg text-sm transition-all', filterStatus === v ? 'bg-[#63A59F] text-black font-semibold' : 'text-white/50 hover:text-white')}>
            {l}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">🧾</p><p>لا توجد فواتير</p></div>
      ) : (
        <div className="space-y-2">
          {filtered.map(inv => {
            const totals = calcTotals(inv.items, inv.discount, inv.tax)
            const s = STATUS[inv.status]
            return (
              <div key={inv.id} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4 flex flex-wrap items-center gap-4 hover:border-white/15 transition-all">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1 flex-wrap">
                    <span className="text-white font-mono text-sm font-bold">{inv.number}</span>
                    <span className={cn('text-xs border px-2 py-0.5 rounded-full', s.bg, s.color)}>{s.label}</span>
                    {inv.relatedQuote && <span className="text-white/25 text-xs font-mono">← {inv.relatedQuote}</span>}
                  </div>
                  <p className="text-white font-medium">{inv.clientName}</p>
                  <p className="text-white/35 text-xs">{inv.date} {inv.dueDate && `· الاستحقاق: ${inv.dueDate}`}</p>
                  {inv.status === 'paid' && inv.paidAt && (
                    <p className="text-emerald-400/60 text-xs mt-0.5">
                      دُفعت {inv.paidAt}{inv.paymentMethod ? ` · ${{ bank_transfer: 'تحويل بنكي', cash: 'نقداً', card: 'بطاقة', cheque: 'شيك', other: 'أخرى' }[inv.paymentMethod] ?? inv.paymentMethod}` : ''}{inv.paymentRef ? ` (${inv.paymentRef})` : ''}
                    </p>
                  )}
                  {/* Partial payment progress */}
                  {inv.payments && inv.payments.length > 0 && inv.status !== 'paid' && (() => {
                    const total = calcTotals(inv.items, inv.discount, inv.tax).total
                    const paid = inv.payments!.reduce((s, p) => s + p.amount, 0)
                    const pct = Math.min(100, (paid / total) * 100)
                    return (
                      <div className="mt-1.5">
                        <div className="h-1 bg-white/[0.08] rounded-full overflow-hidden w-36">
                          <div className="h-full bg-emerald-500/70 rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <p className="text-emerald-400/60 text-[11px] mt-0.5">دُفع {SAR(paid)} من {SAR(total)} ر.س ({pct.toFixed(0)}%)</p>
                      </div>
                    )
                  })()}
                  {(inv.attachments?.length ?? 0) > 0 && (
                    <div className="flex gap-2 flex-wrap mt-1">
                      {inv.attachments!.map((url, i) => (
                        <a key={i} href={url} target="_blank" rel="noreferrer" className="text-white/35 hover:text-[#63A59F] text-xs transition-colors">
                          📎 {decodeURIComponent(url.split('/').pop() ?? '')}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                <div className="text-left">
                  <p className="text-[#63A59F] font-bold text-xl">{SAR(totals.total)} <span className="text-xs text-white/30">ر.س</span></p>
                  <p className="text-white/30 text-xs">{inv.items.length} بند · ض.ق.م {inv.tax}%</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {emailMsg?.id === inv.id && (
                    <span className={`text-xs px-2 py-1 rounded-lg ${emailMsg.ok ? 'text-emerald-400 bg-emerald-500/10' : 'text-red-400 bg-red-500/10'}`}>{emailMsg.text}</span>
                  )}
                  <button
                    onClick={() => sendEmail(inv)}
                    disabled={sendingEmail === inv.id || !inv.clientEmail}
                    title={!inv.clientEmail ? 'لا يوجد بريد إلكتروني' : 'إرسال بالبريد الإلكتروني'}
                    className="text-white/40 hover:text-blue-400 disabled:opacity-30 text-xs border border-white/10 hover:border-blue-500/30 px-3 py-1.5 rounded-lg transition-all">
                    {sendingEmail === inv.id ? 'جار...' : '📧 إرسال'}
                  </button>
                  {inv.status !== 'paid' && inv.status !== 'draft' && (
                    <button
                      onClick={() => openPayModal(inv)}
                      title="تسجيل الدفع"
                      className="text-white/40 hover:text-emerald-400 text-xs border border-white/10 hover:border-emerald-500/30 px-3 py-1.5 rounded-lg transition-all">
                      ✓ تحصيل
                    </button>
                  )}
                  {(inv.status === 'sent' || inv.status === 'overdue') && (
                    <button
                      onClick={() => sendReminder(inv)}
                      disabled={sendingEmail === inv.id || !inv.clientEmail}
                      title={!inv.clientEmail ? 'لا يوجد بريد إلكتروني' : 'إرسال تذكير بالسداد'}
                      className="text-white/40 hover:text-amber-400 disabled:opacity-30 text-xs border border-white/10 hover:border-amber-500/30 px-3 py-1.5 rounded-lg transition-all">
                      📨 تذكير
                    </button>
                  )}
                  <button onClick={() => printInvoice(inv)} className="text-white/40 hover:text-white text-xs border border-white/10 hover:border-white/20 px-3 py-1.5 rounded-lg transition-all">🖨 طباعة</button>
                  <button
                    onClick={() => copyPortalLink(inv)}
                    title="نسخ رابط بوابة العميل"
                    className="text-white/40 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-3 py-1.5 rounded-lg transition-all">
                    {copiedPortal === inv.id ? '✓ نُسخ' : '🔗 البوابة'}
                  </button>
                  <button onClick={() => openEdit(inv)} className="text-white/40 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-3 py-1.5 rounded-lg transition-all">تعديل</button>
                  <button onClick={() => deleteInvoice(inv.id)} className="text-white/30 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-3 py-1.5 rounded-lg transition-all">حذف</button>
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
              <h2 className="text-white font-bold">{editInvoice ? `تعديل ${editInvoice.number}` : 'فاتورة جديدة'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl leading-none">×</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <fieldset className="border border-white/[0.08] rounded-xl p-4">
                <legend className="text-white/40 text-xs font-mono px-2">بيانات العميل</legend>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[['clientName', 'اسم العميل', 'text'], ['clientPhone', 'الهاتف', 'tel'], ['clientEmail', 'البريد الإلكتروني', 'email']].map(([k, l, tp]) => (
                    <div key={k}>
                      <label className="block text-white/40 text-xs mb-1">{l}</label>
                      <input type={tp} value={(form as any)[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
                        required={k === 'clientName'}
                        className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 transition-colors" />
                    </div>
                  ))}
                </div>
              </fieldset>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[['date', 'تاريخ الإصدار'], ['dueDate', 'تاريخ الاستحقاق']].map(([k, l]) => (
                  <div key={k}>
                    <label className="block text-white/40 text-xs mb-1">{l}</label>
                    <input type="date" value={(form as any)[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
                      className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 transition-colors" />
                  </div>
                ))}
                <div>
                  <label className="block text-white/40 text-xs mb-1">رقم عرض السعر</label>
                  <input type="text" placeholder="QUO-2026-..." value={form.relatedQuote} onChange={e => setForm(p => ({ ...p, relatedQuote: e.target.value }))}
                    className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 transition-colors" />
                </div>
                <div>
                  <label className="block text-white/40 text-xs mb-1">الحالة</label>
                  <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value as any }))}
                    className="w-full bg-[#111119] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50">
                    {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
              </div>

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
                        <button type="button" onClick={() => removeItem(i)} className="text-red-400/40 hover:text-red-400 text-lg leading-none">×</button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={addItem} className="text-[#63A59F] text-xs hover:underline">+ إضافة بند</button>
                </div>
              </fieldset>

              <div className="grid grid-cols-2 gap-3">
                {[['discount', 'خصم (%)'], ['tax', 'ض.ق.م (%)']].map(([k, l]) => (
                  <div key={k}>
                    <label className="block text-white/40 text-xs mb-1">{l}</label>
                    <input type="number" min={0} max={100} value={(form as any)[k]} onChange={e => setForm(p => ({ ...p, [k]: +e.target.value }))}
                      className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
                  </div>
                ))}
              </div>

              <div className="bg-white/[0.04] rounded-xl p-4 space-y-1.5 text-sm text-left">
                <div className="flex justify-between text-white/50"><span>الإجمالي الفرعي</span><span className="font-mono">{SAR(t.subtotal)} ر.س</span></div>
                {t.discountAmt > 0 && <div className="flex justify-between text-amber-400/70"><span>الخصم</span><span className="font-mono">- {SAR(t.discountAmt)} ر.س</span></div>}
                <div className="flex justify-between text-white/50"><span>ض.ق.م ({form.tax}%)</span><span className="font-mono">{SAR(t.taxAmt)} ر.س</span></div>
                <div className="flex justify-between text-white font-bold text-base border-t border-white/10 pt-2">
                  <span>الإجمالي المستحق</span><span className="font-mono text-[#63A59F]">{SAR(t.total)} ر.س</span>
                </div>
              </div>

              <div>
                <label className="block text-white/40 text-xs mb-1">ملاحظات</label>
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} rows={2}
                  className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 resize-none" />
              </div>

              <div>
                <label className="block text-white/40 text-xs mb-2">المرفقات</label>
                <div className="space-y-1.5">
                  {(form.attachments ?? []).map((url, i) => (
                    <div key={i} className="flex items-center gap-2 bg-white/[0.04] rounded-lg px-3 py-2">
                      <span className="text-white/50 text-xs flex-1 truncate">📎 {decodeURIComponent(url.split('/').pop() ?? url)}</span>
                      <a href={url} target="_blank" rel="noreferrer" className="text-[#63A59F] text-xs hover:underline">فتح</a>
                      <button type="button" onClick={() => setForm(p => ({ ...p, attachments: (p.attachments ?? []).filter((_, j) => j !== i) }))}
                        className="text-red-400/50 hover:text-red-400 text-sm leading-none">×</button>
                    </div>
                  ))}
                  <label className={cn('inline-flex cursor-pointer', uploadingAtt && 'opacity-50 cursor-default')}>
                    <span className="text-white/40 hover:text-white/70 text-xs border border-dashed border-white/20 hover:border-white/30 rounded-lg px-3 py-2 transition-colors">
                      {uploadingAtt ? '⏳ جار الرفع...' : '📎 رفع ملف (PDF, DOC, صورة)'}
                    </span>
                    <input type="file" className="hidden" accept=".pdf,.doc,.docx,.xlsx,.xls,.png,.jpg,.jpeg"
                      disabled={uploadingAtt}
                      onChange={async e => {
                        const file = e.target.files?.[0]; if (!file) return
                        setUploadingAtt(true)
                        const fd = new FormData(); fd.append('file', file); fd.append('folder', 'attachments/finance')
                        const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
                        if (res.ok) { const { url } = await res.json(); setForm(p => ({ ...p, attachments: [...(p.attachments ?? []), url] })) }
                        setUploadingAtt(false); e.target.value = ''
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="flex gap-3">
                <button type="submit" disabled={saving}
                  className="flex-1 bg-[#63A59F] text-black font-bold py-3 rounded-xl hover:bg-[#7ABFB9] disabled:opacity-50 transition-colors">
                  {saving ? '...' : editInvoice ? 'حفظ التغييرات' : 'إنشاء الفاتورة'}
                </button>
                <button type="button" onClick={() => setShowModal(false)}
                  className="px-6 bg-white/5 border border-white/10 text-white/60 hover:text-white rounded-xl text-sm">
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Payment Modal — supports partial payments */}
      {showPayModal && payInvoice && (() => {
        const totals = calcTotals(payInvoice.items, payInvoice.discount, payInvoice.tax)
        const existingPaid = (payInvoice.payments ?? []).reduce((s, p) => s + p.amount, 0)
        const remaining = Math.max(0, totals.total - existingPaid)
        const METHODS: Record<string, string> = { bank_transfer: 'تحويل بنكي', cash: 'نقداً', card: 'بطاقة', cheque: 'شيك', other: 'أخرى' }
        return (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center px-4">
            <div className="bg-[#181824] border border-white/[0.12] rounded-2xl p-6 w-full max-w-md shadow-2xl" dir="rtl">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-white font-bold">تسجيل دفعة</h2>
                  <p className="text-white/40 text-xs mt-0.5">{payInvoice.number} — {payInvoice.clientName}</p>
                </div>
                <button onClick={() => setShowPayModal(false)} className="text-white/30 hover:text-white text-2xl leading-none">×</button>
              </div>
              {(payInvoice.payments ?? []).length > 0 && (
                <div className="mb-4 bg-white/[0.03] rounded-xl p-3">
                  <p className="text-white/40 text-[10px] font-mono uppercase tracking-wider mb-2">الدفعات السابقة</p>
                  <div className="space-y-1.5">
                    {payInvoice.payments!.map(p => (
                      <div key={p.id} className="flex items-center justify-between text-xs">
                        <span className="text-white/50">{p.date} · {METHODS[p.method] ?? p.method}{p.ref ? ` (${p.ref})` : ''}</span>
                        <span className="text-emerald-400 font-mono">{SAR(p.amount)} ر.س</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 pt-2 border-t border-white/[0.06] flex justify-between text-xs">
                    <span className="text-white/40">إجمالي مدفوع</span>
                    <span className="text-emerald-400 font-mono">{SAR(existingPaid)} ر.س</span>
                  </div>
                </div>
              )}
              <div className="flex justify-between text-sm mb-4 p-3 bg-white/[0.04] rounded-xl">
                <span className="text-white/50">المبلغ الإجمالي</span>
                <span className="text-white/80 font-mono">{SAR(totals.total)} ر.س</span>
              </div>
              {remaining > 0 && (
                <div className="flex justify-between text-sm mb-4 p-3 bg-amber-500/8 border border-amber-500/20 rounded-xl">
                  <span className="text-amber-300/80">المتبقي</span>
                  <span className="text-amber-400 font-bold font-mono">{SAR(remaining)} ر.س</span>
                </div>
              )}
              <form onSubmit={recordPayment} className="space-y-4">
                <div>
                  <label className="block text-white/40 text-xs mb-1">مبلغ الدفعة (ر.س)</label>
                  <input
                    type="number" step="0.01" min="0.01"
                    placeholder={SAR(remaining)}
                    value={payAmount}
                    onChange={e => setPayAmount(e.target.value)}
                    className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
                  <p className="text-white/20 text-[10px] mt-1">اتركه فارغاً لتسجيل المبلغ الكامل المتبقي</p>
                </div>
                <div>
                  <label className="block text-white/40 text-xs mb-1">طريقة الدفع</label>
                  <select value={payForm.paymentMethod} onChange={e => setPayForm(p => ({ ...p, paymentMethod: e.target.value }))}
                    className="w-full bg-[#111119] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50">
                    <option value="bank_transfer">تحويل بنكي</option>
                    <option value="cash">نقداً</option>
                    <option value="card">بطاقة ائتمانية</option>
                    <option value="cheque">شيك</option>
                    <option value="other">أخرى</option>
                  </select>
                </div>
                <div>
                  <label className="block text-white/40 text-xs mb-1">تاريخ الدفع</label>
                  <input type="date" required value={payForm.paidAt} onChange={e => setPayForm(p => ({ ...p, paidAt: e.target.value }))}
                    className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
                </div>
                <div>
                  <label className="block text-white/40 text-xs mb-1">رقم المرجع (اختياري)</label>
                  <input type="text" placeholder="رقم التحويل أو الشيك" value={payForm.reference} onChange={e => setPayForm(p => ({ ...p, reference: e.target.value }))}
                    className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={payingSaving || remaining <= 0}
                    className="flex-1 bg-emerald-500 text-black font-bold py-3 rounded-xl hover:bg-emerald-400 disabled:opacity-50 transition-colors">
                    {payingSaving ? '...' : remaining <= 0 ? 'مدفوعة بالكامل ✓' : '✓ تسجيل الدفعة'}
                  </button>
                  <button type="button" onClick={() => setShowPayModal(false)}
                    className="px-5 bg-white/5 border border-white/10 text-white/60 hover:text-white rounded-xl text-sm">
                    إغلاق
                  </button>
                </div>
              </form>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
