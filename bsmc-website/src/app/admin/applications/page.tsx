'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

type Application = {
  id: string
  name: string
  email: string
  phone: string
  linkedin: string
  message: string
  jobTitle: string
  status: 'new' | 'reviewed' | 'shortlisted' | 'rejected'
  date: string
}

const STATUS_LABELS: Record<Application['status'], { ar: string; color: string }> = {
  new:         { ar: 'جديد',       color: 'bg-blue-500/15 text-blue-300 border-blue-500/30' },
  reviewed:    { ar: 'مراجع',      color: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30' },
  shortlisted: { ar: 'مختار',      color: 'bg-[#63A59F]/15 text-[#63A59F] border-[#63A59F]/30' },
  rejected:    { ar: 'مرفوض',      color: 'bg-red-500/15 text-red-400 border-red-500/30' },
}

const STATUS_OPTIONS: Application['status'][] = ['new', 'reviewed', 'shortlisted', 'rejected']

export default function ApplicationsPage() {
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Application | null>(null)
  const [filter, setFilter] = useState<Application['status'] | 'all'>('all')

  const load = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/applications')
    if (res.ok) setApps(await res.json())
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const updateStatus = async (id: string, status: Application['status']) => {
    await fetch('/api/applications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    setApps(prev => prev.map(a => a.id === id ? { ...a, status } : a))
    if (selected?.id === id) setSelected(prev => prev ? { ...prev, status } : null)
  }

  const deleteApp = async (id: string) => {
    if (!confirm('حذف هذا الطلب نهائياً؟')) return
    await fetch(`/api/applications?id=${id}`, {
      method: 'DELETE',
    })
    setApps(prev => prev.filter(a => a.id !== id))
    if (selected?.id === id) setSelected(null)
  }

  const filtered = filter === 'all' ? apps : apps.filter(a => a.status === filter)
  const counts = apps.reduce((acc, a) => { acc[a.status] = (acc[a.status] || 0) + 1; return acc }, {} as Record<string, number>)

  return (
    <div dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-white mb-1">طلبات التوظيف</h1>
          <p className="text-white/40 text-sm">{apps.length} طلب إجمالاً</p>
        </div>
        <button onClick={load} className="px-4 py-2 bg-white/[0.07] border border-white/10 rounded-xl text-white/60 hover:text-white text-sm transition-colors">
          تحديث
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {(['all', ...STATUS_OPTIONS] as const).map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={cn(
              'px-4 py-2 rounded-xl text-sm font-medium border transition-all',
              filter === s
                ? 'bg-[#63A59F]/15 text-[#63A59F] border-[#63A59F]/30'
                : 'bg-white/[0.03] text-white/40 border-white/10 hover:text-white'
            )}
          >
            {s === 'all' ? 'الكل' : STATUS_LABELS[s].ar}
            <span className="mr-2 font-mono text-xs opacity-60">
              {s === 'all' ? apps.length : (counts[s] || 0)}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-20 text-white/30">جاري التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-white/30">
          <p className="text-4xl mb-4">📋</p>
          <p>لا توجد طلبات بعد</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-4">
          {/* List */}
          <div className="flex flex-col gap-3">
            {filtered.map(app => (
              <div
                key={app.id}
                onClick={() => setSelected(app)}
                className={cn(
                  'p-5 rounded-2xl border cursor-pointer transition-all',
                  selected?.id === app.id
                    ? 'bg-[#63A59F]/8 border-[#63A59F]/30'
                    : 'bg-white/[0.02] border-white/12 hover:border-white/20'
                )}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <p className="text-white font-semibold">{app.name}</p>
                    <p className="text-white/40 text-xs mt-0.5 font-mono">{app.email}</p>
                  </div>
                  <span className={cn('text-xs px-2.5 py-1 rounded-full border font-mono shrink-0', STATUS_LABELS[app.status].color)}>
                    {STATUS_LABELS[app.status].ar}
                  </span>
                </div>
                <p className="text-[#63A59F] text-xs font-mono truncate">{app.jobTitle}</p>
                <p className="text-white/25 text-xs mt-2 font-mono">
                  {new Date(app.date).toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' })}
                </p>
              </div>
            ))}
          </div>

          {/* Detail Panel */}
          {selected ? (
            <div className="bg-[#1A1A26] border border-white/12 rounded-2xl p-6 self-start sticky top-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-xl font-black text-white">{selected.name}</h2>
                  <p className="text-[#63A59F] text-sm font-mono mt-1">{selected.jobTitle}</p>
                </div>
                <button onClick={() => setSelected(null)} className="text-white/30 hover:text-white text-xl leading-none">✕</button>
              </div>

              <div className="space-y-4 mb-6">
                {[
                  { label: 'البريد الإلكتروني', value: selected.email },
                  { label: 'الجوال',             value: selected.phone || '—' },
                  { label: 'LinkedIn/Portfolio', value: selected.linkedin || '—' },
                  { label: 'تاريخ التقديم',      value: new Date(selected.date).toLocaleDateString('ar-SA') },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-white/30 font-mono text-xs uppercase mb-1">{label}</p>
                    <p className="text-white text-sm break-all">{value}</p>
                  </div>
                ))}

                {selected.message && (
                  <div>
                    <p className="text-white/30 font-mono text-xs uppercase mb-1">رسالة تعريفية</p>
                    <p className="text-white/80 text-sm leading-relaxed whitespace-pre-wrap">{selected.message}</p>
                  </div>
                )}
              </div>

              {/* Status changer */}
              <div className="mb-4">
                <p className="text-white/30 font-mono text-xs uppercase mb-2">تغيير الحالة</p>
                <div className="flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map(s => (
                    <button
                      key={s}
                      onClick={() => updateStatus(selected.id, s)}
                      className={cn(
                        'px-3 py-1.5 rounded-lg text-xs font-mono border transition-all',
                        selected.status === s
                          ? STATUS_LABELS[s].color + ' font-bold'
                          : 'bg-white/[0.03] text-white/40 border-white/10 hover:text-white'
                      )}
                    >
                      {STATUS_LABELS[s].ar}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => deleteApp(selected.id)}
                className="w-full py-2.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors text-sm font-mono"
              >
                حذف الطلب
              </button>
            </div>
          ) : (
            <div className="hidden lg:flex items-center justify-center py-20 text-white/20 text-sm">
              اختر طلباً لعرض تفاصيله
            </div>
          )}
        </div>
      )}
    </div>
  )
}
