'use client'

import { useState, useEffect, useCallback } from 'react'
import { deleteAdminItem, upsertAdminItem } from '@/lib/adminDataClient'

/* ── Types ──────────────────────────────────────────────── */
type EmailTemplate = {
  id: string
  name: string
  category: string
  subject: string
  body: string
  variables: string[]
  createdAt: string
  updatedAt: string
}

const CATS = ['ترحيب', 'عرض سعر', 'فاتورة', 'متابعة', 'عقد', 'اعتذار', 'شكر', 'أخرى']
const COMMON_VARS = ['{{clientName}}', '{{companyName}}', '{{amount}}', '{{invoiceNumber}}', '{{quoteNumber}}', '{{date}}', '{{dueDate}}', '{{projectName}}', '{{contactName}}', '{{phone}}']

const CAT_COLORS: Record<string, { color: string; bg: string; border: string }> = {
  ترحيب:   { color: 'text-emerald-400', bg: 'bg-emerald-500/10',  border: 'border-emerald-500/20' },
  'عرض سعر': { color: 'text-blue-400',   bg: 'bg-blue-500/10',    border: 'border-blue-500/20' },
  فاتورة:  { color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20' },
  متابعة:  { color: 'text-purple-400',  bg: 'bg-purple-500/10',  border: 'border-purple-500/20' },
  عقد:     { color: 'text-[#63A59F]',   bg: 'bg-[#63A59F]/10',   border: 'border-[#63A59F]/20' },
  اعتذار:  { color: 'text-red-400',     bg: 'bg-red-500/10',     border: 'border-red-500/20' },
  شكر:     { color: 'text-pink-400',    bg: 'bg-pink-500/10',    border: 'border-pink-500/20' },
  أخرى:    { color: 'text-white/50',    bg: 'bg-white/5',        border: 'border-white/10' },
}

const inputCls   = 'bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 w-full placeholder-white/25'
const selectCls  = `${inputCls} cursor-pointer`

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-white/45 text-xs font-mono uppercase tracking-wider">{label}</label>
      {children}
    </div>
  )
}

const emptyForm = (): Omit<EmailTemplate, 'id' | 'createdAt' | 'updatedAt'> => ({
  name: '', category: 'أخرى', subject: '', body: '', variables: [],
})

/* ── Main ───────────────────────────────────────────────── */
export default function EmailTemplatesPage() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([])
  const [loading, setLoading]     = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem]   = useState<EmailTemplate | null>(null)
  const [saving, setSaving]       = useState(false)
  const [form, setForm]           = useState(emptyForm())
  const [search, setSearch]       = useState('')
  const [filterCat, setFilterCat] = useState('all')
  const [preview, setPreview]     = useState<EmailTemplate | null>(null)
  const [copied, setCopied]       = useState<string | null>(null)

  const load = useCallback(async () => {
    const data = await fetch('/api/admin/data?section=crm_email_templates').then(r => r.ok ? r.json() : [])
    setTemplates(data); setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault(); setSaving(true)
    try {
      const now = new Date().toISOString()
      const item: EmailTemplate = editItem
        ? { ...editItem, ...form, updatedAt: now }
        : { ...form, id: Date.now().toString(), createdAt: now, updatedAt: now }
      const saved = await upsertAdminItem('crm_email_templates', item)
      setTemplates(prev => editItem ? prev.map(t => t.id === saved.id ? saved : t) : [...prev, saved])
      setShowModal(false)
    } finally {
      setSaving(false)
    }
  }

  const del = async (id: string) => {
    if (!confirm('حذف هذا القالب؟')) return
    await deleteAdminItem('crm_email_templates', id)
    setTemplates(prev => prev.filter(t => t.id !== id))
  }

  const copyBody = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(id); setTimeout(() => setCopied(null), 2000)
  }

  const toggleVar = (v: string) => setForm(p => ({
    ...p,
    variables: p.variables.includes(v) ? p.variables.filter(x => x !== v) : [...p.variables, v],
  }))

  const f = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }))

  const filtered = templates
    .filter(t => filterCat === 'all' || t.category === filterCat)
    .filter(t => !search || t.name?.toLowerCase().includes(search.toLowerCase()) || t.subject?.toLowerCase().includes(search.toLowerCase()))

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">قوالب البريد الإلكتروني</h1>
          <p className="text-white/40 text-sm">قوالب جاهزة للتواصل مع العملاء</p>
        </div>
        <button onClick={() => { setForm(emptyForm()); setEditItem(null); setShowModal(true) }}
          className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">
          + قالب جديد
        </button>
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFilterCat('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${filterCat === 'all' ? 'bg-[#63A59F] text-black border-[#63A59F] font-bold' : 'text-white/45 border-white/10 hover:text-white'}`}>
          الكل ({templates.length})
        </button>
        {CATS.map(cat => {
          const cnt = templates.filter(t => t.category === cat).length
          if (cnt === 0) return null
          const c = CAT_COLORS[cat] || CAT_COLORS['أخرى']
          return (
            <button key={cat} onClick={() => setFilterCat(filterCat === cat ? 'all' : cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${filterCat === cat ? `${c.bg} ${c.color} ${c.border} font-bold` : 'text-white/45 border-white/10 hover:text-white'}`}>
              {cat} ({cnt})
            </button>
          )
        })}
        <input type="text" placeholder="بحث..." value={search} onChange={e => setSearch(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-1.5 text-white text-xs outline-none focus:border-[#63A59F]/50 w-44 placeholder-white/25 mr-auto" />
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30">
          <p className="text-4xl mb-3">📧</p>
          <p>لا يوجد قوالب بعد</p>
          <p className="text-xs mt-2">أضف قوالب جاهزة للتواصل مع عملائك</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map(t => {
            const c = CAT_COLORS[t.category] || CAT_COLORS['أخرى']
            return (
              <div key={t.id} className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] border px-2 py-0.5 rounded-full ${c.color} ${c.bg} ${c.border}`}>{t.category}</span>
                    </div>
                    <h3 className="text-white font-bold">{t.name}</h3>
                    <p className="text-[#63A59F] text-xs mt-0.5">موضوع: {t.subject}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => setPreview(t)}
                      className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 px-2 py-1.5 rounded-lg transition-all">👁</button>
                    <button onClick={() => copyBody(t.body, t.id)}
                      className={`text-xs border px-2 py-1.5 rounded-lg transition-all ${copied === t.id ? 'text-emerald-400 border-emerald-500/20' : 'text-white/30 border-white/10 hover:text-[#63A59F]'}`}>
                      {copied === t.id ? '✓' : '⎘'}
                    </button>
                    <button onClick={() => { setForm({ ...t }); setEditItem(t); setShowModal(true) }}
                      className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 px-2 py-1.5 rounded-lg transition-all">✎</button>
                    <button onClick={() => del(t.id)}
                      className="text-white/20 hover:text-red-400 text-xs border border-white/10 px-2 py-1.5 rounded-lg transition-all">🗑</button>
                  </div>
                </div>

                <p className="text-white/40 text-xs leading-relaxed line-clamp-3 bg-white/[0.03] rounded-lg p-3 font-mono whitespace-pre-wrap">{t.body}</p>

                {t.variables?.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {t.variables.map(v => (
                      <span key={v} className="text-[10px] bg-[#63A59F]/10 border border-[#63A59F]/20 text-[#63A59F] px-2 py-0.5 rounded-full font-mono">{v}</span>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Preview Modal */}
      {preview && (
        <div className="fixed inset-0 bg-white/70 backdrop-blur-sm z-50 flex items-center justify-center px-4" onClick={() => setPreview(null)}>
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-2xl shadow-2xl" dir="rtl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <div>
                <h2 className="text-white font-bold">{preview.name}</h2>
                <p className="text-[#63A59F] text-xs mt-0.5">موضوع: {preview.subject}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => copyBody(preview.body, 'preview')}
                  className={`text-xs border px-3 py-1.5 rounded-lg transition-all ${copied === 'preview' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' : 'text-white/40 border-white/10 hover:text-white'}`}>
                  {copied === 'preview' ? 'تم النسخ ✓' : 'نسخ النص'}
                </button>
                <button onClick={() => setPreview(null)} className="text-white/30 hover:text-white text-2xl">×</button>
              </div>
            </div>
            <div className="p-6">
              <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 text-white/70 text-sm leading-relaxed whitespace-pre-wrap font-mono max-h-96 overflow-y-auto">
                {preview.body}
              </div>
              {preview.variables?.length > 0 && (
                <div className="mt-4">
                  <p className="text-white/35 text-xs mb-2">المتغيرات المستخدمة:</p>
                  <div className="flex flex-wrap gap-1">
                    {preview.variables.map(v => (
                      <span key={v} className="text-[10px] bg-[#63A59F]/10 border border-[#63A59F]/20 text-[#63A59F] px-2 py-0.5 rounded-full font-mono">{v}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit/Add Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-white/70 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06] sticky top-0 bg-[#181824] z-10">
              <h2 className="text-white font-bold">{editItem ? 'تعديل القالب' : 'قالب بريد جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Field label="اسم القالب *">
                  <input required type="text" value={form.name} onChange={e => f('name', e.target.value)} className={inputCls} placeholder="قالب الترحيب..." />
                </Field>
                <Field label="الفئة">
                  <select value={form.category} onChange={e => f('category', e.target.value)} className={selectCls}>
                    {CATS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="موضوع الرسالة *">
                <input required type="text" value={form.subject} onChange={e => f('subject', e.target.value)} className={inputCls} placeholder="مرحباً {{clientName}}، شكراً لاختيارك..." />
              </Field>
              <Field label="نص الرسالة *">
                <textarea required value={form.body} onChange={e => f('body', e.target.value)} className={`${inputCls} h-48 resize-none font-mono text-xs leading-relaxed`}
                  placeholder="أعزائي {{clientName}},&#10;&#10;نشكرك على تواصلك مع {{companyName}}...&#10;&#10;مع تحياتنا" />
              </Field>
              <Field label="المتغيرات المستخدمة">
                <div className="flex flex-wrap gap-1.5">
                  {COMMON_VARS.map(v => (
                    <button key={v} type="button" onClick={() => toggleVar(v)}
                      className={`text-[10px] border px-2 py-1 rounded-full font-mono transition-all ${form.variables.includes(v) ? 'bg-[#63A59F]/20 border-[#63A59F]/40 text-[#63A59F]' : 'bg-white/[0.04] border-white/10 text-white/40 hover:text-white/70'}`}>
                      {v}
                    </button>
                  ))}
                </div>
              </Field>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm disabled:opacity-50">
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
