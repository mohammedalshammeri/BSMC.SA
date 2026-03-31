'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

type PostStatus = 'draft' | 'scheduled' | 'published' | 'archived'
type Platform = 'instagram' | 'twitter' | 'linkedin' | 'facebook' | 'tiktok' | 'snapchat'

type SocialPost = {
  id: string
  platform: Platform
  status: PostStatus
  caption: string
  hashtags: string
  mediaUrl: string   // uploaded image URL or empty
  scheduledAt: string // ISO datetime, empty if draft
  publishedAt: string
  notes: string
  createdAt: string
}

const PLATFORMS: { id: Platform; label: string; color: string; bg: string; icon: string }[] = [
  { id: 'instagram', label: 'Instagram', color: '#E1306C', bg: 'bg-pink-500/10',   icon: '📸' },
  { id: 'twitter',   label: 'X (Twitter)', color: '#1DA1F2', bg: 'bg-sky-500/10', icon: '🐦' },
  { id: 'linkedin',  label: 'LinkedIn',  color: '#0077B5', bg: 'bg-blue-600/10',  icon: '💼' },
  { id: 'facebook',  label: 'Facebook',  color: '#1877F2', bg: 'bg-blue-500/10',  icon: '📘' },
  { id: 'tiktok',    label: 'TikTok',    color: '#010101', bg: 'bg-white/5',       icon: '🎵' },
  { id: 'snapchat',  label: 'Snapchat',  color: '#FFFC00', bg: 'bg-yellow-400/10', icon: '👻' },
]

const STATUSES: { id: PostStatus; label: string; color: string; bg: string }[] = [
  { id: 'draft',     label: 'مسودة',     color: '#6B7280', bg: 'bg-gray-500/10 border-gray-500/20' },
  { id: 'scheduled', label: 'مجدول',    color: '#3B82F6', bg: 'bg-blue-500/10 border-blue-500/20' },
  { id: 'published', label: 'منشور',    color: '#10B981', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  { id: 'archived',  label: 'مؤرشف',    color: '#6B7280', bg: 'bg-gray-500/5 border-gray-500/10' },
]

const emptyPost = (): Omit<SocialPost, 'id' | 'createdAt'> => ({
  platform: 'instagram', status: 'draft',
  caption: '', hashtags: '', mediaUrl: '',
  scheduledAt: '', publishedAt: '', notes: '',
})

const fmtDateTime = (iso: string) => {
  if (!iso) return ''
  return new Date(iso).toLocaleString('ar-SA', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}
const fmtDateOnly = (iso: string) => {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('ar-SA', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })
}

// Group posts by calendar date
function groupByDate(posts: SocialPost[]): Record<string, SocialPost[]> {
  const groups: Record<string, SocialPost[]> = {}
  for (const p of posts) {
    if (p.scheduledAt || p.publishedAt) {
      const key = (p.scheduledAt || p.publishedAt).split('T')[0]
      if (!groups[key]) groups[key] = []
      groups[key].push(p)
    }
  }
  return groups
}

type View = 'calendar' | 'list'

export default function SocialPage() {
  const [posts, setPosts] = useState<SocialPost[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<View>('list')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterPlatform, setFilterPlatform] = useState<string>('all')
  const [showModal, setShowModal] = useState(false)
  const [editPost, setEditPost] = useState<SocialPost | null>(null)
  const [form, setForm] = useState(emptyPost())
  const [saving, setSaving] = useState(false)
  // Calendar: currently shown month
  const [calMonth, setCalMonth] = useState(() => {
    const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/data?section=social_posts')
      if (res.ok) setPosts(await res.json())
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const savePosts = async (list: SocialPost[]) => {
    await fetch('/api/admin/data?section=social_posts', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(list),
    })
  }

  const openAdd = (defaults?: Partial<typeof form>) => {
    setForm({ ...emptyPost(), ...defaults })
    setEditPost(null); setShowModal(true)
  }
  const openEdit = (p: SocialPost) => {
    setForm({ platform: p.platform, status: p.status, caption: p.caption, hashtags: p.hashtags, mediaUrl: p.mediaUrl, scheduledAt: p.scheduledAt, publishedAt: p.publishedAt, notes: p.notes })
    setEditPost(p); setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let updated: SocialPost[]
    if (editPost) {
      updated = posts.map(p => p.id === editPost.id ? { ...p, ...form } : p)
    } else {
      updated = [...posts, { ...form, id: Date.now().toString(), createdAt: new Date().toISOString() }]
    }
    await savePosts(updated); setPosts(updated); setSaving(false); setShowModal(false)
  }

  const deletePost = async (id: string) => {
    if (!confirm('حذف هذا المنشور؟')) return
    const updated = posts.filter(p => p.id !== id)
    await savePosts(updated); setPosts(updated)
  }

  const changeStatus = async (id: string, status: PostStatus) => {
    const updated = posts.map(p => p.id === id ? {
      ...p, status,
      publishedAt: status === 'published' ? new Date().toISOString() : p.publishedAt,
    } : p)
    await savePosts(updated); setPosts(updated)
  }

  // Filtered list
  const filtered = posts.filter(p => {
    const matchStatus = filterStatus === 'all' || p.status === filterStatus
    const matchPlatform = filterPlatform === 'all' || p.platform === filterPlatform
    return matchStatus && matchPlatform
  }).sort((a, b) => {
    const dateA = a.scheduledAt || a.createdAt
    const dateB = b.scheduledAt || b.createdAt
    return dateA.localeCompare(dateB)
  })

  // Stats
  const stats = {
    total:     posts.length,
    scheduled: posts.filter(p => p.status === 'scheduled').length,
    published: posts.filter(p => p.status === 'published').length,
    draft:     posts.filter(p => p.status === 'draft').length,
  }

  // Calendar data
  const [calYear, calMonthNum] = calMonth.split('-').map(Number)
  const calDaysInMonth = new Date(calYear, calMonthNum, 0).getDate()
  const calFirstDay = new Date(calYear, calMonthNum - 1, 1).getDay() // 0=Sun
  // Adjust for RTL Sunday at end: shift so Saturday=0 for Arabic layout
  const dayOffset = calFirstDay === 0 ? 6 : calFirstDay - 1
  const byDate = groupByDate(posts)

  const prevMonth = () => {
    const [y, m] = calMonth.split('-').map(Number)
    const d = new Date(y, m - 2, 1)
    setCalMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }
  const nextMonth = () => {
    const [y, m] = calMonth.split('-').map(Number)
    const d = new Date(y, m, 1)
    setCalMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }

  const monthName = new Date(calYear, calMonthNum - 1, 1).toLocaleDateString('ar-SA', { month: 'long', year: 'numeric' })

  return (
    <div dir="rtl" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">جدولة التواصل الاجتماعي</h1>
          <p className="text-white/40 text-sm mt-0.5">تخطيط وجدولة منشورات السوشيال ميديا</p>
        </div>
        <div className="flex items-center gap-3">
          {/* View toggle */}
          <div className="flex gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
            {([['list', '≡ قائمة'], ['calendar', '⊞ تقويم']] as const).map(([v, l]) => (
              <button key={v} onClick={() => setView(v)}
                className={cn('px-3 py-1.5 rounded-lg text-sm transition-all', view === v ? 'bg-[#63A59F] text-black font-semibold' : 'text-white/50 hover:text-white')}>
                {l}
              </button>
            ))}
          </div>
          <button onClick={() => openAdd()}
            className="flex items-center gap-2 bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">
            + منشور جديد
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'إجمالي المنشورات', value: stats.total,     icon: '📊' },
          { label: 'مجدولة',           value: stats.scheduled, icon: '🕐' },
          { label: 'منشورة',           value: stats.published, icon: '✅' },
          { label: 'مسودات',           value: stats.draft,     icon: '📝' },
        ].map(s => (
          <div key={s.label} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4">
            <span className="text-xl">{s.icon}</span>
            <p className="text-white font-bold text-2xl mt-1">{s.value}</p>
            <p className="text-white/40 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Platform chips */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFilterPlatform('all')}
          className={cn('px-3 py-1.5 rounded-xl text-xs font-medium border transition-all',
            filterPlatform === 'all' ? 'bg-[#63A59F]/20 border-[#63A59F]/40 text-[#63A59F]' : 'bg-white/5 border-white/10 text-white/40 hover:text-white/70')}>
          كل المنصات
        </button>
        {PLATFORMS.map(pl => (
          <button key={pl.id} onClick={() => setFilterPlatform(pl.id === filterPlatform ? 'all' : pl.id)}
            className={cn('px-3 py-1.5 rounded-xl text-xs font-medium border transition-all flex items-center gap-1.5',
              filterPlatform === pl.id ? `${pl.bg} text-white border-white/20` : 'bg-white/5 border-white/10 text-white/40 hover:text-white/70')}>
            <span>{pl.icon}</span> {pl.label}
          </button>
        ))}
        <div className="mr-auto flex gap-1 bg-white/5 border border-white/10 rounded-xl p-0.5">
          {STATUSES.map(s => (
            <button key={s.id} onClick={() => setFilterStatus(s.id === filterStatus ? 'all' : s.id)}
              className={cn('px-2.5 py-1 rounded-lg text-xs transition-all', filterStatus === s.id ? 'bg-white/15 text-white' : 'text-white/40 hover:text-white/70')}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* ═══ LIST VIEW ═══ */}
      {view === 'list' && (
        <div>
          {loading ? (
            <div className="text-center py-16 text-white/30">جار التحميل...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-white/30">
              <p className="text-4xl mb-3">📱</p>
              <p>لا توجد منشورات — أنشئ أول منشور</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map(post => {
                const pl = PLATFORMS.find(p => p.id === post.platform)!
                const st = STATUSES.find(s => s.id === post.status)!
                return (
                  <div key={post.id} className="bg-[#181824] border border-white/[0.08] rounded-2xl p-4 hover:border-white/15 transition-all group">
                    <div className="flex items-start gap-4">
                      {/* Platform badge */}
                      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 border border-white/10', pl.bg)}>
                        {pl.icon}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1.5">
                          <span className="text-white/50 text-xs font-medium">{pl.label}</span>
                          <span className={cn('text-[10px] border px-2 py-0.5 rounded-full font-medium', st.bg)} style={{ color: st.color }}>{st.label}</span>
                          {post.scheduledAt && (
                            <span className="text-white/25 text-[10px] font-mono">🕐 {fmtDateTime(post.scheduledAt)}</span>
                          )}
                          {post.status === 'published' && post.publishedAt && (
                            <span className="text-emerald-400/60 text-[10px] font-mono">✅ {fmtDateTime(post.publishedAt)}</span>
                          )}
                        </div>
                        <p className="text-white/80 text-sm leading-relaxed line-clamp-2">{post.caption || <span className="italic text-white/20">لا يوجد نص</span>}</p>
                        {post.hashtags && (
                          <p className="text-blue-400/50 text-xs mt-1 truncate">{post.hashtags}</p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        {post.status === 'draft' && (
                          <button onClick={() => changeStatus(post.id, 'scheduled')}
                            className="text-[10px] px-2 py-1 rounded-lg border border-blue-500/30 text-blue-400/70 hover:text-blue-400 bg-blue-500/5 transition-all">
                            جدول
                          </button>
                        )}
                        {post.status === 'scheduled' && (
                          <button onClick={() => changeStatus(post.id, 'published')}
                            className="text-[10px] px-2 py-1 rounded-lg border border-emerald-500/30 text-emerald-400/70 hover:text-emerald-400 bg-emerald-500/5 transition-all">
                            نشر
                          </button>
                        )}
                        {post.status !== 'archived' && (
                          <button onClick={() => changeStatus(post.id, 'archived')}
                            className="text-[10px] px-2 py-1 rounded-lg border border-white/10 text-white/30 hover:text-white/50 bg-white/5 transition-all">
                            أرشفة
                          </button>
                        )}
                        <button onClick={() => openEdit(post)}
                          className="text-[10px] px-2 py-1 rounded-lg border border-white/10 text-white/40 hover:text-white bg-white/5 transition-all">
                          تعديل
                        </button>
                        <button onClick={() => deletePost(post.id)}
                          className="text-[10px] px-2 py-1 rounded-lg border border-red-500/20 text-red-400/40 hover:text-red-400 bg-red-500/5 transition-all">
                          حذف
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ═══ CALENDAR VIEW ═══ */}
      {view === 'calendar' && (
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden">
          {/* Month nav */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
            <button onClick={prevMonth} className="text-white/40 hover:text-white text-xl transition-colors w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/5">‹</button>
            <h3 className="text-white font-semibold">{monthName}</h3>
            <button onClick={nextMonth} className="text-white/40 hover:text-white text-xl transition-colors w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/5">›</button>
          </div>

          {/* Day headers (Mon–Sun) */}
          <div className="grid grid-cols-7 border-b border-white/[0.06]">
            {['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'].map(d => (
              <div key={d} className="px-2 py-2.5 text-center text-white/25 text-[11px] font-medium">{d}</div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7">
            {/* Empty cells before first day */}
            {Array.from({ length: dayOffset }).map((_, i) => (
              <div key={`empty-${i}`} className="min-h-[80px] border-b border-l border-white/[0.04] bg-white/[0.01]" />
            ))}

            {/* Day cells */}
            {Array.from({ length: calDaysInMonth }).map((_, i) => {
              const day = i + 1
              const dateKey = `${calMonth}-${String(day).padStart(2, '0')}`
              const dayPosts = byDate[dateKey] || []
              const today = new Date()
              const isToday = today.getFullYear() === calYear && today.getMonth() + 1 === calMonthNum && today.getDate() === day

              return (
                <div key={day}
                  className={cn('min-h-[80px] border-b border-l border-white/[0.04] p-1.5 transition-colors hover:bg-white/[0.02]',
                    isToday && 'bg-[#63A59F]/5')}>
                  <div className={cn('text-xs font-mono mb-1 w-6 h-6 flex items-center justify-center rounded-full',
                    isToday ? 'bg-[#63A59F] text-black font-bold' : 'text-white/30')}>
                    {day}
                  </div>
                  <div className="space-y-0.5">
                    {dayPosts.slice(0, 3).map(p => {
                      const pl = PLATFORMS.find(x => x.id === p.platform)
                      const st = STATUSES.find(s => s.id === p.status)
                      return (
                        <div key={p.id}
                          onClick={() => openEdit(p)}
                          className={cn('text-[9px] px-1.5 py-0.5 rounded cursor-pointer truncate border transition-all hover:opacity-100', st?.bg ?? '')}
                          style={{ color: st?.color }}>
                          {pl?.icon} {p.caption.substring(0, 20) || p.platform}
                        </div>
                      )
                    })}
                    {dayPosts.length > 3 && (
                      <p className="text-[9px] text-white/25 text-center">+{dayPosts.length - 3} أكثر</p>
                    )}
                  </div>
                  {/* Add button on hover */}
                  <button
                    onClick={() => openAdd({ scheduledAt: `${dateKey}T09:00` })}
                    className="w-full mt-1 text-[9px] text-white/0 hover:text-white/30 transition-colors text-center">
                    + إضافة
                  </button>
                </div>
              )
            })}
          </div>

          {/* Platform legend */}
          <div className="px-4 py-3 border-t border-white/[0.06] flex flex-wrap gap-3">
            {PLATFORMS.map(pl => (
              <span key={pl.id} className="flex items-center gap-1.5 text-[11px] text-white/40">
                {pl.icon} {pl.label}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ═══ MODAL ═══ */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center px-4 overflow-y-auto py-8">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl p-6 w-full max-w-lg shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-bold">{editPost ? 'تعديل المنشور' : 'منشور جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-xl leading-none transition-colors">×</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Platform + Status */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-white/50 text-xs mb-1.5">المنصة</label>
                  <select value={form.platform} onChange={e => setForm(p => ({ ...p, platform: e.target.value as Platform }))}
                    className="w-full bg-[#111119] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50">
                    {PLATFORMS.map(pl => <option key={pl.id} value={pl.id}>{pl.icon} {pl.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-white/50 text-xs mb-1.5">الحالة</label>
                  <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value as PostStatus }))}
                    className="w-full bg-[#111119] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50">
                    {STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                </div>
              </div>

              {/* Caption */}
              <div>
                <label className="block text-white/50 text-xs mb-1.5">نص المنشور (Caption)</label>
                <textarea
                  value={form.caption}
                  onChange={e => setForm(p => ({ ...p, caption: e.target.value }))}
                  rows={4} placeholder="اكتب محتوى المنشور هنا..."
                  className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 resize-none placeholder-white/20 transition-colors"
                />
                <p className="text-white/20 text-[10px] mt-1 text-left">{form.caption.length} حرف</p>
              </div>

              {/* Hashtags */}
              <div>
                <label className="block text-white/50 text-xs mb-1.5">الهاشتاقات</label>
                <input type="text" value={form.hashtags}
                  onChange={e => setForm(p => ({ ...p, hashtags: e.target.value }))}
                  placeholder="#بسم #تسويق #سعودي_عرب"
                  className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/20 transition-colors"
                />
              </div>

              {/* Scheduled date/time */}
              <div>
                <label className="block text-white/50 text-xs mb-1.5">تاريخ ووقت النشر</label>
                <input type="datetime-local" value={form.scheduledAt}
                  onChange={e => setForm(p => ({ ...p, scheduledAt: e.target.value }))}
                  className="w-full bg-[#111119] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 transition-colors"
                />
              </div>

              {/* Media URL */}
              <div>
                <label className="block text-white/50 text-xs mb-1.5">رابط الصورة / الفيديو (اختياري)</label>
                <input type="url" value={form.mediaUrl}
                  onChange={e => setForm(p => ({ ...p, mediaUrl: e.target.value }))}
                  placeholder="https://..."
                  className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/20 transition-colors"
                />
              </div>

              {/* Image preview */}
              {form.mediaUrl && (
                <div className="rounded-xl overflow-hidden border border-white/10 h-32 bg-black">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={form.mediaUrl} alt="preview" className="w-full h-full object-cover opacity-80" />
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-white/50 text-xs mb-1.5">ملاحظات داخلية</label>
                <input type="text" value={form.notes}
                  onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                  placeholder="ملاحظات لفريق العمل..."
                  className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/20 transition-colors"
                />
              </div>

              <div className="flex gap-3 pt-1">
                <button type="submit" disabled={saving}
                  className="flex-1 bg-[#63A59F] text-black font-bold py-2.5 rounded-xl hover:bg-[#7ABFB9] disabled:opacity-50 transition-colors text-sm">
                  {saving ? '...' : editPost ? 'حفظ التغييرات' : 'إنشاء المنشور'}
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
