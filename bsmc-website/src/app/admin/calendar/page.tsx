'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

/* ── Types ──────────────────────────────────────────────── */
type CalendarEvent = {
  id: string
  title: string
  date: string
  endDate?: string
  time?: string
  type: 'task' | 'event' | 'leave' | 'meeting' | 'deadline' | 'holiday' | 'client' | 'project'
  color: string
  description?: string
  assignee?: string
  createdAt: string
}

const TYPE_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  task:     { label: 'مهمة',     color: '#3B82F6', icon: '📋' },
  event:    { label: 'فعالية',   color: '#8B5CF6', icon: '🎉' },
  leave:    { label: 'إجازة',    color: '#F59E0B', icon: '🏖️' },
  meeting:  { label: 'اجتماع',   color: '#EC4899', icon: '👥' },
  deadline: { label: 'موعد نهائي', color: '#EF4444', icon: '⏰' },
  holiday:  { label: 'إجازة رسمية', color: '#10B981', icon: '🌴' },
  client:   { label: 'موعد عميل', color: '#6366F1', icon: '🤝' },
  project:  { label: 'تسليم مشروع', color: '#F97316', icon: '🚀' },
}

const DAYS_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']

export default function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [view, setView] = useState<'month' | 'week'>('month')
  const [showModal, setShowModal] = useState(false)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [form, setForm] = useState({ title: '', date: '', time: '', type: 'task' as CalendarEvent['type'], description: '', assignee: '' })

  const load = useCallback(async () => {
    try {
      // Fetch calendar events + supplementary data in parallel
      const [calRes, tasksRes, eventsRes, leavesRes, crmActRes, dealsRes] = await Promise.all([
        fetch('/api/admin/data?section=calendar_events'),
        fetch('/api/admin/data?section=tasks'),
        fetch('/api/admin/data?section=events'),
        fetch('/api/admin/data?section=hr_leaves'),
        fetch('/api/admin/data?section=crm_activities'),
        fetch('/api/admin/data?section=crm_deals'),
      ])
      const calEvents: CalendarEvent[] = calRes.ok ? await calRes.json() : []
      const tasks: any[] = tasksRes.ok ? await tasksRes.json() : []
      const evts: any[] = eventsRes.ok ? await eventsRes.json() : []
      const leaves: any[] = leavesRes.ok ? await leavesRes.json() : []
      const crmActivities: any[] = crmActRes.ok ? await crmActRes.json() : []
      const deals: any[] = dealsRes.ok ? await dealsRes.json() : []

      // Convert tasks with dueDate to calendar events
      const taskEvents: CalendarEvent[] = tasks
        .filter((t: any) => t.dueDate || t.due_date)
        .map((t: any) => ({
          id: `sync_task_${t.id}`, title: `📋 ${t.title || t.name}`,
          date: (t.dueDate || t.due_date || '').slice(0, 10),
          type: 'task' as const, color: '#3B82F6',
          description: t.status || '', assignee: t.assignee || '',
          createdAt: t.createdAt || '',
        }))

      // Convert real events with date
      const evtEvents: CalendarEvent[] = evts
        .filter((e: any) => e.date || e.startDate)
        .map((e: any) => ({
          id: `sync_evt_${e.id}`, title: `🎉 ${e.title || e.name}`,
          date: (e.date || e.startDate || '').slice(0, 10),
          type: 'event' as const, color: '#8B5CF6',
          description: e.location || e.venue || '', assignee: '',
          createdAt: e.createdAt || '',
        }))

      // Convert approved leaves
      const leaveEvents: CalendarEvent[] = leaves
        .filter((l: any) => l.status === 'approved' && l.startDate)
        .map((l: any) => ({
          id: `sync_leave_${l.id}`, title: `🏖️ إجازة: ${l.employeeName || ''}`,
          date: l.startDate.slice(0, 10), endDate: l.endDate?.slice(0, 10),
          type: 'leave' as const, color: '#F59E0B',
          description: `${l.type || ''} — ${l.days || 0} يوم`, assignee: l.employeeName || '',
          createdAt: l.createdAt || '',
        }))

      // Convert CRM activities (client appointments/meetings)
      const clientEvents: CalendarEvent[] = crmActivities
        .filter((a: any) => (a.date || a.scheduledDate) && (a.type === 'meeting' || a.type === 'call' || a.type === 'appointment'))
        .map((a: any) => ({
          id: `sync_crm_${a.id}`, title: `🤝 ${a.title || a.subject || a.clientName || 'موعد عميل'}`,
          date: (a.date || a.scheduledDate || '').slice(0, 10),
          time: a.time || '',
          type: 'client' as const, color: '#6366F1',
          description: a.notes || a.description || '', assignee: a.assignee || a.assignedTo || '',
          createdAt: a.createdAt || '',
        }))

      // Convert deals with close dates as project deadlines
      const projectDeadlines: CalendarEvent[] = deals
        .filter((d: any) => (d.expectedCloseDate || d.deadline) && !['closed_won', 'closed_lost', 'won', 'lost'].includes(d.stage))
        .map((d: any) => ({
          id: `sync_deadline_${d.id}`, title: `🚀 ${d.title || d.name || 'تسليم مشروع'}`,
          date: (d.expectedCloseDate || d.deadline || '').slice(0, 10),
          type: 'project' as const, color: '#F97316',
          description: `${d.client || d.company || ''} — ${d.stage || ''}`, assignee: d.assignee || '',
          createdAt: d.createdAt || '',
        }))

      setEvents([...calEvents, ...taskEvents, ...evtEvents, ...leaveEvents, ...clientEvents, ...projectDeadlines])
    } catch { /* */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const save = async (list: CalendarEvent[]) => {
    const calOnly = list.filter(e => !e.id.startsWith('sync_'))
    await fetch('/api/admin/data?section=calendar_events', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(calOnly),
    })
  }

  const addEvent = async () => {
    if (!form.title || !form.date) return
    const cfg = TYPE_CONFIG[form.type] || TYPE_CONFIG.task
    const newEvent: CalendarEvent = {
      id: `cal_${Date.now()}`, ...form, color: cfg.color, createdAt: new Date().toISOString(),
    }
    const updated = [...events, newEvent]
    setEvents(updated); await save(updated); setShowModal(false)
    setForm({ title: '', date: '', time: '', type: 'task', description: '', assignee: '' })
  }

  const deleteEvent = async (id: string) => {
    if (id.startsWith('sync_')) return // can't delete synced items
    const calOnly = events.filter(e => !e.id.startsWith('sync_'))
    const updated = calOnly.filter(e => e.id !== id)
    setEvents(prev => prev.filter(e => e.id !== id))
    await save(updated)
  }

  /* Calendar grid */
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const today = new Date().toISOString().slice(0, 10)

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))

  const getDayEvents = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return events.filter(e => e.date === dateStr)
  }

  const openAddForDate = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    setForm({ ...form, date: dateStr })
    setSelectedDate(dateStr)
    setShowModal(true)
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">التقويم</h1>
          <p className="text-slate-400 text-sm">{events.length} حدث مسجل</p>
        </div>
        <div className="flex gap-2">
          <div className="flex bg-slate-100 rounded-xl p-1">
            <button onClick={() => setView('month')} className={cn('px-3 py-1.5 text-xs rounded-lg transition', view === 'month' ? 'bg-white shadow text-slate-800 font-bold' : 'text-slate-500')}>شهري</button>
            <button onClick={() => setView('week')} className={cn('px-3 py-1.5 text-xs rounded-lg transition', view === 'week' ? 'bg-white shadow text-slate-800 font-bold' : 'text-slate-500')}>أسبوعي</button>
          </div>
          <button onClick={() => { setForm({ title: '', date: today, time: '', type: 'task', description: '', assignee: '' }); setShowModal(true) }}
            className="bg-[#63A59F] text-white font-bold px-4 py-2 rounded-xl text-sm hover:bg-[#579790] transition-colors">+ حدث جديد</button>
        </div>
      </div>

      {/* Month Navigation */}
      <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <button onClick={prevMonth} className="text-slate-400 hover:text-slate-700 text-lg transition-colors">→</button>
          <h2 className="text-lg font-bold text-slate-800">{MONTHS_AR[month]} {year}</h2>
          <button onClick={nextMonth} className="text-slate-400 hover:text-slate-700 text-lg transition-colors">←</button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-slate-100">
          {DAYS_AR.map(d => (
            <div key={d} className="text-center py-2 text-xs font-bold text-slate-400">{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7">
          {Array.from({ length: firstDay }, (_, i) => (
            <div key={`empty-${i}`} className="h-24 border-b border-l border-slate-50" />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            const dayEvents = getDayEvents(day)
            const isToday = dateStr === today
            return (
              <div key={day} onClick={() => openAddForDate(day)}
                className={cn('h-24 border-b border-l border-slate-50 p-1.5 cursor-pointer hover:bg-slate-50/50 transition-colors',
                  isToday && 'bg-[#63A59F]/5')}>
                <div className={cn('text-xs font-bold mb-1', isToday ? 'text-[#63A59F]' : 'text-slate-500')}>
                  {isToday && <span className="inline-block w-5 h-5 bg-[#63A59F] text-white rounded-full text-center leading-5 text-[10px]">{day}</span>}
                  {!isToday && day}
                </div>
                <div className="space-y-0.5">
                  {dayEvents.slice(0, 3).map(ev => (
                    <div key={ev.id} className="text-[9px] px-1.5 py-0.5 rounded-md truncate text-white font-medium" style={{ background: ev.color }}>
                      {ev.title}
                    </div>
                  ))}
                  {dayEvents.length > 3 && <p className="text-[9px] text-slate-400 pr-1">+{dayEvents.length - 3} أخرى</p>}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Upcoming events */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-700 mb-4">📅 الأحداث القادمة</h3>
        {events.filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 10).length === 0 ? (
          <p className="text-slate-400 text-sm text-center py-4">لا يوجد أحداث قادمة</p>
        ) : (
          <div className="space-y-2">
            {events.filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 10).map(ev => {
              const cfg = TYPE_CONFIG[ev.type] || TYPE_CONFIG.task
              return (
                <div key={ev.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                  <span className="text-lg">{cfg.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-700 truncate">{ev.title}</p>
                    <p className="text-slate-400 text-xs">{ev.date} {ev.time && `· ${ev.time}`}</p>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full text-white" style={{ background: cfg.color }}>{cfg.label}</span>
                  <button onClick={() => deleteEvent(ev.id)} className="text-slate-300 hover:text-red-400 text-sm transition-colors">×</button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Reminders — Events in the next 3 days */}
      {(() => {
        const now = new Date()
        const in3Days = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)
        const todayStr2 = now.toISOString().slice(0, 10)
        const in3Str = in3Days.toISOString().slice(0, 10)
        const upcoming = events.filter(e => e.date >= todayStr2 && e.date <= in3Str).sort((a, b) => a.date.localeCompare(b.date))
        if (upcoming.length === 0) return null
        return (
          <div className="bg-gradient-to-l from-amber-50 to-white border border-amber-200/50 rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-bold text-amber-700 mb-3">⏰ تذكيرات — أحداث خلال 3 أيام</h3>
            <div className="space-y-2">
              {upcoming.map(ev => {
                const cfg = TYPE_CONFIG[ev.type] || TYPE_CONFIG.task
                const daysUntil = Math.ceil((new Date(ev.date).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
                const urgencyLabel = daysUntil <= 0 ? 'اليوم!' : daysUntil === 1 ? 'غداً' : `بعد ${daysUntil} أيام`
                return (
                  <div key={ev.id} className="flex items-center gap-3 p-3 bg-white/80 rounded-xl border border-amber-100">
                    <span className="text-lg">{cfg.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-700 truncate">{ev.title}</p>
                      <p className="text-slate-400 text-xs">{ev.date} {ev.time && `· ${ev.time}`}</p>
                    </div>
                    <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-bold', daysUntil <= 0 ? 'bg-red-100 text-red-600' : daysUntil === 1 ? 'bg-amber-100 text-amber-600' : 'bg-blue-50 text-blue-500')}>
                      {urgencyLabel}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })()}

      {/* Add Event Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-white/40 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-xl" dir="rtl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-800">حدث جديد</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700 text-2xl">×</button>
            </div>
            <div className="space-y-3">
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="عنوان الحدث" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F]" />
              <div className="grid grid-cols-2 gap-3">
                <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F]" />
                <input type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F]" />
              </div>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value as CalendarEvent['type'] })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F]">
                {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
              </select>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="وصف (اختياري)" rows={2} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F] resize-none" />
              <input value={form.assignee} onChange={e => setForm({ ...form, assignee: e.target.value })} placeholder="المسؤول (اختياري)" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F]" />
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowModal(false)} className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200 transition-colors">إلغاء</button>
              <button onClick={addEvent} disabled={!form.title || !form.date} className="flex-1 bg-[#63A59F] text-white py-2.5 rounded-xl text-sm font-bold hover:bg-[#579790] disabled:opacity-50 transition-colors">إضافة</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
