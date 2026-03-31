'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

type Task = {
  id: string
  title: string
  description: string
  assignedTo: string
  assignedToName: string
  createdBy: string
  dueDate: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'todo' | 'inprogress' | 'done'
  relatedDoc: string
  createdAt: string
}

type User = { id: string; username: string; fullName?: string; role: string }

const PRIORITY = {
  low:    { label: 'منخفضة', color: 'text-white/40',   bg: 'bg-white/5 border-white/10' },
  medium: { label: 'متوسطة', color: 'text-blue-400',   bg: 'bg-blue-500/10 border-blue-500/20' },
  high:   { label: 'عالية',  color: 'text-amber-400',  bg: 'bg-amber-500/10 border-amber-500/20' },
  urgent: { label: 'عاجلة',  color: 'text-red-400',    bg: 'bg-red-500/10 border-red-500/20' },
}

const COLUMNS: { id: Task['status']; label: string; icon: string; color: string }[] = [
  { id: 'todo',       label: 'جديدة',         icon: '📋', color: 'border-white/10' },
  { id: 'inprogress', label: 'قيد التنفيذ',   icon: '⚡', color: 'border-blue-500/30' },
  { id: 'done',       label: 'مكتملة',        icon: '✅', color: 'border-emerald-500/30' },
]

const emptyForm = (): Omit<Task, 'id' | 'createdAt' | 'createdBy'> => ({
  title: '', description: '', assignedTo: '', assignedToName: '',
  dueDate: '', priority: 'medium', status: 'todo', relatedDoc: '',
})

function formatDate(d: string) {
  if (!d) return ''
  const dt = new Date(d)
  const now = new Date()
  const diff = Math.floor((dt.getTime() - now.getTime()) / 86400000)
  if (diff < 0) return <span className="text-red-400">⚠ متأخرة {Math.abs(diff)} يوم</span>
  if (diff === 0) return <span className="text-amber-400">اليوم</span>
  if (diff <= 3) return <span className="text-amber-400">خلال {diff} أيام</span>
  return <span className="text-white/35">{d}</span>
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editTask, setEditTask] = useState<Task | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [saving, setSaving] = useState(false)
  const [filterUser, setFilterUser] = useState('all')
  const [currentUser, setCurrentUser] = useState('')

  const load = useCallback(async () => {
    try {
      const [tRes, uRes, meRes] = await Promise.all([
        fetch('/api/admin/data?section=tasks'),
        fetch('/api/admin/data?section=users'),
        fetch('/api/admin/auth/me').catch(() => null),
      ])
      if (tRes.ok) setTasks(await tRes.json())
      if (uRes.ok) {
        const u: User[] = await uRes.json()
        setUsers(u)
      }
      if (meRes?.ok) {
        const me = await meRes.json()
        setCurrentUser(me?.username ?? '')
      }
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const save = async (list: Task[]) => {
    await fetch('/api/admin/data?section=tasks', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(list),
    })
  }

  const openAdd = (status: Task['status'] = 'todo') => {
    setForm({ ...emptyForm(), status })
    setEditTask(null); setShowModal(true)
  }

  const openEdit = (t: Task) => {
    setForm({ title: t.title, description: t.description, assignedTo: t.assignedTo, assignedToName: t.assignedToName, dueDate: t.dueDate, priority: t.priority, status: t.status, relatedDoc: t.relatedDoc })
    setEditTask(t); setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    // Sync assignedToName from users list
    const u = users.find(u => u.username === form.assignedTo)
    const enriched = { ...form, assignedToName: u?.fullName ?? u?.username ?? form.assignedTo }
    let updated: Task[]
    if (editTask) {
      updated = tasks.map(t => t.id === editTask.id ? { ...t, ...enriched } : t)
    } else {
      updated = [...tasks, { ...enriched, id: Date.now().toString(), createdBy: currentUser, createdAt: new Date().toISOString() }]
    }
    await save(updated); setTasks(updated); setSaving(false); setShowModal(false)
  }

  const moveTask = async (id: string, newStatus: Task['status']) => {
    const updated = tasks.map(t => t.id === id ? { ...t, status: newStatus } : t)
    setTasks(updated)
    await save(updated)
  }

  const deleteTask = async (id: string) => {
    if (!confirm('حذف هذه المهمة؟')) return
    const updated = tasks.filter(t => t.id !== id)
    await save(updated); setTasks(updated)
  }

  const visible = filterUser === 'all' ? tasks : tasks.filter(t => t.assignedTo === filterUser)

  // Stats
  const myTasks = tasks.filter(t => t.assignedTo === currentUser)
  const urgentCount = tasks.filter(t => t.priority === 'urgent' && t.status !== 'done').length
  const overdueCount = tasks.filter(t => t.status !== 'done' && t.dueDate && new Date(t.dueDate) < new Date()).length

  return (
    <div dir="rtl" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">لوحة المهام</h1>
          <p className="text-white/40 text-sm mt-0.5">تكليف ومتابعة مهام الفريق</p>
        </div>
        <button onClick={() => openAdd()} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">
          + مهمة جديدة
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#181824] border border-white/[0.08] rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">إجمالي المهام</p>
          <p className="text-white font-bold text-2xl">{tasks.length}</p>
        </div>
        <div className="bg-[#181824] border border-blue-500/15 rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">قيد التنفيذ</p>
          <p className="text-blue-400 font-bold text-2xl">{tasks.filter(t => t.status === 'inprogress').length}</p>
        </div>
        <div className="bg-[#181824] border border-red-500/15 rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">عاجلة / متأخرة</p>
          <p className="text-red-400 font-bold text-2xl">{urgentCount + overdueCount}</p>
        </div>
        <div className="bg-[#181824] border border-emerald-500/15 rounded-xl p-4">
          <p className="text-white/40 text-xs mb-1">مهامي</p>
          <p className="text-emerald-400 font-bold text-2xl">{myTasks.filter(t => t.status !== 'done').length}</p>
        </div>
      </div>

      {/* Filter by user */}
      <div className="flex gap-2 flex-wrap items-center">
        <span className="text-white/30 text-xs">تصفية:</span>
        <button onClick={() => setFilterUser('all')}
          className={cn('px-3 py-1 rounded-lg text-xs transition-all', filterUser === 'all' ? 'bg-[#63A59F] text-black font-semibold' : 'bg-white/5 text-white/50 hover:text-white border border-white/10')}>
          الكل
        </button>
        {users.map(u => (
          <button key={u.username} onClick={() => setFilterUser(u.username)}
            className={cn('px-3 py-1 rounded-lg text-xs transition-all', filterUser === u.username ? 'bg-[#63A59F] text-black font-semibold' : 'bg-white/5 text-white/50 hover:text-white border border-white/10')}>
            {u.fullName ?? u.username}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : (
        /* Kanban Board */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COLUMNS.map(col => {
            const colTasks = visible.filter(t => t.status === col.id)
            return (
              <div key={col.id} className={cn('bg-[#111119] border rounded-2xl p-4 min-h-64', col.color)}>
                {/* Column header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{col.icon}</span>
                    <span className="text-white font-semibold text-sm">{col.label}</span>
                    <span className="bg-white/10 text-white/50 text-xs px-2 py-0.5 rounded-full">{colTasks.length}</span>
                  </div>
                  <button onClick={() => openAdd(col.id)}
                    className="text-white/20 hover:text-white/60 text-xl leading-none transition-colors">+</button>
                </div>

                {/* Task cards */}
                <div className="space-y-2.5">
                  {colTasks.map(task => {
                    const p = PRIORITY[task.priority]
                    return (
                      <div key={task.id} className="bg-[#181824] border border-white/[0.08] rounded-xl p-3.5 hover:border-white/15 transition-all group">
                        {/* Priority + actions */}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <span className={cn('text-xs border px-2 py-0.5 rounded-full', p.bg, p.color)}>{p.label}</span>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => openEdit(task)} className="text-white/30 hover:text-[#63A59F] text-xs px-1.5 py-0.5">✏</button>
                            <button onClick={() => deleteTask(task.id)} className="text-white/30 hover:text-red-400 text-xs px-1.5 py-0.5">✕</button>
                          </div>
                        </div>

                        {/* Title */}
                        <p className="text-white text-sm font-medium mb-1 leading-snug">{task.title}</p>
                        {task.description && <p className="text-white/35 text-xs mb-2 line-clamp-2">{task.description}</p>}

                        {/* Assigned + Due */}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-1.5">
                            <div className="w-5 h-5 rounded-full bg-[#63A59F]/20 flex items-center justify-center text-[10px] text-[#63A59F] font-bold">
                              {(task.assignedToName || task.assignedTo).charAt(0).toUpperCase()}
                            </div>
                            <span className="text-white/40 text-xs">{task.assignedToName || task.assignedTo || 'غير محدد'}</span>
                          </div>
                          {task.dueDate && <span className="text-xs">{formatDate(task.dueDate)}</span>}
                        </div>

                        {/* Related doc */}
                        {task.relatedDoc && (
                          <p className="text-white/20 text-xs mt-1.5 font-mono">{task.relatedDoc}</p>
                        )}

                        {/* Move buttons */}
                        <div className="flex gap-1 mt-3 pt-2.5 border-t border-white/[0.06]">
                          {COLUMNS.filter(c => c.id !== col.id).map(c => (
                            <button key={c.id} onClick={() => moveTask(task.id, c.id)}
                              className="flex-1 text-white/25 hover:text-white/60 text-xs py-1 rounded-lg hover:bg-white/5 transition-all text-center">
                              → {c.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                  {colTasks.length === 0 && (
                    <div className="text-center py-8 text-white/15 text-xs">لا توجد مهام</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl p-6 w-full max-w-lg shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-bold">{editTask ? 'تعديل المهمة' : 'مهمة جديدة'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl leading-none">×</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-white/40 text-xs mb-1">العنوان *</label>
                <input type="text" required value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 transition-colors" />
              </div>

              <div>
                <label className="block text-white/40 text-xs mb-1">الوصف</label>
                <textarea rows={3} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 resize-none transition-colors" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/40 text-xs mb-1">تكليف إلى</label>
                  <select value={form.assignedTo} onChange={e => setForm(p => ({ ...p, assignedTo: e.target.value }))}
                    className="w-full bg-[#111119] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50">
                    <option value="">— اختر موظفاً —</option>
                    {users.map(u => (
                      <option key={u.username} value={u.username}>{u.fullName ?? u.username}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-white/40 text-xs mb-1">تاريخ الاستحقاق</label>
                  <input type="date" value={form.dueDate} onChange={e => setForm(p => ({ ...p, dueDate: e.target.value }))}
                    className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 transition-colors" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/40 text-xs mb-1">الأولوية</label>
                  <select value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value as Task['priority'] }))}
                    className="w-full bg-[#111119] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50">
                    {Object.entries(PRIORITY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-white/40 text-xs mb-1">الحالة</label>
                  <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value as Task['status'] }))}
                    className="w-full bg-[#111119] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50">
                    {COLUMNS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-white/40 text-xs mb-1">مستند مرتبط (اختياري)</label>
                <input type="text" placeholder="مثال: INV-2026-001 أو QUO-2026-003" value={form.relatedDoc}
                  onChange={e => setForm(p => ({ ...p, relatedDoc: e.target.value }))}
                  className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 font-mono transition-colors" />
              </div>

              <div className="flex gap-3 pt-1">
                <button type="submit" disabled={saving}
                  className="flex-1 bg-[#63A59F] text-black font-bold py-3 rounded-xl hover:bg-[#7ABFB9] disabled:opacity-50 transition-colors">
                  {saving ? '...' : editTask ? 'حفظ التغييرات' : 'إنشاء المهمة'}
                </button>
                <button type="button" onClick={() => setShowModal(false)}
                  className="px-6 bg-white/5 border border-white/10 text-white/60 hover:text-white rounded-xl text-sm">
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
