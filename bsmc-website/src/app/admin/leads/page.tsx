'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

type Lead = {
  id: string
  name: string
  company: string
  phone: string
  email: string
  service: string
  contactMethod: string
  preferredDate: string
  message: string
  status: 'new' | 'contacted' | 'converted' | 'closed'
  date: string
}

const STATUS_LABELS: Record<Lead['status'], { ar: string; color: string }> = {
  new:       { ar: 'جديد',     color: 'bg-blue-500/15 text-blue-300 border-blue-500/30' },
  contacted: { ar: 'تم التواصل', color: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30' },
  converted: { ar: 'عميل',     color: 'bg-[#63A59F]/15 text-[#63A59F] border-[#63A59F]/30' },
  closed:    { ar: 'مغلق',     color: 'bg-white/10 text-white/40 border-white/10' },
}

const STATUS_OPTIONS: Lead['status'][] = ['new', 'contacted', 'converted', 'closed']

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Lead | null>(null)
  const [filter, setFilter] = useState<Lead['status'] | 'all'>('all')

  const load = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/leads')
    if (res.ok) setLeads(await res.json())
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const updateStatus = async (id: string, status: Lead['status']) => {
    await fetch('/api/leads', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l))
    if (selected?.id === id) setSelected(prev => prev ? { ...prev, status } : null)
  }

  const deleteLead = async (id: string) => {
    if (!confirm('حذف هذا العميل نهائياً؟')) return
    await fetch(`/api/leads?id=${id}`, {
      method: 'DELETE',
    })
    setLeads(prev => prev.filter(l => l.id !== id))
    if (selected?.id === id) setSelected(null)
  }

  const filtered = filter === 'all' ? leads : leads.filter(l => l.status === filter)
  const counts = leads.reduce((acc, l) => { acc[l.status] = (acc[l.status] || 0) + 1; return acc }, {} as Record<string, number>)

  return (
    <div dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-white mb-1">العملاء المحتملون</h1>
          <p className="text-white/40 text-sm">{leads.length} طلب إجمالاً</p>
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
              {s === 'all' ? leads.length : (counts[s] || 0)}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-20 text-white/30">جاري التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-white/30">
          <p className="text-4xl mb-4">🤝</p>
          <p>لا توجد طلبات بعد</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-4">
          {/* List */}
          <div className="flex flex-col gap-3">
            {filtered.map(lead => (
              <div
                key={lead.id}
                onClick={() => setSelected(lead)}
                className={cn(
                  'p-5 rounded-2xl border cursor-pointer transition-all',
                  selected?.id === lead.id
                    ? 'bg-[#63A59F]/8 border-[#63A59F]/30'
                    : 'bg-white/[0.02] border-white/12 hover:border-white/20'
                )}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <p className="text-white font-semibold">{lead.name}</p>
                    {lead.company && <p className="text-white/40 text-xs mt-0.5">{lead.company}</p>}
                  </div>
                  <span className={cn('text-xs px-2.5 py-1 rounded-full border font-mono shrink-0', STATUS_LABELS[lead.status].color)}>
                    {STATUS_LABELS[lead.status].ar}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-white/30 font-mono mt-2">
                  <span>📞 {lead.phone}</span>
                  {lead.service && <span>• {lead.service}</span>}
                </div>
                {lead.contactMethod && (
                  <p className="text-[#63A59F] text-xs mt-1 font-mono">⏰ {lead.contactMethod}</p>
                )}
                <p className="text-white/20 text-xs mt-2 font-mono">
                  {new Date(lead.date).toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' })}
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
                  {selected.company && <p className="text-white/50 text-sm mt-0.5">{selected.company}</p>}
                </div>
                <button onClick={() => setSelected(null)} className="text-white/30 hover:text-white text-xl leading-none">✕</button>
              </div>

              <div className="space-y-4 mb-6">
                {[
                  { label: 'الجوال',                value: selected.phone },
                  { label: 'البريد الإلكتروني',    value: selected.email || '—' },
                  { label: 'الخدمة المطلوبة',       value: selected.service || '—' },
                  { label: 'طريقة التواصل',         value: selected.contactMethod || '—' },
                  { label: 'الوقت المناسب',         value: selected.preferredDate || '—' },
                  { label: 'تاريخ الطلب',           value: new Date(selected.date).toLocaleDateString('ar-SA') },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-white/30 font-mono text-xs uppercase mb-1">{label}</p>
                    <p className="text-white text-sm break-all">{value}</p>
                  </div>
                ))}

                {selected.message && (
                  <div>
                    <p className="text-white/30 font-mono text-xs uppercase mb-1">رسالة</p>
                    <p className="text-white/80 text-sm leading-relaxed whitespace-pre-wrap">{selected.message}</p>
                  </div>
                )}
              </div>

              {/* Quick actions */}
              <div className="flex gap-2 mb-4">
                <a
                  href={`tel:${selected.phone}`}
                  className="flex-1 py-2.5 rounded-xl bg-[#63A59F]/10 text-[#63A59F] border border-[#63A59F]/20 hover:bg-[#63A59F]/20 transition-colors text-sm font-mono text-center"
                >
                  📞 اتصال
                </a>
                {selected.email && (
                  <a
                    href={`mailto:${selected.email}`}
                    className="flex-1 py-2.5 rounded-xl bg-white/[0.07] text-white/60 border border-white/10 hover:text-white transition-colors text-sm font-mono text-center"
                  >
                    ✉ إيميل
                  </a>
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
                onClick={() => deleteLead(selected.id)}
                className="w-full py-2.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors text-sm font-mono"
              >
                حذف السجل
              </button>
            </div>
          ) : (
            <div className="hidden lg:flex items-center justify-center py-20 text-white/20 text-sm">
              اختر عميلاً لعرض تفاصيله
            </div>
          )}
        </div>
      )}
    </div>
  )
}
