'use client'

import { useState, useEffect } from 'react'
import { MediaInput } from '@/components/admin/FileUpload'
import { cn } from '@/lib/utils'
import { deleteAdminItem, upsertAdminItem } from '@/lib/adminDataClient'

type BlogPost = {
  id: number
  slug: string
  category: { ar: string; en: string }
  title: { ar: string; en: string }
  excerpt: { ar: string; en: string }
  cover: string
  author: { ar: string; en: string }
  date: string
  readTime: { ar: string; en: string }
  featured: boolean
}

const EMPTY: Omit<BlogPost, 'id'> = {
  slug: '',
  category: { ar: 'تقنية', en: 'Technology' },
  title: { ar: '', en: '' },
  excerpt: { ar: '', en: '' },
  cover: '',
  author: { ar: 'فريق BSMC', en: 'BSMC Team' },
  date: new Date().toISOString().split('T')[0],
  readTime: { ar: '5 دقائق', en: '5 min read' },
  featured: false,
}

const CATS = ['تقنية', 'تسويق', 'فعاليات', 'أعمال', 'ريادة']
const CATS_EN: Record<string, string> = { 'تقنية': 'Technology', 'تسويق': 'Marketing', 'فعاليات': 'Events', 'أعمال': 'Business', 'ريادة': 'Entrepreneurship' }

function generateSlug(title: string) {
  return title.toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

function PostForm({ initial, onSave, onCancel }: { initial: BlogPost; onSave: (p: BlogPost) => void; onCancel: () => void }) {
  const [form, setForm] = useState(initial)

  const setNested = (outer: 'title' | 'excerpt' | 'category' | 'author' | 'readTime', inner: 'ar' | 'en', val: string) =>
    setForm((f) => ({ ...f, [outer]: { ...f[outer], [inner]: val } }))

  return (
    <div className="bg-[#1A1A26] border border-white/12 rounded-2xl p-6 space-y-6">
      {/* عنوان */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">عنوان المقال (عربي)</label>
          <input value={form.title.ar}
            onChange={(e) => {
              setNested('title', 'ar', e.target.value)
              if (!form.slug || form.id === -1) setForm(f => ({ ...f, slug: generateSlug(e.target.value) }))
            }}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="rtl" />
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">Article Title (English)</label>
          <input value={form.title.en} onChange={(e) => setNested('title', 'en', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="ltr" />
        </div>
      </div>

      {/* Slug */}
      <div>
        <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">رابط المقال (Slug)</label>
        <input value={form.slug} onChange={(e) => setForm(f => ({...f, slug: e.target.value.replace(/\s+/g, '-').toLowerCase()}))}
          placeholder="article-title-in-english"
          className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors font-mono" dir="ltr" />
        <p className="text-white/20 text-xs font-mono mt-1">الرابط سيكون: /blog/{form.slug}</p>
      </div>

      {/* المقتطف */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">المقتطف (عربي)</label>
          <textarea rows={2} value={form.excerpt.ar} onChange={(e) => setNested('excerpt', 'ar', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors resize-none" dir="rtl" />
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">Excerpt (English)</label>
          <textarea rows={2} value={form.excerpt.en} onChange={(e) => setNested('excerpt', 'en', e.target.value)}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors resize-none" dir="ltr" />
        </div>
      </div>

      {/* صورة الغلاف */}
      <MediaInput label="صورة الغلاف" value={form.cover} onChange={(v) => setForm(f => ({...f, cover: v}))}
        placeholder="/images/blog/article-name.jpg" folder="images/blog" accept="image/*" />

      {/* تفاصيل */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">التصنيف</label>
          <select value={form.category.ar}
            onChange={(e) => setForm(f => ({...f, category: {ar: e.target.value, en: CATS_EN[e.target.value] || e.target.value}}))}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors">
            {CATS.map(c => <option key={c} value={c} className="bg-[#1A1A26]">{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">المؤلف (ع)</label>
          <input value={form.author.ar} onChange={(e) => setNested('author', 'ar', e.target.value)}
            placeholder="فريق BSMC" className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" />
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">تاريخ النشر</label>
          <input type="date" value={form.date} onChange={(e) => setForm(f => ({...f, date: e.target.value}))}
            className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="ltr" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">وقت القراءة (ع)</label>
          <input value={form.readTime.ar} onChange={(e) => setNested('readTime', 'ar', e.target.value)}
            placeholder="5 دقائق" className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" />
        </div>
        <div>
          <label className="text-white/70 text-xs font-mono uppercase tracking-wider mb-2 block">Read Time (EN)</label>
          <input value={form.readTime.en} onChange={(e) => setNested('readTime', 'en', e.target.value)}
            placeholder="5 min read" className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors" dir="ltr" />
        </div>
      </div>

      <label className={cn('flex items-center gap-3 cursor-pointer px-4 py-3 rounded-xl border transition-all duration-200', form.featured ? 'border-[#63A59F]/40 bg-[#63A59F]/8' : 'border-white/12 hover:border-white/15')}>
        <input type="checkbox" checked={form.featured} onChange={(e) => setForm(f => ({...f, featured: e.target.checked}))} className="w-4 h-4 accent-[#63A59F]" />
        <span className="text-white/60 text-sm">مقال مميز (يظهر في الواجهة الكبيرة)</span>
      </label>

      <div className="flex gap-3 pt-2">
        <button onClick={() => onSave(form)} className="px-8 py-3 bg-[#63A59F] text-black font-bold rounded-xl hover:bg-[#7ABFB9] transition-colors text-sm">حفظ المقال ✓</button>
        <button onClick={onCancel} className="px-6 py-3 border border-white/10 text-white/50 font-mono text-sm rounded-xl hover:border-white/20 hover:text-white transition-all">إلغاء</button>
      </div>
    </div>
  )
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [adding, setAdding] = useState(false)
  const [savedMsg, setSavedMsg] = useState(false)

  useEffect(() => {
    fetch('/api/admin/data?section=blog')
      .then(r => r.json()).then(d => { setPosts(d); setLoading(false) })
  }, [])

  const markSaved = () => {
    setSavedMsg(true)
    setTimeout(() => setSavedMsg(false), 2500)
  }

  const saveItem = async (item: BlogPost) => {
    setSaving(true)
    try {
      const saved = await upsertAdminItem('blog', item)
      setPosts(prev => editId === -1 ? [...prev, saved] : prev.map(p => p.id === saved.id ? saved : p))
      markSaved()
    } finally {
      setSaving(false)
    }
  }

  const handleSave = async (p: BlogPost) => {
    await saveItem(editId === -1 ? { ...p, id: Date.now() } : p)
    setEditId(null); setAdding(false)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد؟')) return
    setSaving(true)
    try {
      await deleteAdminItem('blog', id)
      setPosts(prev => prev.filter(p => p.id !== id))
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
          <p className="font-mono text-xs text-[#63A59F] uppercase tracking-widest mb-1">BSMC // المدونة</p>
          <h1 className="text-3xl font-black text-white">المقالات ✏</h1>
        </div>
        <div className="flex items-center gap-3">
          {savedMsg && <span className="text-[#63A59F] text-sm font-mono animate-pulse">✓ تم الحفظ</span>}
          {saving && <span className="text-white/30 text-sm font-mono">جاري الحفظ...</span>}
          {!adding && editId === null && (
            <button onClick={() => { setAdding(true); setEditId(-1) }} className="px-6 py-3 bg-[#63A59F] text-black font-bold rounded-xl hover:bg-[#7ABFB9] transition-colors text-sm">+ مقال جديد</button>
          )}
        </div>
      </div>

      {/* Note about blog body */}
      <div className="bg-white/[0.02] border border-white/6 rounded-2xl p-4 mb-6 flex gap-3 items-start">
        <span className="text-xl">📝</span>
        <p className="text-white/30 text-xs leading-relaxed">
          محتوى المقال التفصيلي (النص الكامل) يُحرَّر في الملف: <span className="text-[#63A59F]/60 font-mono">src/app/blog/[slug]/page.tsx</span>
          <br />لوحة التحكم هنا تُدير: العنوان، المقتطف، الصورة، التصنيف، وبيانات القائمة.
        </p>
      </div>

      {adding && editId === -1 && (
        <div className="mb-8">
          <p className="text-[#63A59F] font-mono text-xs uppercase tracking-widest mb-4">➕ مقال جديد</p>
          <PostForm initial={{ ...EMPTY, id: -1 }} onSave={handleSave} onCancel={() => { setAdding(false); setEditId(null) }} />
        </div>
      )}

      <div className="space-y-3">
        {posts.map((p) => (
          <div key={p.id} className="border border-white/12 rounded-2xl overflow-hidden">
            {editId === p.id ? (
              <div className="p-6"><PostForm initial={p} onSave={handleSave} onCancel={() => setEditId(null)} /></div>
            ) : (
              <div className="flex items-center gap-5 p-5 bg-white/[0.02] hover:bg-white/[0.03] transition-colors">
                <div className="w-20 h-14 rounded-xl overflow-hidden bg-white/5 shrink-0">
                  {p.cover ? <img src={p.cover} alt={p.title.ar} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl text-white/20">✏</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-white font-bold text-sm truncate">{p.title.ar}</p>
                    {p.featured && <span className="text-[10px] font-mono bg-[#63A59F]/15 text-[#63A59F] px-2 py-0.5 rounded-full shrink-0">مميز</span>}
                  </div>
                  <p className="text-white/25 font-mono text-xs">/blog/{p.slug}</p>
                  <p className="text-white/20 font-mono text-xs mt-0.5">{p.category.ar} · {p.date}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => setEditId(p.id)} className="px-4 py-2 border border-white/10 text-white/50 text-xs font-mono rounded-xl hover:border-[#63A59F]/40 hover:text-[#63A59F] transition-all">تعديل</button>
                  <button onClick={() => handleDelete(p.id)} className="px-4 py-2 border border-white/10 text-white/30 text-xs font-mono rounded-xl hover:border-red-500/40 hover:text-red-400 transition-all">حذف</button>
                </div>
              </div>
            )}
          </div>
        ))}
        {posts.length === 0 && <div className="text-center py-20 text-white/20 font-mono text-sm border border-dashed border-white/12 rounded-2xl">لا توجد مقالات — اضغط &quot;+ مقال جديد&quot;</div>}
      </div>
    </div>
  )
}
