'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

/* ── Types ──────────────────────────────────────────────── */
type Ticket = {
  id: string
  title: string
  description: string
  category: 'IT' | 'HR' | 'admin' | 'finance' | 'technical' | 'other'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'open' | 'in_progress' | 'waiting' | 'resolved' | 'closed'
  assignee: string
  createdBy: string
  comments: { id: string; author: string; text: string; createdAt: string }[]
  createdAt: string
  updatedAt: string
}

const CATEGORY_CONFIG: Record<string, { label: string; icon: string; color: string }> = {
  IT:        { label: 'تقنية',   icon: '💻', color: '#3B82F6' },
  HR:        { label: 'موارد بشرية', icon: '👥', color: '#EC4899' },
  admin:     { label: 'إدارية',  icon: '🏢', color: '#6366F1' },
  finance:   { label: 'مالية',   icon: '💰', color: '#10B981' },
  technical: { label: 'تقنية',   icon: '🔧', color: '#F59E0B' },
  other:     { label: 'أخرى',    icon: '📋', color: '#64748B' },
}

const PRIORITY_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  low:    { label: 'منخفض',  color: 'text-slate-600',   bg: 'bg-slate-50 border-slate-200' },
  medium: { label: 'متوسط',  color: 'text-amber-600',   bg: 'bg-amber-50 border-amber-200' },
  high:   { label: 'عالي',   color: 'text-orange-600',  bg: 'bg-orange-50 border-orange-200' },
  urgent: { label: 'عاجل',   color: 'text-red-600',     bg: 'bg-red-50 border-red-200' },
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  open:        { label: 'مفتوحة',       color: 'text-blue-600',    bg: 'bg-blue-50 border-blue-200' },
  in_progress: { label: 'قيد العمل',    color: 'text-amber-600',   bg: 'bg-amber-50 border-amber-200' },
  waiting:     { label: 'بانتظار الرد',  color: 'text-purple-600',  bg: 'bg-purple-50 border-purple-200' },
  resolved:    { label: 'تم الحل',       color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
  closed:      { label: 'مغلقة',        color: 'text-slate-500',   bg: 'bg-slate-50 border-slate-200' },
}

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [viewTicket, setViewTicket] = useState<Ticket | null>(null)
  const [filter, setFilter] = useState('all')
  const [comment, setComment] = useState('')
  const [form, setForm] = useState({ title: '', description: '', category: 'IT' as string, priority: 'medium' as string, assignee: '', createdBy: '' })

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/data?section=tickets')
      if (res.ok) setTickets(await res.json())
    } catch { /* */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const save = async (list: Ticket[]) => {
    await fetch('/api/admin/data?section=tickets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list) })
  }

  const createTicket = async () => {
    if (!form.title) return
    const newTicket: Ticket = {
      id: `TK-${String(tickets.length + 1).padStart(4, '0')}`,
      ...form,
      category: form.category as Ticket['category'],
      priority: form.priority as Ticket['priority'],
      status: 'open', comments: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    }
    const updated = [newTicket, ...tickets]
    setTickets(updated); await save(updated); setShowModal(false)
    setForm({ title: '', description: '', category: 'IT', priority: 'medium', assignee: '', createdBy: '' })
  }

  const updateStatus = async (id: string, status: Ticket['status']) => {
    const updated = tickets.map(t => t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t)
    setTickets(updated); await save(updated)
    if (viewTicket?.id === id) setViewTicket({ ...viewTicket, status, updatedAt: new Date().toISOString() })
  }

  const addComment = async () => {
    if (!comment.trim() || !viewTicket) return
    const newComment = { id: `c_${Date.now()}`, author: 'المدير', text: comment, createdAt: new Date().toISOString() }
    const updated = tickets.map(t => t.id === viewTicket.id ? { ...t, comments: [...t.comments, newComment], updatedAt: new Date().toISOString() } : t)
    setTickets(updated); await save(updated)
    setViewTicket({ ...viewTicket, comments: [...viewTicket.comments, newComment] })
    setComment('')
  }

  const filtered = tickets.filter(t => filter === 'all' || t.status === filter)
  const stats = {
    open: tickets.filter(t => t.status === 'open').length,
    in_progress: tickets.filter(t => t.status === 'in_progress').length,
    resolved: tickets.filter(t => t.status === 'resolved').length,
    total: tickets.length,
  }

  const inputCls = 'w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F] transition-colors'

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">التذاكر الداخلية</h1>
          <p className="text-slate-400 text-sm">{stats.open} مفتوحة · {stats.in_progress} قيد العمل</p>
        </div>
        <button onClick={() => setShowModal(true)} className="bg-[#63A59F] text-white font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#579790] transition-colors">+ تذكرة جديدة</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'الإجمالي', value: stats.total, color: '#64748B' },
          { label: 'مفتوحة', value: stats.open, color: '#3B82F6' },
          { label: 'قيد العمل', value: stats.in_progress, color: '#F59E0B' },
          { label: 'تم حلها', value: stats.resolved, color: '#10B981' },
        ].map(s => (
          <div key={s.label} className="bg-white border border-slate-100 rounded-2xl p-4 text-center shadow-sm">
            <p className="text-slate-400 text-xs mb-1">{s.label}</p>
            <p className="text-2xl font-black" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 overflow-x-auto">
        {[{ key: 'all', label: 'الكل' }, ...Object.entries(STATUS_CONFIG).map(([k, v]) => ({ key: k, label: v.label }))].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={cn('text-xs px-3 py-1.5 rounded-full border transition whitespace-nowrap',
              filter === f.key ? 'bg-[#63A59F] text-white border-[#63A59F]' : 'bg-white text-slate-500 border-slate-200 hover:border-[#63A59F]/40')}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Tickets List */}
      {loading ? <div className="text-center py-16 text-slate-400">جار التحميل...</div> :
        filtered.length === 0 ? <div className="text-center py-16"><p className="text-4xl mb-2">🎫</p><p className="text-slate-400">لا يوجد تذاكر</p></div> : (
        <div className="space-y-2">
          {filtered.map(t => {
            const cat = CATEGORY_CONFIG[t.category] || CATEGORY_CONFIG.other
            const pri = PRIORITY_CONFIG[t.priority] || PRIORITY_CONFIG.medium
            const st = STATUS_CONFIG[t.status] || STATUS_CONFIG.open
            return (
              <div key={t.id} onClick={() => setViewTicket(t)} className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-4 hover:shadow-sm transition-all cursor-pointer">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0" style={{ background: cat.color + '15', border: `1px solid ${cat.color}30` }}>{cat.icon}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 text-[10px] font-mono">{t.id}</span>
                    <span className={cn('text-[10px] px-2 py-0.5 rounded-full border', pri.bg, pri.color)}>{pri.label}</span>
                  </div>
                  <p className="text-sm font-bold text-slate-800 truncate mt-0.5">{t.title}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{t.createdBy || 'غير محدد'} · {new Date(t.createdAt).toLocaleDateString('ar-SA')}</p>
                </div>
                <span className={cn('text-[11px] px-2.5 py-1 rounded-full border shrink-0', st.bg, st.color)}>{st.label}</span>
                {t.comments.length > 0 && <span className="text-slate-400 text-xs">💬 {t.comments.length}</span>}
              </div>
            )
          })}
        </div>
      )}

      {/* View Ticket Drawer */}
      {viewTicket && (
        <>
          <div className="fixed inset-0 bg-black/40 z-40" onClick={() => setViewTicket(null)} />
          <div className="fixed top-0 left-0 h-full w-full max-w-lg bg-white border-r border-slate-200 z-50 overflow-y-auto shadow-xl" dir="rtl">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <span className="text-slate-400 font-mono text-sm">{viewTicket.id}</span>
                <button onClick={() => setViewTicket(null)} className="text-slate-400 hover:text-slate-700 text-2xl">×</button>
              </div>
              <h2 className="text-xl font-black text-slate-800 mb-2">{viewTicket.title}</h2>
              <div className="flex flex-wrap gap-2 mb-4">
                <span className={cn('text-xs px-2.5 py-1 rounded-full border', STATUS_CONFIG[viewTicket.status]?.bg, STATUS_CONFIG[viewTicket.status]?.color)}>{STATUS_CONFIG[viewTicket.status]?.label}</span>
                <span className={cn('text-xs px-2.5 py-1 rounded-full border', PRIORITY_CONFIG[viewTicket.priority]?.bg, PRIORITY_CONFIG[viewTicket.priority]?.color)}>{PRIORITY_CONFIG[viewTicket.priority]?.label}</span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-600">{CATEGORY_CONFIG[viewTicket.category]?.icon} {CATEGORY_CONFIG[viewTicket.category]?.label}</span>
              </div>
              <p className="text-slate-600 text-sm mb-6 whitespace-pre-wrap">{viewTicket.description || 'لا يوجد وصف'}</p>

              {/* Status update */}
              <div className="flex gap-1.5 mb-6 flex-wrap">
                {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                  <button key={k} onClick={() => updateStatus(viewTicket.id, k as Ticket['status'])}
                    className={cn('text-[11px] px-3 py-1.5 rounded-lg border transition',
                      viewTicket.status === k ? 'bg-[#63A59F] text-white border-[#63A59F]' : 'bg-white text-slate-500 border-slate-200 hover:border-[#63A59F]/40')}>
                    {v.label}
                  </button>
                ))}
              </div>

              {/* Comments */}
              <h3 className="text-sm font-bold text-slate-700 mb-3">💬 المحادثة</h3>
              <div className="space-y-3 mb-4">
                {viewTicket.comments.length === 0 ? (
                  <p className="text-slate-400 text-xs">لا يوجد تعليقات بعد</p>
                ) : viewTicket.comments.map(c => (
                  <div key={c.id} className="bg-slate-50 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-slate-700">{c.author}</span>
                      <span className="text-[10px] text-slate-400">{new Date(c.createdAt).toLocaleString('ar-SA')}</span>
                    </div>
                    <p className="text-slate-600 text-sm">{c.text}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={comment} onChange={e => setComment(e.target.value)} onKeyDown={e => e.key === 'Enter' && addComment()} placeholder="اكتب تعليق..." className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F]" />
                <button onClick={addComment} disabled={!comment.trim()} className="bg-[#63A59F] text-white px-4 rounded-xl text-sm font-bold hover:bg-[#579790] disabled:opacity-50 transition-colors">إرسال</button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Create Ticket Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-xl" dir="rtl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-800">تذكرة جديدة</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700 text-2xl">×</button>
            </div>
            <div className="space-y-3">
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="عنوان التذكرة" className={inputCls} />
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="وصف المشكلة..." rows={3} className={cn(inputCls, 'resize-none')} />
              <div className="grid grid-cols-2 gap-3">
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className={inputCls}>
                  {Object.entries(CATEGORY_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
                </select>
                <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} className={inputCls}>
                  {Object.entries(PRIORITY_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
              <input value={form.assignee} onChange={e => setForm({ ...form, assignee: e.target.value })} placeholder="المسؤول" className={inputCls} />
              <input value={form.createdBy} onChange={e => setForm({ ...form, createdBy: e.target.value })} placeholder="اسم المُرسل" className={inputCls} />
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowModal(false)} className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200 transition">إلغاء</button>
              <button onClick={createTicket} disabled={!form.title} className="flex-1 bg-[#63A59F] text-white py-2.5 rounded-xl text-sm font-bold hover:bg-[#579790] disabled:opacity-50 transition">إنشاء التذكرة</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
