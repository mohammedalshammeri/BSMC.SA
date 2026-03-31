'use client'

import { useState, useEffect, useCallback } from 'react'

/* ── Types ─────────────────────────────────────────────── */
type Campaign = {
  id: string
  name: string
  clientName: string
  platform: string
  type: string
  status: 'draft' | 'active' | 'paused' | 'ended'
  budget: number
  spent: number
  startDate: string
  endDate: string
  impressions: number
  clicks: number
  conversions: number
  leads: number
  revenue: number
  notes: string
  createdAt: string
}

const PLATFORMS = ['Instagram', 'Facebook', 'TikTok', 'Snapchat', 'Twitter/X', 'LinkedIn', 'Google Ads', 'YouTube', 'متعدد']
const TYPES = ['توعية', 'تفاعل', 'تحويل', 'مبيعات', 'إعادة استهداف', 'محتوى', 'رعاية']
const STATUS_CFG = {
  draft:  { label: 'مسودة',   color: 'text-white/40',    bg: 'bg-white/5',        border: 'border-white/10',       dot: 'bg-white/30'    },
  active: { label: 'نشطة',    color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', dot: 'bg-emerald-400' },
  paused: { label: 'موقوفة',  color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20',   dot: 'bg-amber-400'   },
  ended:  { label: 'منتهية',  color: 'text-red-400',     bg: 'bg-red-500/10',     border: 'border-red-500/20',     dot: 'bg-red-400'     },
}
const SAR = (v: number) => (v || 0).toLocaleString('ar-SA', { maximumFractionDigits: 0 })
const PCT = (a: number, b: number) => b > 0 ? ((a / b) * 100).toFixed(1) + '%' : '—'

const empty = (): Omit<Campaign, 'id' | 'createdAt'> => ({
  name: '', clientName: '', platform: 'Instagram', type: 'توعية', status: 'draft',
  budget: 0, spent: 0, startDate: new Date().toISOString().slice(0, 10), endDate: '',
  impressions: 0, clicks: 0, conversions: 0, leads: 0, revenue: 0, notes: '',
})

const inputCls = 'w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/25'
const selectCls = 'w-full bg-[#111119] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-white/40 text-xs font-mono uppercase tracking-wider">{label}</label>
      {children}
    </div>
  )
}

function MetricCard({ label, value, sub, color = 'text-white' }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div className="bg-[#181824] border border-white/[0.08] rounded-xl p-4">
      <p className="text-white/35 text-xs mb-1">{label}</p>
      <p className={`text-xl font-bold font-mono ${color}`}>{value}</p>
      {sub && <p className="text-white/30 text-[10px] mt-0.5">{sub}</p>}
    </div>
  )
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState<Campaign | null>(null)
  const [form, setForm] = useState(empty())
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPlatform, setFilterPlatform] = useState('all')

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/data?section=mkt_campaigns')
    if (res.ok) setCampaigns(await res.json())
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const persist = async (list: Campaign[]) => {
    await fetch('/api/admin/data?section=mkt_campaigns', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list),
    })
  }

  const f = (k: string, v: string | number) => setForm(p => ({ ...p, [k]: v }))

  const openAdd = () => { setForm(empty()); setEditItem(null); setShowModal(true) }
  const openEdit = (c: Campaign) => { setForm({ ...c }); setEditItem(c); setShowModal(true) }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let next: Campaign[]
    if (editItem) {
      next = campaigns.map(c => c.id === editItem.id ? { ...c, ...form } : c)
    } else {
      next = [...campaigns, { ...form, id: `cmp_${Date.now()}`, createdAt: new Date().toISOString() }]
    }
    await persist(next); setCampaigns(next); setSaving(false); setShowModal(false)
  }

  const deleteCampaign = async (id: string) => {
    if (!confirm('حذف الحملة؟')) return
    const next = campaigns.filter(c => c.id !== id)
    await persist(next); setCampaigns(next)
  }

  const filtered = campaigns.filter(c => {
    const q = search.toLowerCase()
    if (q && !c.name.toLowerCase().includes(q) && !c.clientName.toLowerCase().includes(q)) return false
    if (filterStatus !== 'all' && c.status !== filterStatus) return false
    if (filterPlatform !== 'all' && c.platform !== filterPlatform) return false
    return true
  })

  // Aggregate KPIs
  const totalBudget     = campaigns.reduce((s, c) => s + (c.budget || 0), 0)
  const totalSpent      = campaigns.reduce((s, c) => s + (c.spent || 0), 0)
  const totalImpressions = campaigns.reduce((s, c) => s + (c.impressions || 0), 0)
  const totalConversions = campaigns.reduce((s, c) => s + (c.conversions || 0), 0)
  const totalRevenue    = campaigns.reduce((s, c) => s + (c.revenue || 0), 0)
  const avgROI = totalSpent > 0 ? (((totalRevenue - totalSpent) / totalSpent) * 100).toFixed(0) + '%' : '—'

  return (
    <div dir="rtl" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">الحملات التسويقية</h1>
          <p className="text-white/40 text-sm mt-0.5">تتبع الأداء والميزانيات والنتائج</p>
        </div>
        <button onClick={openAdd} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ حملة جديدة</button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <MetricCard label="إجمالي الميزانية"  value={`${SAR(totalBudget)} ر.س`}      color="text-white" />
        <MetricCard label="المصروف"            value={`${SAR(totalSpent)} ر.س`}       color="text-amber-400" />
        <MetricCard label="الانطباعات"         value={totalImpressions.toLocaleString('ar-SA')} color="text-blue-400" />
        <MetricCard label="التحويلات"          value={totalConversions.toLocaleString('ar-SA')} color="text-[#63A59F]" />
        <MetricCard label="الإيرادات"          value={`${SAR(totalRevenue)} ر.س`}     color="text-emerald-400" />
        <MetricCard label="ROI المتوسط"        value={avgROI}                          color="text-purple-400" />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <input type="text" placeholder="بحث بالاسم أو العميل..." value={search} onChange={e => setSearch(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 w-56 placeholder-white/25" />
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="bg-[#111119] border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none w-32">
          <option value="all">كل الحالات</option>
          {Object.entries(STATUS_CFG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <select value={filterPlatform} onChange={e => setFilterPlatform(e.target.value)} className="bg-[#111119] border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none w-36">
          <option value="all">كل المنصات</option>
          {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">📣</p><p>لا توجد حملات</p></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06]">
                {['الحملة', 'العميل', 'المنصة', 'الميزانية', 'CTR', 'ROI', 'الحالة', ''].map(h => (
                  <th key={h} className="text-right text-white/35 text-xs font-mono py-3 pr-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => {
                const st = STATUS_CFG[c.status]
                const ctr = PCT(c.clicks, c.impressions)
                const roi = c.spent > 0 ? (((c.revenue - c.spent) / c.spent) * 100).toFixed(0) + '%' : '—'
                const roiColor = c.spent > 0 ? (c.revenue >= c.spent ? 'text-emerald-400' : 'text-red-400') : 'text-white/30'
                return (
                  <tr key={c.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 pr-3">
                      <p className="text-white font-medium">{c.name}</p>
                      <p className="text-white/35 text-[11px]">{c.type}</p>
                    </td>
                    <td className="py-3 pr-3 text-white/60 text-xs">{c.clientName || '—'}</td>
                    <td className="py-3 pr-3">
                      <span className="text-[11px] bg-white/5 border border-white/10 px-2 py-0.5 rounded-lg text-white/60">{c.platform}</span>
                    </td>
                    <td className="py-3 pr-3">
                      <p className="text-white/80 text-xs font-mono">{SAR(c.budget)} ر.س</p>
                      <div className="w-20 h-1 bg-white/10 rounded-full mt-1 overflow-hidden">
                        <div className="h-full bg-[#63A59F] rounded-full" style={{ width: `${Math.min(100, c.budget > 0 ? (c.spent / c.budget) * 100 : 0)}%` }} />
                      </div>
                      <p className="text-white/30 text-[10px] mt-0.5">{SAR(c.spent)} مصروف</p>
                    </td>
                    <td className="py-3 pr-3 text-blue-400 font-mono text-xs">{ctr}</td>
                    <td className={`py-3 pr-3 font-mono text-xs font-bold ${roiColor}`}>{roi}</td>
                    <td className="py-3 pr-3">
                      <span className={`text-[11px] border px-2 py-0.5 rounded-full ${st.bg} ${st.color} ${st.border}`}>{st.label}</span>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex gap-1.5">
                        <button onClick={() => openEdit(c)} className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1 rounded-lg transition-all">✎</button>
                        <button onClick={() => deleteCampaign(c.id)} className="text-white/20 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-2 py-1 rounded-lg transition-all">✕</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center px-4 overflow-y-auto py-8">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-2xl shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold">{editItem ? 'تعديل الحملة' : 'حملة جديدة'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="اسم الحملة">
                  <input required value={form.name} onChange={e => f('name', e.target.value)} className={inputCls} placeholder="اسم الحملة..." />
                </Field>
                <Field label="العميل">
                  <input value={form.clientName} onChange={e => f('clientName', e.target.value)} className={inputCls} placeholder="اسم العميل..." />
                </Field>
                <Field label="المنصة">
                  <select value={form.platform} onChange={e => f('platform', e.target.value)} className={selectCls}>
                    {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </Field>
                <Field label="نوع الحملة">
                  <select value={form.type} onChange={e => f('type', e.target.value)} className={selectCls}>
                    {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </Field>
                <Field label="تاريخ البداية">
                  <input type="date" value={form.startDate} onChange={e => f('startDate', e.target.value)} className={inputCls} />
                </Field>
                <Field label="تاريخ النهاية">
                  <input type="date" value={form.endDate} onChange={e => f('endDate', e.target.value)} className={inputCls} />
                </Field>
              </div>

              <div className="border-t border-white/[0.06] pt-4">
                <p className="text-white/40 text-xs font-mono uppercase tracking-wider mb-3">الميزانية والإنفاق</p>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="الميزانية الإجمالية (ر.س)">
                    <input type="number" min="0" value={form.budget} onChange={e => f('budget', +e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="المصروف الفعلي (ر.س)">
                    <input type="number" min="0" value={form.spent} onChange={e => f('spent', +e.target.value)} className={inputCls} />
                  </Field>
                </div>
              </div>

              <div className="border-t border-white/[0.06] pt-4">
                <p className="text-white/40 text-xs font-mono uppercase tracking-wider mb-3">مؤشرات الأداء</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Field label="Impressions">
                    <input type="number" min="0" value={form.impressions} onChange={e => f('impressions', +e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Clicks">
                    <input type="number" min="0" value={form.clicks} onChange={e => f('clicks', +e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Conversions">
                    <input type="number" min="0" value={form.conversions} onChange={e => f('conversions', +e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="العملاء المحتملون">
                    <input type="number" min="0" value={form.leads} onChange={e => f('leads', +e.target.value)} className={inputCls} />
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <Field label="الإيرادات المتولدة (ر.س)">
                    <input type="number" min="0" value={form.revenue} onChange={e => f('revenue', +e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="الحالة">
                    <select value={form.status} onChange={e => f('status', e.target.value)} className={selectCls}>
                      {Object.entries(STATUS_CFG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>
                  </Field>
                </div>
              </div>

              <Field label="ملاحظات">
                <textarea value={form.notes} onChange={e => f('notes', e.target.value)} className={`${inputCls} h-16 resize-none`} placeholder="ملاحظات..." />
              </Field>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm disabled:opacity-50">
                  {saving ? 'جار الحفظ...' : editItem ? 'حفظ التعديلات' : 'إضافة الحملة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
