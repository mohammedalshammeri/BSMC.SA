'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

/* ── Types ─────────────────────────────────────────────── */
type Post = {
  id: string
  clientName: string
  platform: string
  type: string
  caption: string
  mediaUrl: string
  publishDate: string
  publishTime: string
  status: 'idea' | 'in_design' | 'ready' | 'scheduled' | 'published' | 'cancelled'
  assignedTo: string
  notes: string
  createdAt: string
}

const PLATFORMS = ['Instagram', 'Facebook', 'TikTok', 'Snapchat', 'Twitter/X', 'LinkedIn', 'YouTube']
const POST_TYPES = ['صورة', 'ريلز', 'ستوري', 'كاروسيل', 'فيديو', 'نص', 'بث مباشر']
const STATUS_CFG = {
  idea:       { label: 'فكرة',      color: 'text-white/40',    bg: 'bg-white/5',        border: 'border-white/10'       },
  in_design:  { label: 'تصميم',     color: 'text-purple-400',  bg: 'bg-purple-500/10',  border: 'border-purple-500/20'  },
  ready:      { label: 'جاهز',      color: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20'    },
  scheduled:  { label: 'مجدول',     color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20'   },
  published:  { label: 'منشور',     color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  cancelled:  { label: 'ملغي',      color: 'text-red-400',     bg: 'bg-red-500/10',     border: 'border-red-500/20'     },
}
const PLATFORM_COLORS: Record<string, string> = {
  Instagram: '#E1306C', Facebook: '#1877F2', TikTok: '#010101',
  Snapchat: '#FFFC00', 'Twitter/X': '#1DA1F2', LinkedIn: '#0A66C2', YouTube: '#FF0000',
}
const DAYS_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
const MONTHS_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']

const empty = (): Omit<Post, 'id' | 'createdAt'> => ({
  clientName: '', platform: 'Instagram', type: 'صورة', caption: '',
  mediaUrl: '', publishDate: new Date().toISOString().slice(0, 10),
  publishTime: '09:00', status: 'idea', assignedTo: '', notes: '',
})

const inputCls = 'w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/25'
const selectCls = 'w-full bg-[#111119] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-white/40 text-xs font-mono uppercase tracking-wider">{label}</label>
      {children}
    </div>
  )
}

function getWeekDates(base: Date) {
  const start = new Date(base)
  start.setDate(base.getDate() - base.getDay())
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start); d.setDate(start.getDate() + i); return d
  })
}

export default function CalendarPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState<Post | null>(null)
  const [form, setForm] = useState(empty())
  const [saving, setSaving] = useState(false)
  const [view, setView] = useState<'week' | 'month' | 'list'>('week')
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [filterClient, setFilterClient] = useState('all')
  const [filterPlatform, setFilterPlatform] = useState('all')

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/data?section=mkt_calendar')
    if (res.ok) setPosts(await res.json())
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const persist = async (list: Post[]) => {
    await fetch('/api/admin/data?section=mkt_calendar', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list),
    })
  }

  const f = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }))

  const openAdd = (date?: string) => {
    const df = empty()
    if (date) df.publishDate = date
    setForm(df); setEditItem(null); setShowModal(true)
  }
  const openEdit = (p: Post) => { setForm({ ...p }); setEditItem(p); setShowModal(true) }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let next: Post[]
    if (editItem) {
      next = posts.map(p => p.id === editItem.id ? { ...p, ...form } : p)
    } else {
      next = [...posts, { ...form, id: `post_${Date.now()}`, createdAt: new Date().toISOString() }]
    }
    await persist(next); setPosts(next); setSaving(false); setShowModal(false)
  }

  const deletePost = async (id: string) => {
    if (!confirm('حذف المنشور؟')) return
    const next = posts.filter(p => p.id !== id)
    await persist(next); setPosts(next)
  }

  const clients = [...new Set(posts.map(p => p.clientName).filter(Boolean))]

  const filtered = posts.filter(p => {
    if (filterClient !== 'all' && p.clientName !== filterClient) return false
    if (filterPlatform !== 'all' && p.platform !== filterPlatform) return false
    return true
  })

  const getDatePosts = (dateStr: string) =>
    filtered.filter(p => p.publishDate === dateStr)

  /* ── Week View ── */
  const weekDates = getWeekDates(currentWeek)

  /* ── Month View ── */
  const monthFirstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1)
  const monthLastDay  = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0)
  const calStart = new Date(monthFirstDay); calStart.setDate(1 - monthFirstDay.getDay())
  const calCells: Date[] = []
  for (let d = new Date(calStart); calCells.length < 42; d.setDate(d.getDate() + 1)) {
    calCells.push(new Date(d))
  }

  const fmtDate = (d: Date) => d.toISOString().slice(0, 10)
  const todayStr = new Date().toISOString().slice(0, 10)

  return (
    <div dir="rtl" className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">تقويم المحتوى</h1>
          <p className="text-white/40 text-sm mt-0.5">جدولة المنشورات عبر جميع المنصات</p>
        </div>
        <div className="flex gap-2">
          <div className="flex bg-white/5 border border-white/10 rounded-xl p-1 gap-1">
            {(['week', 'month', 'list'] as const).map(v => (
              <button key={v} onClick={() => setView(v)}
                className={cn('px-3 py-1 rounded-lg text-xs transition-all', view === v ? 'bg-[#63A59F] text-black font-bold' : 'text-white/50 hover:text-white')}>
                {v === 'week' ? 'أسبوعي' : v === 'month' ? 'شهري' : 'قائمة'}
              </button>
            ))}
          </div>
          <button onClick={() => openAdd()} className="bg-[#63A59F] text-black font-bold px-4 py-2 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ منشور</button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <select value={filterClient} onChange={e => setFilterClient(e.target.value)} className="bg-[#111119] border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none w-36">
          <option value="all">كل العملاء</option>
          {clients.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filterPlatform} onChange={e => setFilterPlatform(e.target.value)} className="bg-[#111119] border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none w-36">
          <option value="all">كل المنصات</option>
          {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        {/* Stats row */}
        <div className="mr-auto flex gap-3 text-xs text-white/40">
          {Object.entries(STATUS_CFG).map(([k, v]) => {
            const count = filtered.filter(p => p.status === k).length
            return count > 0 ? (
              <span key={k} className={`${v.color}`}>{v.label}: {count}</span>
            ) : null
          })}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : (
        <>
          {/* ── WEEK VIEW ── */}
          {view === 'week' && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <button onClick={() => { const d = new Date(currentWeek); d.setDate(d.getDate() - 7); setCurrentWeek(d) }}
                  className="text-white/50 hover:text-white px-3 py-1 border border-white/10 rounded-lg text-sm transition-all">‹ السابق</button>
                <span className="text-white/70 text-sm font-medium">
                  {weekDates[0].getDate()} {MONTHS_AR[weekDates[0].getMonth()]} — {weekDates[6].getDate()} {MONTHS_AR[weekDates[6].getMonth()]} {weekDates[0].getFullYear()}
                </span>
                <button onClick={() => { const d = new Date(currentWeek); d.setDate(d.getDate() + 7); setCurrentWeek(d) }}
                  className="text-white/50 hover:text-white px-3 py-1 border border-white/10 rounded-lg text-sm transition-all">التالي ›</button>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {weekDates.map(date => {
                  const ds = fmtDate(date)
                  const dayPosts = getDatePosts(ds)
                  const isToday = ds === todayStr
                  return (
                    <div key={ds} className={cn('rounded-xl border min-h-[120px] p-2', isToday ? 'border-[#63A59F]/40 bg-[#63A59F]/5' : 'border-white/[0.06] bg-[#181824]')}>
                      <div className="flex items-center justify-between mb-2">
                        <span className={cn('text-xs font-medium', isToday ? 'text-[#63A59F]' : 'text-white/50')}>{DAYS_AR[date.getDay()]}</span>
                        <span className={cn('text-xs font-mono', isToday ? 'text-[#63A59F] font-bold' : 'text-white/30')}>{date.getDate()}</span>
                      </div>
                      <div className="space-y-1">
                        {dayPosts.map(p => {
                          const st = STATUS_CFG[p.status]
                          const pc = PLATFORM_COLORS[p.platform] || '#63A59F'
                          return (
                            <button key={p.id} onClick={() => openEdit(p)} title={p.caption}
                              className="w-full text-right rounded-lg px-2 py-1 text-[10px] hover:opacity-90 transition-opacity space-y-0.5"
                              style={{ background: `${pc}18`, border: `1px solid ${pc}30` }}>
                              <div className="flex items-center gap-1">
                                <span className="font-medium truncate" style={{ color: pc }}>{p.platform}</span>
                                <span className={cn('mr-auto text-[9px]', st.color)}>{st.label}</span>
                              </div>
                              {p.publishTime && <p className="text-white/40 font-mono">{p.publishTime}</p>}
                            </button>
                          )
                        })}
                        <button onClick={() => openAdd(ds)}
                          className="w-full text-center text-white/15 hover:text-white/40 text-[18px] leading-none transition-colors">+</button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* ── MONTH VIEW ── */}
          {view === 'month' && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <button onClick={() => { const d = new Date(currentMonth); d.setMonth(d.getMonth() - 1); setCurrentMonth(d) }}
                  className="text-white/50 hover:text-white px-3 py-1 border border-white/10 rounded-lg text-sm transition-all">‹ السابق</button>
                <span className="text-white/70 text-sm font-medium">
                  {MONTHS_AR[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                </span>
                <button onClick={() => { const d = new Date(currentMonth); d.setMonth(d.getMonth() + 1); setCurrentMonth(d) }}
                  className="text-white/50 hover:text-white px-3 py-1 border border-white/10 rounded-lg text-sm transition-all">التالي ›</button>
              </div>
              <div className="grid grid-cols-7 gap-1 mb-1">
                {DAYS_AR.map(d => <p key={d} className="text-center text-white/25 text-[10px] py-1 font-mono">{d.slice(0, 3)}</p>)}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {calCells.map((date, i) => {
                  const ds = fmtDate(date)
                  const isCurrentMonth = date.getMonth() === currentMonth.getMonth()
                  const dayPosts = getDatePosts(ds)
                  const isToday = ds === todayStr
                  return (
                    <div key={i} onClick={() => openAdd(ds)}
                      className={cn('rounded-lg border min-h-[64px] p-1.5 cursor-pointer transition-all hover:border-white/15',
                        isToday ? 'border-[#63A59F]/40 bg-[#63A59F]/5' : isCurrentMonth ? 'border-white/[0.06] bg-[#181824]' : 'border-white/[0.03] bg-[#111119]')}>
                      <p className={cn('text-[10px] font-mono mb-1', isToday ? 'text-[#63A59F] font-bold' : isCurrentMonth ? 'text-white/40' : 'text-white/15')}>
                        {date.getDate()}
                      </p>
                      <div className="space-y-0.5">
                        {dayPosts.slice(0, 3).map(p => {
                          const pc = PLATFORM_COLORS[p.platform] || '#63A59F'
                          return (
                            <div key={p.id} onClick={e => { e.stopPropagation(); openEdit(p) }}
                              className="w-full rounded px-1 py-0.5 text-[9px] truncate"
                              style={{ background: `${pc}20`, color: pc }}>
                              {p.platform}
                            </div>
                          )
                        })}
                        {dayPosts.length > 3 && <p className="text-[9px] text-white/30 text-center">+{dayPosts.length - 3}</p>}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* ── LIST VIEW ── */}
          {view === 'list' && (
            <div className="space-y-2">
              {filtered.length === 0 ? (
                <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">📅</p><p>لا توجد منشورات</p></div>
              ) : (
                [...filtered].sort((a, b) => a.publishDate.localeCompare(b.publishDate)).map(p => {
                  const st = STATUS_CFG[p.status]
                  const pc = PLATFORM_COLORS[p.platform] || '#63A59F'
                  return (
                    <div key={p.id} className="bg-[#181824] border border-white/[0.07] rounded-xl p-4 flex items-center gap-4 hover:border-white/10 transition-all">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ background: pc }} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium" style={{ color: pc }}>{p.platform}</span>
                          <span className="text-white/30 text-xs">•</span>
                          <span className="text-white/50 text-xs">{p.clientName}</span>
                          <span className="text-white/30 text-xs">•</span>
                          <span className="text-white/40 text-xs font-mono">{p.publishDate} {p.publishTime}</span>
                        </div>
                        <p className="text-white/60 text-xs mt-0.5 truncate">{p.caption || p.type}</p>
                      </div>
                      <span className={cn('text-[11px] border px-2 py-0.5 rounded-full shrink-0', st.bg, st.color, st.border)}>{st.label}</span>
                      <div className="flex gap-1.5 shrink-0">
                        <button onClick={() => openEdit(p)} className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1 rounded-lg transition-all">✎</button>
                        <button onClick={() => deletePost(p.id)} className="text-white/20 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-2 py-1 rounded-lg transition-all">✕</button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          )}
        </>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center px-4 overflow-y-auto py-8">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-lg shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold">{editItem ? 'تعديل المنشور' : 'منشور جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="العميل">
                  <input value={form.clientName} onChange={e => f('clientName', e.target.value)} className={inputCls} placeholder="اسم العميل..." />
                </Field>
                <Field label="المنصة">
                  <select value={form.platform} onChange={e => f('platform', e.target.value)} className={selectCls}>
                    {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </Field>
                <Field label="نوع المحتوى">
                  <select value={form.type} onChange={e => f('type', e.target.value)} className={selectCls}>
                    {POST_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </Field>
                <Field label="الحالة">
                  <select value={form.status} onChange={e => f('status', e.target.value)} className={selectCls}>
                    {Object.entries(STATUS_CFG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </Field>
                <Field label="تاريخ النشر">
                  <input type="date" value={form.publishDate} onChange={e => f('publishDate', e.target.value)} className={inputCls} />
                </Field>
                <Field label="وقت النشر">
                  <input type="time" value={form.publishTime} onChange={e => f('publishTime', e.target.value)} className={inputCls} />
                </Field>
              </div>
              <Field label="النص (Caption)">
                <textarea value={form.caption} onChange={e => f('caption', e.target.value)} className={`${inputCls} h-20 resize-none`} placeholder="نص المنشور..." />
              </Field>
              <Field label="رابط الميديا">
                <input value={form.mediaUrl} onChange={e => f('mediaUrl', e.target.value)} className={inputCls} placeholder="https://..." />
              </Field>
              <Field label="المسؤول عن التنفيذ">
                <input value={form.assignedTo} onChange={e => f('assignedTo', e.target.value)} className={inputCls} placeholder="اسم المسؤول..." />
              </Field>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm disabled:opacity-50">
                  {saving ? 'جار الحفظ...' : editItem ? 'حفظ التعديلات' : 'إضافة المنشور'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
