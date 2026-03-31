'use client'

import { useState, useEffect, useCallback } from 'react'

/* ── Types ─────────────────────────────────────────────── */
type SponsorBenefit = {
  benefit: string
  delivered: boolean
}

type Sponsor = {
  id: string
  companyName: string
  contactName: string
  phone: string
  email: string
  website: string
  tier: 'platinum' | 'gold' | 'silver' | 'bronze' | 'in_kind' | 'media'
  eventName: string
  sponsorshipValue: number
  inKindValue: number
  paidAmount: number
  paymentDueDate: string
  contractStatus: 'pending' | 'signed' | 'active' | 'completed' | 'cancelled'
  benefits: SponsorBenefit[]
  logoUrl: string
  boothLocation: string
  signageDetails: string
  socialMentions: number
  notes: string
  createdAt: string
}

const TIER_CONFIG = {
  platinum: { label: 'بلاتيني', color: 'text-slate-300 border-slate-400/20 bg-slate-400/10', dot: '#CBD5E1' },
  gold:     { label: 'ذهبي',    color: 'text-amber-400 border-amber-500/20 bg-amber-500/10', dot: '#F59E0B' },
  silver:   { label: 'فضي',     color: 'text-gray-300 border-gray-400/20 bg-gray-400/10',    dot: '#9CA3AF' },
  bronze:   { label: 'برونزي',  color: 'text-orange-400 border-orange-500/20 bg-orange-500/10', dot: '#F97316' },
  in_kind:  { label: 'عيني',    color: 'text-purple-400 border-purple-500/20 bg-purple-500/10', dot: '#A855F7' },
  media:    { label: 'إعلامي',  color: 'text-blue-400 border-blue-500/20 bg-blue-500/10',    dot: '#3B82F6' },
}

const CONTRACT_STYLES: Record<string, string> = {
  pending: 'text-amber-400 border-amber-500/20 bg-amber-500/10',
  signed: 'text-blue-400 border-blue-500/20 bg-blue-500/10',
  active: 'text-[#63A59F] border-[#63A59F]/20 bg-[#63A59F]/10',
  completed: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10',
  cancelled: 'text-red-400 border-red-500/20 bg-red-500/10',
}
const CONTRACT_LABELS: Record<string, string> = { pending: 'في الانتظار', signed: 'موقّع', active: 'نشط', completed: 'مكتمل', cancelled: 'ملغي' }

const inputCls = 'w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/25'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-white/40 text-xs font-mono uppercase tracking-wider">{label}</label>
      {children}
    </div>
  )
}

const emptyForm = (): Omit<Sponsor, 'id' | 'createdAt'> => ({
  companyName: '', contactName: '', phone: '', email: '', website: '',
  tier: 'gold', eventName: '', sponsorshipValue: 0, inKindValue: 0, paidAmount: 0,
  paymentDueDate: '', contractStatus: 'pending',
  benefits: [{ benefit: 'شعار على الإعلانات', delivered: false }],
  logoUrl: '', boothLocation: '', signageDetails: '', socialMentions: 0, notes: '',
})

export default function EvtSponsorsPage() {
  const [sponsors, setSponsors] = useState<Sponsor[]>([])
  const [loading, setLoading] = useState(true)
  const [filterTier, setFilterTier] = useState('all')
  const [filterEvent, setFilterEvent] = useState('all')
  const [filterContract, setFilterContract] = useState('all')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState<Sponsor | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [saving, setSaving] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/data?section=evt_sponsors')
    if (res.ok) setSponsors(await res.json())
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const persist = async (list: Sponsor[]) => {
    await fetch('/api/admin/data?section=evt_sponsors', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list),
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let next: Sponsor[]
    if (editItem) {
      next = sponsors.map(s => s.id === editItem.id ? { ...s, ...form } : s)
    } else {
      next = [...sponsors, { ...form, id: `spn_${Date.now()}`, createdAt: new Date().toISOString() }]
    }
    await persist(next); setSponsors(next); setSaving(false); setShowModal(false)
  }

  const deleteSponsor = async (id: string) => {
    if (!confirm('حذف هذا الراعي؟')) return
    const next = sponsors.filter(s => s.id !== id)
    await persist(next); setSponsors(next)
  }

  const toggleBenefit = async (spnId: string, idx: number) => {
    const next = sponsors.map(s => s.id !== spnId ? s : {
      ...s, benefits: s.benefits.map((b, i) => i === idx ? { ...b, delivered: !b.delivered } : b)
    })
    await persist(next); setSponsors(next)
  }

  const events = [...new Set(sponsors.map(s => s.eventName).filter(Boolean))]
  const filtered = sponsors.filter(s => {
    if (filterTier !== 'all' && s.tier !== filterTier) return false
    if (filterEvent !== 'all' && s.eventName !== filterEvent) return false
    if (filterContract !== 'all' && s.contractStatus !== filterContract) return false
    if (search && !s.companyName.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const totalValue = filtered.reduce((s, sp) => s + (sp.sponsorshipValue || 0), 0)
  const totalPaid = filtered.reduce((s, sp) => s + (sp.paidAmount || 0), 0)

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">إدارة الرعاة</h1>
          <p className="text-white/40 text-sm mt-0.5">رعاة الفعاليات، الحزم، والمزايا</p>
        </div>
        <button onClick={() => { setForm(emptyForm()); setEditItem(null); setShowModal(true) }} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ إضافة راعٍ</button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { l: 'إجمالي الرعاة', v: filtered.length.toString(), c: 'text-white' },
          { l: 'إجمالي قيمة الرعاية', v: totalValue.toLocaleString('ar-SA') + ' ر.س', c: 'text-white' },
          { l: 'المحصّل', v: totalPaid.toLocaleString('ar-SA') + ' ر.س', c: 'text-emerald-400' },
          { l: 'المتبقي', v: (totalValue - totalPaid).toLocaleString('ar-SA') + ' ر.س', c: 'text-amber-400' },
        ].map(s => (
          <div key={s.l} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4">
            <p className="text-white/30 text-xs">{s.l}</p>
            <p className={`text-lg font-bold font-mono mt-1 ${s.c}`}>{s.v}</p>
          </div>
        ))}
      </div>

      {/* Tier summary */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(TIER_CONFIG).map(([k, v]) => {
          const count = sponsors.filter(s => s.tier === k).length
          return count > 0 ? (
            <button key={k} onClick={() => setFilterTier(filterTier === k ? 'all' : k)}
              className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all ${filterTier === k ? v.color : 'bg-white/5 text-white/40 border-white/10 hover:border-white/20'}`}>
              <span style={{ color: v.dot }}>●</span>
              {v.label}: {count}
            </button>
          ) : null
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث..." className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/25 w-48" />
        {events.length > 0 && (
          <select value={filterEvent} onChange={e => setFilterEvent(e.target.value)} className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none">
            <option value="all">جميع الفعاليات</option>
            {events.map(ev => <option key={ev} value={ev}>{ev}</option>)}
          </select>
        )}
        <select value={filterContract} onChange={e => setFilterContract(e.target.value)} className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none">
          <option value="all">جميع الحالات</option>
          {Object.entries(CONTRACT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">🤝</p><p>لا يوجد رعاة</p></div>
      ) : (
        <div className="space-y-3">
          {filtered.map(sp => {
            const tier = TIER_CONFIG[sp.tier]
            const benefitsDelivered = sp.benefits.filter(b => b.delivered).length
            const benefitsTotal = sp.benefits.length
            return (
              <div key={sp.id} className="bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden hover:border-white/[0.12] transition-all">
                <div className="p-4 flex items-start gap-4 cursor-pointer" onClick={() => setExpandedId(expandedId === sp.id ? null : sp.id)}>
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-lg shrink-0">
                    {sp.logoUrl ? <img src={sp.logoUrl} className="w-full h-full rounded-xl object-contain" alt="" /> : '🏢'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-0.5">
                      <span className="text-white font-bold">{sp.companyName}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded border ${tier.color}`}>{tier.label}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded border ${CONTRACT_STYLES[sp.contractStatus]}`}>{CONTRACT_LABELS[sp.contractStatus]}</span>
                    </div>
                    <p className="text-white/40 text-xs">{sp.eventName}{sp.contactName ? ` · ${sp.contactName}` : ''}</p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-white/60 font-mono text-xs">{(sp.sponsorshipValue||0).toLocaleString('ar-SA')} ر.س</span>
                      <div className="w-20 h-1 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-400 rounded-full" style={{ width: sp.sponsorshipValue ? `${Math.min(100, (sp.paidAmount / sp.sponsorshipValue) * 100)}%` : '0%' }} />
                      </div>
                      <span className="text-emerald-400 text-xs font-mono">{sp.sponsorshipValue ? ((sp.paidAmount / sp.sponsorshipValue) * 100).toFixed(0) : 0}% محصّل</span>
                    </div>
                  </div>
                  <div className="text-white/30 text-xs shrink-0">{benefitsDelivered}/{benefitsTotal} مزايا</div>
                  <div className="flex gap-1.5 shrink-0" onClick={e => e.stopPropagation()}>
                    <button onClick={() => { setForm({ ...sp, benefits: sp.benefits.map(b => ({ ...b })) }); setEditItem(sp); setShowModal(true) }}
                      className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1.5 rounded-lg transition-all">✎</button>
                    <button onClick={() => deleteSponsor(sp.id)} className="text-white/20 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-2 py-1.5 rounded-lg transition-all">✕</button>
                  </div>
                  <span className="text-white/20 text-sm">{expandedId === sp.id ? '▲' : '▼'}</span>
                </div>

                {expandedId === sp.id && (
                  <div className="border-t border-white/[0.06] p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <p className="text-white/30 text-xs mb-3">معلومات التواصل</p>
                      <p className="text-white/70 text-sm">{sp.contactName}</p>
                      <p className="text-white/40 text-xs">{sp.phone}</p>
                      <p className="text-white/40 text-xs">{sp.email}</p>
                      {sp.website && <p className="text-[#63A59F] text-xs">{sp.website}</p>}
                      {sp.boothLocation && <p className="text-white/40 text-xs mt-2">📍 موقع البوث: {sp.boothLocation}</p>}
                    </div>
                    <div>
                      <p className="text-white/30 text-xs mb-3">المزايا والتعهدات</p>
                      <div className="space-y-1.5">
                        {sp.benefits.map((b, i) => (
                          <button key={i} onClick={() => toggleBenefit(sp.id, i)}
                            className={`flex items-center gap-2 w-full text-right text-xs px-3 py-2 rounded-lg border transition-all ${b.delivered ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/[0.03] border-white/[0.06] text-white/50 hover:bg-white/[0.05]'}`}>
                            <span>{b.delivered ? '✓' : '○'}</span>
                            {b.benefit}
                          </button>
                        ))}
                      </div>
                    </div>
                    {sp.notes && (
                      <div className="md:col-span-2 bg-white/[0.02] rounded-xl p-3 border border-white/[0.06]">
                        <p className="text-white/40 text-xs leading-relaxed">{sp.notes}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center px-4 overflow-y-auto py-8">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-2xl shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold">{editItem ? 'تعديل الراعي' : 'إضافة راعٍ'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <Field label="اسم الشركة">
                  <input required value={form.companyName} onChange={e => setForm(p => ({ ...p, companyName: e.target.value }))} className={inputCls} />
                </Field>
                <Field label="الفعالية">
                  <input value={form.eventName} onChange={e => setForm(p => ({ ...p, eventName: e.target.value }))} className={inputCls} />
                </Field>
                <Field label="جهة الاتصال">
                  <input value={form.contactName} onChange={e => setForm(p => ({ ...p, contactName: e.target.value }))} className={inputCls} />
                </Field>
                <Field label="الجوال">
                  <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className={inputCls} />
                </Field>
                <Field label="البريد الإلكتروني">
                  <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} className={inputCls} />
                </Field>
                <Field label="الموقع الإلكتروني">
                  <input value={form.website} onChange={e => setForm(p => ({ ...p, website: e.target.value }))} className={inputCls} placeholder="https://..." />
                </Field>
                <Field label="درجة الرعاية">
                  <select value={form.tier} onChange={e => setForm(p => ({ ...p, tier: e.target.value as Sponsor['tier'] }))} className={inputCls}>
                    {Object.entries(TIER_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </Field>
                <Field label="حالة العقد">
                  <select value={form.contractStatus} onChange={e => setForm(p => ({ ...p, contractStatus: e.target.value as Sponsor['contractStatus'] }))} className={inputCls}>
                    {Object.entries(CONTRACT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </Field>
                <Field label="قيمة الرعاية (ر.س)">
                  <input type="number" min="0" value={form.sponsorshipValue} onChange={e => setForm(p => ({ ...p, sponsorshipValue: +e.target.value }))} className={inputCls} />
                </Field>
                <Field label="المبلغ المدفوع (ر.س)">
                  <input type="number" min="0" value={form.paidAmount} onChange={e => setForm(p => ({ ...p, paidAmount: +e.target.value }))} className={inputCls} />
                </Field>
                <Field label="قيمة الرعاية العينية (ر.س)">
                  <input type="number" min="0" value={form.inKindValue} onChange={e => setForm(p => ({ ...p, inKindValue: +e.target.value }))} className={inputCls} />
                </Field>
                <Field label="تاريخ استحقاق الدفع">
                  <input type="date" value={form.paymentDueDate} onChange={e => setForm(p => ({ ...p, paymentDueDate: e.target.value }))} className={inputCls} />
                </Field>
                <Field label="موقع البوث">
                  <input value={form.boothLocation} onChange={e => setForm(p => ({ ...p, boothLocation: e.target.value }))} className={inputCls} placeholder="قاعة B، بوث 12..." />
                </Field>
                <Field label="ذكر على وسائل التواصل">
                  <input type="number" min="0" value={form.socialMentions} onChange={e => setForm(p => ({ ...p, socialMentions: +e.target.value }))} className={inputCls} />
                </Field>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-white/40 text-xs font-mono uppercase tracking-wider">المزايا والتعهدات</p>
                  <button type="button" onClick={() => setForm(p => ({ ...p, benefits: [...p.benefits, { benefit: '', delivered: false }] }))} className="text-[#63A59F] text-xs hover:underline">+ إضافة ميزة</button>
                </div>
                <div className="space-y-2">
                  {form.benefits.map((b, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input value={b.benefit} onChange={e => { const n = [...form.benefits]; n[i] = { ...n[i], benefit: e.target.value }; setForm(p => ({ ...p, benefits: n })) }}
                        className={inputCls} placeholder="ميزة الرعاية..." />
                      <button type="button" onClick={() => { const n = [...form.benefits]; n[i] = { ...n[i], delivered: !n[i].delivered }; setForm(p => ({ ...p, benefits: n })) }}
                        className={`shrink-0 text-xs px-2 py-2 rounded-lg border transition-all ${b.delivered ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-white/5 text-white/30 border-white/10'}`}>
                        {b.delivered ? '✓' : '○'}
                      </button>
                      <button type="button" onClick={() => setForm(p => ({ ...p, benefits: p.benefits.filter((_, j) => j !== i) }))} className="text-white/20 hover:text-red-400 text-lg">×</button>
                    </div>
                  ))}
                </div>
              </div>

              <Field label="ملاحظات">
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} className={`${inputCls} h-16 resize-none`} />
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
