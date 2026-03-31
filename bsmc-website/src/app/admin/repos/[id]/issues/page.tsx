'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import type { Repo } from '../../page'

/* ── Types ─────────────────────────────────────────────── */
export interface RepoIssue {
  id: string; repoId: string; number: number; title: string; body: string
  state: 'open' | 'closed'; labels: string[]; assignee: string; createdAt: string; closedAt: string
}

/* ── Helpers ─────────────────────────────────────────────── */
function uid() { return crypto.randomUUID() }
function now() { return new Date().toISOString() }
const API = (s: string) => `/api/admin/data?section=${s}`

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const s = Math.floor(diff / 1000)
  if (s < 60) return 'منذ لحظات'
  if (s < 3600) return `منذ ${Math.floor(s / 60)} دقيقة`
  if (s < 86400) return `منذ ${Math.floor(s / 3600)} ساعة`
  return `منذ ${Math.floor(s / 86400)} يوم`
}

const LABEL_COLORS: Record<string, string> = {
  bug:          'bg-red-500/20 text-red-400 border-red-500/30',
  enhancement:  'bg-blue-500/20 text-blue-400 border-blue-500/30',
  documentation:'bg-purple-500/20 text-purple-400 border-purple-500/30',
  question:     'bg-pink-500/20 text-pink-400 border-pink-500/30',
  'good first issue': 'bg-green-500/20 text-green-400 border-green-500/30',
  'help wanted':'bg-teal-500/20 text-teal-400 border-teal-500/30',
  wontfix:      'bg-white/10 text-white/40 border-white/20',
  duplicate:    'bg-white/10 text-white/40 border-white/20',
  invalid:      'bg-orange-500/20 text-orange-400 border-orange-500/30',
  performance:  'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  security:     'bg-red-800/30 text-red-300 border-red-800/40',
  feature:      'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
}
const PRESET_LABELS = Object.keys(LABEL_COLORS)

function getLabelColor(label: string) { return LABEL_COLORS[label] ?? 'bg-[#63A59F]/10 text-[#63A59F] border-[#63A59F]/20' }

const inputCls = 'w-full bg-[#0E0E18] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#63A59F] transition-colors'

/* ── Modal ─────────────────────────────────────────────── */
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#181824] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <h2 className="text-white font-semibold">{title}</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white text-xl leading-none">&times;</button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

/* ── Main ──────────────────────────────────────────────── */
export default function IssuesPage() {
  const { id } = useParams<{ id: string }>()
  const [repo, setRepo] = useState<Repo | null>(null)
  const [issues, setIssues] = useState<RepoIssue[]>([])
  const [loading, setLoading] = useState(true)
  const [stateFilter, setStateFilter] = useState<'open' | 'closed' | 'all'>('open')
  const [labelFilter, setLabelFilter] = useState('')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editIssue, setEditIssue] = useState<RepoIssue | null>(null)
  const [viewIssue, setViewIssue] = useState<RepoIssue | null>(null)
  const [labelInput, setLabelInput] = useState('')

  const [form, setForm] = useState<Partial<RepoIssue>>({ title: '', body: '', state: 'open', labels: [], assignee: '' })

  async function load() {
    setLoading(true)
    try {
      const [rRes, iRes] = await Promise.all([fetch(API('repos')), fetch(API('repo_issues'))])
      const [repos, all] = await Promise.all([rRes.json(), iRes.json()])
      setRepo((repos as Repo[]).find(r => r.id === id) ?? null)
      setIssues((all as RepoIssue[]).filter(i => i.repoId === id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
    } finally { setLoading(false) }
  }

  async function saveAll(list: RepoIssue[]) {
    const allRes: RepoIssue[] = await fetch(API('repo_issues')).then(r => r.json())
    const otherRepos = allRes.filter(i => i.repoId !== id)
    await fetch(API('repo_issues'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify([...otherRepos, ...list]) })
    setIssues(list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
  }

  useEffect(() => { load() }, [id])

  function openCreate() { setForm({ title: '', body: '', state: 'open', labels: [], assignee: '' }); setLabelInput(''); setShowModal(true); setEditIssue(null) }
  function openEdit(issue: RepoIssue) { setForm(issue); setLabelInput(''); setEditIssue(issue); setShowModal(true) }

  async function submit() {
    if (!form.title?.trim()) return
    const now_ts = now()
    if (editIssue) {
      const next = issues.map(i => i.id === editIssue.id ? { ...i, ...form } as RepoIssue : i)
      await saveAll(next)
    } else {
      const nextNum = (issues[0]?.number ?? 0) + 1
      const issue: RepoIssue = { id: uid(), repoId: id, number: nextNum, title: form.title!, body: form.body ?? '', state: 'open', labels: form.labels ?? [], assignee: form.assignee ?? '', createdAt: now_ts, closedAt: '' }
      await saveAll([issue, ...issues])
    }
    setShowModal(false)
    setEditIssue(null)
  }

  async function toggleState(issue: RepoIssue) {
    const next = issues.map(i => i.id === issue.id ? { ...i, state: i.state === 'open' ? 'closed' : 'open', closedAt: i.state === 'open' ? now() : '' } as RepoIssue : i)
    await saveAll(next)
  }

  async function deleteIssue(issueId: string) {
    if (!confirm('حذف هذه الـ issue؟')) return
    await saveAll(issues.filter(i => i.id !== issueId))
  }

  function addLabel(label: string) {
    const l = label.trim().toLowerCase()
    if (!l || (form.labels ?? []).includes(l)) return
    setForm(f => ({ ...f, labels: [...(f.labels ?? []), l] }))
    setLabelInput('')
  }

  function removeLabel(l: string) { setForm(f => ({ ...f, labels: (f.labels ?? []).filter(x => x !== l) })) }

  const filtered = useMemo(() => issues.filter(i => {
    if (stateFilter !== 'all' && i.state !== stateFilter) return false
    if (labelFilter && !i.labels.includes(labelFilter)) return false
    if (search && !i.title.toLowerCase().includes(search.toLowerCase()) && !i.body.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }), [issues, stateFilter, labelFilter, search])

  const openCount   = issues.filter(i => i.state === 'open').length
  const closedCount = issues.filter(i => i.state === 'closed').length
  const allLabels   = [...new Set(issues.flatMap(i => i.labels))]

  if (loading) return <div className="p-8 text-center text-white/30">جاري التحميل...</div>
  if (!repo) return <div className="p-8 text-center text-white/30">المستودع غير موجود</div>

  const FormBody = () => (
    <div className="space-y-4">
      <div>
        <label className="text-white/60 text-xs block mb-1">العنوان *</label>
        <input className={inputCls} placeholder="عنوان الـ issue..." value={form.title ?? ''} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
      </div>
      <div>
        <label className="text-white/60 text-xs block mb-1">الوصف</label>
        <textarea className={`${inputCls} resize-y`} rows={5} placeholder="شرح تفصيلي للمشكلة أو الطلب..." value={form.body ?? ''} onChange={e => setForm(f => ({ ...f, body: e.target.value }))} />
      </div>
      <div>
        <label className="text-white/60 text-xs block mb-1">المسؤول (Assignee)</label>
        <input className={inputCls} placeholder="اسم المطور..." value={form.assignee ?? ''} onChange={e => setForm(f => ({ ...f, assignee: e.target.value }))} />
      </div>
      <div>
        <label className="text-white/60 text-xs block mb-1">التصنيفات (Labels)</label>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {PRESET_LABELS.map(l => (
            <button key={l} onClick={() => addLabel(l)}
              className={`text-xs px-2 py-0.5 rounded-full border transition-colors ${(form.labels ?? []).includes(l) ? getLabelColor(l) : 'bg-white/5 text-white/40 border-white/10 hover:text-white'}`}>
              {l}
            </button>
          ))}
        </div>
        <div className="flex gap-2 mt-1">
          <input className={inputCls} placeholder="label مخصص..." value={labelInput} onChange={e => setLabelInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addLabel(labelInput))} />
          <button onClick={() => addLabel(labelInput)} className="px-3 py-2 bg-white/5 text-white/60 rounded-lg text-sm hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap">+</button>
        </div>
        {(form.labels ?? []).length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {(form.labels ?? []).map(l => (
              <span key={l} className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${getLabelColor(l)}`}>
                {l}
                <button onClick={() => removeLabel(l)} className="hover:text-white">&times;</button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-5" dir="rtl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-white/40">
        <Link href="/admin/repos" className="hover:text-white transition-colors">المستودعات</Link>
        <span>/</span>
        <Link href={`/admin/repos/${id}`} className="hover:text-white text-[#63A59F] transition-colors">{repo.name}</Link>
        <span>/</span>
        <span className="text-white">Issues</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Issues</h1>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2 bg-[#63A59F] text-[#0E0E18] rounded-xl text-sm font-semibold hover:bg-[#7ab8b3] transition-colors">
          + Issue جديدة
        </button>
      </div>

      {/* Filters */}
      <div className="bg-[#181824] border border-white/[0.08] rounded-xl p-4 flex flex-wrap items-center gap-3">
        {/* State toggle */}
        <div className="flex bg-[#0E0E18] rounded-lg p-0.5 border border-white/[0.08]">
          {(['open', 'closed', 'all'] as const).map(s => (
            <button key={s} onClick={() => setStateFilter(s)}
              className={`px-3 py-1.5 rounded-md text-xs transition-colors ${stateFilter === s ? 'bg-[#63A59F]/15 text-[#63A59F]' : 'text-white/40 hover:text-white'}`}>
              {s === 'open' ? `🔴 مفتوحة (${openCount})` : s === 'closed' ? `🟣 مغلقة (${closedCount})` : 'الكل'}
            </button>
          ))}
        </div>
        <input className="flex-1 min-w-40 bg-[#0E0E18] border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#63A59F] transition-colors"
          placeholder="بحث..." value={search} onChange={e => setSearch(e.target.value)} />
        {allLabels.length > 0 && (
          <select className="bg-[#0E0E18] border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white/60 focus:outline-none focus:border-[#63A59F] transition-colors"
            value={labelFilter} onChange={e => setLabelFilter(e.target.value)}>
            <option value="">كل التصنيفات</option>
            {allLabels.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        )}
      </div>

      {/* Issues list */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30">
          <p className="text-4xl mb-3">{stateFilter === 'closed' ? '🟣' : '✅'}</p>
          <p>{issues.length === 0 ? 'لا توجد issues بعد' : 'لا توجد نتائج مطابقة'}</p>
        </div>
      ) : (
        <div className="bg-[#181824] border border-white/[0.08] rounded-xl divide-y divide-white/[0.05] overflow-hidden">
          {filtered.map(issue => (
            <div key={issue.id} className="flex items-start gap-3 p-4 hover:bg-white/[0.02] transition-colors">
              {/* State icon */}
              <button onClick={() => toggleState(issue)} title={issue.state === 'open' ? 'غلق Issue' : 'إعادة فتح'}
                className={`mt-0.5 flex-shrink-0 text-lg transition-opacity hover:opacity-70 ${issue.state === 'open' ? 'text-green-400' : 'text-purple-400'}`}>
                {issue.state === 'open' ? '🔴' : '🟣'}
              </button>

              <div className="flex-1 min-w-0">
                <button onClick={() => setViewIssue(issue)} className="text-right w-full">
                  <p className="text-white text-sm font-medium hover:text-[#63A59F] transition-colors text-right">
                    #{issue.number} {issue.title}
                  </p>
                </button>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  {issue.labels.map(l => (
                    <span key={l} className={`text-xs px-2 py-0.5 rounded-full border ${getLabelColor(l)}`}>{l}</span>
                  ))}
                  <span className="text-white/30 text-xs">فُتحت {relativeTime(issue.createdAt)}</span>
                  {issue.assignee && <span className="text-white/30 text-xs">· {issue.assignee}</span>}
                  {issue.state === 'closed' && issue.closedAt && <span className="text-white/30 text-xs">· أُغلقت {relativeTime(issue.closedAt)}</span>}
                </div>
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                <button onClick={() => openEdit(issue)} className="px-2.5 py-1.5 bg-white/5 text-white/50 rounded-lg text-xs hover:text-white hover:bg-white/10 transition-colors">تعديل</button>
                <button onClick={() => deleteIssue(issue.id)} className="px-2.5 py-1.5 bg-red-500/10 text-red-400 rounded-lg text-xs hover:bg-red-500/20 transition-colors">حذف</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <Modal title={editIssue ? `تعديل #${editIssue.number}` : 'Issue جديدة'} onClose={() => { setShowModal(false); setEditIssue(null) }}>
          <FormBody />
          <div className="flex gap-3 mt-6">
            <button onClick={submit} className="flex-1 py-2.5 bg-[#63A59F] text-[#0E0E18] rounded-xl text-sm font-semibold hover:bg-[#7ab8b3] transition-colors">
              {editIssue ? 'حفظ التغييرات' : 'إنشاء Issue'}
            </button>
            <button onClick={() => { setShowModal(false); setEditIssue(null) }} className="px-6 py-2.5 bg-white/5 text-white/60 rounded-xl text-sm hover:bg-white/10 transition-colors">إلغاء</button>
          </div>
        </Modal>
      )}

      {/* View Issue Modal */}
      {viewIssue && (
        <Modal title={`#${viewIssue.number} ${viewIssue.title}`} onClose={() => setViewIssue(null)}>
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-sm px-2 py-1 rounded-full ${viewIssue.state === 'open' ? 'bg-green-500/15 text-green-400' : 'bg-purple-500/15 text-purple-400'}`}>
                {viewIssue.state === 'open' ? '🔴 مفتوحة' : '🟣 مغلقة'}
              </span>
              {viewIssue.labels.map(l => <span key={l} className={`text-xs px-2 py-0.5 rounded-full border ${getLabelColor(l)}`}>{l}</span>)}
              {viewIssue.assignee && <span className="text-white/40 text-xs">→ {viewIssue.assignee}</span>}
            </div>
            {viewIssue.body ? (
              <div className="bg-[#0E0E18] rounded-xl p-4 text-white/70 text-sm leading-relaxed whitespace-pre-wrap">{viewIssue.body}</div>
            ) : (
              <p className="text-white/30 text-sm italic">لا يوجد وصف</p>
            )}
            <p className="text-white/30 text-xs">فُتحت {relativeTime(viewIssue.createdAt)}</p>
            <div className="flex gap-3 mt-2">
              <button onClick={() => { setViewIssue(null); openEdit(viewIssue) }} className="flex-1 py-2 bg-white/5 text-white/60 rounded-lg text-sm hover:text-white hover:bg-white/10 transition-colors">تعديل</button>
              <button onClick={() => { toggleState(viewIssue); setViewIssue(null) }}
                className={`flex-1 py-2 rounded-lg text-sm transition-colors ${viewIssue.state === 'open' ? 'bg-purple-500/15 text-purple-400 hover:bg-purple-500/25' : 'bg-green-500/15 text-green-400 hover:bg-green-500/25'}`}>
                {viewIssue.state === 'open' ? 'غلق Issue' : 'إعادة فتح'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
