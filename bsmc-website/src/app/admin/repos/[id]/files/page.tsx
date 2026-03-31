'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import type { Repo } from '../../page'

/* ── Types ─────────────────────────────────────────────── */
interface RepoFile {
  id: string; repoId: string; path: string; type: 'file' | 'directory'
  content: string; size: number; language: string; updatedAt: string; commitMessage: string
}
interface RepoCommit {
  id: string; repoId: string; message: string; author: string
  date: string; filesChanged: number; additions: number; deletions: number
}

/* ── Helpers ─────────────────────────────────────────────── */
function uid() { return crypto.randomUUID() }
function now() { return new Date().toISOString() }
function shortId() { return Math.random().toString(36).slice(2, 9) }
const API = (s: string) => `/api/admin/data?section=${s}`

const LANG_BY_EXT: Record<string, string> = {
  ts: 'typescript', tsx: 'tsx', js: 'javascript', jsx: 'jsx',
  py: 'python', rs: 'rust', go: 'go', php: 'php',
  java: 'java', cs: 'csharp', css: 'css', html: 'html',
  json: 'json', md: 'markdown', yaml: 'yaml', yml: 'yaml',
  sh: 'shell', bash: 'shell', txt: 'text', env: 'text',
  toml: 'toml', xml: 'xml', sql: 'sql',
}

function getLanguage(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase() ?? ''
  return LANG_BY_EXT[ext] ?? 'text'
}

function humanSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/* Build a tree from flat file list */
interface TreeNode { name: string; path: string; type: 'file' | 'directory'; file?: RepoFile; children: TreeNode[] }

function buildTree(files: RepoFile[]): TreeNode[] {
  const root: TreeNode[] = []
  const map = new Map<string, TreeNode>()

  function getOrCreate(path: string, type: 'file' | 'directory', file?: RepoFile): TreeNode {
    if (map.has(path)) return map.get(path)!
    const parts = path.split('/')
    const name = parts[parts.length - 1]
    const node: TreeNode = { name, path, type, file, children: [] }
    map.set(path, node)
    if (parts.length === 1) { root.push(node) }
    else {
      const parentPath = parts.slice(0, -1).join('/')
      const parent = getOrCreate(parentPath, 'directory')
      parent.children.push(node)
    }
    return node
  }

  files.forEach(f => getOrCreate(f.path, f.type, f))
  function sort(nodes: TreeNode[]) {
    nodes.sort((a, b) => { if (a.type !== b.type) return a.type === 'directory' ? -1 : 1; return a.name.localeCompare(b.name) })
    nodes.forEach(n => sort(n.children))
  }
  sort(root)
  return root
}

const inputCls = 'w-full bg-[#0E0E18] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#63A59F] transition-colors'

/* ── Tree Node Component ─────────────────────────────────── */
function TreeItem({ node, depth, selected, onSelect }: { node: TreeNode; depth: number; selected: string; onSelect: (n: TreeNode) => void }) {
  const [open, setOpen] = useState(depth === 0)
  const isDir = node.type === 'directory'
  const isSelected = selected === node.path

  return (
    <div>
      <button
        onClick={() => { if (isDir) setOpen(o => !o); else onSelect(node) }}
        className={`w-full flex items-center gap-1.5 px-2 py-1 rounded-md text-left text-sm transition-colors ${isSelected ? 'bg-[#63A59F]/15 text-[#63A59F]' : 'text-white/60 hover:text-white hover:bg-white/[0.05]'}`}
        style={{ paddingRight: `${8 + depth * 16}px` }}
      >
        <span className="text-xs flex-shrink-0">{isDir ? (open ? '▼' : '▶') : '·'}</span>
        <span className="mr-1">{isDir ? '📁' : getFileIcon(node.name)}</span>
        <span className="truncate font-mono">{node.name}</span>
      </button>
      {isDir && open && node.children.map(c => (
        <TreeItem key={c.path} node={c} depth={depth + 1} selected={selected} onSelect={onSelect} />
      ))}
    </div>
  )
}

function getFileIcon(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  const icons: Record<string, string> = {
    ts: '📘', tsx: '⚛️', js: '📙', jsx: '⚛️', py: '🐍', rs: '🦀', go: '🐹',
    json: '{}', md: '📖', css: '🎨', html: '🌐', sh: '⚙️', env: '🔒', sql: '🗄️',
    yaml: '⚙️', yml: '⚙️', txt: '📄', php: '🐘', java: '☕',
  }
  return icons[ext] ?? '📄'
}

/* ── Modal ─────────────────────────────────────────────── */
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#181824] border border-white/10 rounded-2xl w-full max-w-lg">
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <h2 className="text-white font-semibold text-sm">{title}</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white text-xl leading-none">&times;</button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  )
}

/* ── Main ──────────────────────────────────────────────── */
export default function FilesPage() {
  const { id } = useParams<{ id: string }>()
  const [repo, setRepo] = useState<Repo | null>(null)
  const [allFiles, setAllFiles] = useState<RepoFile[]>([])
  const [allCommits, setAllCommits] = useState<RepoCommit[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<TreeNode | null>(null)
  const [editContent, setEditContent] = useState('')
  const [isDirty, setIsDirty] = useState(false)
  const [commitMsg, setCommitMsg] = useState('')
  const [commitAuthor, setCommitAuthor] = useState('Admin')
  const [saving, setSaving] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [newPath, setNewPath] = useState('')
  const [newType, setNewType] = useState<'file' | 'directory'>('file')

  async function load() {
    setLoading(true)
    try {
      const [rRes, fRes, cRes] = await Promise.all([fetch(API('repos')), fetch(API('repo_files')), fetch(API('repo_commits'))])
      const [repos, files, commits] = await Promise.all([rRes.json(), fRes.json(), cRes.json()])
      const r = (repos as Repo[]).find(x => x.id === id) ?? null
      const myFiles = (files as RepoFile[]).filter(f => f.repoId === id)
      setRepo(r)
      setAllFiles(myFiles)
      setAllCommits((commits as RepoCommit[]).filter(c => c.repoId === id))
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [id])

  const tree = useMemo(() => buildTree(allFiles), [allFiles])

  function selectNode(node: TreeNode) {
    if (node.type !== 'file') return
    if (isDirty && !confirm('لديك تغييرات غير محفوظة، هل تريد التبديل؟')) return
    setSelected(node)
    setEditContent(node.file?.content ?? '')
    setIsDirty(false)
    setCommitMsg('')
  }

  async function saveFile() {
    if (!selected || !commitMsg.trim()) return alert('أدخل رسالة commit أولاً')
    setSaving(true)
    try {
      const now_ts = now()
      const additions = editContent.split('\n').length
      const deletions = (selected.file?.content ?? '').split('\n').length
      const updatedFile: RepoFile = {
        ...(selected.file as RepoFile),
        content: editContent,
        size: new Blob([editContent]).size,
        updatedAt: now_ts,
        commitMessage: commitMsg,
      }
      const newFiles = allFiles.map(f => f.id === updatedFile.id ? updatedFile : f)

      // Create commit
      const commit: RepoCommit = {
        id: shortId(), repoId: id, message: commitMsg, author: commitAuthor,
        date: now_ts, filesChanged: 1, additions, deletions,
      }
      const newCommits = [commit, ...allCommits]

      // Update repo updatedAt
      const allRepos: Repo[] = await fetch(API('repos')).then(r => r.json())
      const updatedRepos = allRepos.map(r => r.id === id ? { ...r, updatedAt: now_ts } : r)

      await Promise.all([
        fetch(API('repo_files'),  { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newFiles) }),
        fetch(API('repo_commits'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newCommits) }),
        fetch(API('repos'),       { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatedRepos) }),
      ])
      setAllFiles(newFiles)
      setAllCommits(newCommits)
      setSelected({ ...selected, file: updatedFile })
      setIsDirty(false)
      setCommitMsg('')
    } finally { setSaving(false) }
  }

  async function createNew() {
    if (!newPath.trim()) return
    const path = newPath.trim().replace(/^\//, '')
    if (allFiles.some(f => f.path === path)) return alert('هذا المسار موجود بالفعل')
    const now_ts = now()
    const newFile: RepoFile = {
      id: uid(), repoId: id, path, type: newType,
      content: '', size: 0, language: getLanguage(path),
      updatedAt: now_ts, commitMessage: 'initial commit',
    }
    const newFiles = [...allFiles, newFile]
    await fetch(API('repo_files'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newFiles) })
    setAllFiles(newFiles)
    setShowNew(false)
    setNewPath('')
  }

  async function deleteFile(fileId: string) {
    if (!confirm('حذف هذا الملف نهائياً؟')) return
    const newFiles = allFiles.filter(f => f.id !== fileId)
    await fetch(API('repo_files'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newFiles) })
    setAllFiles(newFiles)
    if (selected?.file?.id === fileId) { setSelected(null); setEditContent(''); setIsDirty(false) }
  }

  const lineCount = editContent.split('\n').length

  if (loading) return <div className="p-8 text-center text-white/30">جاري التحميل...</div>
  if (!repo) return <div className="p-8 text-center text-white/30">المستودع غير موجود</div>

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col" dir="rtl">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08] flex-shrink-0">
        <div className="flex items-center gap-2 text-sm text-white/40">
          <Link href="/admin/repos" className="hover:text-white transition-colors">المستودعات</Link>
          <span>/</span>
          <Link href={`/admin/repos/${id}`} className="hover:text-white text-[#63A59F] transition-colors">{repo.name}</Link>
          <span>/</span>
          <span className="text-white">الملفات</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-white/30 text-xs">{allFiles.length} ملف</span>
          <button onClick={() => setShowNew(true)} className="px-3 py-1.5 bg-[#63A59F] text-[#0E0E18] rounded-lg text-xs font-semibold hover:bg-[#7ab8b3] transition-colors">
            + ملف / مجلد
          </button>
        </div>
      </div>

      {/* Main split view */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar tree */}
        <div className="w-64 flex-shrink-0 border-l border-white/[0.08] overflow-y-auto bg-[#0E0E18] p-2">
          {tree.length === 0 ? (
            <div className="text-center py-8 text-white/20 text-xs">لا توجد ملفات بعد</div>
          ) : (
            tree.map(n => <TreeItem key={n.path} node={n} depth={0} selected={selected?.path ?? ''} onSelect={selectNode} />)
          )}
        </div>

        {/* Editor panel */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {selected ? (
            <>
              {/* File header */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.08] bg-[#181824] flex-shrink-0">
                <div className="flex items-center gap-2">
                  <span className="text-base">{getFileIcon(selected.name)}</span>
                  <code className="text-white/80 text-sm font-mono">{selected.path}</code>
                  {isDirty && <span className="w-2 h-2 bg-amber-400 rounded-full flex-shrink-0" title="تغييرات غير محفوظة" />}
                </div>
                <div className="flex items-center gap-3 text-white/30 text-xs">
                  <span>{lineCount} سطر</span>
                  <span>{humanSize(new Blob([editContent]).size)}</span>
                  <span>{getLanguage(selected.name)}</span>
                  <button onClick={() => deleteFile(selected.file!.id)} className="text-red-400 hover:text-red-300 transition-colors text-xs">حذف</button>
                </div>
              </div>

              {/* Code editor */}
              <div className="flex flex-1 overflow-hidden">
                {/* Line numbers */}
                <div className="bg-[#0E0E18] border-l border-white/[0.05] w-12 overflow-y-hidden flex-shrink-0 select-none">
                  <div className="p-2 pt-3 text-right">
                    {Array.from({ length: lineCount }).map((_, i) => (
                      <div key={i} className="text-white/20 text-xs font-mono leading-[1.6rem] h-[1.6rem]">{i + 1}</div>
                    ))}
                  </div>
                </div>
                <textarea
                  className="flex-1 bg-[#0A0A12] text-[#e6edf3] font-mono text-sm p-3 resize-none focus:outline-none leading-[1.6rem] overflow-auto"
                  value={editContent}
                  onChange={e => { setEditContent(e.target.value); setIsDirty(true) }}
                  spellCheck={false}
                  dir="ltr"
                />
              </div>

              {/* Commit bar */}
              {isDirty && (
                <div className="flex items-center gap-2 px-4 py-3 border-t border-white/[0.08] bg-[#181824] flex-shrink-0">
                  <input
                    className="flex-1 bg-[#0E0E18] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#63A59F] transition-colors"
                    placeholder="رسالة الـ commit..."
                    value={commitMsg}
                    onChange={e => setCommitMsg(e.target.value)}
                    dir="rtl"
                  />
                  <input
                    className="w-28 bg-[#0E0E18] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#63A59F] transition-colors"
                    placeholder="الكاتب"
                    value={commitAuthor}
                    onChange={e => setCommitAuthor(e.target.value)}
                    dir="rtl"
                  />
                  <button disabled={saving || !commitMsg.trim()} onClick={saveFile}
                    className="px-4 py-2 bg-[#63A59F] text-[#0E0E18] rounded-lg text-sm font-semibold hover:bg-[#7ab8b3] transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap">
                    {saving ? 'جاري الحفظ...' : '💾 Commit'}
                  </button>
                  <button onClick={() => { setEditContent(selected.file?.content ?? ''); setIsDirty(false) }}
                    className="px-3 py-2 bg-white/5 text-white/50 rounded-lg text-sm hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap">
                    تراجع
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-white/20">
              <div className="text-center">
                <p className="text-5xl mb-3">📝</p>
                <p className="text-sm">اختر ملفاً من الشجرة للبدء في التعديل</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* New file modal */}
      {showNew && (
        <Modal title="إنشاء ملف / مجلد جديد" onClose={() => { setShowNew(false); setNewPath('') }}>
          <div className="space-y-4">
            <div>
              <label className="text-white/60 text-xs block mb-1">النوع</label>
              <div className="flex gap-2">
                {(['file', 'directory'] as const).map(t => (
                  <button key={t} onClick={() => setNewType(t)}
                    className={`flex-1 py-2 rounded-lg text-sm transition-colors ${newType === t ? 'bg-[#63A59F]/20 text-[#63A59F] border border-[#63A59F]/30' : 'bg-white/5 text-white/50 border border-white/10 hover:text-white'}`}>
                    {t === 'file' ? '📄 ملف' : '📁 مجلد'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-white/60 text-xs block mb-1">المسار</label>
              <input className={inputCls} placeholder={newType === 'file' ? 'src/components/Button.tsx' : 'src/components'} value={newPath} onChange={e => setNewPath(e.target.value)} dir="ltr" />
              <p className="text-white/30 text-xs mt-1">استخدم / للمجلدات الفرعية</p>
            </div>
            <div className="flex gap-3">
              <button onClick={createNew} className="flex-1 py-2 bg-[#63A59F] text-[#0E0E18] rounded-lg text-sm font-semibold hover:bg-[#7ab8b3] transition-colors">إنشاء</button>
              <button onClick={() => { setShowNew(false); setNewPath('') }} className="px-5 py-2 bg-white/5 text-white/50 rounded-lg text-sm hover:text-white hover:bg-white/10 transition-colors">إلغاء</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
