'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import type { Repo } from '../page'

/* ── Types ─────────────────────────────────────────────── */
interface RepoFile {
  id: string; repoId: string; path: string; type: 'file' | 'directory'
  content: string; size: number; language: string; updatedAt: string; commitMessage: string
}
interface RepoIssue {
  id: string; repoId: string; number: number; title: string; body: string
  state: 'open' | 'closed'; labels: string[]; assignee: string; createdAt: string; closedAt: string
}
interface RepoCommit {
  id: string; repoId: string; message: string; author: string
  date: string; filesChanged: number; additions: number; deletions: number
}

/* ── Language colours ───────────────────────────────────── */
const LANG_COLOR: Record<string, string> = {
  TypeScript: '#3178c6', JavaScript: '#f1e05a', Python: '#3572A5',
  Rust: '#dea584', Go: '#00ADD8', PHP: '#4F5D95',
  Java: '#b07219', 'C#': '#178600', CSS: '#563d7c', HTML: '#e34c26',
  Swift: '#F05138', Kotlin: '#A97BFF', Ruby: '#701516', Other: '#8b949e',
}

const API = (s: string) => `/api/admin/data?section=${s}`

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const s = Math.floor(diff / 1000)
  if (s < 60) return 'منذ لحظات'
  if (s < 3600) return `منذ ${Math.floor(s / 60)} دقيقة`
  if (s < 86400) return `منذ ${Math.floor(s / 3600)} ساعة`
  return `منذ ${Math.floor(s / 86400)} يوم`
}

/* ── Simple Markdown renderer ───────────────────────────── */
function renderMd(md: string): string {
  return md
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/^#{6}\s(.+)$/gm, '<h6 class="text-sm font-semibold text-white mt-4 mb-1">$1</h6>')
    .replace(/^#{5}\s(.+)$/gm, '<h5 class="text-sm font-bold text-white mt-4 mb-1">$1</h5>')
    .replace(/^#{4}\s(.+)$/gm, '<h4 class="text-base font-bold text-white mt-5 mb-1">$1</h4>')
    .replace(/^#{3}\s(.+)$/gm, '<h3 class="text-lg font-bold text-white mt-5 mb-2">$1</h3>')
    .replace(/^#{2}\s(.+)$/gm, '<h2 class="text-xl font-bold text-white border-b border-white/10 pb-2 mt-6 mb-3">$1</h2>')
    .replace(/^#{1}\s(.+)$/gm, '<h1 class="text-2xl font-bold text-white border-b border-white/10 pb-2 mt-6 mb-3">$1</h1>')
    .replace(/```[\w]*\n([\s\S]*?)```/gm, '<pre class="bg-[#0E0E18] border border-white/10 rounded-lg p-4 overflow-x-auto my-3"><code class="text-[#63A59F] text-sm font-mono">$1</code></pre>')
    .replace(/`([^`]+)`/g, '<code class="bg-[#0E0E18] text-[#63A59F] px-1.5 py-0.5 rounded text-sm font-mono">$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em class="text-white/80 italic">$1</em>')
    .replace(/^\-\s(.+)$/gm, '<li class="text-white/70 text-sm ml-4 list-disc">$1</li>')
    .replace(/^(\d+)\.\s(.+)$/gm, '<li class="text-white/70 text-sm ml-4 list-decimal">$2</li>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" class="text-[#63A59F] hover:underline" target="_blank" rel="noopener">$1</a>')
    .replace(/^(?!<[h1-6lprc]).+$/gm, (l) => l.trim() ? `<p class="text-white/70 text-sm leading-relaxed">${l}</p>` : '')
    .replace(/\n{2,}/g, '\n')
}

/* ── Tab Button ─────────────────────────────────────────── */
function TabBtn({ active, onClick, children, count }: { active: boolean; onClick: () => void; children: React.ReactNode; count?: number }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-2 px-4 py-2 text-sm rounded-lg transition-colors ${active ? 'bg-[#63A59F]/15 text-[#63A59F]' : 'text-white/50 hover:text-white hover:bg-white/5'}`}>
      {children}
      {count !== undefined && <span className={`text-xs px-1.5 py-0.5 rounded-full ${active ? 'bg-[#63A59F]/20' : 'bg-white/10'}`}>{count}</span>}
    </button>
  )
}

/* ── Main ───────────────────────────────────────────────── */
export default function RepoDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [repo, setRepo] = useState<Repo | null>(null)
  const [files, setFiles] = useState<RepoFile[]>([])
  const [issues, setIssues] = useState<RepoIssue[]>([])
  const [commits, setCommits] = useState<RepoCommit[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'readme' | 'files' | 'issues' | 'commits'>('readme')

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const [rRes, fRes, iRes, cRes] = await Promise.all([
          fetch(API('repos')), fetch(API('repo_files')),
          fetch(API('repo_issues')), fetch(API('repo_commits')),
        ])
        const [allRepos, allFiles, allIssues, allCommits] = await Promise.all([rRes.json(), fRes.json(), iRes.json(), cRes.json()])
        setRepo((allRepos as Repo[]).find(r => r.id === id) ?? null)
        setFiles((allFiles as RepoFile[]).filter(f => f.repoId === id))
        setIssues((allIssues as RepoIssue[]).filter(i => i.repoId === id))
        setCommits((allCommits as RepoCommit[]).filter(c => c.repoId === id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()))
      } finally { setLoading(false) }
    }
    load()
  }, [id])

  if (loading) return <div className="p-8 text-center text-white/30">جاري التحميل...</div>
  if (!repo) return <div className="p-8 text-center text-white/30">المستودع غير موجود</div>

  const lcol = LANG_COLOR[repo.language] ?? LANG_COLOR['Other']
  const openIssues = issues.filter(i => i.state === 'open').length
  const rootFiles = files.filter(f => !f.path.includes('/') || f.path.split('/').length === 1)
  const recentCommit = commits[0]

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5" dir="rtl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-white/40">
        <Link href="/admin/repos" className="hover:text-white transition-colors">المستودعات</Link>
        <span>/</span>
        <span className="text-white font-medium">{repo.name}</span>
      </div>

      {/* Header */}
      <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-[#0E0E18] border border-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#63A59F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-white">{repo.name}</h1>
                <span className={`text-xs px-2 py-0.5 rounded-full border ${repo.visibility === 'private' ? 'bg-amber-500/15 text-amber-400 border-amber-500/30' : repo.visibility === 'public' ? 'bg-green-500/15 text-green-400 border-green-500/30' : 'bg-blue-500/15 text-blue-400 border-blue-500/30'}`}>
                  {repo.visibility === 'private' ? 'خاص' : repo.visibility === 'internal' ? 'داخلي' : 'عام'}
                </span>
                {repo.isArchived && <span className="text-xs px-2 py-0.5 rounded-full border bg-white/5 text-white/40 border-white/10">مؤرشف</span>}
              </div>
              {repo.description && <p className="text-white/50 text-sm mt-1">{repo.description}</p>}
              {repo.topics.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {repo.topics.map(t => <span key={t} className="text-xs bg-[#63A59F]/10 text-[#63A59F] px-2 py-0.5 rounded-full">{t}</span>)}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm text-white/40 flex-shrink-0">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ backgroundColor: lcol }} />{repo.language}</span>
            <span>⭐ {repo.stars}</span>
            <span className="flex items-center gap-1">🌿 <code className="font-mono">{repo.defaultBranch}</code></span>
          </div>
        </div>
      </div>

      {/* Quick stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'الملفات',        value: files.length,         icon: '📄' },
          { label: 'Issues مفتوحة',  value: openIssues,           icon: '🔴' },
          { label: 'Commits',        value: commits.length,       icon: '🔀' },
          { label: 'آخر commit',      value: recentCommit ? relativeTime(recentCommit.date) : '—', icon: '🕐' },
        ].map(s => (
          <div key={s.label} className="bg-[#181824] border border-white/[0.08] rounded-xl p-3 flex items-center gap-3">
            <span className="text-xl">{s.icon}</span>
            <div><p className="text-white font-semibold text-sm">{s.value}</p><p className="text-white/40 text-xs">{s.label}</p></div>
          </div>
        ))}
      </div>

      {/* Nav tabs */}
      <div className="flex items-center gap-1 flex-wrap">
        <TabBtn active={tab === 'readme'}  onClick={() => setTab('readme')}>📖 README</TabBtn>
        <TabBtn active={tab === 'files'}   onClick={() => setTab('files')}   count={files.length}>📁 الملفات</TabBtn>
        <TabBtn active={tab === 'issues'}  onClick={() => setTab('issues')}  count={openIssues}>🔴 Issues</TabBtn>
        <TabBtn active={tab === 'commits'} onClick={() => setTab('commits')} count={commits.length}>🔀 Commits</TabBtn>
        <Link href={`/admin/repos/${id}/files`}  className="mr-auto px-4 py-2 bg-white/5 text-white/50 rounded-lg text-sm hover:text-white hover:bg-white/10 transition-colors">محرر الملفات →</Link>
        <Link href={`/admin/repos/${id}/issues`} className="px-4 py-2 bg-white/5 text-white/50 rounded-lg text-sm hover:text-white hover:bg-white/10 transition-colors">إدارة Issues →</Link>
        <Link href={`/admin/repos/${id}/commits`} className="px-4 py-2 bg-white/5 text-white/50 rounded-lg text-sm hover:text-white hover:bg-white/10 transition-colors">سجل Commits →</Link>
      </div>

      {/* Tab content */}
      {tab === 'readme' && (
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-6">
          {repo.readme ? (
            <div dangerouslySetInnerHTML={{ __html: renderMd(repo.readme) }} />
          ) : (
            <div className="text-center py-10 text-white/30">
              <p className="text-4xl mb-3">📖</p>
              <p>لا يوجد README — يمكنك إضافته من صفحة تعديل المستودع</p>
            </div>
          )}
        </div>
      )}

      {tab === 'files' && (
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden">
          {/* Latest commit bar */}
          {recentCommit && (
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08] bg-white/[0.02] text-sm">
              <div className="flex items-center gap-2 text-white/60 min-w-0">
                <span className="w-5 h-5 rounded-full bg-[#63A59F]/20 flex items-center justify-center text-xs text-[#63A59F] flex-shrink-0">
                  {recentCommit.author[0]?.toUpperCase() ?? '?'}
                </span>
                <span className="font-medium text-white/80 truncate">{recentCommit.message}</span>
              </div>
              <span className="text-white/30 text-xs flex-shrink-0 mr-3">{relativeTime(recentCommit.date)}</span>
            </div>
          )}
          {files.length === 0 ? (
            <div className="text-center py-10 text-white/30">
              <p className="text-4xl mb-3">📁</p>
              <p>لا توجد ملفات — أضف ملفات من <Link href={`/admin/repos/${id}/files`} className="text-[#63A59F] hover:underline">محرر الملفات</Link></p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {/* Show root dirs first then files */}
              {files
                .filter(f => !f.path.includes('/'))
                .sort((a, b) => a.type === 'directory' ? -1 : b.type === 'directory' ? 1 : a.path.localeCompare(b.path))
                .map(f => (
                  <div key={f.id} className="flex items-center justify-between px-4 py-2.5 hover:bg-white/[0.03] transition-colors">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-base">{f.type === 'directory' ? '📁' : '📄'}</span>
                      <span className="text-white/80 text-sm font-mono truncate">{f.path}</span>
                    </div>
                    <div className="flex items-center gap-4 text-white/30 text-xs ml-4">
                      <span className="truncate max-w-xs hidden md:block">{f.commitMessage}</span>
                      <span className="flex-shrink-0">{relativeTime(f.updatedAt)}</span>
                    </div>
                  </div>
                ))
              }
              {files.filter(f => f.path.includes('/')).length > 0 && (
                <div className="px-4 py-2 text-white/30 text-xs">
                  + {files.filter(f => f.path.includes('/')).length} ملف في مجلدات فرعية — <Link href={`/admin/repos/${id}/files`} className="text-[#63A59F] hover:underline">عرض الكل</Link>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'issues' && (
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden">
          {issues.length === 0 ? (
            <div className="text-center py-10 text-white/30">
              <p className="text-4xl mb-3">✅</p>
              <p>لا توجد issues — <Link href={`/admin/repos/${id}/issues`} className="text-[#63A59F] hover:underline">أنشئ أول issue</Link></p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {issues.slice(0, 8).map(i => (
                <div key={i.id} className="flex items-start gap-3 px-4 py-3">
                  <span className={`mt-0.5 text-sm flex-shrink-0 ${i.state === 'open' ? 'text-green-400' : 'text-purple-400'}`}>
                    {i.state === 'open' ? '🔴' : '🟣'}
                  </span>
                  <div className="min-w-0">
                    <p className="text-white/80 text-sm font-medium">#{i.number} {i.title}</p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      {i.labels.map(l => <span key={l} className="text-xs bg-[#63A59F]/10 text-[#63A59F] px-1.5 py-0.5 rounded-full">{l}</span>)}
                      <span className="text-white/30 text-xs">{relativeTime(i.createdAt)}</span>
                    </div>
                  </div>
                </div>
              ))}
              {issues.length > 8 && (
                <div className="px-4 py-2 text-center">
                  <Link href={`/admin/repos/${id}/issues`} className="text-[#63A59F] text-sm hover:underline">عرض كل {issues.length} issue</Link>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'commits' && (
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden">
          {commits.length === 0 ? (
            <div className="text-center py-10 text-white/30">
              <p className="text-4xl mb-3">🔀</p>
              <p>لا توجد commits — <Link href={`/admin/repos/${id}/commits`} className="text-[#63A59F] hover:underline">سجّل أول commit</Link></p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {commits.slice(0, 10).map(c => (
                <div key={c.id} className="flex items-center justify-between px-4 py-3 gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-[#63A59F]/10 flex items-center justify-center text-xs text-[#63A59F] flex-shrink-0 font-medium">
                      {c.author[0]?.toUpperCase() ?? '?'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-white/80 text-sm font-mono truncate">{c.message}</p>
                      <p className="text-white/30 text-xs">{c.author} · {relativeTime(c.date)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs flex-shrink-0">
                    <span className="text-green-400">+{c.additions}</span>
                    <span className="text-red-400">-{c.deletions}</span>
                    <code className="text-white/30 font-mono">{c.id.slice(0, 7)}</code>
                  </div>
                </div>
              ))}
              {commits.length > 10 && (
                <div className="px-4 py-2 text-center">
                  <Link href={`/admin/repos/${id}/commits`} className="text-[#63A59F] text-sm hover:underline">عرض كل {commits.length} commit</Link>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
