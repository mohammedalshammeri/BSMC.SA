'use client'

import { useState, useEffect, useCallback } from 'react'

/* ── Types ─────────────────────────────────────────────── */
type Vendor = {
  id: string
  name: string
  category: 'venue' | 'catering' | 'photography' | 'av_technical' | 'decoration' | 'transport' | 'security' | 'entertainment' | 'printing' | 'other'
  contactName: string
  phone: string
  email: string
  city: string
  rating: number       // 1-5
  contractStatus: 'no_contract' | 'pending' | 'active' | 'completed' | 'cancelled'
  contractValue: number
  paidAmount: number
  eventName: string    // which event they're linked to
  invoiceRef: string
  deliveryDate: string
  notes: string
  tags: string[]
  createdAt: string
}

const CAT_LABELS: Record<string, string> = {
  venue: '🏛 القاعة', catering: '🍽 الضيافة', photography: '📷 التصوير',
  av_technical: '🔊 صوت وإضاءة', decoration: '🎨 الديكور', transport: '🚌 النقل',
  security: '🛡 الأمن', entertainment: '🎤 الترفيه', printing: '🖨 الطباعة', other: '📦 أخرى',
}
const CONTRACT_STYLES: Record<string, string> = {
  no_contract: 'bg-white/5 text-white/30 border-white/10',
  pending: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  active: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  completed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  cancelled: 'bg-red-500/10 text-red-400 border-red-500/20',
}
const CONTRACT_LABELS: Record<string, string> = { no_contract: 'بدون عقد', pending: 'قيد المراجعة', active: 'نشط', completed: 'مكتمل', cancelled: 'ملغي' }

const inputCls = 'w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/25'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-white/40 text-xs font-mono uppercase tracking-wider">{label}</label>
      {children}
    </div>
  )
}

function Stars({ value, onChange }: { value: number; onChange?: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} type="button" onClick={() => onChange?.(n)}
          className={`text-lg transition-all ${n <= value ? 'text-amber-400' : 'text-white/15'} ${onChange ? 'hover:text-amber-300 cursor-pointer' : 'cursor-default'}`}>
          ★
        </button>
      ))}
    </div>
  )
}

const empty = (): Omit<Vendor, 'id' | 'createdAt'> => ({
  name: '', category: 'other', contactName: '', phone: '', email: '', city: '',
  rating: 3, contractStatus: 'no_contract', contractValue: 0, paidAmount: 0,
  eventName: '', invoiceRef: '', deliveryDate: '', notes: '', tags: [],
})

export default function EvtVendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('all')
  const [filterContract, setFilterContract] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState<Vendor | null>(null)
  const [form, setForm] = useState(empty())
  const [saving, setSaving] = useState(false)
  const [tagInput, setTagInput] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/data?section=evt_vendors')
    if (res.ok) setVendors(await res.json())
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const persist = async (list: Vendor[]) => {
    await fetch('/api/admin/data?section=evt_vendors', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list),
    })
  }

  const openAdd = () => { setForm(empty()); setEditItem(null); setTagInput(''); setShowModal(true) }
  const openEdit = (v: Vendor) => { setForm({ ...v, tags: [...v.tags] }); setEditItem(v); setTagInput(''); setShowModal(true) }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let next: Vendor[]
    if (editItem) {
      next = vendors.map(v => v.id === editItem.id ? { ...v, ...form } : v)
    } else {
      next = [...vendors, { ...form, id: `vnd_${Date.now()}`, createdAt: new Date().toISOString() }]
    }
    await persist(next); setVendors(next); setSaving(false); setShowModal(false)
  }

  const deleteVendor = async (id: string) => {
    if (!confirm('حذف هذا المورد؟')) return
    const next = vendors.filter(v => v.id !== id)
    await persist(next); setVendors(next)
  }

  const addTag = () => {
    const t = tagInput.trim()
    if (t && !form.tags.includes(t)) { setForm(p => ({ ...p, tags: [...p.tags, t] })); setTagInput('') }
  }
  const removeTag = (t: string) => setForm(p => ({ ...p, tags: p.tags.filter(x => x !== t) }))

  const filtered = vendors.filter(v => {
    if (filterCat !== 'all' && v.category !== filterCat) return false
    if (filterContract !== 'all' && v.contractStatus !== filterContract) return false
    if (search && !v.name.toLowerCase().includes(search.toLowerCase()) && !v.contactName.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const totalValue = filtered.reduce((s, v) => s + (v.contractValue || 0), 0)
  const totalPaid = filtered.reduce((s, v) => s + (v.paidAmount || 0), 0)

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">الموردون والمتعاقدون</h1>
          <p className="text-white/40 text-sm mt-0.5">قاعدة بيانات موردي الفعاليات</p>
        </div>
        <button onClick={openAdd} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ إضافة مورد</button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { l: 'إجمالي الموردين', v: filtered.length, c: 'text-white' },
          { l: 'إجمالي العقود', v: totalValue.toLocaleString('ar-SA') + ' ر.س', c: 'text-white' },
          { l: 'المدفوع', v: totalPaid.toLocaleString('ar-SA') + ' ر.س', c: 'text-emerald-400' },
          { l: 'المتبقي', v: (totalValue - totalPaid).toLocaleString('ar-SA') + ' ر.س', c: 'text-amber-400' },
        ].map(s => (
          <div key={s.l} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4">
            <p className="text-white/30 text-xs">{s.l}</p>
            <p className={`text-lg font-bold font-mono mt-1 ${s.c}`}>{s.v}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث..." className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/25 w-48" />
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)} className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none">
          <option value="all">جميع التصنيفات</option>
          {Object.entries(CAT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={filterContract} onChange={e => setFilterContract(e.target.value)} className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none">
          <option value="all">جميع الحالات</option>
          {Object.entries(CONTRACT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">🚛</p><p>لا يوجد موردون</p></div>
      ) : (
        <div className="space-y-2">
          {filtered.map(v => (
            <div key={v.id} className="bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden hover:border-white/[0.12] transition-all">
              <div className="p-4 flex items-center gap-4 cursor-pointer" onClick={() => setExpandedId(expandedId === v.id ? null : v.id)}>
                <div className="text-2xl w-10 text-center">{CAT_LABELS[v.category].split(' ')[0]}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-white font-bold">{v.name}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded border ${CONTRACT_STYLES[v.contractStatus]}`}>{CONTRACT_LABELS[v.contractStatus]}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-white/40 text-xs">{CAT_LABELS[v.category].split(' ').slice(1).join(' ')}</span>
                    <Stars value={v.rating} />
                    <span className="text-white/30 text-xs">{v.city}</span>
                  </div>
                </div>
                <div className="text-right shrink-0 hidden sm:block">
                  <p className="text-white font-mono text-sm">{(v.contractValue||0).toLocaleString('ar-SA')} ر.س</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <div className="w-16 h-1 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-400 rounded-full" style={{ width: v.contractValue ? `${Math.min(100, (v.paidAmount / v.contractValue) * 100)}%` : '0%' }} />
                    </div>
                    <span className="text-white/30 text-[10px] font-mono">{v.contractValue ? ((v.paidAmount / v.contractValue) * 100).toFixed(0) : 0}%</span>
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0" onClick={e => e.stopPropagation()}>
                  <button onClick={() => openEdit(v)} className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1.5 rounded-lg transition-all">✎</button>
                  <button onClick={() => deleteVendor(v.id)} className="text-white/20 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-2 py-1.5 rounded-lg transition-all">✕</button>
                </div>
                <span className="text-white/20 text-sm">{expandedId === v.id ? '▲' : '▼'}</span>
              </div>
              {expandedId === v.id && (
                <div className="border-t border-white/[0.06] p-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div><p className="text-white/30 text-xs mb-1">التواصل</p><p className="text-white/70">{v.contactName}</p><p className="text-white/40 text-xs">{v.phone}</p><p className="text-white/40 text-xs">{v.email}</p></div>
                  <div><p className="text-white/30 text-xs mb-1">الفعالية</p><p className="text-white/70">{v.eventName || '—'}</p><p className="text-white/40 text-xs">فاتورة: {v.invoiceRef || '—'}</p><p className="text-white/40 text-xs">التسليم: {v.deliveryDate || '—'}</p></div>
                  <div><p className="text-white/30 text-xs mb-1">المدفوع</p><p className="text-emerald-400 font-mono">{(v.paidAmount||0).toLocaleString('ar-SA')} ر.س</p><p className="text-amber-400 font-mono text-xs">متبقي: {((v.contractValue||0) - (v.paidAmount||0)).toLocaleString('ar-SA')} ر.س</p></div>
                  <div>
                    <p className="text-white/30 text-xs mb-1">التسميات</p>
                    <div className="flex flex-wrap gap-1">{v.tags.map(t => <span key={t} className="text-[10px] bg-white/5 border border-white/10 px-1.5 py-0.5 rounded-md text-white/50">{t}</span>)}</div>
                    {v.notes && <p className="text-white/40 text-xs mt-2">{v.notes}</p>}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center px-4 overflow-y-auto py-8">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-2xl shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold">{editItem ? 'تعديل المورد' : 'إضافة مورد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <Field label="اسم الشركة / المورد">
                  <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className={inputCls} placeholder="الاسم..." />
                </Field>
                <Field label="التصنيف">
                  <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value as Vendor['category'] }))} className={inputCls}>
                    {Object.entries(CAT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </Field>
                <Field label="اسم جهة الاتصال">
                  <input value={form.contactName} onChange={e => setForm(p => ({ ...p, contactName: e.target.value }))} className={inputCls} placeholder="الاسم..." />
                </Field>
                <Field label="رقم الجوال">
                  <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className={inputCls} placeholder="05..." />
                </Field>
                <Field label="البريد الإلكتروني">
                  <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} className={inputCls} placeholder="email@..." />
                </Field>
                <Field label="المدينة">
                  <input value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))} className={inputCls} placeholder="الرياض..." />
                </Field>
              </div>
              <Field label="التقييم">
                <Stars value={form.rating} onChange={v => setForm(p => ({ ...p, rating: v }))} />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="حالة العقد">
                  <select value={form.contractStatus} onChange={e => setForm(p => ({ ...p, contractStatus: e.target.value as Vendor['contractStatus'] }))} className={inputCls}>
                    {Object.entries(CONTRACT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </Field>
                <Field label="قيمة العقد (ر.س)">
                  <input type="number" min="0" value={form.contractValue} onChange={e => setForm(p => ({ ...p, contractValue: +e.target.value }))} className={inputCls} />
                </Field>
                <Field label="المدفوع (ر.س)">
                  <input type="number" min="0" value={form.paidAmount} onChange={e => setForm(p => ({ ...p, paidAmount: +e.target.value }))} className={inputCls} />
                </Field>
                <Field label="الفعالية المرتبطة">
                  <input value={form.eventName} onChange={e => setForm(p => ({ ...p, eventName: e.target.value }))} className={inputCls} placeholder="اسم الفعالية..." />
                </Field>
                <Field label="مرجع الفاتورة">
                  <input value={form.invoiceRef} onChange={e => setForm(p => ({ ...p, invoiceRef: e.target.value }))} className={inputCls} placeholder="INV-001..." />
                </Field>
                <Field label="تاريخ التسليم">
                  <input type="date" value={form.deliveryDate} onChange={e => setForm(p => ({ ...p, deliveryDate: e.target.value }))} className={inputCls} />
                </Field>
              </div>
              <Field label="التسميات (Tags)">
                <div className="flex gap-2 mb-2">
                  <input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
                    className={inputCls} placeholder="أضف تسمية..." />
                  <button type="button" onClick={addTag} className="bg-white/10 text-white/60 px-4 rounded-xl text-sm hover:bg-white/20">+</button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {form.tags.map(t => (
                    <span key={t} className="flex items-center gap-1 text-xs bg-[#63A59F]/10 border border-[#63A59F]/20 text-[#63A59F] px-2 py-0.5 rounded-lg">
                      {t}<button type="button" onClick={() => removeTag(t)} className="text-[#63A59F]/50 hover:text-red-400">×</button>
                    </span>
                  ))}
                </div>
              </Field>
              <Field label="ملاحظات">
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                  className={`${inputCls} h-16 resize-none`} placeholder="ملاحظات..." />
              </Field>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm disabled:opacity-50">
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
