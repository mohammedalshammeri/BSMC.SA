'use client'

import { useState, useEffect, useCallback } from 'react'

/* ── Types ─────────────────────────────────────────────── */
type FeedbackEntry = {
  id: string
  attendeeName: string
  attendeeType: 'general' | 'vip' | 'speaker' | 'sponsor' | 'other'
  eventName: string
  submittedAt: string
  // Ratings 1-5
  overallRating: number
  venueRating: number
  contentRating: number
  organizationRating: number
  hospitality: number
  // NPS 0-10
  npsScore: number
  // Text
  highlights: string
  improvements: string
  wouldRecommend: boolean
  interestedInFuture: boolean
  source: 'online_form' | 'staff_collected' | 'paper'
}

type EventAnalytics = {
  id: string
  eventName: string
  eventDate: string
  clientName: string
  targetAttendees: number
  actualAttendees: number
  targetBudget: number
  actualBudget: number
  targetLeads: number
  actualLeads: number
  targetROI: number
  actualROI: number
  goalNotes: string
  teamNotes: string
  createdAt: string
}

const inputCls = 'w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/25'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-white/40 text-xs font-mono uppercase tracking-wider">{label}</label>
      {children}
    </div>
  )
}

function Stars({ value, onChange }: { value: number; onChange?: (v: number) => void }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} type="button" onClick={() => onChange?.(n)}
          className={`text-base transition-all ${n <= value ? 'text-amber-400' : 'text-white/15'} ${onChange ? 'cursor-pointer hover:text-amber-300' : 'cursor-default'}`}>★</button>
      ))}
    </div>
  )
}

function NpsRow({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const npsColor = value >= 9 ? 'bg-emerald-500' : value >= 7 ? 'bg-amber-500' : 'bg-red-500'
  return (
    <div>
      <div className="flex gap-1 mb-1">
        {Array.from({ length: 11 }, (_, i) => (
          <button key={i} type="button" onClick={() => onChange(i)}
            className={`flex-1 rounded py-1 text-[10px] font-bold transition-all border ${value === i ? `${npsColor} text-white border-transparent` : 'bg-white/5 text-white/40 border-white/10 hover:border-white/20'}`}>
            {i}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-[9px] text-white/25">
        <span>غير محتمل إطلاقاً</span>
        <span>محتمل جداً</span>
      </div>
    </div>
  )
}

function GoalBar({ label, target, actual, unit = '', color = 'bg-[#63A59F]' }: { label: string; target: number; actual: number; unit?: string; color?: string }) {
  const pct = target > 0 ? Math.min(100, (actual / target) * 100) : 0
  const achieved = actual >= target
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="text-white/50">{label}</span>
        <span className={achieved ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
          {actual.toLocaleString('ar-SA')}{unit} / {target.toLocaleString('ar-SA')}{unit}
        </span>
      </div>
      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${achieved ? 'bg-emerald-400' : color}`} style={{ width: pct + '%' }} />
      </div>
      <p className="text-right text-[10px] text-white/30 font-mono">{pct.toFixed(0)}%</p>
    </div>
  )
}

const emptyFeedback = (): Omit<FeedbackEntry, 'id' | 'submittedAt'> => ({
  attendeeName: '', attendeeType: 'general', eventName: '',
  overallRating: 4, venueRating: 4, contentRating: 4, organizationRating: 4, hospitality: 4,
  npsScore: 8, highlights: '', improvements: '', wouldRecommend: true, interestedInFuture: true, source: 'online_form',
})

const emptyAnalytics = (): Omit<EventAnalytics, 'id' | 'createdAt'> => ({
  eventName: '', eventDate: '', clientName: '',
  targetAttendees: 0, actualAttendees: 0,
  targetBudget: 0, actualBudget: 0,
  targetLeads: 0, actualLeads: 0,
  targetROI: 0, actualROI: 0,
  goalNotes: '', teamNotes: '',
})

export default function EvtFeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<FeedbackEntry[]>([])
  const [analytics, setAnalytics] = useState<EventAnalytics[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'feedback' | 'analytics'>('analytics')
  const [filterEvent, setFilterEvent] = useState('all')

  // Feedback modal
  const [showFbModal, setShowFbModal] = useState(false)
  const [fbForm, setFbForm] = useState(emptyFeedback())
  const [fbEdit, setFbEdit] = useState<FeedbackEntry | null>(null)

  // Analytics modal
  const [showAnModal, setShowAnModal] = useState(false)
  const [anForm, setAnForm] = useState(emptyAnalytics())
  const [anEdit, setAnEdit] = useState<EventAnalytics | null>(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    const [r1, r2] = await Promise.all([
      fetch('/api/admin/data?section=evt_feedback'),
      fetch('/api/admin/data?section=evt_agenda'),   // reuse section prefix
    ])
    if (r1.ok) setFeedbacks(await r1.json())
    // analytics stored separately under evt_feedback — we parse with prefix
    setLoading(false)
  }, [])

  const loadAnalytics = useCallback(async () => {
    const res = await fetch('/api/admin/data?section=evt_feedback')
    if (res.ok) {
      const data = await res.json()
      // Split feedback vs analytics by type field
      setFeedbacks(data.filter((d: { _type?: string }) => d._type !== 'analytics'))
      setAnalytics(data.filter((d: { _type?: string }) => d._type === 'analytics'))
    }
    setLoading(false)
  }, [])

  useEffect(() => { loadAnalytics() }, [loadAnalytics])

  const persistAll = async (fbList: FeedbackEntry[], anList: EventAnalytics[]) => {
    const combined = [
      ...fbList,
      ...anList.map(a => ({ ...a, _type: 'analytics' })),
    ]
    await fetch('/api/admin/data?section=evt_feedback', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(combined),
    })
  }

  const handleFbSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let next: FeedbackEntry[]
    if (fbEdit) {
      next = feedbacks.map(f => f.id === fbEdit.id ? { ...f, ...fbForm } : f)
    } else {
      next = [...feedbacks, { ...fbForm, id: `fb_${Date.now()}`, submittedAt: new Date().toISOString() }]
    }
    await persistAll(next, analytics)
    setFeedbacks(next); setSaving(false); setShowFbModal(false)
  }

  const deleteFb = async (id: string) => {
    const next = feedbacks.filter(f => f.id !== id)
    await persistAll(next, analytics); setFeedbacks(next)
  }

  const handleAnSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let next: EventAnalytics[]
    if (anEdit) {
      next = analytics.map(a => a.id === anEdit.id ? { ...a, ...anForm } : a)
    } else {
      next = [...analytics, { ...anForm, id: `an_${Date.now()}`, createdAt: new Date().toISOString() }]
    }
    await persistAll(feedbacks, next)
    setAnalytics(next); setSaving(false); setShowAnModal(false)
  }

  const deleteAn = async (id: string) => {
    const next = analytics.filter(a => a.id !== id)
    await persistAll(feedbacks, next); setAnalytics(next)
  }

  const events = [...new Set([...feedbacks.map(f => f.eventName), ...analytics.map(a => a.eventName)].filter(Boolean))]

  // Aggregated feedback stats
  const filteredFb = feedbacks.filter(f => filterEvent === 'all' || f.eventName === filterEvent)
  const avgAll = (key: keyof FeedbackEntry) => filteredFb.length > 0
    ? (filteredFb.reduce((s, f) => s + (f[key] as number || 0), 0) / filteredFb.length).toFixed(1)
    : '—'
  const avgNps = filteredFb.length > 0
    ? (filteredFb.reduce((s, f) => s + (f.npsScore || 0), 0) / filteredFb.length).toFixed(1)
    : '—'
  const promoters = filteredFb.filter(f => f.npsScore >= 9).length
  const passives = filteredFb.filter(f => f.npsScore >= 7 && f.npsScore <= 8).length
  const detractors = filteredFb.filter(f => f.npsScore <= 6).length
  const nps = filteredFb.length > 0 ? (((promoters - detractors) / filteredFb.length) * 100).toFixed(0) : '—'

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">تحليلات ما بعد الفعالية</h1>
          <p className="text-white/40 text-sm mt-0.5">NPS، رضا الحضور، وتحليل الأهداف</p>
        </div>
        <div className="flex gap-2">
          {tab === 'feedback'
            ? <button onClick={() => { setFbForm(emptyFeedback()); setFbEdit(null); setShowFbModal(true) }} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ إضافة تقييم</button>
            : <button onClick={() => { setAnForm(emptyAnalytics()); setAnEdit(null); setShowAnModal(true) }} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ إضافة فعالية</button>
          }
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-[#181824] border border-white/[0.08] rounded-xl overflow-hidden w-fit">
        {([['analytics', '📊 الأهداف والنتائج'], ['feedback', '💬 التقييمات والـ NPS']] as const).map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)} className={`px-5 py-2.5 text-sm transition-all ${tab === v ? 'bg-[#63A59F] text-black font-bold' : 'text-white/50 hover:text-white'}`}>{l}</button>
        ))}
      </div>

      {/* Event filter */}
      {events.length > 0 && (
        <select value={filterEvent} onChange={e => setFilterEvent(e.target.value)} className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none">
          <option value="all">جميع الفعاليات</option>
          {events.map(ev => <option key={ev} value={ev}>{ev}</option>)}
        </select>
      )}

      {tab === 'analytics' ? (
        loading ? <div className="text-center py-16 text-white/30">جار التحميل...</div> :
        analytics.length === 0 ? (
          <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">📈</p><p>لا توجد تحليلات</p></div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {analytics.filter(a => filterEvent === 'all' || a.eventName === filterEvent).map(a => (
              <div key={a.id} className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-white font-bold">{a.eventName}</p>
                    <p className="text-white/40 text-xs">{a.clientName} · {a.eventDate}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => { setAnForm({ ...a }); setAnEdit(a); setShowAnModal(true) }} className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1.5 rounded-lg transition-all">✎</button>
                    <button onClick={() => deleteAn(a.id)} className="text-white/20 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-2 py-1.5 rounded-lg transition-all">✕</button>
                  </div>
                </div>
                <div className="space-y-3">
                  <GoalBar label="الحضور" target={a.targetAttendees} actual={a.actualAttendees} />
                  <GoalBar label="الميزانية" target={a.targetBudget} actual={a.actualBudget} unit=" ر.س" color="bg-amber-500" />
                  <GoalBar label="العملاء المحتملون" target={a.targetLeads} actual={a.actualLeads} />
                  <GoalBar label="العائد ROI" target={a.targetROI} actual={a.actualROI} unit="%" />
                </div>
                {a.teamNotes && <p className="text-white/40 text-xs bg-white/[0.02] rounded-lg p-3 leading-relaxed">{a.teamNotes}</p>}
              </div>
            ))}
          </div>
        )
      ) : (
        /* Feedback tab */
        <>
          {/* NPS Summary */}
          {filteredFb.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { l: 'تقييمات', v: filteredFb.length.toString(), c: 'text-white' },
                { l: 'NPS Score', v: nps, c: +nps >= 50 ? 'text-emerald-400' : +nps >= 0 ? 'text-amber-400' : 'text-red-400' },
                { l: 'التقييم الكلي', v: avgAll('overallRating') + '/5', c: 'text-[#63A59F]' },
                { l: 'متوسط NPS', v: avgNps + '/10', c: 'text-white' },
              ].map(s => (
                <div key={s.l} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4">
                  <p className="text-white/30 text-xs">{s.l}</p>
                  <p className={`text-2xl font-bold font-mono mt-1 ${s.c}`}>{s.v}</p>
                </div>
              ))}
            </div>
          )}

          {/* NPS Distribution */}
          {filteredFb.length > 0 && (
            <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
              <p className="text-white/40 text-xs font-mono uppercase tracking-wider mb-3">توزيع NPS</p>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-3 text-center">
                  <p className="text-emerald-400 text-2xl font-bold">{promoters}</p>
                  <p className="text-white/40 text-xs">Promoters (9-10)</p>
                </div>
                <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-3 text-center">
                  <p className="text-amber-400 text-2xl font-bold">{passives}</p>
                  <p className="text-white/40 text-xs">Passives (7-8)</p>
                </div>
                <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-3 text-center">
                  <p className="text-red-400 text-2xl font-bold">{detractors}</p>
                  <p className="text-white/40 text-xs">Detractors (0-6)</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-3">
                {[
                  ['التقييم الكلي', avgAll('overallRating')],
                  ['القاعة', avgAll('venueRating')],
                  ['المحتوى', avgAll('contentRating')],
                  ['التنظيم', avgAll('organizationRating')],
                ].map(([l, v]) => (
                  <div key={l as string} className="text-center">
                    <p className="text-white/30 text-xs">{l}</p>
                    <div className="flex justify-center mt-1"><Stars value={+(v as string) || 0} /></div>
                    <p className="text-white/60 text-xs font-mono">{v}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {loading ? <div className="text-center py-16 text-white/30">جار التحميل...</div> :
          filteredFb.length === 0 ? (
            <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">💬</p><p>لا توجد تقييمات</p></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredFb.map(f => (
                <div key={f.id} className="bg-[#181824] border border-white/[0.08] rounded-2xl p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-white/80 font-medium">{f.attendeeName || 'مجهول'}</p>
                      <p className="text-white/30 text-xs">{f.eventName} · {new Date(f.submittedAt).toLocaleDateString('ar-SA')}</p>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => { setFbForm({ ...f }); setFbEdit(f); setShowFbModal(true) }} className="text-white/30 hover:text-[#63A59F] text-xs p-1">✎</button>
                      <button onClick={() => deleteFb(f.id)} className="text-white/20 hover:text-red-400 text-xs p-1">✕</button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Stars value={f.overallRating} />
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${f.npsScore >= 9 ? 'text-emerald-400 bg-emerald-500/10' : f.npsScore >= 7 ? 'text-amber-400 bg-amber-500/10' : 'text-red-400 bg-red-500/10'}`}>
                      NPS: {f.npsScore}
                    </span>
                  </div>
                  {f.highlights && <p className="text-white/50 text-xs leading-relaxed border-r-2 border-emerald-500/40 pr-2">{f.highlights}</p>}
                  {f.improvements && <p className="text-white/40 text-xs leading-relaxed border-r-2 border-amber-500/30 pr-2">{f.improvements}</p>}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Feedback Modal */}
      {showFbModal && (
        <div className="fixed inset-0 bg-white/70 backdrop-blur-sm z-50 flex items-start justify-center px-4 overflow-y-auto py-8">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-xl shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold">{fbEdit ? 'تعديل التقييم' : 'إضافة تقييم'}</h2>
              <button onClick={() => setShowFbModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleFbSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <Field label="اسم الحضور">
                  <input value={fbForm.attendeeName} onChange={e => setFbForm(p => ({ ...p, attendeeName: e.target.value }))} className={inputCls} placeholder="الاسم (اختياري)" />
                </Field>
                <Field label="الفعالية">
                  <input value={fbForm.eventName} onChange={e => setFbForm(p => ({ ...p, eventName: e.target.value }))} className={inputCls} placeholder="اسم الفعالية..." />
                </Field>
              </div>
              <Field label="درجة NPS (0-10) — ما احتمال توصيتك للآخرين؟">
                <NpsRow value={fbForm.npsScore} onChange={v => setFbForm(p => ({ ...p, npsScore: v }))} />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="التقييم الكلي"><Stars value={fbForm.overallRating} onChange={v => setFbForm(p => ({ ...p, overallRating: v }))} /></Field>
                <Field label="القاعة / المكان"><Stars value={fbForm.venueRating} onChange={v => setFbForm(p => ({ ...p, venueRating: v }))} /></Field>
                <Field label="المحتوى / الجلسات"><Stars value={fbForm.contentRating} onChange={v => setFbForm(p => ({ ...p, contentRating: v }))} /></Field>
                <Field label="التنظيم"><Stars value={fbForm.organizationRating} onChange={v => setFbForm(p => ({ ...p, organizationRating: v }))} /></Field>
              </div>
              <Field label="أبرز ما أعجبك">
                <textarea value={fbForm.highlights} onChange={e => setFbForm(p => ({ ...p, highlights: e.target.value }))} className={`${inputCls} h-16 resize-none`} placeholder="..." />
              </Field>
              <Field label="اقتراحات للتحسين">
                <textarea value={fbForm.improvements} onChange={e => setFbForm(p => ({ ...p, improvements: e.target.value }))} className={`${inputCls} h-16 resize-none`} placeholder="..." />
              </Field>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowFbModal(false)} className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm disabled:opacity-50">{saving ? 'جار الحفظ...' : 'حفظ'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Analytics Modal */}
      {showAnModal && (
        <div className="fixed inset-0 bg-white/70 backdrop-blur-sm z-50 flex items-start justify-center px-4 overflow-y-auto py-8">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-xl shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold">{anEdit ? 'تعديل تحليل الفعالية' : 'إضافة فعالية للتحليل'}</h2>
              <button onClick={() => setShowAnModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleAnSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <Field label="اسم الفعالية">
                  <input required value={anForm.eventName} onChange={e => setAnForm(p => ({ ...p, eventName: e.target.value }))} className={inputCls} />
                </Field>
                <Field label="العميل">
                  <input value={anForm.clientName} onChange={e => setAnForm(p => ({ ...p, clientName: e.target.value }))} className={inputCls} />
                </Field>
                <Field label="تاريخ الفعالية">
                  <input type="date" value={anForm.eventDate} onChange={e => setAnForm(p => ({ ...p, eventDate: e.target.value }))} className={inputCls} />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { labelT: 'هدف الحضور', keyT: 'targetAttendees', labelA: 'الحضور الفعلي', keyA: 'actualAttendees' },
                  { labelT: 'الميزانية المستهدفة (ر.س)', keyT: 'targetBudget', labelA: 'المنفق الفعلي (ر.س)', keyA: 'actualBudget' },
                  { labelT: 'هدف الـ Leads', keyT: 'targetLeads', labelA: 'Leads الفعلية', keyA: 'actualLeads' },
                  { labelT: 'ROI المستهدف (%)', keyT: 'targetROI', labelA: 'ROI الفعلي (%)', keyA: 'actualROI' },
                ].flatMap(({ labelT, keyT, labelA, keyA }) => [
                  <Field key={keyT} label={labelT}>
                    <input type="number" min="0" value={(anForm as Record<string, unknown>)[keyT] as number} onChange={e => setAnForm(p => ({ ...p, [keyT]: +e.target.value }))} className={inputCls} />
                  </Field>,
                  <Field key={keyA} label={labelA}>
                    <input type="number" min="0" value={(anForm as Record<string, unknown>)[keyA] as number} onChange={e => setAnForm(p => ({ ...p, [keyA]: +e.target.value }))} className={inputCls} />
                  </Field>,
                ])}
              </div>
              <Field label="ملاحظات الفريق">
                <textarea value={anForm.teamNotes} onChange={e => setAnForm(p => ({ ...p, teamNotes: e.target.value }))} className={`${inputCls} h-16 resize-none`} placeholder="ملاحظات الفريق..." />
              </Field>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAnModal(false)} className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm disabled:opacity-50">{saving ? 'جار الحفظ...' : 'حفظ'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
