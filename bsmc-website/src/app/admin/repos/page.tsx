'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'

/* ── Types ─────────────────────────────────────────────── */
export interface Repo {
  id: string
  name: string
  description: string
  language: string
  visibility: 'private' | 'internal' | 'public'
  topics: string[]
  defaultBranch: string
  readme: string
  stars: number
  isArchived: boolean
  createdAt: string
  updatedAt: string
}

/* ── Language colours (GitHub palette) ──────────────────── */
const LANG_COLOR: Record<string, string> = {
  TypeScript: '#3178c6', JavaScript: '#f1e05a', Python: '#3572A5',
  Rust: '#dea584', Go: '#00ADD8', PHP: '#4F5D95',
  Java: '#b07219', 'C#': '#178600', CSS: '#563d7c', HTML: '#e34c26',
  Swift: '#F05138', Kotlin: '#A97BFF', Ruby: '#701516', Shell: '#89e051',
  Dart: '#00B4AB', 'C++': '#f34b7d', C: '#555555', Other: '#8b949e',
}

const LANGUAGES = Object.keys(LANG_COLOR)

const VISIBILITY_LABELS: Record<Repo['visibility'], { label: string; color: string }> = {
  private:  { label: 'خاص',    color: 'bg-amber-500/15 text-amber-400  border-amber-500/30' },
  internal: { label: 'داخلي',  color: 'bg-blue-500/15  text-blue-400   border-blue-500/30'  },
  public:   { label: 'عام',    color: 'bg-green-500/15 text-green-400  border-green-500/30'  },
}

function uid() { return crypto.randomUUID() }
function now() { return new Date().toISOString() }
function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const s = Math.floor(diff / 1000)
  if (s < 60)   return 'منذ لحظات'
  if (s < 3600)  return `منذ ${Math.floor(s / 60)} دقيقة`
  if (s < 86400) return `منذ ${Math.floor(s / 3600)} ساعة`
  return `منذ ${Math.floor(s / 86400)} يوم`
}

const API = (s: string) => `/api/admin/data?section=${s}`

/* ── Modal ──────────────────────────────────────────────── */
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#181824] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <h2 className="text-white font-semibold">{title}</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors text-xl leading-none">&times;</button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

const inputCls = 'w-full bg-[#0E0E18] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#63A59F] transition-colors'

/* ── Main Page ──────────────────────────────────────────── */
export default function ReposPage() {
  const [repos, setRepos] = useState<Repo[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterLang, setFilterLang] = useState('')
  const [filterVis, setFilterVis] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [editRepo, setEditRepo] = useState<Repo | null>(null)

  const [form, setForm] = useState<Partial<Repo>>({
    name: '', description: '', language: 'TypeScript',
    visibility: 'private', topics: [], defaultBranch: 'main', readme: '', stars: 0, isArchived: false,
  })
  const [topicInput, setTopicInput] = useState('')

  async function load() {
    setLoading(true)
    try {
      const res = await fetch(API('repos'))
      const data = await res.json()
      setRepos(Array.isArray(data) ? data.sort((a: Repo, b: Repo) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()) : [])
    } finally { setLoading(false) }
  }

  async function save(list: Repo[]) {
    await fetch(API('repos'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list) })
    setRepos(list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()))
  }

  useEffect(() => { load() }, [])

  function openCreate() { setForm({ name: '', description: '', language: 'TypeScript', visibility: 'private', topics: [], defaultBranch: 'main', readme: '', stars: 0, isArchived: false }); setTopicInput(''); setShowCreate(true) }
  function openEdit(r: Repo) { setForm(r); setTopicInput(''); setEditRepo(r) }

  async function submitCreate() {
    if (!form.name?.trim()) return
    const repo: Repo = { id: uid(), name: form.name!.trim().replace(/\s+/g, '-'), description: form.description ?? '', language: form.language ?? 'TypeScript', visibility: form.visibility ?? 'private', topics: form.topics ?? [], defaultBranch: form.defaultBranch ?? 'main', readme: form.readme ?? '', stars: 0, isArchived: false, createdAt: now(), updatedAt: now() }
    const next = [repo, ...repos]
    await save(next)
    setShowCreate(false)
  }

  async function submitEdit() {
    if (!editRepo || !form.name?.trim()) return
    const next = repos.map(r => r.id === editRepo.id ? { ...r, ...form, updatedAt: now() } as Repo : r)
    await save(next)
    setEditRepo(null)
  }

  async function archiveRepo(id: string) {
    const next = repos.map(r => r.id === id ? { ...r, isArchived: !r.isArchived, updatedAt: now() } : r)
    await save(next)
  }

  async function deleteRepo(id: string) {
    if (!confirm('حذف المستودع نهائياً؟')) return
    await save(repos.filter(r => r.id !== id))
  }

  function addTopic() {
    const t = topicInput.trim().toLowerCase().replace(/\s+/g, '-')
    if (!t || (form.topics ?? []).includes(t)) return
    setForm(f => ({ ...f, topics: [...(f.topics ?? []), t] }))
    setTopicInput('')
  }

  function removeTopic(t: string) { setForm(f => ({ ...f, topics: (f.topics ?? []).filter(x => x !== t) })) }

  const filtered = useMemo(() => repos.filter(r => {
    if (filterLang && r.language !== filterLang) return false
    if (filterVis && r.visibility !== filterVis) return false
    if (search && !r.name.toLowerCase().includes(search.toLowerCase()) && !r.description.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }), [repos, search, filterLang, filterVis])

  const langs = useMemo(() => [...new Set(repos.map(r => r.language))], [repos])

  /* stats */
  const totalPublic   = repos.filter(r => r.visibility === 'public').length
  const totalPrivate  = repos.filter(r => r.visibility === 'private').length
  const totalArchived = repos.filter(r => r.isArchived).length

  /* ── Form body ── */
  const FormBody = () => (
    <div className="space-y-4">
      <div>
        <label className="text-white/60 text-xs block mb-1">اسم المستودع *</label>
        <input className={inputCls} placeholder="my-awesome-project" value={form.name ?? ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        <p className="text-white/30 text-xs mt-1">سيتم استبدال المسافات بـ (-) تلقائياً</p>
      </div>
      <div>
        <label className="text-white/60 text-xs block mb-1">الوصف</label>
        <input className={inputCls} placeholder="وصف مختصر للمشروع..." value={form.description ?? ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-white/60 text-xs block mb-1">لغة البرمجة</label>
          <select className={inputCls} value={form.language ?? 'TypeScript'} onChange={e => setForm(f => ({ ...f, language: e.target.value }))}>
            {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="text-white/60 text-xs block mb-1">الظهور</label>
          <select className={inputCls} value={form.visibility ?? 'private'} onChange={e => setForm(f => ({ ...f, visibility: e.target.value as Repo['visibility'] }))}>
            <option value="private">خاص</option>
            <option value="internal">داخلي</option>
            <option value="public">عام</option>
          </select>
        </div>
      </div>
      <div>
        <label className="text-white/60 text-xs block mb-1">الفرع الافتراضي</label>
        <input className={inputCls} placeholder="main" value={form.defaultBranch ?? 'main'} onChange={e => setForm(f => ({ ...f, defaultBranch: e.target.value }))} />
      </div>
      <div>
        <label className="text-white/60 text-xs block mb-1">التوبيكس</label>
        <div className="flex gap-2">
          <input className={inputCls} placeholder="أضف توبيك..." value={topicInput} onChange={e => setTopicInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTopic())} />
          <button onClick={addTopic} className="px-3 py-2 bg-[#63A59F]/20 text-[#63A59F] rounded-lg text-sm hover:bg-[#63A59F]/30 transition-colors whitespace-nowrap">+ إضافة</button>
        </div>
        {(form.topics ?? []).length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {(form.topics ?? []).map(t => (
              <span key={t} className="flex items-center gap-1 bg-[#63A59F]/10 text-[#63A59F] text-xs px-2 py-0.5 rounded-full">
                {t}
                <button onClick={() => removeTopic(t)} className="hover:text-white transition-colors">&times;</button>
              </span>
            ))}
          </div>
        )}
      </div>
      <div>
        <label className="text-white/60 text-xs block mb-1">README (Markdown)</label>
        <textarea className={`${inputCls} font-mono resize-y`} rows={6} placeholder="# اسم المشروع&#10;&#10;وصف المشروع..." value={form.readme ?? ''} onChange={e => setForm(f => ({ ...f, readme: e.target.value }))} />
      </div>
    </div>
  )

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">مستودعات الكود</h1>
          <p className="text-white/40 text-sm mt-1">إدارة مشاريع الكود البرمجي الخاصة</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2 bg-[#63A59F] text-[#0E0E18] rounded-xl text-sm font-semibold hover:bg-[#7ab8b3] transition-colors">
          <span className="text-lg leading-none">+</span> مستودع جديد
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'إجمالي المستودعات', value: repos.length,   color: 'text-white'        },
          { label: 'عامة',              value: totalPublic,    color: 'text-green-400'    },
          { label: 'خاصة',             value: totalPrivate,   color: 'text-amber-400'    },
          { label: 'مؤرشفة',           value: totalArchived,  color: 'text-white/40'     },
        ].map(s => (
          <div key={s.label} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-white/40 text-xs mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search + filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input className={`${inputCls} flex-1`} placeholder="ابحث في المستودعات..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className={`${inputCls} sm:w-44`} value={filterLang} onChange={e => setFilterLang(e.target.value)}>
          <option value="">كل اللغات</option>
          {langs.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
        <select className={`${inputCls} sm:w-36`} value={filterVis} onChange={e => setFilterVis(e.target.value)}>
          <option value="">كل الأنواع</option>
          <option value="private">خاص</option>
          <option value="internal">داخلي</option>
          <option value="public">عام</option>
        </select>
      </div>

      {/* Repos list */}
      {loading ? (
        <div className="text-center py-20 text-white/30">جاري التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-white/30">
          {repos.length === 0 ? 'لا توجد مستودعات بعد — أنشئ أول مستودع!' : 'لا توجد نتائج مطابقة'}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(r => {
            const vis = VISIBILITY_LABELS[r.visibility]
            const lcol = LANG_COLOR[r.language] ?? LANG_COLOR['Other']
            return (
              <div key={r.id} className={`bg-[#181824] border border-white/[0.08] rounded-xl p-4 hover:border-white/20 transition-colors ${r.isArchived ? 'opacity-50' : ''}`}>
                <div className="flex items-start gap-3">
                  {/* Repo icon */}
                  <div className="flex-shrink-0 w-9 h-9 bg-[#0E0E18] border border-white/10 rounded-lg flex items-center justify-center mt-0.5">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#63A59F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                    </svg>
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* Name + badges */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link href={`/admin/repos/${r.id}`} className="text-[#63A59F] font-semibold hover:underline text-base">
                        {r.name}
                      </Link>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${vis.color}`}>{vis.label}</span>
                      {r.isArchived && <span className="text-xs px-2 py-0.5 rounded-full border bg-white/5 text-white/40 border-white/10">مؤرشف</span>}
                    </div>

                    {r.description && <p className="text-white/50 text-sm mt-1 truncate">{r.description}</p>}

                    {/* Topics */}
                    {r.topics.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {r.topics.map(t => (
                          <span key={t} className="text-xs bg-[#63A59F]/10 text-[#63A59F] px-2 py-0.5 rounded-full">{t}</span>
                        ))}
                      </div>
                    )}

                    {/* Footer meta */}
                    <div className="flex items-center gap-4 mt-3 text-white/30 text-xs flex-wrap">
                      <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: lcol }} />
                        {r.language}
                      </span>
                      <span>⭐ {r.stars}</span>
                      <span>🌿 {r.defaultBranch}</span>
                      <span>آخر تحديث {relativeTime(r.updatedAt)}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Link href={`/admin/repos/${r.id}`}
                      className="px-3 py-1.5 bg-[#63A59F]/10 text-[#63A59F] rounded-lg text-xs hover:bg-[#63A59F]/20 transition-colors">
                      عرض
                    </Link>
                    <button onClick={() => openEdit(r)} className="px-3 py-1.5 bg-white/5 text-white/60 rounded-lg text-xs hover:text-white hover:bg-white/10 transition-colors">تعديل</button>
                    <button onClick={() => archiveRepo(r.id)} className="px-3 py-1.5 bg-white/5 text-white/60 rounded-lg text-xs hover:text-white hover:bg-white/10 transition-colors">
                      {r.isArchived ? 'إلغاء أرشفة' : 'أرشفة'}
                    </button>
                    <button onClick={() => deleteRepo(r.id)} className="px-3 py-1.5 bg-red-500/10 text-red-400 rounded-lg text-xs hover:bg-red-500/20 transition-colors">حذف</button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Create Modal */}
      {showCreate && (
        <Modal title="إنشاء مستودع جديد" onClose={() => setShowCreate(false)}>
          <FormBody />
          <div className="flex gap-3 mt-6">
            <button onClick={submitCreate} className="flex-1 py-2.5 bg-[#63A59F] text-[#0E0E18] rounded-xl text-sm font-semibold hover:bg-[#7ab8b3] transition-colors">إنشاء المستودع</button>
            <button onClick={() => setShowCreate(false)} className="px-6 py-2.5 bg-white/5 text-white/60 rounded-xl text-sm hover:bg-white/10 transition-colors">إلغاء</button>
          </div>
        </Modal>
      )}

      {/* Edit Modal */}
      {editRepo && (
        <Modal title={`تعديل: ${editRepo.name}`} onClose={() => setEditRepo(null)}>
          <FormBody />
          <div className="flex gap-3 mt-6">
            <button onClick={submitEdit} className="flex-1 py-2.5 bg-[#63A59F] text-[#0E0E18] rounded-xl text-sm font-semibold hover:bg-[#7ab8b3] transition-colors">حفظ التغييرات</button>
            <button onClick={() => setEditRepo(null)} className="px-6 py-2.5 bg-white/5 text-white/60 rounded-xl text-sm hover:bg-white/10 transition-colors">إلغاء</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
