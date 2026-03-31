'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

/* ── Types ──────────────────────────────────────────────── */
type Notification = {
  id: string
  type: 'info' | 'warning' | 'success' | 'urgent' | 'reminder'
  title: string
  message: string
  category: string
  read: boolean
  actionUrl?: string
  createdAt: string
}

const TYPE_CONFIG: Record<string, { icon: string; color: string; bg: string }> = {
  info:     { icon: 'ℹ️', color: 'text-blue-600',    bg: 'bg-blue-50 border-blue-100' },
  warning:  { icon: '⚠️', color: 'text-amber-600',   bg: 'bg-amber-50 border-amber-100' },
  success:  { icon: '✅', color: 'text-emerald-600',  bg: 'bg-emerald-50 border-emerald-100' },
  urgent:   { icon: '🚨', color: 'text-red-600',      bg: 'bg-red-50 border-red-100' },
  reminder: { icon: '🔔', color: 'text-purple-600',   bg: 'bg-purple-50 border-purple-100' },
}

const CATEGORIES = ['الكل', 'الموارد البشرية', 'المالية', 'العملاء', 'المهام', 'النظام', 'الفعاليات']

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('الكل')
  const [typeFilter, setTypeFilter] = useState('all')

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/data?section=notifications')
      if (res.ok) {
        const data = await res.json()
        setNotifications(Array.isArray(data) ? data : [])
      }
    } catch { /* */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const save = async (list: Notification[]) => {
    await fetch('/api/admin/data?section=notifications', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list),
    })
  }

  const markRead = async (id: string) => {
    const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n)
    setNotifications(updated)
    await save(updated)
  }

  const markAllRead = async () => {
    const updated = notifications.map(n => ({ ...n, read: true }))
    setNotifications(updated)
    await save(updated)
  }

  const deleteNotification = async (id: string) => {
    const updated = notifications.filter(n => n.id !== id)
    setNotifications(updated)
    await save(updated)
  }

  const clearAll = async () => {
    if (!confirm('هل تريد حذف جميع الإشعارات؟')) return
    setNotifications([])
    await save([])
  }

  const filtered = notifications
    .filter(n => filter === 'الكل' || n.category === filter)
    .filter(n => typeFilter === 'all' || n.type === typeFilter)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const unreadCount = notifications.filter(n => !n.read).length

  const addTestNotifications = async () => {
    const tests: Notification[] = [
      { id: `n_${Date.now()}_1`, type: 'urgent', title: 'طلب إجازة جديد', message: 'أحمد محمد تقدم بطلب إجازة سنوية لمدة 5 أيام', category: 'الموارد البشرية', read: false, actionUrl: '/admin/hr/leaves', createdAt: new Date().toISOString() },
      { id: `n_${Date.now()}_2`, type: 'warning', title: 'عقد على وشك الانتهاء', message: 'عقد شركة النور سينتهي خلال 15 يوم', category: 'المالية', read: false, actionUrl: '/admin/finance/contracts', createdAt: new Date(Date.now() - 3600000).toISOString() },
      { id: `n_${Date.now()}_3`, type: 'success', title: 'فاتورة مسددة', message: 'تم تسديد فاتورة #INV-2026-045 بقيمة 25,000 ر.س', category: 'المالية', read: false, createdAt: new Date(Date.now() - 7200000).toISOString() },
      { id: `n_${Date.now()}_4`, type: 'info', title: 'عميل جديد', message: 'تم إضافة عميل جديد: مؤسسة الابتكار للتسويق', category: 'العملاء', read: false, actionUrl: '/admin/crm', createdAt: new Date(Date.now() - 10800000).toISOString() },
      { id: `n_${Date.now()}_5`, type: 'reminder', title: 'مهمة مستحقة', message: 'تسليم تصميم الهوية البصرية لعميل الوادي — الموعد النهائي اليوم', category: 'المهام', read: false, actionUrl: '/admin/tasks', createdAt: new Date(Date.now() - 14400000).toISOString() },
      { id: `n_${Date.now()}_6`, type: 'info', title: 'فعالية قادمة', message: 'فعالية معرض حائل التقني بعد 3 أيام', category: 'الفعاليات', read: true, actionUrl: '/admin/events', createdAt: new Date(Date.now() - 86400000).toISOString() },
    ]
    const updated = [...tests, ...notifications]
    setNotifications(updated)
    await save(updated)
  }

  return (
    <div dir="rtl" className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">الإشعارات</h1>
          <p className="text-slate-400 text-sm mt-0.5">{unreadCount > 0 ? `${unreadCount} إشعار غير مقروء` : 'لا يوجد إشعارات جديدة'}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={addTestNotifications} className="text-xs border border-slate-200 text-slate-500 hover:text-slate-700 px-3 py-2 rounded-xl transition-colors">+ إشعارات تجريبية</button>
          {unreadCount > 0 && <button onClick={markAllRead} className="text-xs bg-[#63A59F]/10 text-[#63A59F] border border-[#63A59F]/20 px-3 py-2 rounded-xl hover:bg-[#63A59F]/20 transition-colors">✓ قراءة الكل</button>}
          {notifications.length > 0 && <button onClick={clearAll} className="text-xs border border-red-200 text-red-500 hover:bg-red-50 px-3 py-2 rounded-xl transition-colors">🗑 حذف الكل</button>}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setFilter(c)}
            className={cn('text-xs px-3 py-1.5 rounded-full border transition-all',
              filter === c ? 'bg-[#63A59F] text-white border-[#63A59F]' : 'bg-white text-slate-500 border-slate-200 hover:border-[#63A59F]/40')}>
            {c}
          </button>
        ))}
        <div className="mr-auto">
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-slate-600 outline-none">
            <option value="all">كل الأنواع</option>
            <option value="urgent">🚨 عاجل</option>
            <option value="warning">⚠️ تحذير</option>
            <option value="info">ℹ️ معلومة</option>
            <option value="success">✅ نجاح</option>
            <option value="reminder">🔔 تذكير</option>
          </select>
        </div>
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="text-center py-16 text-slate-400">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">🔔</p>
          <p className="text-slate-400">لا يوجد إشعارات</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(n => {
            const cfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.info
            const timeAgo = getTimeAgo(n.createdAt)
            return (
              <div key={n.id} onClick={() => !n.read && markRead(n.id)}
                className={cn(
                  'bg-white border rounded-2xl p-4 flex items-start gap-3 transition-all hover:shadow-sm cursor-pointer',
                  n.read ? 'border-slate-100 opacity-70' : 'border-slate-200 shadow-sm'
                )}>
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 border', cfg.bg)}>
                  {cfg.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={cn('text-sm font-bold', n.read ? 'text-slate-500' : 'text-slate-800')}>{n.title}</p>
                    {!n.read && <div className="w-2 h-2 bg-[#63A59F] rounded-full shrink-0 mt-1.5" />}
                  </div>
                  <p className="text-slate-500 text-xs mt-0.5">{n.message}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-slate-300 text-[10px]">{timeAgo}</span>
                    <span className="text-slate-300 text-[10px]">{n.category}</span>
                    {n.actionUrl && (
                      <a href={n.actionUrl} onClick={e => e.stopPropagation()} className="text-[#63A59F] text-[10px] hover:underline">عرض ←</a>
                    )}
                  </div>
                </div>
                <button onClick={e => { e.stopPropagation(); deleteNotification(n.id) }} className="text-slate-300 hover:text-red-400 text-sm transition-colors shrink-0">×</button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function getTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'الآن'
  if (mins < 60) return `منذ ${mins} دقيقة`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `منذ ${hours} ساعة`
  const days = Math.floor(hours / 24)
  if (days < 30) return `منذ ${days} يوم`
  return `منذ ${Math.floor(days / 30)} شهر`
}
