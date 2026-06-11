'use client'

import { useState, useEffect } from 'react'
import { MediaInput } from '@/components/admin/FileUpload'
import { cn } from '@/lib/utils'
import { deleteAdminItem, upsertAdminItem } from '@/lib/adminDataClient'

type TechProject = {
  id: number
  name: { ar: string; en: string }
  category: { ar: string; en: string }
  description: { ar: string; en: string }
  video: string
  poster: string
  tech: string[]
  metric: { value: string; label: { ar: string; en: string } }
  year: string
}

const EMPTY: Omit<TechProject, 'id'> = {
  name: { ar: '', en: '' },
  category: { ar: '', en: '' },
  description: { ar: '', en: '' },
  video: '',
  poster: '',
  tech: [],
  metric: { value: '', label: { ar: '', en: '' } },
  year: new Date().getFullYear().toString(),
}

/* ─── Project Form ──────────────────────────────────────── */
function ProjectForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: TechProject
  onSave: (p: TechProject) => void
  onCancel: () => void
}) {
  const [form, setForm] = useState(initial)
  const [techInput, setTechInput] = useState(initial.tech.join(', '))

  const set = <K extends keyof TechProject>(key: K, val: TechProject[K]) =>
    setForm((f) => ({ ...f, [key]: val }))

  const setNested = (outer: 'name' | 'category' | 'description' | 'metric', inner: string, val: string) =>
    setForm((f) => ({ ...f, [outer]: { ...(f[outer] as Record<string,string>), [inner]: val } }))

  return (
    <div className="bg-[#1A1A26] border border-white/12 rounded-2xl p-6 space-y-6">
      {/* اسم المشروع */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">اسم المشروع (عربي)</label>
          <input value={form.name.ar} onChange={(e) => setNested('name', 'ar', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="rtl" />
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">Project Name (English)</label>
          <input value={form.name.en} onChange={(e) => setNested('name', 'en', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="ltr" />
        </div>
      </div>

      {/* التصنيف */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">التصنيف (عربي)</label>
          <input value={form.category.ar} onChange={(e) => setNested('category', 'ar', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="rtl"
            placeholder="مثال: تطبيق جوال" />
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">Category (English)</label>
          <input value={form.category.en} onChange={(e) => setNested('category', 'en', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="ltr"
            placeholder="e.g. Mobile App" />
        </div>
      </div>

      {/* الوصف */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">الوصف (عربي)</label>
          <textarea rows={3} value={form.description.ar} onChange={(e) => setNested('description', 'ar', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors resize-none" dir="rtl" />
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">Description (English)</label>
          <textarea rows={3} value={form.description.en} onChange={(e) => setNested('description', 'en', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors resize-none" dir="ltr" />
        </div>
      </div>

      {/* الوسائط */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <MediaInput label="مسار الفيديو" value={form.video} onChange={(v) => set('video', v)}
          placeholder="/videos/tech/project.mp4" folder="videos/tech" accept="video/*" />
        <MediaInput label="صورة الغلاف (Poster)" value={form.poster} onChange={(v) => set('poster', v)}
          placeholder="/images/portfolio/tech/project.jpg" folder="images/portfolio/tech" accept="image/*" />
      </div>

      {/* التقنيات */}
      <div>
        <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">التقنيات المستخدمة (مفصولة بفاصلة)</label>
        <input
          value={techInput}
          onChange={(e) => { setTechInput(e.target.value); set('tech', e.target.value.split(',').map(t => t.trim()).filter(Boolean)) }}
          placeholder="React, Node.js, PostgreSQL, AWS"
          className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors font-mono"
          dir="ltr"
        />
      </div>

      {/* الإنجاز والسنة */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">قيمة الإنجاز</label>
          <input value={form.metric.value} onChange={(e) => setForm(f => ({...f, metric: {...f.metric, value: e.target.value}}))}
            placeholder="+300K" className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="ltr" />
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">وصف الإنجاز (ع)</label>
          <input value={form.metric.label.ar} onChange={(e) => setForm(f => ({...f, metric: {...f.metric, label: {...f.metric.label, ar: e.target.value}}}))}
            placeholder="مستخدم" className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" />
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">Metric Label (EN)</label>
          <input value={form.metric.label.en} onChange={(e) => setForm(f => ({...f, metric: {...f.metric, label: {...f.metric.label, en: e.target.value}}}))}
            placeholder="Users" className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="ltr" />
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">السنة</label>
          <input value={form.year} onChange={(e) => set('year', e.target.value)}
            placeholder="2024" className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="ltr" />
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-3 pt-2">
        <button onClick={() => onSave(form)}
          className="px-8 py-3 bg-[#63A59F] text-black font-bold rounded-xl hover:bg-[#7ABFB9] transition-colors text-sm">
          حفظ المشروع ✓
        </button>
        <button onClick={onCancel}
          className="px-6 py-3 border border-white/10 text-white/50 font-mono text-sm rounded-xl hover:border-white/20 hover:text-white transition-all">
          إلغاء
        </button>
      </div>
    </div>
  )
}

/* ─── Main Page ─────────────────────────────────────────── */
export default function AdminTechPage() {
  const [projects, setProjects] = useState<TechProject[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [adding, setAdding] = useState(false)
  const [savedMsg, setSavedMsg] = useState(false)

  useEffect(() => {
    fetch('/api/admin/data?section=tech')
      .then(r => r.json()).then(d => { setProjects(d); setLoading(false) })
  }, [])

  const markSaved = () => {
    setSavedMsg(true)
    setTimeout(() => setSavedMsg(false), 2500)
  }

  const saveItem = async (item: TechProject) => {
    setSaving(true)
    try {
      const saved = await upsertAdminItem('tech', item)
      setProjects(prev => editId === -1 ? [...prev, saved] : prev.map(p => p.id === saved.id ? saved : p))
      markSaved()
    } finally {
      setSaving(false)
    }
  }

  const handleSave = async (p: TechProject) => {
    const item = editId === -1 ? { ...p, id: Date.now() } : p
    await saveItem(item)
    setEditId(null)
    setAdding(false)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من الحذف؟')) return
    setSaving(true)
    try {
      await deleteAdminItem('tech', id)
      setProjects(prev => prev.filter(p => p.id !== id))
      markSaved()
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="text-white/30 font-mono text-sm py-20 text-center">جاري التحميل...</div>

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <p className="font-mono text-xs text-[#63A59F] uppercase tracking-widest mb-1">BSMC // قسم التقنية</p>
          <h1 className="text-3xl font-black text-white">مشاريع التقنية ⌨</h1>
        </div>
        <div className="flex items-center gap-3">
          {savedMsg && <span className="text-[#63A59F] text-sm font-mono animate-pulse">✓ تم الحفظ</span>}
          {saving && <span className="text-white/30 text-sm font-mono">جاري الحفظ...</span>}
          {!adding && editId === null && (
            <button onClick={() => { setAdding(true); setEditId(-1) }}
              className="px-6 py-3 bg-[#63A59F] text-black font-bold rounded-xl hover:bg-[#7ABFB9] transition-colors text-sm">
              + إضافة مشروع
            </button>
          )}
        </div>
      </div>

      {/* Add Form */}
      {adding && editId === -1 && (
        <div className="mb-8">
          <p className="text-[#63A59F] font-mono text-xs uppercase tracking-widest mb-4">➕ مشروع جديد</p>
          <ProjectForm
            initial={{ ...EMPTY, id: -1 }}
            onSave={handleSave}
            onCancel={() => { setAdding(false); setEditId(null) }}
          />
        </div>
      )}

      {/* Projects List */}
      <div className="space-y-4">
        {projects.map((p) => (
          <div key={p.id} className="border border-white/12 rounded-2xl overflow-hidden">
            {editId === p.id ? (
              <div className="p-0">
                <div className="bg-[#1A1A26] px-6 pt-5 pb-0">
                  <p className="text-[#63A59F] font-mono text-xs uppercase tracking-widest mb-4">✏ تعديل المشروع</p>
                </div>
                <div className="p-6">
                  <ProjectForm initial={p} onSave={handleSave} onCancel={() => setEditId(null)} />
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-5 p-5 bg-white/[0.02] hover:bg-white/[0.03] transition-colors">
                {/* Thumbnail */}
                <div className="w-20 h-14 rounded-xl overflow-hidden bg-white/5 shrink-0 flex items-center justify-center">
                  {p.poster ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.poster} alt={p.name.ar} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white/20 text-2xl">⌨</span>
                  )}
                </div>
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-white font-bold text-sm truncate">{p.name.ar}</p>
                  <p className="text-white/30 text-xs font-mono truncate">{p.name.en}</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {p.tech.slice(0, 4).map(t => (
                      <span key={t} className="text-[10px] font-mono bg-white/[0.05] text-white/40 px-2 py-0.5 rounded-full">{t}</span>
                    ))}
                  </div>
                </div>
                {/* Year & metric */}
                <div className="text-right shrink-0 hidden md:block">
                  <p className="text-[#63A59F] font-black text-lg">{p.metric.value}</p>
                  <p className="text-white/25 text-xs">{p.metric.label.ar}</p>
                  <p className="text-white/20 font-mono text-xs">{p.year}</p>
                </div>
                {/* Actions */}
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => setEditId(p.id)}
                    className="px-4 py-2 border border-white/10 text-white/50 text-xs font-mono rounded-xl hover:border-[#63A59F]/40 hover:text-[#63A59F] transition-all">
                    تعديل
                  </button>
                  <button onClick={() => handleDelete(p.id)}
                    className="px-4 py-2 border border-white/10 text-white/30 text-xs font-mono rounded-xl hover:border-red-500/40 hover:text-red-400 transition-all">
                    حذف
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        {projects.length === 0 && (
          <div className="text-center py-20 text-white/20 font-mono text-sm border border-dashed border-white/12 rounded-2xl">
            لا توجد مشاريع بعد — اضغط &quot;+ إضافة مشروع&quot;
          </div>
        )}
      </div>
    </div>
  )
}
