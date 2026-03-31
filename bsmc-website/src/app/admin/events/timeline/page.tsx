'use client'

import { useState, useEffect, useCallback } from 'react'

/* ── Types ─────────────────────────────────────────────── */
type Task = {
  id: string
  title: string
  category: 'venue' | 'catering' | 'technical' | 'design' | 'marketing' | 'logistics' | 'other'
  status: 'pending' | 'in_progress' | 'done' | 'blocked'
  assignedTo: string
  dueDate: string
  startDate: string
  budgetAllocated: number
  budgetSpent: number
  priority: 'low' | 'medium' | 'high' | 'critical'
  notes: string
  dependencies: string[]   // task ids
}

type EventTimeline = {
  id: string
  eventName: string
  clientName: string
  eventDate: string
  venue: string
  totalBudget: number
  tasks: Task[]
  notes: string
  createdAt: string
}

const CAT_LABELS: Record<string, string> = { venue: 'القاعة', catering: 'الضيافة', technical: 'التقني', design: 'التصميم', marketing: 'التسويق', logistics: 'اللوجستيك', other: 'أخرى' }
const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-white/5 text-white/40 border-white/10',
  in_progress: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  done: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  blocked: 'bg-red-500/10 text-red-400 border-red-500/20',
}
const STATUS_LABELS: Record<string, string> = { pending: 'معلق', in_progress: 'قيد التنفيذ', done: 'مكتمل', blocked: 'محجوب' }
const PRI_STYLES: Record<string, string> = { low: 'text-white/30', medium: 'text-amber-400', high: 'text-orange-400', critical: 'text-red-400' }
const PRI_LABELS: Record<string, string> = { low: 'عادي', medium: 'متوسط', high: 'عالي', critical: 'حرج' }

const inputCls = 'w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/25'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-white/40 text-xs font-mono uppercase tracking-wider">{label}</label>
      {children}
    </div>
  )
}

const emptyTask = (): Task => ({
  id: `task_${Date.now()}_${Math.random().toString(36).slice(2)}`,
  title: '', category: 'other', status: 'pending', assignedTo: '',
  dueDate: '', startDate: '', budgetAllocated: 0, budgetSpent: 0,
  priority: 'medium', notes: '', dependencies: [],
})

const emptyEvent = (): Omit<EventTimeline, 'id' | 'createdAt'> => ({
  eventName: '', clientName: '', eventDate: '', venue: '', totalBudget: 0,
  tasks: [], notes: '',
})

export default function EvtTimelinePage() {
  const [events, setEvents] = useState<EventTimeline[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editEvent, setEditEvent] = useState<EventTimeline | null>(null)
  const [form, setForm] = useState(emptyEvent())
  const [saving, setSaving] = useState(false)
  const [activeEvt, setActiveEvt] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'gantt' | 'list'>('gantt')

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/data?section=evt_timeline')
    if (res.ok) setEvents(await res.json())
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const persist = async (list: EventTimeline[]) => {
    await fetch('/api/admin/data?section=evt_timeline', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list),
    })
  }

  const openAdd = () => { setForm(emptyEvent()); setEditEvent(null); setShowModal(true) }
  const openEdit = (ev: EventTimeline) => {
    setForm({ ...ev, tasks: ev.tasks.map(t => ({ ...t })) })
    setEditEvent(ev); setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let next: EventTimeline[]
    if (editEvent) {
      next = events.map(ev => ev.id === editEvent.id ? { ...ev, ...form } : ev)
    } else {
      next = [...events, { ...form, id: `evt_${Date.now()}`, createdAt: new Date().toISOString() }]
    }
    await persist(next); setEvents(next); setSaving(false); setShowModal(false)
  }

  const deleteEvent = async (id: string) => {
    if (!confirm('حذف هذه الفعالية؟')) return
    const next = events.filter(ev => ev.id !== id)
    await persist(next); setEvents(next); if (activeEvt === id) setActiveEvt(null)
  }

  const updateTaskStatus = async (evId: string, taskId: string, status: Task['status']) => {
    const next = events.map(ev => ev.id !== evId ? ev : {
      ...ev, tasks: ev.tasks.map(t => t.id === taskId ? { ...t, status } : t)
    })
    await persist(next); setEvents(next)
  }

  const addTask = () => setForm(p => ({ ...p, tasks: [...p.tasks, emptyTask()] }))
  const removeTask = (idx: number) => setForm(p => ({ ...p, tasks: p.tasks.filter((_, i) => i !== idx) }))
  const setTask = (idx: number, field: keyof Task, val: string | number | string[]) =>
    setForm(p => ({ ...p, tasks: p.tasks.map((t, i) => i === idx ? { ...t, [field]: val } : t) }))

  const selectedEvent = events.find(e => e.id === activeEvt)

  // Gantt helpers
  const ganttRange = (ev: EventTimeline) => {
    const dates = ev.tasks.flatMap(t => [t.startDate, t.dueDate]).filter(Boolean).sort()
    if (dates.length < 2) return null
    const start = new Date(dates[0])
    const end = new Date(dates[dates.length - 1])
    return { start, end, days: Math.ceil((end.getTime() - start.getTime()) / 86400000) + 1 }
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">مخطط الفعاليات</h1>
          <p className="text-white/40 text-sm mt-0.5">تخطيط ومتابعة مهام الفعاليات</p>
        </div>
        <div className="flex gap-2">
          <div className="flex bg-[#181824] border border-white/[0.08] rounded-xl overflow-hidden">
            {(['gantt', 'list'] as const).map(m => (
              <button key={m} onClick={() => setViewMode(m)} className={`px-4 py-2 text-sm transition-all ${viewMode === m ? 'bg-[#63A59F] text-black font-bold' : 'text-white/50 hover:text-white'}`}>
                {m === 'gantt' ? '📊 Gantt' : '📋 قائمة'}
              </button>
            ))}
          </div>
          <button onClick={openAdd} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ فعالية جديدة</button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">📅</p><p>لا توجد فعاليات</p></div>
      ) : (
        <div className="flex gap-4">
          {/* Event list sidebar */}
          <div className="w-56 shrink-0 space-y-2">
            {events.map(ev => {
              const done = ev.tasks.filter(t => t.status === 'done').length
              const total = ev.tasks.length
              return (
                <button key={ev.id} onClick={() => setActiveEvt(ev.id)}
                  className={`w-full text-right p-3 rounded-xl border transition-all ${activeEvt === ev.id ? 'bg-[#63A59F]/10 border-[#63A59F]/30' : 'bg-[#181824] border-white/[0.08] hover:border-white/[0.12]'}`}>
                  <p className="text-white text-sm font-bold truncate">{ev.eventName}</p>
                  <p className="text-white/40 text-xs mt-0.5">{ev.clientName}</p>
                  <div className="mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-[#63A59F] rounded-full transition-all" style={{ width: total ? `${(done / total) * 100}%` : '0%' }} />
                  </div>
                  <p className="text-white/30 text-[10px] mt-1">{done}/{total} مهام</p>
                </button>
              )
            })}
          </div>

          {/* Main area */}
          <div className="flex-1 min-w-0">
            {!selectedEvent ? (
              <div className="text-center py-16 text-white/30 bg-[#181824] rounded-2xl border border-white/[0.08]">
                <p className="text-4xl mb-3">👈</p><p>اختر فعالية من القائمة</p>
              </div>
            ) : (
              <div className="bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden">
                <div className="p-5 border-b border-white/[0.06] flex items-center justify-between">
                  <div>
                    <p className="text-white font-bold">{selectedEvent.eventName}</p>
                    <p className="text-white/40 text-sm">{selectedEvent.clientName} · {selectedEvent.venue} · {selectedEvent.eventDate}</p>
                    <div className="flex gap-3 mt-1">
                      <span className="text-white/30 text-xs">ميزانية: <span className="text-white/60 font-mono">{(selectedEvent.totalBudget||0).toLocaleString('ar-SA')} ر.س</span></span>
                      <span className="text-white/30 text-xs">مُنفق: <span className="text-amber-400 font-mono">{selectedEvent.tasks.reduce((s,t) => s + (t.budgetSpent||0), 0).toLocaleString('ar-SA')} ر.س</span></span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(selectedEvent)} className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-3 py-1.5 rounded-lg transition-all">✎ تعديل</button>
                    <button onClick={() => deleteEvent(selectedEvent.id)} className="text-white/20 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-3 py-1.5 rounded-lg transition-all">حذف</button>
                  </div>
                </div>

                {viewMode === 'list' ? (
                  <div className="p-5 space-y-2">
                    {selectedEvent.tasks.length === 0 ? (
                      <p className="text-white/30 text-sm text-center py-8">لا توجد مهام</p>
                    ) : (
                      selectedEvent.tasks.map(t => (
                        <div key={t.id} className="flex items-center gap-3 bg-white/[0.03] rounded-xl px-4 py-3 border border-white/[0.06]">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-white/80 text-sm">{t.title}</span>
                              <span className="text-[9px] bg-white/5 px-1.5 py-0.5 rounded text-white/40">{CAT_LABELS[t.category]}</span>
                              <span className={`text-[9px] ${PRI_STYLES[t.priority]}`}>● {PRI_LABELS[t.priority]}</span>
                            </div>
                            <p className="text-white/30 text-xs mt-0.5">{t.assignedTo} · مستحق: {t.dueDate}</p>
                          </div>
                          <select value={t.status}
                            onChange={e => updateTaskStatus(selectedEvent.id, t.id, e.target.value as Task['status'])}
                            className={`text-xs px-2 py-1 rounded-lg border bg-transparent outline-none ${STATUS_STYLES[t.status]}`}>
                            <option value="pending">معلق</option>
                            <option value="in_progress">قيد التنفيذ</option>
                            <option value="done">مكتمل</option>
                            <option value="blocked">محجوب</option>
                          </select>
                        </div>
                      ))
                    )}
                  </div>
                ) : (
                  // Gantt view
                  <div className="p-5 overflow-x-auto">
                    {(() => {
                      const range = ganttRange(selectedEvent)
                      if (!range || selectedEvent.tasks.length === 0) return (
                        <p className="text-white/30 text-sm text-center py-8">أضف مهام مع تواريخ لعرض Gantt</p>
                      )
                      const { start, days } = range
                      return (
                        <div style={{ minWidth: Math.max(700, days * 32 + 240) + 'px' }}>
                          {/* Header */}
                          <div className="flex mb-1">
                            <div className="w-56 shrink-0" />
                            <div className="flex-1 flex">
                              {Array.from({ length: days }).map((_, i) => {
                                const d = new Date(start); d.setDate(d.getDate() + i)
                                return (
                                  <div key={i} className="flex-1 text-center text-[9px] text-white/30 font-mono" style={{ minWidth: 32 }}>
                                    {d.getDate()}
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                          {selectedEvent.tasks.map(t => {
                            const taskStart = t.startDate ? new Date(t.startDate) : null
                            const taskEnd = t.dueDate ? new Date(t.dueDate) : null
                            let barLeft = 0, barWidth = 0
                            if (taskStart && taskEnd) {
                              barLeft = Math.max(0, Math.floor((taskStart.getTime() - start.getTime()) / 86400000))
                              barWidth = Math.max(1, Math.ceil((taskEnd.getTime() - taskStart.getTime()) / 86400000) + 1)
                            }
                            const statusColor = { pending: '#555', in_progress: '#f59e0b', done: '#10b981', blocked: '#ef4444' }[t.status]
                            return (
                              <div key={t.id} className="flex items-center mb-1 h-8">
                                <div className="w-56 shrink-0 flex items-center gap-2 pr-2">
                                  <span className="text-white/60 text-xs truncate">{t.title}</span>
                                </div>
                                <div className="flex-1 relative h-6">
                                  {Array.from({ length: days }).map((_, i) => (
                                    <div key={i} className="absolute top-0 h-full border-r border-white/[0.03]" style={{ left: `${(i / days) * 100}%`, width: `${(1 / days) * 100}%` }} />
                                  ))}
                                  {(taskStart && taskEnd) && (
                                    <div
                                      className="absolute top-1 h-4 rounded-sm flex items-center px-1.5"
                                      style={{
                                        left: `${(barLeft / days) * 100}%`,
                                        width: `${(barWidth / days) * 100}%`,
                                        backgroundColor: statusColor + '33',
                                        borderLeft: `3px solid ${statusColor}`,
                                      }}
                                    >
                                      <span className="text-[9px] text-white/60 truncate">{t.assignedTo}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )
                    })()}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center px-4 overflow-y-auto py-8">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-3xl shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold">{editEvent ? 'تعديل الفعالية' : 'فعالية جديدة'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <Field label="اسم الفعالية">
                  <input required value={form.eventName} onChange={e => setForm(p => ({ ...p, eventName: e.target.value }))} className={inputCls} placeholder="اسم الفعالية..." />
                </Field>
                <Field label="العميل">
                  <input required value={form.clientName} onChange={e => setForm(p => ({ ...p, clientName: e.target.value }))} className={inputCls} placeholder="العميل..." />
                </Field>
                <Field label="تاريخ الفعالية">
                  <input type="date" value={form.eventDate} onChange={e => setForm(p => ({ ...p, eventDate: e.target.value }))} className={inputCls} />
                </Field>
                <Field label="المكان">
                  <input value={form.venue} onChange={e => setForm(p => ({ ...p, venue: e.target.value }))} className={inputCls} placeholder="المكان..." />
                </Field>
                <Field label="الميزانية الكلية (ر.س)">
                  <input type="number" min="0" value={form.totalBudget} onChange={e => setForm(p => ({ ...p, totalBudget: +e.target.value }))} className={inputCls} />
                </Field>
              </div>

              {/* Tasks */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-white/40 text-xs font-mono uppercase tracking-wider">المهام</p>
                  <button type="button" onClick={addTask} className="text-[#63A59F] text-xs hover:underline">+ مهمة</button>
                </div>
                <div className="space-y-3">
                  {form.tasks.map((t, i) => (
                    <div key={t.id} className="bg-white/[0.03] rounded-xl p-4 border border-white/[0.06] space-y-3">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        <div className="md:col-span-2">
                          <Field label="عنوان المهمة">
                            <input value={t.title} onChange={e => setTask(i, 'title', e.target.value)} className={inputCls} placeholder="المهمة..." />
                          </Field>
                        </div>
                        <Field label="التصنيف">
                          <select value={t.category} onChange={e => setTask(i, 'category', e.target.value)} className={inputCls}>
                            {Object.entries(CAT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                          </select>
                        </Field>
                        <Field label="المسؤول">
                          <input value={t.assignedTo} onChange={e => setTask(i, 'assignedTo', e.target.value)} className={inputCls} placeholder="اسم المسؤول..." />
                        </Field>
                        <Field label="تاريخ البداية">
                          <input type="date" value={t.startDate} onChange={e => setTask(i, 'startDate', e.target.value)} className={inputCls} />
                        </Field>
                        <Field label="الاستحقاق">
                          <input type="date" value={t.dueDate} onChange={e => setTask(i, 'dueDate', e.target.value)} className={inputCls} />
                        </Field>
                        <Field label="الميزانية (ر.س)">
                          <input type="number" min="0" value={t.budgetAllocated} onChange={e => setTask(i, 'budgetAllocated', +e.target.value)} className={inputCls} />
                        </Field>
                        <Field label="المُنفق (ر.س)">
                          <input type="number" min="0" value={t.budgetSpent} onChange={e => setTask(i, 'budgetSpent', +e.target.value)} className={inputCls} />
                        </Field>
                        <Field label="الأولوية">
                          <select value={t.priority} onChange={e => setTask(i, 'priority', e.target.value)} className={inputCls}>
                            {Object.entries(PRI_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                          </select>
                        </Field>
                        <Field label="الحالة">
                          <select value={t.status} onChange={e => setTask(i, 'status', e.target.value)} className={inputCls}>
                            {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                          </select>
                        </Field>
                      </div>
                      <div className="flex gap-2 items-end">
                        <div className="flex-1">
                          <Field label="ملاحظات">
                            <input value={t.notes} onChange={e => setTask(i, 'notes', e.target.value)} className={inputCls} placeholder="ملاحظات..." />
                          </Field>
                        </div>
                        <button type="button" onClick={() => removeTask(i)} className="text-white/20 hover:text-red-400 text-lg px-2 pb-1 transition-colors">×</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Field label="ملاحظات الفعالية">
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                  className={`${inputCls} h-16 resize-none`} placeholder="ملاحظات..." />
              </Field>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm disabled:opacity-50">
                  {saving ? 'جار الحفظ...' : editEvent ? 'حفظ التعديلات' : 'إنشاء'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
