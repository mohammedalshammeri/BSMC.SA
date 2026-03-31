'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import type { Repo } from '../../page'

/* ── Types ─────────────────────────────────────────────── */
interface RepoCommit {
  id: string; repoId: string; message: string; author: string
  date: string; filesChanged: number; additions: number; deletions: number
  description: string; branch: string
}

/* ── Helpers ─────────────────────────────────────────────── */
function uid() { return Math.random().toString(36).slice(2, 9) }
function now() { return new Date().toISOString() }
const API = (s: string) => `/api/admin/data?section=${s}`

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}
function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const s = Math.floor(diff / 1000)
  if (s < 60) return 'منذ لحظات'
  if (s < 3600) return `منذ ${Math.floor(s / 60)} دقيقة`
  if (s < 86400) return `منذ ${Math.floor(s / 3600)} ساعة`
  return `منذ ${Math.floor(s / 86400)} يوم`
}

function groupByDate(commits: RepoCommit[]): [string, RepoCommit[]][] {
  const map = new Map<string, RepoCommit[]>()
  commits.forEach(c => {
    const d = new Date(c.date).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' })
    if (!map.has(d)) map.set(d, [])
    map.get(d)!.push(c)
  })
  return [...map.entries()]
}

const inputCls = 'w-full bg-[#0E0E18] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#63A59F] transition-colors'

/* ── Modal ─────────────────────────────────────────────── */
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#181824] border border-white/10 rounded-2xl w-full max-w-xl">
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
export default function CommitsPage() {
  const { id } = useParams<{ id: string }>()
  const [repo, setRepo] = useState<Repo | null>(null)
  const [commits, setCommits] = useState<RepoCommit[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterBranch, setFilterBranch] = useState('')
  const [filterAuthor, setFilterAuthor] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [viewCommit, setViewCommit] = useState<RepoCommit | null>(null)

  const [form, setForm] = useState<Partial<RepoCommit>>({
    message: '', description: '', author: 'Admin', branch: 'main',
    filesChanged: 1, additions: 0, deletions: 0,
  })

  async function load() {
    setLoading(true)
    try {
      const [rRes, cRes] = await Promise.all([fetch(API('repos')), fetch(API('repo_commits'))])
      const [repos, all] = await Promise.all([rRes.json(), cRes.json()])
      const r = (repos as Repo[]).find(x => x.id === id) ?? null
      setRepo(r)
      const myCommits = (all as RepoCommit[]).filter(c => c.repoId === id)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      setCommits(myCommits)
      if (r) setForm(f => ({ ...f, branch: r.defaultBranch ?? 'main' }))
    } finally { setLoading(false) }
  }

  async function saveAll(list: RepoCommit[]) {
    const allRes: RepoCommit[] = await fetch(API('repo_commits')).then(r => r.json())
    const others = allRes.filter(c => c.repoId !== id)
    await fetch(API('repo_commits'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify([...others, ...list]) })

    // Update repo updatedAt
    const allRepos: Repo[] = await fetch(API('repos')).then(r => r.json())
    await fetch(API('repos'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(allRepos.map(r => r.id === id ? { ...r, updatedAt: now() } : r)) })

    setCommits(list)
  }

  useEffect(() => { load() }, [id])

  async function submit() {
    if (!form.message?.trim()) return
    const commit: RepoCommit = {
      id: uid(), repoId: id, message: form.message!,
      description: form.description ?? '', author: form.author ?? 'Admin',
      branch: form.branch ?? repo?.defaultBranch ?? 'main',
      date: now(), filesChanged: Number(form.filesChanged) || 1,
      additions: Number(form.additions) || 0, deletions: Number(form.deletions) || 0,
    }
    const next = [commit, ...commits]
    await saveAll(next)
    setShowModal(false)
    setForm(f => ({ ...f, message: '', description: '', filesChanged: 1, additions: 0, deletions: 0 }))
  }

  async function deleteCommit(cId: string) {
    if (!confirm('حذف هذا الـ commit من السجل؟')) return
    await saveAll(commits.filter(c => c.id !== cId))
  }

  const filtered = useMemo(() => commits.filter(c => {
    if (filterBranch && c.branch !== filterBranch) return false
    if (filterAuthor && c.author !== filterAuthor) return false
    if (search && !c.message.toLowerCase().includes(search.toLowerCase()) && !c.description.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }), [commits, search, filterBranch, filterAuthor])

  const grouped = useMemo(() => groupByDate(filtered), [filtered])
  const branches = [...new Set(commits.map(c => c.branch).filter(Boolean))]
  const authors  = [...new Set(commits.map(c => c.author).filter(Boolean))]

  /* stats */
  const totalAdditions = commits.reduce((s, c) => s + c.additions, 0)
  const totalDeletions = commits.reduce((s, c) => s + c.deletions, 0)

  if (loading) return <div className="p-8 text-center text-white/30">جاري التحميل...</div>
  if (!repo) return <div className="p-8 text-center text-white/30">المستودع غير موجود</div>

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-5" dir="rtl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-white/40">
        <Link href="/admin/repos" className="hover:text-white transition-colors">المستودعات</Link>
        <span>/</span>
        <Link href={`/admin/repos/${id}`} className="hover:text-white text-[#63A59F] transition-colors">{repo.name}</Link>
        <span>/</span>
        <span className="text-white">Commits</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">سجل Commits</h1>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-[#63A59F] text-[#0E0E18] rounded-xl text-sm font-semibold hover:bg-[#7ab8b3] transition-colors">
          + تسجيل Commit
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'إجمالي Commits', value: commits.length,   color: 'text-white'      },
          { label: 'إجمالي إضافات', value: `+${totalAdditions}`, color: 'text-green-400' },
          { label: 'إجمالي حذف',    value: `-${totalDeletions}`, color: 'text-red-400'   },
          { label: 'الفروع',         value: branches.length,  color: 'text-[#63A59F]'  },
        ].map(s => (
          <div key={s.label} className="bg-[#181824] border border-white/[0.08] rounded-xl p-3">
            <p className={`text-xl font-bold font-mono ${s.color}`}>{s.value}</p>
            <p className="text-white/40 text-xs mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input className={`${inputCls} flex-1 min-w-40`} placeholder="بحث في الـ commits..." value={search} onChange={e => setSearch(e.target.value)} />
        {branches.length > 1 && (
          <select className="bg-[#0E0E18] border border-white/10 rounded-lg px-3 py-2 text-sm text-white/60 focus:outline-none focus:border-[#63A59F] transition-colors"
            value={filterBranch} onChange={e => setFilterBranch(e.target.value)}>
            <option value="">كل الفروع</option>
            {branches.map(b => <option key={b} value={b}>🌿 {b}</option>)}
          </select>
        )}
        {authors.length > 1 && (
          <select className="bg-[#0E0E18] border border-white/10 rounded-lg px-3 py-2 text-sm text-white/60 focus:outline-none focus:border-[#63A59F] transition-colors"
            value={filterAuthor} onChange={e => setFilterAuthor(e.target.value)}>
            <option value="">كل المطورين</option>
            {authors.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        )}
      </div>

      {/* Commit timeline */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30">
          <p className="text-4xl mb-3">🔀</p>
          <p>{commits.length === 0 ? 'لا توجد commits — سجّل أول commit!' : 'لا توجد نتائج مطابقة'}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(([date, dayCommits]) => (
            <div key={date}>
              {/* Date separator */}
              <div className="flex items-center gap-3 mb-3">
                <div className="flex-1 h-px bg-white/[0.08]" />
                <span className="text-white/30 text-xs whitespace-nowrap">Commits في {date}</span>
                <div className="flex-1 h-px bg-white/[0.08]" />
              </div>

              <div className="bg-[#181824] border border-white/[0.08] rounded-xl divide-y divide-white/[0.05] overflow-hidden">
                {dayCommits.map(commit => (
                  <div key={commit.id} className="flex items-center gap-3 px-4 py-3 hover:bg-white/[0.02] transition-colors group">
                    {/* Avatar */}
                    <div className="w-8 h-8 rounded-full bg-[#63A59F]/10 flex items-center justify-center text-xs text-[#63A59F] font-medium flex-shrink-0">
                      {commit.author[0]?.toUpperCase() ?? '?'}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <button onClick={() => setViewCommit(commit)} className="text-right w-full">
                        <p className="text-white/80 text-sm font-medium hover:text-white transition-colors font-mono text-right truncate">{commit.message}</p>
                      </button>
                      <div className="flex items-center gap-3 mt-0.5 text-white/30 text-xs flex-wrap">
                        <span>{commit.author}</span>
                        {commit.branch && <span className="flex items-center gap-1">🌿 <code>{commit.branch}</code></span>}
                        <span>{relativeTime(commit.date)}</span>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-2 text-xs flex-shrink-0">
                      <span className="text-white/30">{commit.filesChanged} ملف</span>
                      {commit.additions > 0 && <span className="text-green-400 font-mono">+{commit.additions}</span>}
                      {commit.deletions > 0 && <span className="text-red-400 font-mono">-{commit.deletions}</span>}
                      <code className="text-white/20 font-mono bg-white/[0.05] px-1.5 py-0.5 rounded">{commit.id.slice(0, 7)}</code>
                    </div>

                    {/* Delete */}
                    <button onClick={() => deleteCommit(commit.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-300 text-xs px-2 py-1 rounded hover:bg-red-500/10">
                      حذف
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <Modal title="تسجيل Commit جديد" onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="text-white/60 text-xs block mb-1">رسالة الـ Commit *</label>
              <input className={inputCls} dir="ltr" placeholder="feat: add new feature..." value={form.message ?? ''} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} />
            </div>
            <div>
              <label className="text-white/60 text-xs block mb-1">وصف تفصيلي (اختياري)</label>
              <textarea className={`${inputCls} resize-y`} dir="ltr" rows={3} placeholder="تفاصيل إضافية..." value={form.description ?? ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-white/60 text-xs block mb-1">الكاتب</label>
                <input className={inputCls} placeholder="اسم المطور" value={form.author ?? ''} onChange={e => setForm(f => ({ ...f, author: e.target.value }))} />
              </div>
              <div>
                <label className="text-white/60 text-xs block mb-1">الفرع</label>
                <input className={`${inputCls} font-mono`} dir="ltr" placeholder="main" value={form.branch ?? ''} onChange={e => setForm(f => ({ ...f, branch: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-white/60 text-xs block mb-1">ملفات</label>
                <input className={inputCls} type="number" min={0} value={form.filesChanged ?? 1} onChange={e => setForm(f => ({ ...f, filesChanged: +e.target.value }))} />
              </div>
              <div>
                <label className="text-green-400 text-xs block mb-1">إضافات (+)</label>
                <input className={`${inputCls} text-green-400`} type="number" min={0} value={form.additions ?? 0} onChange={e => setForm(f => ({ ...f, additions: +e.target.value }))} />
              </div>
              <div>
                <label className="text-red-400 text-xs block mb-1">حذف (-)</label>
                <input className={`${inputCls} text-red-400`} type="number" min={0} value={form.deletions ?? 0} onChange={e => setForm(f => ({ ...f, deletions: +e.target.value }))} />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={submit} className="flex-1 py-2.5 bg-[#63A59F] text-[#0E0E18] rounded-xl text-sm font-semibold hover:bg-[#7ab8b3] transition-colors">
                🔀 تسجيل Commit
              </button>
              <button onClick={() => setShowModal(false)} className="px-6 py-2.5 bg-white/5 text-white/60 rounded-xl text-sm hover:bg-white/10 transition-colors">إلغاء</button>
            </div>
          </div>
        </Modal>
      )}

      {/* View Commit Modal */}
      {viewCommit && (
        <Modal title={`Commit ${viewCommit.id}`} onClose={() => setViewCommit(null)}>
          <div className="space-y-4">
            <div className="bg-[#0E0E18] rounded-xl p-4 font-mono text-sm text-white border border-white/10">
              <p className="text-white font-medium">{viewCommit.message}</p>
              {viewCommit.description && <p className="text-white/50 mt-2 text-xs leading-relaxed">{viewCommit.description}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                { label: 'الكاتب',    value: viewCommit.author },
                { label: 'الفرع',     value: viewCommit.branch || repo.defaultBranch },
                { label: 'التاريخ',   value: formatDate(viewCommit.date) },
                { label: 'Hash',      value: viewCommit.id, mono: true },
              ].map(row => (
                <div key={row.label} className="bg-[#0E0E18] rounded-lg p-3 border border-white/[0.08]">
                  <p className="text-white/40 text-xs mb-1">{row.label}</p>
                  <p className={`text-white/80 ${row.mono ? 'font-mono text-xs' : ''}`}>{row.value}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-6 bg-[#0E0E18] rounded-xl p-4 border border-white/[0.08]">
              <div className="text-center"><p className="text-white text-lg font-bold">{viewCommit.filesChanged}</p><p className="text-white/40 text-xs">ملف</p></div>
              <div className="text-center"><p className="text-green-400 text-lg font-bold font-mono">+{viewCommit.additions}</p><p className="text-white/40 text-xs">إضافات</p></div>
              <div className="text-center"><p className="text-red-400 text-lg font-bold font-mono">-{viewCommit.deletions}</p><p className="text-white/40 text-xs">حذف</p></div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
