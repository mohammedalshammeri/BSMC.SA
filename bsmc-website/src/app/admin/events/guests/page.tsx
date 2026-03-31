'use client'

import { useState, useEffect, useCallback } from 'react'

/* ── Types ─────────────────────────────────────────────── */
type Guest = {
  id: string
  fullName: string
  nameAr: string
  type: 'vip' | 'speaker' | 'sponsor_rep' | 'media' | 'guest' | 'staff'
  title: string
  organization: string
  country: string
  phone: string
  email: string
  bio: string
  photoUrl: string
  sessionTitle: string       // for speakers
  sessionTime: string
  sessionDuration: number    // minutes
  confirmationStatus: 'pending' | 'confirmed' | 'declined' | 'tentative'
  travelArranged: boolean
  hotelArranged: boolean
  needsTransfer: boolean
  dietaryReq: string
  specialNeeds: string
  eventName: string
  notes: string
  createdAt: string
}

const TYPE_LABELS: Record<string, string> = {
  vip: '⭐ VIP', speaker: '🎤 متحدث', sponsor_rep: '🤝 ممثل راعٍ',
  media: '📸 إعلام', guest: '👤 ضيف', staff: '🛠 فريق العمل',
}
const TYPE_COLORS: Record<string, string> = {
  vip: 'text-amber-400 border-amber-500/20 bg-amber-500/10',
  speaker: 'text-purple-400 border-purple-500/20 bg-purple-500/10',
  sponsor_rep: 'text-[#63A59F] border-[#63A59F]/20 bg-[#63A59F]/10',
  media: 'text-blue-400 border-blue-500/20 bg-blue-500/10',
  guest: 'text-white/60 border-white/10 bg-white/5',
  staff: 'text-white/40 border-white/10 bg-white/5',
}
const CONF_STYLES: Record<string, string> = {
  pending: 'text-amber-400 border-amber-500/20 bg-amber-500/10',
  confirmed: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10',
  declined: 'text-red-400 border-red-500/20 bg-red-500/10',
  tentative: 'text-blue-400 border-blue-500/20 bg-blue-500/10',
}
const CONF_LABELS: Record<string, string> = { pending: 'في الانتظار', confirmed: 'مؤكد', declined: 'اعتذر', tentative: 'محتمل' }

const inputCls = 'w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/25'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-white/40 text-xs font-mono uppercase tracking-wider">{label}</label>
      {children}
    </div>
  )
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!value)}
      className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors">
      <span className={`w-8 h-4 rounded-full relative transition-colors ${value ? 'bg-[#63A59F]' : 'bg-white/15'}`}>
        <span className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${value ? 'right-0.5' : 'left-0.5'}`} />
      </span>
      {label}
    </button>
  )
}

const emptyGuest = (): Omit<Guest, 'id' | 'createdAt'> => ({
  fullName: '', nameAr: '', type: 'guest', title: '', organization: '', country: '',
  phone: '', email: '', bio: '', photoUrl: '', sessionTitle: '', sessionTime: '',
  sessionDuration: 30, confirmationStatus: 'pending', travelArranged: false,
  hotelArranged: false, needsTransfer: false, dietaryReq: '', specialNeeds: '',
  eventName: '', notes: '',
})

export default function EvtGuestsPage() {
  const [guests, setGuests] = useState<Guest[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterConf, setFilterConf] = useState('all')
  const [filterEvent, setFilterEvent] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState<Guest | null>(null)
  const [form, setForm] = useState(emptyGuest())
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/data?section=evt_guests')
    if (res.ok) setGuests(await res.json())
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const persist = async (list: Guest[]) => {
    await fetch('/api/admin/data?section=evt_guests', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list),
    })
  }

  const openAdd = () => { setForm(emptyGuest()); setEditItem(null); setShowModal(true) }
  const openEdit = (g: Guest) => { setForm({ ...g }); setEditItem(g); setShowModal(true) }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let next: Guest[]
    if (editItem) {
      next = guests.map(g => g.id === editItem.id ? { ...g, ...form } : g)
    } else {
      next = [...guests, { ...form, id: `gst_${Date.now()}`, createdAt: new Date().toISOString() }]
    }
    await persist(next); setGuests(next); setSaving(false); setShowModal(false)
  }

  const deleteGuest = async (id: string) => {
    if (!confirm('حذف هذا الضيف؟')) return
    const next = guests.filter(g => g.id !== id)
    await persist(next); setGuests(next)
  }

  const events = [...new Set(guests.map(g => g.eventName).filter(Boolean))]

  const filtered = guests.filter(g => {
    if (filterType !== 'all' && g.type !== filterType) return false
    if (filterConf !== 'all' && g.confirmationStatus !== filterConf) return false
    if (filterEvent !== 'all' && g.eventName !== filterEvent) return false
    if (search && !g.fullName.toLowerCase().includes(search.toLowerCase()) && !g.nameAr.includes(search) && !g.organization.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const speakers = filtered.filter(g => g.type === 'speaker')
  const vips = filtered.filter(g => g.type === 'vip')
  const confirmed = guests.filter(g => g.confirmationStatus === 'confirmed').length

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">الضيوف والمتحدثون</h1>
          <p className="text-white/40 text-sm mt-0.5">إدارة قوائم المدعوين وجدول المتحدثين</p>
        </div>
        <button onClick={openAdd} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ إضافة ضيف</button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { l: 'إجمالي الضيوف', v: guests.length, c: 'text-white' },
          { l: 'مؤكدون', v: confirmed, c: 'text-emerald-400' },
          { l: 'متحدثون', v: guests.filter(g => g.type === 'speaker').length, c: 'text-purple-400' },
          { l: 'VIP', v: guests.filter(g => g.type === 'vip').length, c: 'text-amber-400' },
        ].map(s => (
          <div key={s.l} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4">
            <p className="text-white/30 text-xs">{s.l}</p>
            <p className={`text-2xl font-bold font-mono mt-1 ${s.c}`}>{s.v}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث..." className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/25 w-48" />
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none">
          <option value="all">جميع الأنواع</option>
          {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={filterConf} onChange={e => setFilterConf(e.target.value)} className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none">
          <option value="all">جميع الحالات</option>
          {Object.entries(CONF_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        {events.length > 0 && (
          <select value={filterEvent} onChange={e => setFilterEvent(e.target.value)} className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none">
            <option value="all">جميع الفعاليات</option>
            {events.map(ev => <option key={ev} value={ev}>{ev}</option>)}
          </select>
        )}
      </div>

      {/* Speakers section */}
      {speakers.length > 0 && (
        <div>
          <p className="text-white/40 text-xs font-mono uppercase tracking-wider mb-3">المتحدثون ({speakers.length})</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {speakers.map(g => (
              <div key={g.id} className="bg-[#181824] border border-white/[0.08] rounded-2xl p-4 hover:border-white/[0.12] transition-all">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center text-lg shrink-0">
                    {g.photoUrl ? <img src={g.photoUrl} className="w-full h-full rounded-full object-cover" alt="" /> : '🎤'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-bold text-sm truncate">{g.fullName}</p>
                    <p className="text-white/40 text-xs">{g.title}{g.organization && ` — ${g.organization}`}</p>
                    {g.sessionTitle && (
                      <p className="text-[#63A59F] text-xs mt-1 truncate">🎙 {g.sessionTitle}</p>
                    )}
                    {g.sessionTime && (
                      <p className="text-white/30 text-[10px]">⏰ {g.sessionTime} ({g.sessionDuration} دقيقة)</p>
                    )}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => openEdit(g)} className="text-white/30 hover:text-[#63A59F] text-xs p-1">✎</button>
                    <button onClick={() => deleteGuest(g.id)} className="text-white/20 hover:text-red-400 text-xs p-1">✕</button>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <span className={`text-[10px] px-2 py-0.5 rounded border ${CONF_STYLES[g.confirmationStatus]}`}>{CONF_LABELS[g.confirmationStatus]}</span>
                  <div className="flex gap-1">
                    {g.travelArranged && <span className="text-[9px] bg-white/5 border border-white/10 px-1.5 py-0.5 rounded text-white/40">✈ سفر</span>}
                    {g.hotelArranged && <span className="text-[9px] bg-white/5 border border-white/10 px-1.5 py-0.5 rounded text-white/40">🏨 فندق</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIPs */}
      {vips.length > 0 && (
        <div>
          <p className="text-white/40 text-xs font-mono uppercase tracking-wider mb-3">ضيوف الشرف VIP ({vips.length})</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {vips.map(g => (
              <div key={g.id} className="bg-[#181824] border border-amber-500/10 rounded-2xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center text-lg">⭐</div>
                  <div className="flex-1">
                    <p className="text-white font-bold text-sm">{g.fullName}</p>
                    <p className="text-white/40 text-xs">{g.nameAr}</p>
                    <p className="text-white/30 text-xs">{g.title}{g.organization && ` · ${g.organization}`}</p>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded border ${CONF_STYLES[g.confirmationStatus]}`}>{CONF_LABELS[g.confirmationStatus]}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All guests table */}
      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">👥</p><p>لا يوجد ضيوف</p></div>
      ) : (
        <div>
          <p className="text-white/40 text-xs font-mono uppercase tracking-wider mb-3">جميع الضيوف ({filtered.length})</p>
          <div className="bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  {['الاسم', 'النوع', 'المنظمة', 'الفعالية', 'التأكيد', 'اللوجستيات', ''].map(h => (
                    <th key={h} className="text-white/30 text-xs font-mono py-3 px-4 text-right">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(g => (
                  <tr key={g.id} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4">
                      <p className="text-white/80 font-medium">{g.fullName}</p>
                      <p className="text-white/30 text-xs">{g.email}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-[10px] px-2 py-0.5 rounded border ${TYPE_COLORS[g.type]}`}>{TYPE_LABELS[g.type]}</span>
                    </td>
                    <td className="py-3 px-4 text-white/50 text-xs">{g.organization || '—'}</td>
                    <td className="py-3 px-4 text-white/40 text-xs">{g.eventName || '—'}</td>
                    <td className="py-3 px-4">
                      <span className={`text-[10px] px-2 py-0.5 rounded border ${CONF_STYLES[g.confirmationStatus]}`}>{CONF_LABELS[g.confirmationStatus]}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-1">
                        {g.travelArranged && <span title="تم ترتيب السفر" className="text-xs">✈</span>}
                        {g.hotelArranged && <span title="تم حجز الفندق" className="text-xs">🏨</span>}
                        {g.needsTransfer && <span title="يحتاج توصيل" className="text-xs">🚗</span>}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-1">
                        <button onClick={() => openEdit(g)} className="text-white/30 hover:text-[#63A59F] transition-colors">✎</button>
                        <button onClick={() => deleteGuest(g.id)} className="text-white/20 hover:text-red-400 transition-colors mr-1">✕</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center px-4 overflow-y-auto py-8">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-2xl shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold">{editItem ? 'تعديل الضيف' : 'إضافة ضيف جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <Field label="الاسم (EN)">
                  <input required value={form.fullName} onChange={e => setForm(p => ({ ...p, fullName: e.target.value }))} className={inputCls} placeholder="Full Name" />
                </Field>
                <Field label="الاسم (AR)">
                  <input value={form.nameAr} onChange={e => setForm(p => ({ ...p, nameAr: e.target.value }))} className={inputCls} placeholder="الاسم بالعربي" />
                </Field>
                <Field label="النوع">
                  <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value as Guest['type'] }))} className={inputCls}>
                    {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </Field>
                <Field label="الفعالية">
                  <input value={form.eventName} onChange={e => setForm(p => ({ ...p, eventName: e.target.value }))} className={inputCls} placeholder="اسم الفعالية..." />
                </Field>
                <Field label="المسمى الوظيفي">
                  <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className={inputCls} placeholder="CEO, Manager..." />
                </Field>
                <Field label="المنظمة">
                  <input value={form.organization} onChange={e => setForm(p => ({ ...p, organization: e.target.value }))} className={inputCls} placeholder="الشركة / الجهة..." />
                </Field>
                <Field label="الجوال">
                  <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className={inputCls} placeholder="05..." />
                </Field>
                <Field label="البريد الإلكتروني">
                  <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} className={inputCls} placeholder="email@..." />
                </Field>
                <Field label="الدولة">
                  <input value={form.country} onChange={e => setForm(p => ({ ...p, country: e.target.value }))} className={inputCls} placeholder="السعودية..." />
                </Field>
                <Field label="حالة التأكيد">
                  <select value={form.confirmationStatus} onChange={e => setForm(p => ({ ...p, confirmationStatus: e.target.value as Guest['confirmationStatus'] }))} className={inputCls}>
                    {Object.entries(CONF_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </Field>
              </div>

              {form.type === 'speaker' && (
                <div className="space-y-3 bg-purple-500/5 border border-purple-500/10 rounded-xl p-4">
                  <p className="text-purple-400 text-xs font-bold uppercase tracking-wider">معلومات الجلسة</p>
                  <Field label="عنوان الجلسة">
                    <input value={form.sessionTitle} onChange={e => setForm(p => ({ ...p, sessionTitle: e.target.value }))} className={inputCls} placeholder="عنوان المحاضرة..." />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="وقت الجلسة">
                      <input value={form.sessionTime} onChange={e => setForm(p => ({ ...p, sessionTime: e.target.value }))} className={inputCls} placeholder="10:00 AM" />
                    </Field>
                    <Field label="المدة (دقيقة)">
                      <input type="number" min="5" value={form.sessionDuration} onChange={e => setForm(p => ({ ...p, sessionDuration: +e.target.value }))} className={inputCls} />
                    </Field>
                  </div>
                  <Field label="السيرة الذاتية">
                    <textarea value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} className={`${inputCls} h-16 resize-none`} placeholder="نبذة مختصرة..." />
                  </Field>
                </div>
              )}

              <div className="grid grid-cols-3 gap-4">
                <Toggle label="السفر مُرتَّب" value={form.travelArranged} onChange={v => setForm(p => ({ ...p, travelArranged: v }))} />
                <Toggle label="الفندق محجوز" value={form.hotelArranged} onChange={v => setForm(p => ({ ...p, hotelArranged: v }))} />
                <Toggle label="يحتاج توصيل" value={form.needsTransfer} onChange={v => setForm(p => ({ ...p, needsTransfer: v }))} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="قيود غذائية">
                  <input value={form.dietaryReq} onChange={e => setForm(p => ({ ...p, dietaryReq: e.target.value }))} className={inputCls} placeholder="حلال، نباتي..." />
                </Field>
                <Field label="احتياجات خاصة">
                  <input value={form.specialNeeds} onChange={e => setForm(p => ({ ...p, specialNeeds: e.target.value }))} className={inputCls} placeholder="..." />
                </Field>
              </div>
              <Field label="ملاحظات">
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} className={`${inputCls} h-12 resize-none`} placeholder="ملاحظات..." />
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
