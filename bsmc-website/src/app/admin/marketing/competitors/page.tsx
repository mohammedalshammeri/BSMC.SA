'use client'

import { useState, useEffect, useCallback } from 'react'

/* ── Types ─────────────────────────────────────────────── */
type CompetitorPlatform = {
  name: string
  followers: number
  postsPerWeek: number
  avgEngagement: number
  adActivity: 'low' | 'medium' | 'high' | 'none'
}

type Competitor = {
  id: string
  clientId: string
  clientName: string
  name: string
  website: string
  industry: string
  platforms: CompetitorPlatform[]
  strengths: string[]
  weaknesses: string[]
  opportunities: string[]
  threats: string[]
  overallThreat: 'low' | 'medium' | 'high'
  notes: string
  lastAnalyzed: string
  createdAt: string
}

const AD_LABELS: Record<string, string> = { none: 'لا يعلن', low: 'منخفض', medium: 'متوسط', high: 'عالي' }
const AD_COLORS: Record<string, string> = { none: 'text-white/30', low: 'text-emerald-400', medium: 'text-amber-400', high: 'text-red-400' }
const THREAT_BG: Record<string, string> = { low: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20', high: 'bg-red-500/10 text-red-400 border-red-500/20' }
const THREAT_LABELS: Record<string, string> = { low: 'منخفض', medium: 'متوسط', high: 'عالي' }

const PLATFORM_NAMES = ['Instagram', 'Facebook', 'TikTok', 'Snapchat', 'Twitter/X', 'LinkedIn', 'YouTube']
const emptyPlatform = (): CompetitorPlatform => ({ name: 'Instagram', followers: 0, postsPerWeek: 0, avgEngagement: 0, adActivity: 'none' })

const emptyForm = (): Omit<Competitor, 'id' | 'createdAt'> => ({
  clientId: '', clientName: '', name: '', website: '', industry: '',
  platforms: [emptyPlatform()],
  strengths: [''], weaknesses: [''], opportunities: [''], threats: [''],
  overallThreat: 'low', notes: '', lastAnalyzed: new Date().toISOString().slice(0, 10),
})

const inputCls = 'w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/25'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-white/40 text-xs font-mono uppercase tracking-wider">{label}</label>
      {children}
    </div>
  )
}

function ListEditor({ items, onChange, placeholder }: { items: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  return (
    <div className="space-y-1.5">
      {items.map((it, i) => (
        <div key={i} className="flex gap-2">
          <input value={it} onChange={e => { const n = [...items]; n[i] = e.target.value; onChange(n) }}
            className={inputCls} placeholder={placeholder} />
          <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="text-white/20 hover:text-red-400 text-lg px-1">×</button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, ''])} className="text-[#63A59F] text-xs hover:underline">+ إضافة</button>
    </div>
  )
}

export default function MktCompetitorsPage() {
  const [data, setData] = useState<Competitor[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterClient, setFilterClient] = useState('all')
  const [filterThreat, setFilterThreat] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState<Competitor | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [saving, setSaving] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/data?section=mkt_competitors')
    if (res.ok) setData(await res.json())
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const persist = async (list: Competitor[]) => {
    await fetch('/api/admin/data?section=mkt_competitors', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list),
    })
  }

  const openAdd = () => { setForm(emptyForm()); setEditItem(null); setShowModal(true) }
  const openEdit = (c: Competitor) => {
    setForm({ ...c, platforms: c.platforms.map(p => ({ ...p })), strengths: [...c.strengths], weaknesses: [...c.weaknesses], opportunities: [...c.opportunities], threats: [...c.threats] })
    setEditItem(c); setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let next: Competitor[]
    if (editItem) {
      next = data.map(c => c.id === editItem.id ? { ...c, ...form } : c)
    } else {
      next = [...data, { ...form, id: `mkc_${Date.now()}`, createdAt: new Date().toISOString() }]
    }
    await persist(next); setData(next); setSaving(false); setShowModal(false)
  }

  const deleteItem = async (id: string) => {
    if (!confirm('حذف هذا المنافس؟')) return
    const next = data.filter(c => c.id !== id)
    await persist(next); setData(next)
  }

  const clients = [...new Set(data.map(c => c.clientName))].filter(Boolean)

  const filtered = data.filter(c => {
    if (filterClient !== 'all' && c.clientName !== filterClient) return false
    if (filterThreat !== 'all' && c.overallThreat !== filterThreat) return false
    if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.clientName.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const setPlatform = (idx: number, field: keyof CompetitorPlatform, val: string | number) =>
    setForm(p => ({ ...p, platforms: p.platforms.map((pl, i) => i === idx ? { ...pl, [field]: val } : pl) }))
  const addPlatform = () => setForm(p => ({ ...p, platforms: [...p.platforms, emptyPlatform()] }))
  const removePlatform = (idx: number) => setForm(p => ({ ...p, platforms: p.platforms.filter((_, i) => i !== idx) }))

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">تحليل المنافسين</h1>
          <p className="text-white/40 text-sm mt-0.5">رصد وتحليل منافسي العملاء</p>
        </div>
        <button onClick={openAdd} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ إضافة منافس</button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث..." className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/25 w-48" />
        <select value={filterClient} onChange={e => setFilterClient(e.target.value)} className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none">
          <option value="all">جميع العملاء</option>
          {clients.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filterThreat} onChange={e => setFilterThreat(e.target.value)} className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none">
          <option value="all">جميع التهديدات</option>
          <option value="low">منخفض</option>
          <option value="medium">متوسط</option>
          <option value="high">عالي</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">🔍</p><p>لا يوجد منافسون</p></div>
      ) : (
        <div className="space-y-3">
          {filtered.map(c => (
            <div key={c.id} className="bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden hover:border-white/[0.12] transition-all">
              <div className="p-5 flex items-start gap-4 cursor-pointer" onClick={() => setExpanded(expanded === c.id ? null : c.id)}>
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-lg shrink-0">🏢</div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-white font-bold">{c.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-md border ${THREAT_BG[c.overallThreat]}`}>
                      تهديد {THREAT_LABELS[c.overallThreat]}
                    </span>
                  </div>
                  <p className="text-white/40 text-xs">عميل: {c.clientName} · {c.industry}</p>
                  <div className="flex gap-3 mt-2">
                    {c.platforms.slice(0, 4).map((pf, i) => (
                      <div key={i} className="text-[10px] text-white/50">
                        {pf.name}: <span className="text-white/70 font-mono">{(pf.followers||0).toLocaleString('ar-SA')}</span>
                        <span className={`mr-1 text-[9px] ${AD_COLORS[pf.adActivity]}`}>[إعلانات: {AD_LABELS[pf.adActivity]}]</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0" onClick={e => e.stopPropagation()}>
                  <button onClick={() => openEdit(c)} className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1.5 rounded-lg transition-all">✎</button>
                  <button onClick={() => deleteItem(c.id)} className="text-white/20 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-2 py-1.5 rounded-lg transition-all">✕</button>
                </div>
                <span className="text-white/20 text-sm">{expanded === c.id ? '▲' : '▼'}</span>
              </div>

              {expanded === c.id && (
                <div className="border-t border-white/[0.06] p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Platforms table */}
                  <div className="md:col-span-2">
                    <p className="text-white/40 text-xs font-mono uppercase tracking-wider mb-3">المنصات</p>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-white/[0.06]">
                            {['المنصة', 'المتابعون', 'منشورات/أسبوع', 'معدل التفاعل', 'نشاط الإعلانات'].map(h => (
                              <th key={h} className="text-white/30 text-xs font-mono pb-2 text-right pr-2">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {c.platforms.map((pf, i) => (
                            <tr key={i} className="border-b border-white/[0.04] last:border-0">
                              <td className="py-2 text-white/70 pr-2">{pf.name}</td>
                              <td className="py-2 text-white font-mono">{(pf.followers||0).toLocaleString('ar-SA')}</td>
                              <td className="py-2 text-white/60 font-mono">{pf.postsPerWeek}</td>
                              <td className="py-2 text-[#63A59F] font-mono">{pf.avgEngagement}%</td>
                              <td className={`py-2 font-mono ${AD_COLORS[pf.adActivity]}`}>{AD_LABELS[pf.adActivity]}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  {/* SWOT grid */}
                  {[
                    { label: 'نقاط القوة', items: c.strengths, color: 'text-emerald-400', bg: 'bg-emerald-500/5 border-emerald-500/10' },
                    { label: 'نقاط الضعف', items: c.weaknesses, color: 'text-red-400', bg: 'bg-red-500/5 border-red-500/10' },
                    { label: 'الفرص', items: c.opportunities, color: 'text-amber-400', bg: 'bg-amber-500/5 border-amber-500/10' },
                    { label: 'التهديدات', items: c.threats, color: 'text-blue-400', bg: 'bg-blue-500/5 border-blue-500/10' },
                  ].map(s => (
                    <div key={s.label} className={`border rounded-xl p-4 ${s.bg}`}>
                      <p className={`text-xs font-bold uppercase tracking-wider mb-2 ${s.color}`}>{s.label}</p>
                      <ul className="space-y-1">
                        {s.items.filter(Boolean).map((it, i) => (
                          <li key={i} className="text-white/60 text-xs flex items-start gap-1.5"><span className={s.color}>•</span>{it}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  {c.notes && (
                    <div className="md:col-span-2 bg-white/[0.02] rounded-xl p-3 border border-white/[0.06]">
                      <p className="text-white/30 text-xs mb-1">ملاحظات</p>
                      <p className="text-white/60 text-sm leading-relaxed">{c.notes}</p>
                    </div>
                  )}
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
              <h2 className="text-white font-bold">{editItem ? 'تعديل المنافس' : 'إضافة منافس جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <Field label="اسم المنافس">
                  <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className={inputCls} placeholder="اسم المنافس..." />
                </Field>
                <Field label="عميلنا (يرصد هذا المنافس)">
                  <input required value={form.clientName} onChange={e => setForm(p => ({ ...p, clientName: e.target.value }))} className={inputCls} placeholder="العميل..." />
                </Field>
                <Field label="الموقع الإلكتروني">
                  <input value={form.website} onChange={e => setForm(p => ({ ...p, website: e.target.value }))} className={inputCls} placeholder="https://..." />
                </Field>
                <Field label="القطاع">
                  <input value={form.industry} onChange={e => setForm(p => ({ ...p, industry: e.target.value }))} className={inputCls} placeholder="القطاع..." />
                </Field>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-white/40 text-xs font-mono uppercase tracking-wider">المنصات</p>
                  <button type="button" onClick={addPlatform} className="text-[#63A59F] text-xs hover:underline">+ منصة</button>
                </div>
                {form.platforms.map((pf, i) => (
                  <div key={i} className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-2 bg-white/[0.03] rounded-xl p-3">
                    <Field label="المنصة">
                      <select value={pf.name} onChange={e => setPlatform(i, 'name', e.target.value)} className={inputCls}>
                        {PLATFORM_NAMES.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </Field>
                    <Field label="المتابعون">
                      <input type="number" min="0" value={pf.followers} onChange={e => setPlatform(i, 'followers', +e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="منشورات/أسبوع">
                      <input type="number" min="0" value={pf.postsPerWeek} onChange={e => setPlatform(i, 'postsPerWeek', +e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="التفاعل %">
                      <input type="number" min="0" step="0.1" value={pf.avgEngagement} onChange={e => setPlatform(i, 'avgEngagement', +e.target.value)} className={inputCls} />
                    </Field>
                    <div className="flex gap-2 items-end">
                      <Field label="الإعلانات">
                        <select value={pf.adActivity} onChange={e => setPlatform(i, 'adActivity', e.target.value)} className={inputCls}>
                          <option value="none">لا يعلن</option>
                          <option value="low">منخفض</option>
                          <option value="medium">متوسط</option>
                          <option value="high">عالي</option>
                        </select>
                      </Field>
                      {form.platforms.length > 1 && (
                        <button type="button" onClick={() => removePlatform(i)} className="mb-0.5 text-white/20 hover:text-red-400 text-lg px-1 pb-2">×</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field label="نقاط القوة">
                  <ListEditor items={form.strengths} onChange={v => setForm(p => ({ ...p, strengths: v }))} placeholder="نقطة قوة..." />
                </Field>
                <Field label="نقاط الضعف">
                  <ListEditor items={form.weaknesses} onChange={v => setForm(p => ({ ...p, weaknesses: v }))} placeholder="نقطة ضعف..." />
                </Field>
                <Field label="الفرص">
                  <ListEditor items={form.opportunities} onChange={v => setForm(p => ({ ...p, opportunities: v }))} placeholder="فرصة..." />
                </Field>
                <Field label="التهديدات">
                  <ListEditor items={form.threats} onChange={v => setForm(p => ({ ...p, threats: v }))} placeholder="تهديد..." />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field label="مستوى التهديد الكلي">
                  <select value={form.overallThreat} onChange={e => setForm(p => ({ ...p, overallThreat: e.target.value as 'low' | 'medium' | 'high' }))} className={inputCls}>
                    <option value="low">منخفض</option>
                    <option value="medium">متوسط</option>
                    <option value="high">عالي</option>
                  </select>
                </Field>
                <Field label="آخر تحليل">
                  <input type="date" value={form.lastAnalyzed} onChange={e => setForm(p => ({ ...p, lastAnalyzed: e.target.value }))} className={inputCls} />
                </Field>
              </div>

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
