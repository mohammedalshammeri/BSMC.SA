'use client'

import { useState, useEffect, useCallback } from 'react'

export default function PersonalDashboardPage() {
  const [data, setData] = useState<Record<string, any[]>>({})
  const [loading, setLoading] = useState(true)
  const [greeting, setGreeting] = useState('')

  const load = useCallback(async () => {
    const sections = ['hr_employees', 'tickets', 'notifications', 'workflows', 'calendar_events', 'crm_deals', 'finance_invoices', 'company_news']
    const results = await Promise.all(
      sections.map(s => fetch(`/api/admin/data?section=${s}`).then(r => r.ok ? r.json() : []).catch(() => []))
    )
    const map: Record<string, any[]> = {}
    sections.forEach((s, i) => map[s] = Array.isArray(results[i]) ? results[i] : [])
    setData(map); setLoading(false)
  }, [])

  useEffect(() => {
    load()
    const hr = new Date().getHours()
    setGreeting(hr < 12 ? 'صباح الخير' : hr < 17 ? 'مساء الخير' : 'مساء النور')
  }, [load])

  if (loading) return <div className="text-center py-20 text-slate-400">جار التحميل...</div>

  const tickets = data.tickets || []; const notifs = data.notifications || []
  const workflows = data.workflows || []; const events = data.calendar_events || []
  const deals = data.crm_deals || []; const invoices = data.finance_invoices || []

  const openTickets = tickets.filter((t: any) => t.status === 'open' || t.status === 'in_progress')
  const unreadNotifs = notifs.filter((n: any) => !n.read)
  const activeWfs = workflows.filter((w: any) => w.status === 'active')
  const todayStr = new Date().toISOString().split('T')[0]
  const todayEvents = events.filter((e: any) => (e.date || '').startsWith(todayStr))
  const pendingInv = invoices.filter((i: any) => i.status === 'pending')
  const activeDeals = deals.filter((d: any) => !['closed_won', 'closed_lost', 'won', 'lost'].includes(d.stage))

  const widgets = [
    { icon: '🎫', label: 'تذاكر مفتوحة', value: openTickets.length, color: '#3B82F6', sub: `${tickets.length} إجمالي` },
    { icon: '🔔', label: 'إشعارات جديدة', value: unreadNotifs.length, color: '#EC4899', sub: `${notifs.length} إجمالي` },
    { icon: '🔄', label: 'سير عمل نشط', value: activeWfs.length, color: '#F59E0B', sub: `${workflows.length} إجمالي` },
    { icon: '📅', label: 'أحداث اليوم', value: todayEvents.length, color: '#10B981', sub: todayStr },
    { icon: '🧾', label: 'فواتير معلقة', value: pendingInv.length, color: '#F97316', sub: `${invoices.length} إجمالي` },
    { icon: '🤝', label: 'صفقات نشطة', value: activeDeals.length, color: '#6366F1', sub: `${deals.length} إجمالي` },
  ]

  return (
    <div dir="rtl" className="space-y-6">
      <div className="bg-gradient-to-l from-[#63A59F]/10 to-transparent border border-[#63A59F]/20 rounded-3xl p-6">
        <p className="text-sm text-[#63A59F]">{greeting} 👋</p>
        <h1 className="text-xl font-black text-slate-800 mt-1">لوحتي الشخصية</h1>
        <p className="text-slate-400 text-xs mt-1">{new Date().toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {widgets.map(w => (
          <div key={w.label} className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{w.icon}</span>
              <div>
                <p className="text-2xl font-black" style={{ color: w.color }}>{w.value}</p>
                <p className="text-slate-500 text-xs">{w.label}</p>
                <p className="text-slate-300 text-[10px]">{w.sub}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Today's Events */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-700 mb-3">📅 أحداث اليوم</h3>
          {todayEvents.length === 0 ? <p className="text-slate-400 text-xs">لا يوجد أحداث اليوم</p> : (
            <div className="space-y-2">
              {todayEvents.slice(0, 5).map((e: any, i: number) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-sm">📅</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-700 truncate">{e.title}</p>
                    <p className="text-[10px] text-slate-400">{e.time || e.type || '—'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Notifications */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-700 mb-3">🔔 آخر الإشعارات</h3>
          {notifs.length === 0 ? <p className="text-slate-400 text-xs">لا يوجد إشعارات</p> : (
            <div className="space-y-2">
              {notifs.slice(0, 5).map((n: any, i: number) => (
                <div key={i} className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${n.read ? 'bg-slate-300' : 'bg-[#63A59F]'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-700 truncate">{n.title || n.message}</p>
                    <p className="text-[10px] text-slate-400">{n.type || '—'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Active Workflows */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-700 mb-3">🔄 سير عمل نشط</h3>
          {activeWfs.length === 0 ? <p className="text-slate-400 text-xs">لا يوجد سير عمل نشط</p> : (
            <div className="space-y-2">
              {activeWfs.slice(0, 5).map((w: any, i: number) => {
                const done = (w.steps || []).filter((s: any) => s.status !== 'pending').length
                const total = (w.steps || []).length || 1
                return (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-sm">🔄</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-700 truncate">{w.templateName || w.id}</p>
                      <div className="w-full h-1 bg-slate-100 rounded-full mt-1"><div className="h-full bg-amber-400 rounded-full" style={{ width: `${(done / total) * 100}%` }} /></div>
                    </div>
                    <span className="text-[10px] text-amber-600 font-bold">{Math.round((done / total) * 100)}%</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Open Tickets */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-700 mb-3">🎫 تذاكر مفتوحة</h3>
          {openTickets.length === 0 ? <p className="text-slate-400 text-xs">لا يوجد تذاكر مفتوحة</p> : (
            <div className="space-y-2">
              {openTickets.slice(0, 5).map((t: any, i: number) => (
                <div key={i} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${t.priority === 'urgent' ? 'bg-red-50 border border-red-200' : 'bg-blue-50 border border-blue-200'}`}>
                    {t.priority === 'urgent' ? '🔴' : '🔵'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-700 truncate">{t.title}</p>
                    <p className="text-[10px] text-slate-400">{t.id} · {t.category}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Company News */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-700">📰 آخر أخبار الشركة</h3>
          {(data.company_news || []).length > 0 && (
            <span className="text-[10px] bg-[#63A59F]/10 text-[#63A59F] px-2 py-0.5 rounded-full font-bold">{(data.company_news || []).length} خبر</span>
          )}
        </div>
        {(data.company_news || []).length === 0 ? (
          <div className="text-center py-6">
            <p className="text-3xl mb-2">📰</p>
            <p className="text-slate-400 text-xs">لا يوجد أخبار حالياً</p>
          </div>
        ) : (
          <div className="space-y-3">
            {(data.company_news || []).sort((a: any, b: any) => (b.createdAt || '').localeCompare(a.createdAt || '')).slice(0, 5).map((news: any, i: number) => (
              <div key={i} className="flex gap-3 p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#63A59F]/20 to-[#63A59F]/5 flex items-center justify-center text-lg shrink-0">
                  {news.icon || '📢'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-700">{news.title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{news.body || news.content || ''}</p>
                  <p className="text-[10px] text-slate-300 mt-1">{news.createdAt ? new Date(news.createdAt).toLocaleDateString('ar-SA') : ''}</p>
                </div>
                {news.priority === 'high' && <span className="text-[9px] bg-red-50 text-red-500 border border-red-100 px-1.5 py-0.5 rounded-full h-fit">عاجل</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-700 mb-3">⚡ إجراءات سريعة</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {[
            { icon: '🎫', label: 'تذكرة جديدة', href: '/admin/tickets' },
            { icon: '📅', label: 'حدث جديد', href: '/admin/calendar' },
            { icon: '🔄', label: 'بدء سير عمل', href: '/admin/workflows' },
            { icon: '📊', label: 'مؤشرات الأداء', href: '/admin/analytics/kpi' },
          ].map(a => (
            <a key={a.label} href={a.href} className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-[#63A59F]/30 transition text-sm">
              <span>{a.icon}</span>
              <span className="text-xs font-medium text-slate-600">{a.label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
