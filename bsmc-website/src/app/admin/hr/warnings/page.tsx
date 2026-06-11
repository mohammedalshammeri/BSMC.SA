'use client'

import { useState, useEffect, useCallback } from 'react'
import { deleteAdminItem, upsertAdminItem } from '@/lib/adminDataClient'

/* ── Types ──────────────────────────────────────────────── */
type WarnType = 'verbal' | 'written' | 'final' | 'suspension' | 'other'
type Warning = {
  id: string; employeeId: string; employeeName: string; department: string
  date: string; type: WarnType; reason: string; description: string
  issuedBy: string; acknowledged: boolean; createdAt: string
}
type Employee = { id: string; name: string; department: string; status: string }

/* ── Config ─────────────────────────────────────────────── */
const TYPE_CFG: Record<WarnType, { label: string; color: string; bg: string; border: string; icon: string }> = {
  verbal:     { label: 'إنذار شفهي',   color: 'text-amber-400',  bg: 'bg-amber-500/10',  border: 'border-amber-500/20',  icon: '⚠️' },
  written:    { label: 'إنذار كتابي',  color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20', icon: '📝' },
  final:      { label: 'إنذار نهائي',  color: 'text-red-400',    bg: 'bg-red-500/10',    border: 'border-red-500/20',    icon: '🚨' },
  suspension: { label: 'وقف عن العمل', color: 'text-red-500',    bg: 'bg-red-500/15',    border: 'border-red-600/30',    icon: '🔴' },
  other:      { label: 'إجراء آخر',    color: 'text-white/50',   bg: 'bg-white/5',       border: 'border-white/10',      icon: '📋' },
}
const inputCls = 'bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 w-full placeholder-white/25'
const selectCls = `${inputCls} cursor-pointer`
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><label className="text-white/45 text-xs font-mono uppercase tracking-wider">{label}</label>{children}</div>
}
function emptyForm(): Omit<Warning, 'id' | 'createdAt'> {
  return { employeeId: '', employeeName: '', department: '', date: new Date().toISOString().slice(0, 10), type: 'verbal', reason: '', description: '', issuedBy: '', acknowledged: false }
}

/* ── Main ───────────────────────────────────────────────── */
export default function WarningsPage() {
  const [warnings, setWarnings] = useState<Warning[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState<Warning | null>(null)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [form, setForm] = useState(emptyForm())

  const load = useCallback(async () => {
    const [w, e] = await Promise.all([
      fetch('/api/admin/data?section=hr_warnings').then(r => r.ok ? r.json() : []),
      fetch('/api/admin/data?section=hr_employees').then(r => r.ok ? r.json() : []),
    ])
    setWarnings(w); setEmployees(e); setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault(); setSaving(true)
    try {
      const item: Warning = editItem
        ? { ...editItem, ...form }
        : { ...form, id: Date.now().toString(), createdAt: new Date().toISOString() }
      const saved = await upsertAdminItem('hr_warnings', item)
      setWarnings(prev => editItem ? prev.map(w => w.id === saved.id ? saved : w) : [...prev, saved])
      setShowModal(false)
    } finally {
      setSaving(false)
    }
  }

  const toggleAck = async (w: Warning) => {
    const saved = await upsertAdminItem('hr_warnings', { ...w, acknowledged: !w.acknowledged })
    setWarnings(prev => prev.map(x => x.id === w.id ? saved : x))
  }

  const del = async (id: string) => {
    if (!confirm('حذف هذا الإنذار؟')) return
    await deleteAdminItem('hr_warnings', id)
    setWarnings(prev => prev.filter(w => w.id !== id))
  }

  const f = (k: string, v: string | boolean) => setForm(p => ({ ...p, [k]: v }))

  const filtered = warnings
    .filter(w => filterType === 'all' || w.type === filterType)
    .filter(w => !search || w.employeeName?.toLowerCase().includes(search.toLowerCase()) || w.reason?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">الإنذارات والمخالفات</h1>
          <p className="text-white/40 text-sm">توثيق الإجراءات التأديبية ومتابعتها</p>
        </div>
        <button onClick={() => { setForm(emptyForm()); setEditItem(null); setShowModal(true) }}
          className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">
          + إنذار جديد
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
        {[
          { l: 'الإجمالي', v: warnings.length, c: 'text-white' },
          ...Object.entries(TYPE_CFG).map(([k, v]) => ({ l: v.label, v: warnings.filter(w => w.type === k).length, c: v.color })),
        ].map(s => (
          <div key={s.l} className="bg-[#181824] border border-white/[0.08] rounded-xl p-3 text-center">
            <p className="text-white/35 text-[10px] mb-1 truncate">{s.l}</p>
            <p className={`font-bold text-xl ${s.c}`}>{s.v}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <input type="text" placeholder="بحث بالاسم أو السبب..." value={search} onChange={e => setSearch(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 w-56 placeholder-white/25" />
        <select value={filterType} onChange={e => setFilterType(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none cursor-pointer">
          <option value="all">كل الأنواع</option>
          {Object.entries(TYPE_CFG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">🛡️</p><p>لا يوجد إنذارات</p></div>
      ) : (
        <div className="space-y-3">
          {filtered.map(w => {
            const ty = TYPE_CFG[w.type]
            return (
              <div key={w.id} className={`border rounded-2xl p-5 ${ty.bg} ${ty.border}`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="text-base">{ty.icon}</span>
                      <span className={`${ty.color} font-bold text-sm`}>{ty.label}</span>
                      <span className="text-white/20">·</span>
                      <p className="text-white font-bold">{w.employeeName}</p>
                      <span className="text-white/40 text-xs bg-white/[0.06] px-2 py-0.5 rounded-full">{w.department}</span>
                    </div>
                    <p className="text-white/80 text-sm font-medium mb-1">{w.reason}</p>
                    {w.description && <p className="text-white/45 text-xs leading-relaxed">"{w.description}"</p>}
                    <div className="flex flex-wrap gap-4 mt-3 text-xs text-white/35">
                      <span>📅 {w.date}</span>
                      {w.issuedBy && <span>👤 صادر من: <span className="text-white/55">{w.issuedBy}</span></span>}
                      {w.acknowledged && <span className="text-emerald-400">✓ موثّق من الموظف</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => toggleAck(w)}
                      className={`text-xs border px-3 py-1.5 rounded-lg transition-all ${w.acknowledged ? 'text-emerald-400 border-emerald-500/25 bg-emerald-500/5' : 'text-white/30 border-white/10 hover:text-[#63A59F] hover:border-[#63A59F]/30'}`}>
                      {w.acknowledged ? '✓ موثّق' : 'توثيق'}
                    </button>
                    <button onClick={() => { setForm({ ...w }); setEditItem(w); setShowModal(true) }}
                      className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1.5 rounded-lg transition-all">✎</button>
                    <button onClick={() => del(w.id)}
                      className="text-white/25 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-2 py-1.5 rounded-lg transition-all">✕</button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-white/70 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-md shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold">{editItem ? 'تعديل الإنذار' : 'إضافة إنذار جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl leading-none">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <Field label="الموظف *">
                <select required value={form.employeeId} onChange={e => {
                  const emp = employees.find(x => x.id === e.target.value)
                  setForm(p => ({ ...p, employeeId: emp?.id || '', employeeName: emp?.name || '', department: emp?.department || '' }))
                }} className={selectCls}>
                  <option value="">اختر موظفاً</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.name} — {e.department}</option>)}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="نوع الإنذار">
                  <select value={form.type} onChange={e => f('type', e.target.value)} className={selectCls}>
                    {Object.entries(TYPE_CFG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </Field>
                <Field label="التاريخ">
                  <input type="date" value={form.date} onChange={e => f('date', e.target.value)} className={inputCls} />
                </Field>
              </div>
              <Field label="السبب *">
                <input required type="text" value={form.reason} onChange={e => f('reason', e.target.value)} className={inputCls} placeholder="سبب الإنذار مختصراً..." />
              </Field>
              <Field label="التفاصيل">
                <textarea value={form.description} onChange={e => f('description', e.target.value)} className={`${inputCls} h-24 resize-none`} placeholder="شرح تفصيلي للمخالفة..." />
              </Field>
              <Field label="صادر من">
                <input type="text" value={form.issuedBy} onChange={e => f('issuedBy', e.target.value)} className={inputCls} placeholder="اسم المدير المُصدِر..." />
              </Field>
              <label className="flex items-center gap-3 cursor-pointer">
                <div onClick={() => f('acknowledged', !form.acknowledged)}
                  className={`w-10 h-5 rounded-full transition-colors shrink-0 ${form.acknowledged ? 'bg-[#63A59F]' : 'bg-white/20'} relative`}>
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${form.acknowledged ? 'left-5' : 'left-0.5'}`} />
                </div>
                <span className="text-white/60 text-sm">وقّع الموظف على الإنذار</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm hover:text-white">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm hover:bg-[#7ABFB9] disabled:opacity-50">
                  {saving ? 'جار الحفظ...' : editItem ? 'حفظ' : 'إضافة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
