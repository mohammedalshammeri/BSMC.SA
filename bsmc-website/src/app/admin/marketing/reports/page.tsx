'use client'

import { useState, useEffect, useCallback } from 'react'

/* ── Types ─────────────────────────────────────────────── */
type MonthData = {
  month: string            // YYYY-MM
  impressions: number
  clicks: number
  conversions: number
  spent: number
  revenue: number
  followers: number
  engagement: number       // %
  newLeads: number
}

type ClientReport = {
  id: string
  clientName: string
  industry: string
  platforms: string[]
  months: MonthData[]
  goals: string
  notes: string
  createdAt: string
}

const PLATFORMS = ['Instagram', 'Facebook', 'TikTok', 'Snapchat', 'Twitter/X', 'LinkedIn', 'Google Ads', 'YouTube']
const SAR = (v: number) => (v || 0).toLocaleString('ar-SA', { maximumFractionDigits: 0 })
const PCT = (v: number) => (v || 0).toFixed(1) + '%'

const emptyMonth = (): MonthData => ({
  month: new Date().toISOString().slice(0, 7),
  impressions: 0, clicks: 0, conversions: 0,
  spent: 0, revenue: 0, followers: 0, engagement: 0, newLeads: 0,
})

const empty = (): Omit<ClientReport, 'id' | 'createdAt'> => ({
  clientName: '', industry: '', platforms: [],
  months: [emptyMonth()],
  goals: '', notes: '',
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

function printReport(r: ClientReport) {
  const lastMonth = r.months[r.months.length - 1]
  const prevMonth = r.months[r.months.length - 2]
  const ctr = lastMonth.clicks > 0 && lastMonth.impressions > 0
    ? ((lastMonth.clicks / lastMonth.impressions) * 100).toFixed(2) + '%' : '—'
  const roi = lastMonth.spent > 0
    ? (((lastMonth.revenue - lastMonth.spent) / lastMonth.spent) * 100).toFixed(0) + '%' : '—'

  const w = window.open('', '_blank')!
  w.document.write(`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8">
<title>تقرير ${r.clientName}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Segoe UI',sans-serif;padding:40px;background:white;color:#1a1a2e}
h1{font-size:24px;font-weight:900;color:#1a1a2e}
.sub{font-size:13px;color:#888;margin-top:4px}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin:24px 0}
.card{background:#f8f9ff;border-radius:12px;padding:16px;border:1px solid #e8e9f0}
.card .lbl{font-size:10px;color:#aaa;text-transform:uppercase;letter-spacing:1px}
.card .val{font-size:22px;font-weight:900;color:#1a1a2e;margin-top:4px}
.card .note{font-size:11px;color:#63A59F;margin-top:4px}
.section{margin-top:28px}
.section h2{font-size:14px;font-weight:700;color:#63A59F;text-transform:uppercase;letter-spacing:1px;margin-bottom:12px;border-bottom:2px solid #63A59F22;padding-bottom:8px}
table{width:100%;border-collapse:collapse;font-size:12px}
th{text-align:right;padding:8px;background:#f1f2f8;color:#888;font-size:10px;text-transform:uppercase}
td{padding:8px;border-bottom:1px solid #f0f0f0}
.footer{margin-top:32px;text-align:center;font-size:10px;color:#ccc}
@media print{body{padding:20px}}
</style></head><body>
<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
  <div>
    <h1>تقرير أداء تسويقي — ${r.clientName}</h1>
    <p class="sub">${r.industry} · ${r.platforms.join('، ')} · ${new Date().toLocaleDateString('ar-SA')}</p>
  </div>
  <div style="font-size:32px;font-weight:900;color:#63A59F">BSMC</div>
</div>
<div class="grid">
  <div class="card"><div class="lbl">الانطباعات</div><div class="val">${(lastMonth.impressions||0).toLocaleString()}</div></div>
  <div class="card"><div class="lbl">النقرات</div><div class="val">${(lastMonth.clicks||0).toLocaleString()}</div><div class="note">CTR: ${ctr}</div></div>
  <div class="card"><div class="lbl">التحويلات</div><div class="val">${(lastMonth.conversions||0).toLocaleString()}</div></div>
  <div class="card"><div class="lbl">ROI</div><div class="val" style="color:#63A59F">${roi}</div></div>
  <div class="card"><div class="lbl">المصروف</div><div class="val">${SAR(lastMonth.spent)} ر.س</div></div>
  <div class="card"><div class="lbl">الإيرادات</div><div class="val" style="color:#10b981">${SAR(lastMonth.revenue)} ر.س</div></div>
  <div class="card"><div class="lbl">متابعون جدد</div><div class="val">${(lastMonth.followers||0).toLocaleString()}</div></div>
  <div class="card"><div class="lbl">التفاعل</div><div class="val">${PCT(lastMonth.engagement)}</div></div>
</div>
<div class="section">
  <h2>تاريخ الأداء الشهري</h2>
  <table>
    <tr><th>الشهر</th><th>الانطباعات</th><th>النقرات</th><th>التحويلات</th><th>المصروف</th><th>الإيرادات</th></tr>
    ${r.months.map(m=>`<tr><td>${m.month}</td><td>${(m.impressions||0).toLocaleString()}</td><td>${(m.clicks||0).toLocaleString()}</td><td>${(m.conversions||0).toLocaleString()}</td><td>${SAR(m.spent)} ر.س</td><td>${SAR(m.revenue)} ر.س</td></tr>`).join('')}
  </table>
</div>
${r.goals ? `<div class="section"><h2>الأهداف</h2><p style="font-size:13px;color:#555;line-height:1.6">${r.goals}</p></div>` : ''}
${r.notes ? `<div class="section"><h2>ملاحظات</h2><p style="font-size:13px;color:#555;line-height:1.6">${r.notes}</p></div>` : ''}
<div class="footer">BSMC — Business Solutions Marketing · تقرير سري للاستخدام الداخلي</div>
<script>window.onload=()=>{window.print();window.close()}</script>
</body></html>`)
  w.document.close()
}

export default function MktReportsPage() {
  const [reports, setReports] = useState<ClientReport[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState<ClientReport | null>(null)
  const [form, setForm] = useState(empty())
  const [saving, setSaving] = useState(false)
  const [activeMonthIdx, setActiveMonthIdx] = useState(0)

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/data?section=mkt_reports')
    if (res.ok) setReports(await res.json())
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const persist = async (list: ClientReport[]) => {
    await fetch('/api/admin/data?section=mkt_reports', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list),
    })
  }

  const openAdd = () => { setForm(empty()); setEditItem(null); setActiveMonthIdx(0); setShowModal(true) }
  const openEdit = (r: ClientReport) => {
    setForm({ ...r, months: r.months.map(m => ({ ...m })) })
    setEditItem(r); setActiveMonthIdx(r.months.length - 1); setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let next: ClientReport[]
    if (editItem) {
      next = reports.map(r => r.id === editItem.id ? { ...r, ...form } : r)
    } else {
      next = [...reports, { ...form, id: `mktr_${Date.now()}`, createdAt: new Date().toISOString() }]
    }
    await persist(next); setReports(next); setSaving(false); setShowModal(false)
  }

  const deleteReport = async (id: string) => {
    if (!confirm('حذف تقرير العميل؟')) return
    const next = reports.filter(r => r.id !== id)
    await persist(next); setReports(next)
  }

  const setMonth = (idx: number, field: keyof MonthData, val: string | number) =>
    setForm(p => ({ ...p, months: p.months.map((m, i) => i === idx ? { ...m, [field]: val } : m) }))
  const addMonth = () => {
    const next = [...form.months, emptyMonth()]
    setForm(p => ({ ...p, months: next }))
    setActiveMonthIdx(next.length - 1)
  }
  const removeMonth = (idx: number) => {
    setForm(p => ({ ...p, months: p.months.filter((_, i) => i !== idx) }))
    setActiveMonthIdx(Math.max(0, idx - 1))
  }

  const togglePlatform = (p: string) =>
    setForm(prev => ({
      ...prev,
      platforms: prev.platforms.includes(p) ? prev.platforms.filter(x => x !== p) : [...prev.platforms, p],
    }))

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">تقارير العملاء التسويقية</h1>
          <p className="text-white/40 text-sm mt-0.5">تقارير أداء شهرية قابلة للطباعة</p>
        </div>
        <button onClick={openAdd} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ تقرير جديد</button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : reports.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">📊</p><p>لا توجد تقارير</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map(r => {
            const last = r.months[r.months.length - 1]
            const roi = last?.spent > 0 ? (((last.revenue - last.spent) / last.spent) * 100).toFixed(0) : null
            return (
              <div key={r.id} className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5 hover:border-white/[0.12] transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-white font-bold">{r.clientName}</p>
                    <p className="text-white/40 text-xs mt-0.5">{r.industry}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {r.platforms.slice(0, 4).map(p => (
                        <span key={p} className="text-[9px] bg-white/5 border border-white/10 px-1.5 py-0.5 rounded-md text-white/50">{p}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button onClick={() => printReport(r)} title="طباعة التقرير"
                      className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1 rounded-lg transition-all">🖨</button>
                    <button onClick={() => openEdit(r)} className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1 rounded-lg transition-all">✎</button>
                    <button onClick={() => deleteReport(r.id)} className="text-white/20 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-2 py-1 rounded-lg transition-all">✕</button>
                  </div>
                </div>
                {last && (
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { l: 'انطباعات', v: (last.impressions||0).toLocaleString('ar-SA'), c: 'text-blue-400' },
                      { l: 'تحويلات', v: (last.conversions||0).toLocaleString('ar-SA'), c: 'text-[#63A59F]' },
                      { l: 'ROI', v: roi != null ? roi + '%' : '—', c: roi != null && +roi >= 0 ? 'text-emerald-400' : 'text-red-400' },
                    ].map(s => (
                      <div key={s.l} className="bg-white/[0.03] rounded-lg p-2 text-center">
                        <p className="text-white/30 text-[9px]">{s.l}</p>
                        <p className={`font-bold text-sm font-mono ${s.c}`}>{s.v}</p>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-white/25 text-[10px] mt-3 font-mono">{r.months.length} شهر من البيانات</p>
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
              <h2 className="text-white font-bold">{editItem ? `تقرير: ${editItem.clientName}` : 'تقرير جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <Field label="العميل">
                  <input required value={form.clientName} onChange={e => setForm(p => ({ ...p, clientName: e.target.value }))} className={inputCls} placeholder="اسم العميل..." />
                </Field>
                <Field label="القطاع">
                  <input value={form.industry} onChange={e => setForm(p => ({ ...p, industry: e.target.value }))} className={inputCls} placeholder="القطاع..." />
                </Field>
              </div>

              <div>
                <p className="text-white/40 text-xs font-mono uppercase tracking-wider mb-2">المنصات</p>
                <div className="flex flex-wrap gap-2">
                  {PLATFORMS.map(p => (
                    <button key={p} type="button" onClick={() => togglePlatform(p)}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${form.platforms.includes(p) ? 'bg-[#63A59F] text-black border-[#63A59F] font-bold' : 'text-white/50 border-white/10 hover:border-white/20'}`}>
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Month tabs */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-white/40 text-xs font-mono uppercase tracking-wider">بيانات الأشهر</p>
                  <button type="button" onClick={addMonth} className="text-[#63A59F] text-xs hover:underline">+ شهر جديد</button>
                </div>
                <div className="flex gap-1 overflow-x-auto pb-2 mb-3">
                  {form.months.map((m, i) => (
                    <button key={i} type="button" onClick={() => setActiveMonthIdx(i)}
                      className={`shrink-0 text-xs px-3 py-1.5 rounded-lg border transition-all ${activeMonthIdx === i ? 'bg-[#63A59F] text-black border-[#63A59F] font-bold' : 'text-white/50 border-white/10 hover:border-white/20'}`}>
                      {m.month || `شهر ${i + 1}`}
                    </button>
                  ))}
                </div>
                {form.months[activeMonthIdx] && (
                  <div className="space-y-3">
                    <div className="flex gap-2 items-center">
                      <Field label="الشهر">
                        <input type="month" value={form.months[activeMonthIdx].month}
                          onChange={e => setMonth(activeMonthIdx, 'month', e.target.value)} className={inputCls} />
                      </Field>
                      {form.months.length > 1 && (
                        <button type="button" onClick={() => removeMonth(activeMonthIdx)}
                          className="mt-6 text-white/25 hover:text-red-400 text-lg transition-colors">×</button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {([
                        { k: 'impressions', l: 'Impressions' },
                        { k: 'clicks',      l: 'Clicks'      },
                        { k: 'conversions', l: 'Conversions' },
                        { k: 'newLeads',    l: 'Leads جدد'   },
                        { k: 'spent',       l: 'المصروف (ر.س)' },
                        { k: 'revenue',     l: 'الإيرادات (ر.س)' },
                        { k: 'followers',   l: 'متابعون جدد' },
                        { k: 'engagement',  l: 'نسبة التفاعل %' },
                      ] as { k: keyof MonthData; l: string }[]).map(({ k, l }) => (
                        <Field key={k} label={l}>
                          <input type="number" min="0" step="0.1"
                            value={form.months[activeMonthIdx][k] as number}
                            onChange={e => setMonth(activeMonthIdx, k, +e.target.value)}
                            className={inputCls} />
                        </Field>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Field label="الأهداف">
                <textarea value={form.goals} onChange={e => setForm(p => ({ ...p, goals: e.target.value }))}
                  className={`${inputCls} h-16 resize-none`} placeholder="أهداف الحملة..." />
              </Field>

              <Field label="ملاحظات">
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                  className={`${inputCls} h-12 resize-none`} placeholder="ملاحظات..." />
              </Field>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm disabled:opacity-50">
                  {saving ? 'جار الحفظ...' : editItem ? 'حفظ التعديلات' : 'إنشاء التقرير'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
