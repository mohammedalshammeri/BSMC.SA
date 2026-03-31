'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

type KeyResult = {
  id: string
  title: string
  target: number
  current: number
  unit: string
}

type Objective = {
  id: string
  title: string
  description: string
  owner: string
  department: string
  quarter: string
  status: 'on_track' | 'at_risk' | 'behind' | 'completed'
  keyResults: KeyResult[]
  createdAt: string
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  on_track:   { label: 'على المسار', color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200', icon: '🟢' },
  at_risk:    { label: 'معرّض للخطر', color: 'text-amber-600',   bg: 'bg-amber-50 border-amber-200',     icon: '🟡' },
  behind:     { label: 'متأخر',      color: 'text-red-600',     bg: 'bg-red-50 border-red-200',         icon: '🔴' },
  completed:  { label: 'مكتمل',      color: 'text-blue-600',    bg: 'bg-blue-50 border-blue-200',       icon: '✅' },
}

export default function OKRsPage() {
  const [okrs, setOkrs] = useState<Objective[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [editOkr, setEditOkr] = useState<Objective | null>(null)
  const [quarter, setQuarter] = useState(`Q${Math.ceil((new Date().getMonth() + 1) / 3)} ${new Date().getFullYear()}`)
  const [form, setForm] = useState({ title: '', description: '', owner: '', department: '', keyResults: [{ title: '', target: '', current: '', unit: '' }] })

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/data?section=okrs')
      if (res.ok) { const d = await res.json(); setOkrs(Array.isArray(d) ? d : []) }
    } catch { /* */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const save = async (list: Objective[]) => {
    await fetch('/api/admin/data?section=okrs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list) })
  }

  const createOkr = async () => {
    if (!form.title) return
    const obj: Objective = {
      id: `OKR-${String(okrs.length + 1).padStart(3, '0')}`,
      title: form.title,
      description: form.description,
      owner: form.owner || 'غير محدد',
      department: form.department || 'عام',
      quarter,
      status: 'on_track',
      keyResults: form.keyResults.filter(kr => kr.title).map((kr, i) => ({
        id: `kr_${Date.now()}_${i}`,
        title: kr.title,
        target: Number(kr.target) || 100,
        current: Number(kr.current) || 0,
        unit: kr.unit || '%',
      })),
      createdAt: new Date().toISOString(),
    }
    const updated = [obj, ...okrs]
    setOkrs(updated); await save(updated)
    setShowCreate(false); resetForm()
  }

  const resetForm = () => setForm({ title: '', description: '', owner: '', department: '', keyResults: [{ title: '', target: '', current: '', unit: '' }] })

  const updateKR = async (okrId: string, krId: string, current: number) => {
    const updated = okrs.map(o => {
      if (o.id !== okrId) return o
      const krs = o.keyResults.map(kr => kr.id === krId ? { ...kr, current: Math.min(current, kr.target) } : kr)
      const avgProgress = krs.reduce((s, kr) => s + (kr.current / kr.target), 0) / (krs.length || 1) * 100
      const status: Objective['status'] = avgProgress >= 100 ? 'completed' : avgProgress >= 70 ? 'on_track' : avgProgress >= 40 ? 'at_risk' : 'behind'
      return { ...o, keyResults: krs, status }
    })
    setOkrs(updated); await save(updated)
  }

  const deleteOkr = async (id: string) => {
    const updated = okrs.filter(o => o.id !== id)
    setOkrs(updated); await save(updated)
    setEditOkr(null)
  }

  const filteredOkrs = okrs.filter(o => o.quarter === quarter)
  const quarters = Array.from(new Set(okrs.map(o => o.quarter))).sort()
  if (!quarters.includes(quarter)) quarters.push(quarter)

  // Overall stats
  const totalKRs = filteredOkrs.reduce((s, o) => s + o.keyResults.length, 0)
  const avgProgress = totalKRs > 0
    ? Math.round(filteredOkrs.reduce((s, o) => s + o.keyResults.reduce((ks, kr) => ks + (kr.current / kr.target) * 100, 0), 0) / totalKRs)
    : 0

  const inputCls = 'w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F] transition-colors'

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">الأهداف والنتائج الرئيسية (OKRs)</h1>
          <p className="text-slate-400 text-sm">{filteredOkrs.length} هدف · {totalKRs} نتيجة رئيسية</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="bg-[#63A59F] text-white font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#579790] transition">+ هدف جديد</button>
      </div>

      {/* Quarter selector + Overall progress */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1.5">
          {quarters.map(q => (
            <button key={q} onClick={() => setQuarter(q)}
              className={cn('text-xs px-3 py-1.5 rounded-lg border transition',
                quarter === q ? 'bg-[#63A59F] text-white border-[#63A59F]' : 'bg-white text-slate-500 border-slate-200 hover:border-[#63A59F]/40')}>
              {q}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 mr-auto">
          <span className="text-xs text-slate-400">التقدم الكلي:</span>
          <div className="w-32 h-2 bg-slate-100 rounded-full">
            <div className="h-full rounded-full transition-all" style={{ width: `${avgProgress}%`, background: avgProgress >= 70 ? '#10B981' : avgProgress >= 40 ? '#F59E0B' : '#EF4444' }} />
          </div>
          <span className="text-sm font-black" style={{ color: avgProgress >= 70 ? '#10B981' : avgProgress >= 40 ? '#F59E0B' : '#EF4444' }}>{avgProgress}%</span>
        </div>
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(STATUS_CONFIG).map(([k, v]) => {
          const count = filteredOkrs.filter(o => o.status === k).length
          return (
            <div key={k} className="bg-white border border-slate-100 rounded-2xl p-4 text-center shadow-sm">
              <span className="text-lg">{v.icon}</span>
              <p className="text-2xl font-black mt-1 text-slate-700">{count}</p>
              <p className="text-slate-400 text-xs">{v.label}</p>
            </div>
          )
        })}
      </div>

      {/* OKRs List */}
      {loading ? <div className="text-center py-16 text-slate-400">جار التحميل...</div> :
        filteredOkrs.length === 0 ? <div className="text-center py-16"><p className="text-4xl mb-2">🎯</p><p className="text-slate-400">لا يوجد أهداف لهذا الربع</p></div> : (
        <div className="space-y-4">
          {filteredOkrs.map(o => {
            const st = STATUS_CONFIG[o.status] || STATUS_CONFIG.on_track
            const progress = o.keyResults.length > 0
              ? Math.round(o.keyResults.reduce((s, kr) => s + (kr.current / kr.target) * 100, 0) / o.keyResults.length)
              : 0
            return (
              <div key={o.id} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-xl">{st.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-black text-slate-800">{o.title}</h3>
                      <span className={cn('text-[10px] px-2 py-0.5 rounded-full border', st.bg, st.color)}>{st.label}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">{o.owner} · {o.department} · {o.quarter}</p>
                    {o.description && <p className="text-xs text-slate-500 mt-1">{o.description}</p>}
                  </div>
                  <div className="text-left shrink-0">
                    <p className="text-xl font-black" style={{ color: progress >= 70 ? '#10B981' : progress >= 40 ? '#F59E0B' : '#EF4444' }}>{progress}%</p>
                  </div>
                  <button onClick={() => setEditOkr(o)} className="text-slate-400 hover:text-slate-600 text-sm">⋮</button>
                </div>

                {/* Key Results */}
                <div className="space-y-2">
                  {o.keyResults.map((kr) => {
                    const krPct = Math.round((kr.current / kr.target) * 100)
                    return (
                      <div key={kr.id} className="bg-slate-50 rounded-xl p-3">
                        <div className="flex items-center justify-between mb-1.5">
                          <p className="text-xs text-slate-700 font-medium">{kr.title}</p>
                          <span className="text-xs font-bold" style={{ color: krPct >= 70 ? '#10B981' : krPct >= 40 ? '#F59E0B' : '#EF4444' }}>
                            {kr.current} / {kr.target} {kr.unit}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-slate-200 rounded-full">
                            <div className="h-full rounded-full transition-all" style={{ width: `${krPct}%`, background: krPct >= 70 ? '#10B981' : krPct >= 40 ? '#F59E0B' : '#EF4444' }} />
                          </div>
                          <input type="range" min={0} max={kr.target} value={kr.current} step={1}
                            onChange={e => updateKR(o.id, kr.id, Number(e.target.value))}
                            className="w-20 h-1 accent-[#63A59F]" />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Edit/Delete Menu */}
      {editOkr && (
        <>
          <div className="fixed inset-0 bg-black/20 z-40" onClick={() => setEditOkr(null)} />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white border border-slate-200 rounded-2xl w-64 p-4 shadow-xl z-50" dir="rtl">
            <h3 className="text-sm font-bold text-slate-800 mb-3">{editOkr.title}</h3>
            <div className="space-y-2">
              <button onClick={() => { deleteOkr(editOkr.id) }} className="w-full text-right text-sm px-3 py-2 rounded-lg hover:bg-red-50 text-red-600 transition">🗑️ حذف الهدف</button>
              <button onClick={() => setEditOkr(null)} className="w-full text-right text-sm px-3 py-2 rounded-lg hover:bg-slate-50 text-slate-500 transition">← إغلاق</button>
            </div>
          </div>
        </>
      )}

      {/* Create OKR Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-xl max-h-[80vh] overflow-y-auto" dir="rtl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-800">هدف جديد</h2>
              <button onClick={() => { setShowCreate(false); resetForm() }} className="text-slate-400 hover:text-slate-700 text-2xl">×</button>
            </div>
            <div className="space-y-3">
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="عنوان الهدف" className={inputCls} />
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="وصف الهدف..." rows={2} className={cn(inputCls, 'resize-none')} />
              <div className="grid grid-cols-2 gap-3">
                <input value={form.owner} onChange={e => setForm({ ...form, owner: e.target.value })} placeholder="المسؤول" className={inputCls} />
                <input value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} placeholder="القسم" className={inputCls} />
              </div>

              <h3 className="text-xs font-bold text-slate-600 mt-2">النتائج الرئيسية:</h3>
              {form.keyResults.map((kr, i) => (
                <div key={i} className="space-y-2 bg-slate-50 rounded-xl p-3">
                  <input value={kr.title} onChange={e => { const krs = [...form.keyResults]; krs[i] = { ...krs[i], title: e.target.value }; setForm({ ...form, keyResults: krs }) }} placeholder={`النتيجة ${i + 1}`} className={inputCls} />
                  <div className="grid grid-cols-3 gap-2">
                    <input type="number" value={kr.target} onChange={e => { const krs = [...form.keyResults]; krs[i] = { ...krs[i], target: e.target.value }; setForm({ ...form, keyResults: krs }) }} placeholder="الهدف" className={inputCls} />
                    <input type="number" value={kr.current} onChange={e => { const krs = [...form.keyResults]; krs[i] = { ...krs[i], current: e.target.value }; setForm({ ...form, keyResults: krs }) }} placeholder="الحالي" className={inputCls} />
                    <input value={kr.unit} onChange={e => { const krs = [...form.keyResults]; krs[i] = { ...krs[i], unit: e.target.value }; setForm({ ...form, keyResults: krs }) }} placeholder="الوحدة (%)" className={inputCls} />
                  </div>
                </div>
              ))}
              <button onClick={() => setForm({ ...form, keyResults: [...form.keyResults, { title: '', target: '', current: '', unit: '' }] })} className="text-xs text-[#63A59F] hover:underline">+ إضافة نتيجة رئيسية</button>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => { setShowCreate(false); resetForm() }} className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200 transition">إلغاء</button>
              <button onClick={createOkr} disabled={!form.title} className="flex-1 bg-[#63A59F] text-white py-2.5 rounded-xl text-sm font-bold hover:bg-[#579790] disabled:opacity-50 transition">إنشاء الهدف</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
