'use client'

import { useState, useEffect } from 'react'
import { MediaInput, FileUpload } from '@/components/admin/FileUpload'
import { deleteAdminItem, upsertAdminItem } from '@/lib/adminDataClient'

type MktgProject = {
  id: number
  name: { ar: string; en: string }
  client: { ar: string; en: string }
  description: { ar: string; en: string }
  video: string
  images: string[]
  metric: { value: string; label: { ar: string; en: string } }
  tags: string[]
  year: string
}

const EMPTY: Omit<MktgProject, 'id'> = {
  name: { ar: '', en: '' },
  client: { ar: '', en: '' },
  description: { ar: '', en: '' },
  video: '',
  images: [],
  metric: { value: '', label: { ar: '', en: '' } },
  tags: [],
  year: new Date().getFullYear().toString(),
}

function ProjectForm({ initial, onSave, onCancel }: { initial: MktgProject; onSave: (p: MktgProject) => void; onCancel: () => void }) {
  const [form, setForm] = useState(initial)
  const [tagsInput, setTagsInput] = useState(initial.tags.join(', '))
  const [newImage, setNewImage] = useState('')

  const setNested = (outer: 'name' | 'client' | 'description', inner: 'ar' | 'en', val: string) =>
    setForm((f) => ({ ...f, [outer]: { ...f[outer], [inner]: val } }))

  const addImage = () => {
    if (!newImage.trim()) return
    setForm(f => ({ ...f, images: [...f.images, newImage.trim()] }))
    setNewImage('')
  }

  const removeImage = (i: number) =>
    setForm(f => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }))

  return (
    <div className="bg-[#1A1A26] border border-white/12 rounded-2xl p-6 space-y-6">
      {/* اسم ومنظمة */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">اسم الحملة (عربي)</label>
          <input value={form.name.ar} onChange={(e) => setNested('name', 'ar', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="rtl" />
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">Campaign Name (English)</label>
          <input value={form.name.en} onChange={(e) => setNested('name', 'en', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="ltr" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">العميل (عربي)</label>
          <input value={form.client.ar} onChange={(e) => setNested('client', 'ar', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="rtl" />
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">Client (English)</label>
          <input value={form.client.en} onChange={(e) => setNested('client', 'en', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="ltr" />
        </div>
      </div>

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

      {/* الفيديو */}
      <MediaInput label="مسار الفيديو" value={form.video} onChange={(v) => setForm(f => ({...f, video: v}))}
        placeholder="/videos/marketing/campaign.mp4" folder="videos/marketing" accept="video/*" />

      {/* الصور */}
      <div>
        <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-3 block">الصور ({form.images.length} صورة)</label>
        <div className="space-y-2 mb-3">
          {form.images.map((img, i) => (
            <div key={i} className="flex items-center gap-3 bg-white/[0.03] border border-white/12 rounded-xl px-4 py-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt="" className="w-10 h-7 object-cover rounded-lg bg-white/5" />
              <span className="flex-1 font-mono text-xs text-white/40 truncate">{img}</span>
              <button onClick={() => removeImage(i)} className="text-red-400/50 hover:text-red-400 text-xs font-mono transition-colors">✕ حذف</button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input value={newImage} onChange={(e) => setNewImage(e.target.value)}
            placeholder="/images/portfolio/marketing/campaign/01.jpg"
            className="flex-1 bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-xs outline-none focus:border-[#63A59F] transition-colors font-mono"
            dir="ltr"
            onKeyDown={(e) => e.key === 'Enter' && addImage()}
          />
          <button onClick={addImage} className="px-4 py-2 bg-white/[0.05] border border-white/10 text-white/50 text-xs font-mono rounded-xl hover:text-white hover:border-[#63A59F]/40 transition-all">+ إضافة</button>
        </div>
        <div className="mt-3">
          <FileUpload
            folder="images/portfolio/marketing"
            accept="image/*"
            label="أو ارفع صورة جديدة"
            onUploaded={(url) => setForm(f => ({ ...f, images: [...f.images, url] }))}
          />
        </div>
      </div>

      {/* المقاييس والعلامات */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">قيمة الإنجاز</label>
          <input value={form.metric.value} onChange={(e) => setForm(f => ({...f, metric: {...f.metric, value: e.target.value}}))}
            placeholder="+5M" className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="ltr" />
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">الوصف (ع)</label>
          <input value={form.metric.label.ar} onChange={(e) => setForm(f => ({...f, metric: {...f.metric, label: {...f.metric.label, ar: e.target.value}}}))}
            placeholder="وصول" className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" />
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">Label (EN)</label>
          <input value={form.metric.label.en} onChange={(e) => setForm(f => ({...f, metric: {...f.metric, label: {...f.metric.label, en: e.target.value}}}))}
            placeholder="Reach" className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="ltr" />
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">السنة</label>
          <input value={form.year} onChange={(e) => setForm(f => ({...f, year: e.target.value}))}
            placeholder="2024" className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="ltr" />
        </div>
      </div>

      <div>
        <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">الوسوم / Tags (مفصولة بفاصلة)</label>
        <input value={tagsInput}
          onChange={(e) => { setTagsInput(e.target.value); setForm(f => ({...f, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean)})) }}
          placeholder="Meta Ads, TikTok, Branding"
          className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors font-mono" dir="ltr" />
      </div>

      <div className="flex gap-3 pt-2">
        <button onClick={() => onSave(form)} className="px-8 py-3 bg-[#63A59F] text-black font-bold rounded-xl hover:bg-[#7ABFB9] transition-colors text-sm">حفظ الحملة ✓</button>
        <button onClick={onCancel} className="px-6 py-3 border border-white/10 text-white/50 font-mono text-sm rounded-xl hover:border-white/20 hover:text-white transition-all">إلغاء</button>
      </div>
    </div>
  )
}

export default function AdminMarketingPage() {
  const [projects, setProjects] = useState<MktgProject[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [adding, setAdding] = useState(false)
  const [savedMsg, setSavedMsg] = useState(false)

  useEffect(() => {
    fetch('/api/admin/data?section=marketing')
      .then(r => r.json()).then(d => { setProjects(d); setLoading(false) })
  }, [])

  const markSaved = () => {
    setSavedMsg(true)
    setTimeout(() => setSavedMsg(false), 2500)
  }

  const saveItem = async (item: MktgProject) => {
    setSaving(true)
    try {
      const saved = await upsertAdminItem('marketing', item)
      setProjects(prev => editId === -1 ? [...prev, saved] : prev.map(p => p.id === saved.id ? saved : p))
      markSaved()
    } finally {
      setSaving(false)
    }
  }

  const handleSave = async (p: MktgProject) => {
    await saveItem(editId === -1 ? { ...p, id: Date.now() } : p)
    setEditId(null); setAdding(false)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد؟')) return
    setSaving(true)
    try {
      await deleteAdminItem('marketing', id)
      setProjects(prev => prev.filter(p => p.id !== id))
      markSaved()
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="text-white/30 font-mono text-sm py-20 text-center">جاري التحميل...</div>

  return (
    <div>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <p className="font-mono text-xs text-[#63A59F] uppercase tracking-widest mb-1">BSMC // قسم التسويق</p>
          <h1 className="text-3xl font-black text-white">مشاريع التسويق 📣</h1>
        </div>
        <div className="flex items-center gap-3">
          {savedMsg && <span className="text-[#63A59F] text-sm font-mono animate-pulse">✓ تم الحفظ</span>}
          {saving && <span className="text-white/30 text-sm font-mono">جاري الحفظ...</span>}
          {!adding && editId === null && (
            <button onClick={() => { setAdding(true); setEditId(-1) }} className="px-6 py-3 bg-[#63A59F] text-black font-bold rounded-xl hover:bg-[#7ABFB9] transition-colors text-sm">+ إضافة حملة</button>
          )}
        </div>
      </div>

      {adding && editId === -1 && (
        <div className="mb-8">
          <p className="text-[#63A59F] font-mono text-xs uppercase tracking-widest mb-4">➕ حملة جديدة</p>
          <ProjectForm initial={{ ...EMPTY, id: -1 }} onSave={handleSave} onCancel={() => { setAdding(false); setEditId(null) }} />
        </div>
      )}

      <div className="space-y-4">
        {projects.map((p) => (
          <div key={p.id} className="border border-white/12 rounded-2xl overflow-hidden">
            {editId === p.id ? (
              <div className="p-6"><ProjectForm initial={p} onSave={handleSave} onCancel={() => setEditId(null)} /></div>
            ) : (
              <div className="flex items-center gap-5 p-5 bg-white/[0.02] hover:bg-white/[0.03] transition-colors">
                <div className="w-20 h-14 rounded-xl overflow-hidden bg-white/5 shrink-0 flex items-center justify-center">
                  {p.images[0] ? <img src={p.images[0]} alt={p.name.ar} className="w-full h-full object-cover" /> : <span className="text-white/20 text-2xl">📣</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-bold text-sm truncate">{p.name.ar}</p>
                  <p className="text-white/30 text-xs font-mono truncate">{p.client.ar}</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {p.tags.slice(0, 3).map(t => <span key={t} className="text-[10px] font-mono bg-white/[0.05] text-white/40 px-2 py-0.5 rounded-full">{t}</span>)}
                    <span className="text-[10px] font-mono text-white/20">{p.images.length} صورة</span>
                  </div>
                </div>
                <div className="text-right shrink-0 hidden md:block">
                  <p className="text-[#63A59F] font-black text-lg">{p.metric.value}</p>
                  <p className="text-white/20 font-mono text-xs">{p.year}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => setEditId(p.id)} className="px-4 py-2 border border-white/10 text-white/50 text-xs font-mono rounded-xl hover:border-[#63A59F]/40 hover:text-[#63A59F] transition-all">تعديل</button>
                  <button onClick={() => handleDelete(p.id)} className="px-4 py-2 border border-white/10 text-white/30 text-xs font-mono rounded-xl hover:border-red-500/40 hover:text-red-400 transition-all">حذف</button>
                </div>
              </div>
            )}
          </div>
        ))}
        {projects.length === 0 && <div className="text-center py-20 text-white/20 font-mono text-sm border border-dashed border-white/12 rounded-2xl">لا توجد حملات بعد — اضغط &quot;+ إضافة حملة&quot;</div>}
      </div>
    </div>
  )
}
