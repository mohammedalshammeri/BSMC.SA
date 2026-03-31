'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

type LineItem = { description: string; quantity: number; unitPrice: number }
type Contract = {
  id: string; number: string; clientName: string; clientPhone: string; clientEmail: string
  date: string; startDate: string; endDate: string; items: LineItem[]; discount: number; tax: number
  status: 'draft' | 'active' | 'expired' | 'cancelled'; terms: string; notes: string; createdAt: string
  attachments?: string[]
}

const STATUS = {
  draft:     { label: 'مسودة',   color: 'text-white/40',   bg: 'bg-white/5 border-white/10' },
  active:    { label: 'نشط',    color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  expired:   { label: 'منتهي',  color: 'text-amber-400',  bg: 'bg-amber-500/10 border-amber-500/20' },
  cancelled: { label: 'ملغي',   color: 'text-red-400',    bg: 'bg-red-500/10 border-red-500/20' },
}

const SAR = (v: number) => v.toLocaleString('ar-SA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function calcTotals(items: LineItem[], discount: number, tax: number) {
  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
  const discountAmt = subtotal * discount / 100
  const afterDiscount = subtotal - discountAmt
  const taxAmt = afterDiscount * tax / 100
  return { subtotal, discountAmt, afterDiscount, taxAmt, total: afterDiscount + taxAmt }
}

function genNumber(existing: Contract[]) {
  const year = new Date().getFullYear()
  const nums = existing.map(c => parseInt(c.number.split('-').pop() || '0')).filter(n => !isNaN(n))
  return `CONT-${year}-${String(Math.max(0, ...nums) + 1).padStart(3, '0')}`
}

function printContract(c: Contract) {
  const t = calcTotals(c.items, c.discount, c.tax)
  const w = window.open('', '_blank')!
  w.document.write(`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>${c.number}</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;padding:40px;color:#1a1a2e;background:white;font-size:14px}
.header{display:flex;justify-content:space-between;align-items:flex-start;padding-bottom:24px;border-bottom:3px solid #63A59F;margin-bottom:28px}
.brand-name{font-size:26px;font-weight:900}.brand-sub{font-size:10px;color:#63A59F;letter-spacing:3px;text-transform:uppercase;margin-top:3px}
.brand-info{font-size:11px;color:#888;margin-top:10px;line-height:1.8}
.doc-type{font-size:22px;font-weight:800;text-align:left}.doc-number{font-size:13px;color:#63A59F;font-family:monospace;text-align:left;margin-top:4px}
.parties{display:flex;gap:24px;background:#f8f9ff;border-radius:10px;padding:20px;margin-bottom:28px}
.party{flex:1}.party-lbl{font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#aaa;margin-bottom:6px}
.party-name{font-size:16px;font-weight:700}.party-info{font-size:12px;color:#666;margin-top:3px;line-height:1.7}
table{width:100%;border-collapse:collapse;margin-bottom:24px}thead tr{background:#1a1a2e}
thead th{color:white;padding:10px 14px;text-align:right;font-size:12px}
tbody tr:nth-child(even){background:#f9f9ff}tbody td{padding:10px 14px;border-bottom:1px solid #eee;font-size:13px}
.totals-wrap{display:flex;justify-content:flex-end}.totals{width:280px}
.t-row{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #eee;font-size:13px;color:#555}
.t-grand{font-size:17px;font-weight:800;border-top:2px solid #63A59F;border-bottom:2px solid #63A59F;padding:10px 0;margin-top:4px}
.terms-box{background:#f8f9ff;border-right:3px solid #63A59F;padding:16px;margin-top:24px;border-radius:4px}
.terms-lbl{font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#aaa;margin-bottom:8px}
.sigs{display:flex;justify-content:space-between;margin-top:50px;gap:40px}
.sig-block{flex:1;text-align:center}
.sig-line{border-top:1px solid #ccc;margin-top:40px;padding-top:8px;font-size:12px;color:#888}
@media print{body{padding:20px}}</style></head><body>
<div class="header">
  <div><div class="brand-name">BSMC</div><div class="brand-sub">Business Solutions Marketing</div>
  <div class="brand-info">حائل، المملكة العربية السعودية<br>info@bsmc.sa</div></div>
  <div><div class="doc-type">عقد خدمات</div><div class="doc-number">${c.number}</div>
  <div style="text-align:left;font-size:12px;color:#666;margin-top:10px;line-height:1.8">
  <p>تاريخ الإصدار: ${c.date}</p><p>من: ${c.startDate || '—'}</p><p>إلى: ${c.endDate || '—'}</p></div></div>
</div>
<div class="parties">
  <div class="party"><div class="party-lbl">بين</div><div class="party-name">BSMC</div><div class="party-info">شركة حلول الأعمال للتسويق</div></div>
  <div class="party"><div class="party-lbl">و</div><div class="party-name">${c.clientName}</div>
  <div class="party-info">${c.clientPhone}<br>${c.clientEmail}</div></div>
  <div style="text-align:left"><div class="party-lbl">الحالة</div><div class="party-name">${STATUS[c.status].label}</div></div>
</div>
<table><thead><tr><th>الخدمة / الوصف</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead><tbody>
${c.items.map(i => `<tr><td>${i.description}</td><td>${i.quantity}</td><td>${SAR(i.unitPrice)} ر.س</td><td>${SAR(i.quantity * i.unitPrice)} ر.س</td></tr>`).join('')}
</tbody></table>
<div class="totals-wrap"><div class="totals">
<div class="t-row"><span>الإجمالي الفرعي</span><span>${SAR(t.subtotal)} ر.س</span></div>
${t.discountAmt > 0 ? `<div class="t-row"><span>خصم (${c.discount}%)</span><span>- ${SAR(t.discountAmt)} ر.س</span></div>` : ''}
<div class="t-row"><span>ض.ق.م (${c.tax}%)</span><span>${SAR(t.taxAmt)} ر.س</span></div>
<div class="t-row t-grand"><span>القيمة الإجمالية للعقد</span><span>${SAR(t.total)} ر.س</span></div>
</div></div>
${c.terms ? `<div class="terms-box"><div class="terms-lbl">الشروط والأحكام</div><div style="font-size:13px;color:#444;line-height:1.8;white-space:pre-wrap">${c.terms}</div></div>` : ''}
${c.notes ? `<div class="terms-box" style="margin-top:12px;border-right-color:#888"><div class="terms-lbl">ملاحظات</div><div style="font-size:13px;color:#666">${c.notes}</div></div>` : ''}
<div class="sigs">
  <div class="sig-block"><div class="sig-line">توقيع الطرف الأول (BSMC)</div></div>
  <div class="sig-block"><div class="sig-line">توقيع الطرف الثاني (${c.clientName})</div></div>
</div>
</body></html>`)
  w.document.close(); w.focus(); setTimeout(() => w.print(), 400)
}

const emptyForm = () => ({
  clientName: '', clientPhone: '', clientEmail: '', date: new Date().toISOString().slice(0, 10),
  startDate: '', endDate: '', items: [{ description: '', quantity: 1, unitPrice: 0 }] as LineItem[],
  discount: 0, tax: 15, status: 'draft' as Contract['status'], terms: '', notes: '',
  attachments: [] as string[],
})

export default function ContractsPage() {
  const [contracts, setContracts] = useState<Contract[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editContract, setEditContract] = useState<Contract | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [saving, setSaving] = useState(false)
  const [uploadingAtt, setUploadingAtt] = useState(false)
  const [sendingReminder, setSendingReminder] = useState<string | null>(null)
  const [reminderMsg, setReminderMsg] = useState<{id:string;ok:boolean;text:string} | null>(null)

  const sendExpiryReminder = async (c: Contract) => {
    setSendingReminder(c.id); setReminderMsg(null)
    try {
      const res = await fetch('/api/admin/email/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ docType: 'contract_expiry', docId: c.id }),
      })
      const data = await res.json()
      setReminderMsg({ id: c.id, ok: res.ok, text: res.ok ? '✓ تم إرسال التذكير' : (data.error ?? 'فشل الإرسال') })
    } finally {
      setSendingReminder(null)
      setTimeout(() => setReminderMsg(null), 4000)
    }
  }

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/data?section=finance_contracts')
      if (res.ok) setContracts(await res.json())
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const save = async (list: Contract[]) => {
    await fetch('/api/admin/data?section=finance_contracts', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(list),
    })
  }

  const openAdd = () => { setForm(emptyForm()); setEditContract(null); setShowModal(true) }
  const openEdit = (c: Contract) => {
    setForm({ clientName: c.clientName, clientPhone: c.clientPhone, clientEmail: c.clientEmail, date: c.date, startDate: c.startDate, endDate: c.endDate, items: [...c.items], discount: c.discount, tax: c.tax, status: c.status, terms: c.terms, notes: c.notes, attachments: [...(c.attachments ?? [])] })
    setEditContract(c); setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let updated: Contract[]
    if (editContract) {
      updated = contracts.map(c => c.id === editContract.id ? { ...c, ...form } : c)
    } else {
      updated = [...contracts, { ...form, id: Date.now().toString(), number: genNumber(contracts), createdAt: new Date().toISOString() }]
    }
    await save(updated); setContracts(updated); setSaving(false); setShowModal(false)
  }

  const deleteContract = async (id: string) => {
    if (!confirm('حذف هذا العقد؟')) return
    const updated = contracts.filter(c => c.id !== id)
    await save(updated); setContracts(updated)
  }

  const setItem = (idx: number, field: keyof LineItem, val: string | number) =>
    setForm(p => ({ ...p, items: p.items.map((it, i) => i === idx ? { ...it, [field]: field !== 'description' ? +val : val } : it) }))

  const addItem = () => setForm(p => ({ ...p, items: [...p.items, { description: '', quantity: 1, unitPrice: 0 }] }))
  const removeItem = (idx: number) => setForm(p => ({ ...p, items: p.items.filter((_, i) => i !== idx) }))

  const filtered = filterStatus === 'all' ? contracts : contracts.filter(c => c.status === filterStatus)
  const expiringSoon = contracts.filter(c => {
    if (c.status !== 'active' || !c.endDate) return false
    const days = Math.ceil((new Date(c.endDate).getTime() - Date.now()) / 86400000)
    return days >= 0 && days <= 30
  }).length
  const t = calcTotals(form.items, form.discount, form.tax)

  const exportCSV = () => {
    const rows = [
      ['الرقم', 'العميل', 'البريد الإلكتروني', 'الهاتف', 'التاريخ', 'تاريخ البدء', 'تاريخ الانتهاء', 'الحالة', 'قيمة العقد (ر.س)', 'تاريخ الإنشاء'],
      ...contracts.map(c => {
        const tot = calcTotals(c.items, c.discount, c.tax).total
        return [c.number, c.clientName, c.clientEmail, c.clientPhone, c.date, c.startDate, c.endDate, STATUS[c.status].label, tot.toFixed(2), c.createdAt.slice(0, 10)]
      }),
    ]
    const csv = '\uFEFF' + rows.map(r => r.map(f => `"${String(f ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    a.download = `عقود-${new Date().toISOString().slice(0, 10)}.csv`
    a.click(); URL.revokeObjectURL(a.href)
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">العقود</h1>
          <p className="text-white/40 text-sm mt-0.5">إنشاء وإدارة عقود الخدمات مع العملاء</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="text-white/50 hover:text-white text-xs border border-white/10 hover:border-white/20 px-4 py-2.5 rounded-xl transition-all">↓ تصدير CSV</button>
          <button onClick={openAdd} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ عقد جديد</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-[#181824] border border-white/[0.08] rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">إجمالي العقود</p>
          <p className="text-white font-bold text-2xl">{contracts.length}</p>
        </div>
        {(['active', 'expired', 'cancelled'] as const).map(s => (
          <div key={s} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4">
            <p className="text-white/40 text-xs mb-1">{STATUS[s].label}</p>
            <p className={cn('font-bold text-2xl', STATUS[s].color)}>{contracts.filter(c => c.status === s).length}</p>
          </div>
        ))}
        <div className="bg-[#181824] border border-amber-500/20 rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">تنتهي خلال 30 يوم</p>
          <p className="text-amber-400 font-bold text-2xl">{expiringSoon}</p>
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
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">📋</p><p>لا توجد عقود</p></div>
      ) : (
        <div className="space-y-2">
          {filtered.map(c => {
            const totals = calcTotals(c.items, c.discount, c.tax)
            const s = STATUS[c.status]
            const daysLeft = c.endDate && c.status === 'active'
              ? Math.ceil((new Date(c.endDate).getTime() - Date.now()) / 86400000)
              : null
            const expiryWarning = daysLeft !== null && daysLeft <= 30
            return (
              <div key={c.id} className={cn('bg-[#181824] border rounded-xl p-4 flex flex-wrap items-center gap-4 hover:border-white/15 transition-all', expiryWarning ? 'border-amber-500/25' : 'border-white/[0.08]')}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1 flex-wrap">
                    <span className="text-white font-mono text-sm font-bold">{c.number}</span>
                    <span className={cn('text-xs border px-2 py-0.5 rounded-full', s.bg, s.color)}>{s.label}</span>
                    {expiryWarning && (
                      <span className={cn('text-xs border px-2 py-0.5 rounded-full', (daysLeft ?? 0) <= 7 ? 'text-red-400 bg-red-500/10 border-red-500/20' : 'text-amber-400 bg-amber-500/10 border-amber-500/20')}>
                        ⚠ {(daysLeft ?? 0) <= 0 ? 'انتهى العقد' : `ينتهي خلال ${daysLeft} يوم`}
                      </span>
                    )}
                  </div>
                  <p className="text-white font-medium">{c.clientName}</p>
                  <p className="text-white/35 text-xs">{c.date} {c.startDate && `· ${c.startDate} ← ${c.endDate || '...'}`}</p>
                  {(c.attachments?.length ?? 0) > 0 && (
                    <div className="flex gap-2 flex-wrap mt-1">
                      {c.attachments!.map((url, i) => (
                        <a key={i} href={url} target="_blank" rel="noreferrer" className="text-white/35 hover:text-[#63A59F] text-xs transition-colors">
                          📎 {decodeURIComponent(url.split('/').pop() ?? '')}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                <div className="text-left">
                  <p className="text-[#63A59F] font-bold text-lg">{SAR(totals.total)} <span className="text-xs text-white/30">ر.س</span></p>
                  <p className="text-white/30 text-xs">{c.items.length} بند</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {reminderMsg?.id === c.id && (
                    <span className={`text-xs px-2 py-1 rounded-lg ${reminderMsg.ok ? 'text-emerald-400 bg-emerald-500/10' : 'text-red-400 bg-red-500/10'}`}>{reminderMsg.text}</span>
                  )}
                  {c.status === 'active' && expiryWarning && (
                    <button
                      onClick={() => sendExpiryReminder(c)}
                      disabled={sendingReminder === c.id || !c.clientEmail}
                      title={!c.clientEmail ? 'لا يوجد بريد إلكتروني' : 'إرسال تذكير انتهاء العقد'}
                      className="text-white/40 hover:text-amber-400 disabled:opacity-30 text-xs border border-white/10 hover:border-amber-500/30 px-3 py-1.5 rounded-lg transition-all">
                      {sendingReminder === c.id ? 'جار...' : '📨 تذكير الانتهاء'}
                    </button>
                  )}
                  <button onClick={() => printContract(c)} className="text-white/40 hover:text-white text-xs border border-white/10 hover:border-white/20 px-3 py-1.5 rounded-lg transition-all">🖨 طباعة</button>
                  <button onClick={() => openEdit(c)} className="text-white/40 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-3 py-1.5 rounded-lg transition-all">تعديل</button>
                  <button onClick={() => deleteContract(c.id)} className="text-white/30 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-3 py-1.5 rounded-lg transition-all">حذف</button>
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
              <h2 className="text-white font-bold">{editContract ? `تعديل ${editContract.number}` : 'عقد جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl leading-none">×</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <fieldset className="border border-white/[0.08] rounded-xl p-4">
                <legend className="text-white/40 text-xs font-mono px-2">بيانات الطرف الثاني</legend>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[['clientName', 'الاسم', 'text'], ['clientPhone', 'الهاتف', 'tel'], ['clientEmail', 'البريد الإلكتروني', 'email']].map(([k, l, t]) => (
                    <div key={k}>
                      <label className="block text-white/40 text-xs mb-1">{l}</label>
                      <input type={t} value={(form as any)[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
                        required={k === 'clientName'}
                        className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 transition-colors" />
                    </div>
                  ))}
                </div>
              </fieldset>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[['date', 'تاريخ الإصدار'], ['startDate', 'تاريخ البدء'], ['endDate', 'تاريخ الانتهاء']].map(([k, l]) => (
                  <div key={k}>
                    <label className="block text-white/40 text-xs mb-1">{l}</label>
                    <input type="date" value={(form as any)[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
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

              <fieldset className="border border-white/[0.08] rounded-xl p-4">
                <legend className="text-white/40 text-xs font-mono px-2">بنود العقد</legend>
                <div className="space-y-2">
                  {form.items.map((item, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <input placeholder="الخدمة / الوصف" value={item.description} onChange={e => setItem(i, 'description', e.target.value)}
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
                  <span>قيمة العقد</span><span className="font-mono text-[#63A59F]">{SAR(t.total)} ر.س</span>
                </div>
              </div>

              <div>
                <label className="block text-white/40 text-xs mb-1">الشروط والأحكام</label>
                <textarea value={form.terms} onChange={e => setForm(p => ({ ...p, terms: e.target.value }))} rows={3}
                  placeholder="أدخل شروط العقد هنا..."
                  className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 resize-none" />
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
                  {saving ? '...' : editContract ? 'حفظ التغييرات' : 'إنشاء العقد'}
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
    </div>
  )
}
