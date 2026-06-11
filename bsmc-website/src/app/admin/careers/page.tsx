'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { deleteAdminItem, upsertAdminItem } from '@/lib/adminDataClient'

type Job = {
  id: number
  title: { ar: string; en: string }
  department: { ar: string; en: string }
  type: { ar: string; en: string }
  location: { ar: string; en: string }
  description: { ar: string; en: string }
  requirements: string[]
  benefits: string[]
  active: boolean
}

const EMPTY: Omit<Job, 'id'> = {
  title: { ar: '', en: '' },
  department: { ar: 'التقنية', en: 'Technology' },
  type: { ar: 'دوام كامل', en: 'Full-time' },
  location: { ar: 'حائل، المملكة العربية السعودية', en: 'Hail, Saudi Arabia' },
  description: { ar: '', en: '' },
  requirements: [],
  benefits: [],
  active: true,
}

const DEPTS = [
  { ar: 'التقنية', en: 'Technology' },
  { ar: 'التسويق', en: 'Marketing' },
  { ar: 'الفعاليات', en: 'Events' },
  { ar: 'التصميم', en: 'Design' },
  { ar: 'الإدارة', en: 'Management' },
]

const TYPES = [
  { ar: 'دوام كامل', en: 'Full-time' },
  { ar: 'دوام جزئي', en: 'Part-time' },
  { ar: 'عمل حر', en: 'Freelance' },
  { ar: 'تدريب', en: 'Internship' },
]

function ListEditor({ label, items, onChange }: { label: string; items: string[]; onChange: (arr: string[]) => void }) {
  const [newItem, setNewItem] = useState('')

  const add = () => {
    if (!newItem.trim()) return
    onChange([...items, newItem.trim()])
    setNewItem('')
  }

  return (
    <div>
      <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-3 block">{label}</label>
      <div className="space-y-2 mb-3">
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-3 bg-white/[0.03] border border-white/12 rounded-xl px-4 py-2.5">
            <span className="flex-1 text-white/60 text-sm" dir="rtl">{item}</span>
            <button onClick={() => onChange(items.filter((_, idx) => idx !== i))} className="text-red-400/50 hover:text-red-400 text-xs transition-colors">✕</button>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input value={newItem} onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="اضغط Enter للإضافة"
          className="flex-1 bg-white/[0.07] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="rtl" />
        <button onClick={add} className="px-4 py-2 bg-white/[0.05] border border-white/10 text-white/50 text-xs font-mono rounded-xl hover:text-white hover:border-[#63A59F]/40 transition-all">+ إضافة</button>
      </div>
    </div>
  )
}

function JobForm({ initial, onSave, onCancel }: { initial: Job; onSave: (j: Job) => void; onCancel: () => void }) {
  const [form, setForm] = useState(initial)

  const setNested = (outer: 'title' | 'department' | 'type' | 'location' | 'description', inner: 'ar' | 'en', val: string) =>
    setForm((f) => ({ ...f, [outer]: { ...f[outer], [inner]: val } }))

  return (
    <div className="bg-[#1A1A26] border border-white/12 rounded-2xl p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">المسمى الوظيفي (عربي)</label>
          <input value={form.title.ar} onChange={(e) => setNested('title', 'ar', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="rtl" />
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">Job Title (English)</label>
          <input value={form.title.en} onChange={(e) => setNested('title', 'en', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="ltr" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">القسم</label>
          <select value={form.department.ar}
            onChange={(e) => { const d = DEPTS.find(x => x.ar === e.target.value); if (d) setForm(f => ({...f, department: d})) }}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors">
            {DEPTS.map(d => <option key={d.ar} value={d.ar} className="bg-[#1A1A26]">{d.ar}</option>)}
          </select>
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">نوع العقد</label>
          <select value={form.type.ar}
            onChange={(e) => { const t = TYPES.find(x => x.ar === e.target.value); if (t) setForm(f => ({...f, type: t})) }}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors">
            {TYPES.map(t => <option key={t.ar} value={t.ar} className="bg-[#1A1A26]">{t.ar}</option>)}
          </select>
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">المدينة</label>
          <input value={form.location.ar} onChange={(e) => setNested('location', 'ar', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="rtl" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">وصف الوظيفة (ع)</label>
          <textarea rows={3} value={form.description.ar} onChange={(e) => setNested('description', 'ar', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors resize-none" dir="rtl" />
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">Description (EN)</label>
          <textarea rows={3} value={form.description.en} onChange={(e) => setNested('description', 'en', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors resize-none" dir="ltr" />
        </div>
      </div>

      <ListEditor label="متطلبات الوظيفة" items={form.requirements} onChange={(arr) => setForm(f => ({...f, requirements: arr}))} />
      <ListEditor label="مزايا الوظيفة" items={form.benefits} onChange={(arr) => setForm(f => ({...f, benefits: arr}))} />

      <label className={cn('flex items-center gap-3 cursor-pointer px-4 py-3 rounded-xl border transition-all', form.active ? 'border-[#63A59F]/40 bg-[#63A59F]/8' : 'border-white/12')}>
        <input type="checkbox" checked={form.active} onChange={(e) => setForm(f => ({...f, active: e.target.checked}))} className="w-4 h-4 accent-[#63A59F]" />
        <span className="text-white/60 text-sm">وظيفة مفعّلة (تظهر للزوار)</span>
      </label>

      <div className="flex gap-3 pt-2">
        <button onClick={() => onSave(form)} className="px-8 py-3 bg-[#63A59F] text-black font-bold rounded-xl hover:bg-[#7ABFB9] transition-colors text-sm">حفظ الوظيفة ✓</button>
        <button onClick={onCancel} className="px-6 py-3 border border-white/10 text-white/50 font-mono text-sm rounded-xl hover:border-white/20 hover:text-white transition-all">إلغاء</button>
      </div>
    </div>
  )
}

export default function AdminCareersPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [adding, setAdding] = useState(false)
  const [savedMsg, setSavedMsg] = useState(false)

  useEffect(() => {
    fetch('/api/admin/data?section=careers')
      .then(r => r.json()).then(d => { setJobs(d); setLoading(false) })
  }, [])

  const markSaved = () => {
    setSavedMsg(true)
    setTimeout(() => setSavedMsg(false), 2500)
  }

  const saveItem = async (item: Job) => {
    setSaving(true)
    try {
      const saved = await upsertAdminItem('careers', item)
      setJobs(prev => editId === -1 ? [...prev, saved] : prev.map(j => j.id === saved.id ? saved : j))
      markSaved()
    } finally {
      setSaving(false)
    }
  }

  const handleSave = async (j: Job) => {
    await saveItem(editId === -1 ? { ...j, id: Date.now() } : j)
    setEditId(null); setAdding(false)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد؟')) return
    setSaving(true)
    try {
      await deleteAdminItem('careers', id)
      setJobs(prev => prev.filter(j => j.id !== id))
      markSaved()
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (id: number) => {
    const current = jobs.find(j => j.id === id)
    if (!current) return
    await saveItem({ ...current, active: !current.active })
  }

  if (loading) return <div className="text-white/30 font-mono text-sm py-20 text-center">جاري التحميل...</div>

  return (
    <div>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <p className="font-mono text-xs text-[#63A59F] uppercase tracking-widest mb-1">BSMC // الوظائف</p>
          <h1 className="text-3xl font-black text-white">الوظائف المتاحة 💼</h1>
        </div>
        <div className="flex items-center gap-3">
          {savedMsg && <span className="text-[#63A59F] text-sm font-mono animate-pulse">✓ تم الحفظ</span>}
          {saving && <span className="text-white/30 text-sm font-mono">جاري الحفظ...</span>}
          {!adding && editId === null && (
            <button onClick={() => { setAdding(true); setEditId(-1) }} className="px-6 py-3 bg-[#63A59F] text-black font-bold rounded-xl hover:bg-[#7ABFB9] transition-colors text-sm">+ إضافة وظيفة</button>
          )}
        </div>
      </div>

      {adding && editId === -1 && (
        <div className="mb-8">
          <p className="text-[#63A59F] font-mono text-xs uppercase tracking-widest mb-4">➕ وظيفة جديدة</p>
          <JobForm initial={{ ...EMPTY, id: -1 }} onSave={handleSave} onCancel={() => { setAdding(false); setEditId(null) }} />
        </div>
      )}

      <div className="space-y-3">
        {jobs.map((j) => (
          <div key={j.id} className="border border-white/12 rounded-2xl overflow-hidden">
            {editId === j.id ? (
              <div className="p-6"><JobForm initial={j} onSave={handleSave} onCancel={() => setEditId(null)} /></div>
            ) : (
              <div className="flex items-center gap-5 p-5 bg-white/[0.02] hover:bg-white/[0.03] transition-colors">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-sm shrink-0', j.active ? 'bg-[#63A59F]/15 text-[#63A59F]' : 'bg-white/[0.05] text-white/20')}>
                  💼
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-white font-bold text-sm">{j.title.ar}</p>
                    <span className={cn('text-[10px] font-mono px-2 py-0.5 rounded-full', j.active ? 'bg-[#63A59F]/15 text-[#63A59F]' : 'bg-white/[0.05] text-white/25')}>
                      {j.active ? 'مفعّلة' : 'مخفية'}
                    </span>
                  </div>
                  <p className="text-white/30 text-xs font-mono">{j.department.ar} · {j.type.ar} · {j.location.ar}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => toggleActive(j.id)}
                    className={cn('px-3 py-2 border text-xs font-mono rounded-xl transition-all', j.active ? 'border-white/10 text-white/30 hover:border-red-500/40 hover:text-red-400' : 'border-[#63A59F]/30 text-[#63A59F]/60 hover:text-[#63A59F]')}>
                    {j.active ? 'إخفاء' : 'تفعيل'}
                  </button>
                  <button onClick={() => setEditId(j.id)} className="px-4 py-2 border border-white/10 text-white/50 text-xs font-mono rounded-xl hover:border-[#63A59F]/40 hover:text-[#63A59F] transition-all">تعديل</button>
                  <button onClick={() => handleDelete(j.id)} className="px-4 py-2 border border-white/10 text-white/30 text-xs font-mono rounded-xl hover:border-red-500/40 hover:text-red-400 transition-all">حذف</button>
                </div>
              </div>
            )}
          </div>
        ))}
        {jobs.length === 0 && <div className="text-center py-20 text-white/20 font-mono text-sm border border-dashed border-white/12 rounded-2xl">لا توجد وظائف — اضغط &quot;+ إضافة وظيفة&quot;</div>}
      </div>
    </div>
  )
}
