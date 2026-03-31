'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

type Client = {
  id: string
  name: string
  company: string
  phone: string
  email: string
  city: string
  type: 'شركة' | 'فرد'
  status: 'prospect' | 'active' | 'inactive'
  notes: string
  portalToken?: string
  createdAt: string
}

type Task = {
  id: string
  clientId: string
  title: string
  dueDate: string
  done: boolean
  createdAt: string
}

const STATUS_MAP = {
  prospect: { label: 'مرتقب', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
  active:   { label: 'نشط',   color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  inactive: { label: 'غير نشط', color: 'text-white/30', bg: 'bg-white/5 border-white/10' },
}

const empty = (): Omit<Client, 'id' | 'createdAt'> => ({
  name: '', company: '', phone: '', email: '', city: '', type: 'شركة', status: 'prospect', notes: ''
})

const fmtDate = (iso: string) => {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' })
}
const isPastDue = (dueDate: string) => dueDate && new Date(dueDate) < new Date()

export default function CRMClientsPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [showModal, setShowModal] = useState(false)
  const [editClient, setEditClient] = useState<Client | null>(null)
  const [form, setForm] = useState(empty())
  const [saving, setSaving] = useState(false)

  // Task panel
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDue, setTaskDue] = useState('')
  const [savingTask, setSavingTask] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [clientsRes, tasksRes] = await Promise.all([
        fetch('/api/admin/data?section=crm_clients'),
        fetch('/api/admin/data?section=crm_tasks'),
      ])
      if (clientsRes.ok) setClients(await clientsRes.json())
      if (tasksRes.ok) setTasks(await tasksRes.json())
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const saveClients = async (list: Client[]) => {
    await fetch('/api/admin/data?section=crm_clients', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(list),
    })
  }
  const saveTasks = async (list: Task[]) => {
    await fetch('/api/admin/data?section=crm_tasks', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(list),
    })
  }

  const generatePortalLink = async (c: Client) => {
    let token = c.portalToken
    if (!token) {
      token = crypto.randomUUID()
      const updated = clients.map(cl => cl.id === c.id ? { ...cl, portalToken: token } : cl)
      await saveClients(updated); setClients(updated)
    }
    const url = `${window.location.origin}/client/${token}`
    await navigator.clipboard.writeText(url).catch(() => null)
    setCopiedId(c.id)
    setTimeout(() => setCopiedId(null), 2500)
  }

  const openAdd = () => { setForm(empty()); setEditClient(null); setShowModal(true) }
  const openEdit = (c: Client) => {
    setForm({ name: c.name, company: c.company, phone: c.phone, email: c.email, city: c.city, type: c.type, status: c.status, notes: c.notes })
    setEditClient(c); setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let updated: Client[]
    if (editClient) {
      updated = clients.map(c => c.id === editClient.id ? { ...c, ...form } : c)
    } else {
      updated = [...clients, { ...form, id: Date.now().toString(), createdAt: new Date().toISOString() }]
    }
    await saveClients(updated); setClients(updated); setSaving(false); setShowModal(false)
  }

  const deleteClient = async (id: string) => {
    if (!confirm('حذف هذا العميل؟')) return
    const updated = clients.filter(c => c.id !== id)
    await saveClients(updated); setClients(updated)
    if (selectedClient?.id === id) setSelectedClient(null)
  }

  const addTask = async () => {
    if (!selectedClient || !taskTitle.trim()) return
    setSavingTask(true)
    const task: Task = {
      id: Date.now().toString(), clientId: selectedClient.id,
      title: taskTitle.trim(), dueDate: taskDue, done: false,
      createdAt: new Date().toISOString(),
    }
    const updated = [...tasks, task]
    await saveTasks(updated); setTasks(updated)
    setTaskTitle(''); setTaskDue(''); setSavingTask(false)
  }

  const toggleTask = async (id: string) => {
    const updated = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t)
    await saveTasks(updated); setTasks(updated)
  }

  const deleteTask = async (id: string) => {
    const updated = tasks.filter(t => t.id !== id)
    await saveTasks(updated); setTasks(updated)
  }

  const filtered = clients.filter(c => {
    const matchSearch = !search || c.name.includes(search) || c.company.includes(search) || c.phone.includes(search) || c.email.includes(search)
    const matchStatus = filterStatus === 'all' || c.status === filterStatus
    return matchSearch && matchStatus
  })

  const stats = {
    total: clients.length,
    active: clients.filter(c => c.status === 'active').length,
    prospect: clients.filter(c => c.status === 'prospect').length,
  }

  const clientTasks = selectedClient
    ? tasks.filter(t => t.clientId === selectedClient.id).sort((a, b) => {
        if (a.done !== b.done) return a.done ? 1 : -1
        return a.dueDate.localeCompare(b.dueDate) || b.createdAt.localeCompare(a.createdAt)
      })
    : []
  const pendingCount = (clientId: string) => tasks.filter(t => t.clientId === clientId && !t.done).length

  return (
    <div dir="rtl" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">قاعدة العملاء</h1>
          <p className="text-white/40 text-sm mt-0.5">إدارة بيانات العملاء والمرتقبين</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">
          + عميل جديد
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'إجمالي العملاء', value: stats.total },
          { label: 'النشطون', value: stats.active },
          { label: 'المرتقبون', value: stats.prospect },
        ].map(s => (
          <div key={s.label} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-white">{s.value}</p>
            <p className="text-white/40 text-xs mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input
          type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="بحث بالاسم أو الشركة أو الهاتف..."
          className="flex-1 min-w-48 bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/25 transition-colors"
        />
        <div className="flex gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
          {[['all', 'الكل'], ['active', 'نشط'], ['prospect', 'مرتقب'], ['inactive', 'غير نشط']].map(([v, l]) => (
            <button key={v} onClick={() => setFilterStatus(v)}
              className={cn('px-3 py-1.5 rounded-lg text-sm transition-all', filterStatus === v ? 'bg-[#63A59F] text-black font-semibold' : 'text-white/50 hover:text-white')}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Table + Task Panel */}
      <div className="flex gap-4">
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="text-center py-16 text-white/30">جار التحميل...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-white/30">
              <p className="text-4xl mb-3">👥</p>
              <p>{search || filterStatus !== 'all' ? 'لا توجد نتائج' : 'لا يوجد عملاء بعد'}</p>
            </div>
          ) : (
            <div className="bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.06]">
                      {['الاسم والشركة', 'التواصل', 'المدينة', 'النوع', 'الحالة', 'مهام', '', ''].map(h => (
                        <th key={h} className="px-4 py-3 text-right text-white/40 text-xs font-mono font-medium">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(c => {
                      const s = STATUS_MAP[c.status]
                      const pending = pendingCount(c.id)
                      const isSelected = selectedClient?.id === c.id
                      return (
                        <tr key={c.id} className={cn('border-b border-white/[0.04] transition-colors cursor-pointer', isSelected ? 'bg-[#63A59F]/5' : 'hover:bg-white/[0.03]')}
                          onClick={() => setSelectedClient(isSelected ? null : c)}>
                          <td className="px-4 py-3">
                            <p className={cn('font-medium', isSelected ? 'text-[#63A59F]' : 'text-white')}>{c.name}</p>
                            {c.company && <p className="text-white/40 text-xs">{c.company}</p>}
                          </td>
                          <td className="px-4 py-3">
                            {c.phone && <p className="text-white/60 font-mono text-xs">{c.phone}</p>}
                            {c.email && <p className="text-white/40 text-xs">{c.email}</p>}
                          </td>
                          <td className="px-4 py-3 text-white/50 text-xs">{c.city}</td>
                          <td className="px-4 py-3">
                            <span className="text-white/50 text-xs bg-white/5 border border-white/10 px-2 py-0.5 rounded-full">{c.type}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={cn('text-xs border px-2.5 py-1 rounded-full font-medium', s.bg, s.color)}>{s.label}</span>
                          </td>
                          <td className="px-4 py-3">
                            {pending > 0 && (
                              <span className="text-xs bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full">
                                {pending} مهمة
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                            <div className="flex items-center gap-2 justify-end">
                              <button
                                onClick={() => generatePortalLink(c)}
                                title={c.portalToken ? 'نسخ رابط البوابة' : 'إنشاء رابط البوابة'}
                                className={`text-xs border px-3 py-1 rounded-lg transition-all ${
                                  copiedId === c.id
                                    ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/5'
                                    : c.portalToken
                                    ? 'text-[#63A59F] border-[#63A59F]/30 hover:bg-[#63A59F]/10'
                                    : 'text-white/30 border-white/10 hover:text-[#63A59F] hover:border-[#63A59F]/30'
                                }`}>
                                {copiedId === c.id ? '✓ نُسخ' : c.portalToken ? '🔗 رابط' : '🔗 إنشاء'}
                              </button>
                              <button onClick={() => openEdit(c)} className="text-white/40 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-3 py-1 rounded-lg transition-all">تعديل</button>
                              <button onClick={() => deleteClient(c.id)} className="text-white/30 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-3 py-1 rounded-lg transition-all">حذف</button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Task Panel */}
        {selectedClient && (
          <div className="w-80 shrink-0 flex flex-col bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden self-start sticky top-4">
            <div className="px-4 py-3 border-b border-white/[0.06] flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-white text-sm font-semibold truncate">{selectedClient.name}</p>
                <p className="text-white/40 text-xs mt-0.5">{selectedClient.company || selectedClient.type}</p>
              </div>
              <button onClick={() => setSelectedClient(null)} className="text-white/30 hover:text-white text-lg leading-none mt-0.5 shrink-0 transition-colors">×</button>
            </div>

            {/* Add task */}
            <div className="px-4 py-3 border-b border-white/[0.06] space-y-2">
              <p className="text-white/40 text-xs font-semibold">📋 إضافة مهمة / تذكير</p>
              <input value={taskTitle} onChange={e => setTaskTitle(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') addTask() }}
                placeholder="عنوان المهمة..."
                className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-[#63A59F]/50 placeholder-white/20 transition-colors"
              />
              <div className="flex gap-2">
                <input type="date" value={taskDue} onChange={e => setTaskDue(e.target.value)}
                  className="flex-1 bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-[#63A59F]/50 transition-colors"
                />
                <button onClick={addTask} disabled={!taskTitle.trim() || savingTask}
                  className="px-3 py-2 bg-[#63A59F] text-black text-xs font-bold rounded-xl hover:bg-[#7ABFB9] disabled:opacity-40 transition-colors shrink-0">
                  {savingTask ? '...' : 'إضافة'}
                </button>
              </div>
            </div>

            {/* Task list */}
            <div className="overflow-y-auto px-4 py-3 space-y-2 max-h-[420px]">
              {clientTasks.length === 0 ? (
                <p className="text-white/20 text-xs text-center py-8">لا توجد مهام — أضف أول تذكير</p>
              ) : (
                clientTasks.map(task => {
                  const overdue = !task.done && isPastDue(task.dueDate)
                  return (
                    <div key={task.id} className={cn('flex items-start gap-2.5 p-2.5 rounded-xl border transition-all', task.done ? 'bg-white/[0.02] border-white/5 opacity-50' : overdue ? 'bg-red-500/5 border-red-500/15' : 'bg-white/[0.04] border-white/[0.06]')}>
                      <button onClick={() => toggleTask(task.id)}
                        className={cn('mt-0.5 w-4 h-4 rounded border shrink-0 transition-all flex items-center justify-center text-[10px]',
                          task.done ? 'bg-emerald-500/30 border-emerald-500/40 text-emerald-400' : 'border-white/20 hover:border-[#63A59F]/50')}>
                        {task.done && '✓'}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className={cn('text-xs leading-relaxed', task.done ? 'line-through text-white/30' : 'text-white/70')}>{task.title}</p>
                        {task.dueDate && (
                          <p className={cn('text-[10px] mt-0.5 font-mono', overdue ? 'text-red-400' : 'text-white/25')}>
                            {overdue ? '⚠ ' : ''}{fmtDate(task.dueDate)}
                          </p>
                        )}
                      </div>
                      <button onClick={() => deleteTask(task.id)} className="text-white/20 hover:text-red-400 text-xs shrink-0 transition-colors mt-0.5">×</button>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center px-4 overflow-y-auto py-8">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl p-6 w-full max-w-lg shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-bold">{editClient ? 'تعديل بيانات العميل' : 'عميل جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-xl leading-none transition-colors">×</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'الاسم الكامل', key: 'name', type: 'text', required: true },
                  { label: 'الشركة', key: 'company', type: 'text', required: false },
                  { label: 'الهاتف', key: 'phone', type: 'tel', required: false },
                  { label: 'البريد الإلكتروني', key: 'email', type: 'email', required: false },
                  { label: 'المدينة', key: 'city', type: 'text', required: false },
                ].map(f => (
                  <div key={f.key}>
                    <label className="block text-white/50 text-xs mb-1.5">{f.label}</label>
                    <input type={f.type} required={f.required}
                      value={(form as Record<string, unknown>)[f.key] as string}
                      onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                      className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 transition-colors" />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-white/50 text-xs mb-1.5">النوع</label>
                  <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value as Client['type'] }))}
                    className="w-full bg-[#111119] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50">
                    <option>شركة</option><option>فرد</option>
                  </select>
                </div>
                <div>
                  <label className="block text-white/50 text-xs mb-1.5">الحالة</label>
                  <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value as Client['status'] }))}
                    className="w-full bg-[#111119] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50">
                    <option value="prospect">مرتقب</option>
                    <option value="active">نشط</option>
                    <option value="inactive">غير نشط</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-white/50 text-xs mb-1.5">ملاحظات</label>
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} rows={2}
                  className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 resize-none" />
              </div>

              <div className="flex gap-3 pt-1">
                <button type="submit" disabled={saving}
                  className="flex-1 bg-[#63A59F] text-black font-bold py-2.5 rounded-xl hover:bg-[#7ABFB9] disabled:opacity-50 transition-colors text-sm">
                  {saving ? '...' : editClient ? 'حفظ التغييرات' : 'إضافة العميل'}
                </button>
                <button type="button" onClick={() => setShowModal(false)}
                  className="px-5 bg-white/5 border border-white/10 text-white/60 hover:text-white rounded-xl transition-all text-sm">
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

