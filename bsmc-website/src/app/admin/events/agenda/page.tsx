'use client'

import { useState, useEffect, useCallback } from 'react'

/* ── Types ─────────────────────────────────────────────── */
type AgendaItem = {
  id: string
  type: 'session' | 'break' | 'keynote' | 'panel' | 'workshop' | 'networking' | 'opening' | 'closing'
  title: string
  titleAr: string
  speaker: string
  speakerTitle: string
  startTime: string     // HH:MM
  endTime: string       // HH:MM
  duration: number      // minutes
  location: string
  description: string
  moderator: string
  capacity: number
  language: 'ar' | 'en' | 'bilingual'
  isPublic: boolean
}

type EventAgenda = {
  id: string
  eventName: string
  clientName: string
  eventDate: string
  venue: string
  agenda: AgendaItem[]
  notes: string
  createdAt: string
}

const TYPE_CONFIG = {
  opening:    { label: 'افتتاح',       color: 'bg-[#63A59F]/20 border-[#63A59F]/30 text-[#63A59F]',     dot: '#63A59F'  },
  keynote:    { label: 'كلمة رئيسية',  color: 'bg-amber-500/20 border-amber-500/30 text-amber-400',     dot: '#F59E0B'  },
  session:    { label: 'جلسة',         color: 'bg-blue-500/20 border-blue-500/30 text-blue-400',        dot: '#3B82F6'  },
  panel:      { label: 'نقاش',         color: 'bg-purple-500/20 border-purple-500/30 text-purple-400',  dot: '#A855F7'  },
  workshop:   { label: 'ورشة عمل',     color: 'bg-orange-500/20 border-orange-500/30 text-orange-400',  dot: '#F97316'  },
  networking: { label: 'تواصل',        color: 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400', dot: '#10B981' },
  break:      { label: 'استراحة',      color: 'bg-white/5 border-white/10 text-white/40',               dot: '#9CA3AF'  },
  closing:    { label: 'ختام',         color: 'bg-red-500/20 border-red-500/30 text-red-400',           dot: '#EF4444'  },
}

const LANG_LABELS: Record<string, string> = { ar: 'عربي', en: 'English', bilingual: 'ثنائي' }

function timeToMin(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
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

const emptyItem = (): AgendaItem => ({
  id: `ai_${Date.now()}_${Math.random().toString(36).slice(2)}`,
  type: 'session', title: '', titleAr: '', speaker: '', speakerTitle: '',
  startTime: '09:00', endTime: '09:30', duration: 30,
  location: '', description: '', moderator: '', capacity: 0,
  language: 'ar', isPublic: true,
})

const emptyEvent = (): Omit<EventAgenda, 'id' | 'createdAt'> => ({
  eventName: '', clientName: '', eventDate: '', venue: '', agenda: [], notes: '',
})

export default function EvtAgendaPage() {
  const [events, setEvents] = useState<EventAgenda[]>([])
  const [loading, setLoading] = useState(true)
  const [activeEvt, setActiveEvt] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [editEvent, setEditEvent] = useState<EventAgenda | null>(null)
  const [form, setForm] = useState(emptyEvent())
  const [saving, setSaving] = useState(false)
  const [editItemIdx, setEditItemIdx] = useState<number | null>(null)
  const [itemModal, setItemModal] = useState(false)
  const [itemForm, setItemForm] = useState(emptyItem())
  const [viewMode, setViewMode] = useState<'timeline' | 'table'>('timeline')

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/data?section=evt_agenda')
    if (res.ok) setEvents(await res.json())
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const persist = async (list: EventAgenda[]) => {
    await fetch('/api/admin/data?section=evt_agenda', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list),
    })
  }

  const openAdd = () => { setForm(emptyEvent()); setEditEvent(null); setShowModal(true) }
  const openEdit = (ev: EventAgenda) => { setForm({ ...ev, agenda: ev.agenda.map(a => ({ ...a })) }); setEditEvent(ev); setShowModal(true) }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let next: EventAgenda[]
    if (editEvent) {
      next = events.map(ev => ev.id === editEvent.id ? { ...ev, ...form } : ev)
    } else {
      next = [...events, { ...form, id: `evta_${Date.now()}`, createdAt: new Date().toISOString() }]
    }
    await persist(next); setEvents(next); setSaving(false); setShowModal(false)
    if (!editEvent) setActiveEvt(next[next.length - 1].id)
  }

  const deleteEvent = async (id: string) => {
    if (!confirm('حذف هذه الفعالية؟')) return
    const next = events.filter(e => e.id !== id)
    await persist(next); setEvents(next); if (activeEvt === id) setActiveEvt(null)
  }

  const openAddItem = () => { setItemForm(emptyItem()); setEditItemIdx(null); setItemModal(true) }
  const openEditItem = (idx: number, ev: EventAgenda) => { setItemForm({ ...ev.agenda[idx] }); setEditItemIdx(idx); setItemModal(true) }

  const handleItemSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeEvt) return
    // Compute duration
    const dur = Math.max(0, timeToMin(itemForm.endTime) - timeToMin(itemForm.startTime))
    const item = { ...itemForm, duration: dur }
    const next = events.map(ev => {
      if (ev.id !== activeEvt) return ev
      const newAgenda = editItemIdx !== null
        ? ev.agenda.map((a, i) => i === editItemIdx ? item : a)
        : [...ev.agenda, item]
      // Sort by start time
      newAgenda.sort((a, b) => timeToMin(a.startTime) - timeToMin(b.startTime))
      return { ...ev, agenda: newAgenda }
    })
    await persist(next); setEvents(next); setItemModal(false)
  }

  const deleteItem = async (evId: string, idx: number) => {
    const next = events.map(ev => ev.id !== evId ? ev : { ...ev, agenda: ev.agenda.filter((_, i) => i !== idx) })
    await persist(next); setEvents(next)
  }

  const selectedEvent = events.find(e => e.id === activeEvt)

  // Print agenda
  const printAgenda = (ev: EventAgenda) => {
    const w = window.open('', '_blank')!
    w.document.write(`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>أجندة ${ev.eventName}</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Segoe UI',sans-serif;padding:40px;color:#1a1a2e}
h1{font-size:22px;font-weight:900}h2{font-size:12px;color:#888;margin-top:4px}
.item{display:flex;gap:16px;margin:12px 0;padding:12px 16px;border-radius:8px;border:1px solid #eee}
.time{min-width:80px;font-family:monospace;font-size:12px;color:#888}
.badge{display:inline-block;font-size:10px;padding:2px 8px;border-radius:4px;border:1px solid #ddd;background:#f8f8ff;color:#555;margin-bottom:4px}
.title{font-size:14px;font-weight:700}.spk{font-size:11px;color:#888}
@media print{body{padding:20px}}</style></head><body>
<div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:24px">
  <div><h1>${ev.eventName}</h1><h2>${ev.clientName} · ${ev.venue} · ${ev.eventDate}</h2></div>
  <div style="font-size:28px;font-weight:900;color:#63A59F">BSMC</div>
</div>
${ev.agenda.map(item => `
<div class="item">
  <div class="time">${item.startTime}<br/><span style="color:#aaa">▼</span><br/>${item.endTime}<br/><span style="font-size:10px;color:#bbb">${item.duration}د</span></div>
  <div>
    <span class="badge">${TYPE_CONFIG[item.type].label}</span>
    ${item.location ? `<span class="badge">📍 ${item.location}</span>` : ''}
    ${item.language !== 'ar' ? `<span class="badge">${LANG_LABELS[item.language]}</span>` : ''}
    <p class="title">${item.titleAr || item.title}</p>
    ${item.speaker ? `<p class="spk">🎤 ${item.speaker}${item.speakerTitle ? ` — ${item.speakerTitle}` : ''}</p>` : ''}
    ${item.description ? `<p style="font-size:11px;color:#888;margin-top:4px">${item.description}</p>` : ''}
  </div>
</div>`).join('')}
<script>window.onload=()=>{window.print();window.close()}</script>
</body></html>`)
    w.document.close()
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">بناء أجندة الفعالية</h1>
          <p className="text-white/40 text-sm mt-0.5">جدول الجلسات والأوقات لكل فعالية</p>
        </div>
        <button onClick={openAdd} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ فعالية جديدة</button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">🗓</p><p>لا توجد فعاليات</p></div>
      ) : (
        <div className="flex gap-4 min-h-[500px]">
          {/* Sidebar */}
          <div className="w-56 shrink-0 space-y-2">
            {events.map(ev => (
              <button key={ev.id} onClick={() => setActiveEvt(ev.id)}
                className={`w-full text-right p-3 rounded-xl border transition-all ${activeEvt === ev.id ? 'bg-[#63A59F]/10 border-[#63A59F]/30' : 'bg-[#181824] border-white/[0.08] hover:border-white/[0.12]'}`}>
                <p className="text-white text-sm font-bold truncate">{ev.eventName}</p>
                <p className="text-white/40 text-xs mt-0.5">{ev.clientName}</p>
                <p className="text-white/30 text-[10px] mt-1">{ev.agenda.length} بند</p>
              </button>
            ))}
          </div>

          {/* Main */}
          <div className="flex-1 min-w-0">
            {!selectedEvent ? (
              <div className="text-center py-16 text-white/30 bg-[#181824] rounded-2xl border border-white/[0.08]">
                <p className="text-4xl mb-3">👈</p><p>اختر فعالية من القائمة</p>
              </div>
            ) : (
              <div className="bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden">
                {/* Header */}
                <div className="p-5 border-b border-white/[0.06] flex flex-wrap items-center gap-3 justify-between">
                  <div>
                    <p className="text-white font-bold">{selectedEvent.eventName}</p>
                    <p className="text-white/40 text-sm">{selectedEvent.clientName} · {selectedEvent.venue} · {selectedEvent.eventDate}</p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <div className="flex bg-white/5 rounded-xl overflow-hidden border border-white/[0.08]">
                      {(['timeline', 'table'] as const).map(m => (
                        <button key={m} onClick={() => setViewMode(m)} className={`px-3 py-1.5 text-xs transition-all ${viewMode === m ? 'bg-[#63A59F] text-black font-bold' : 'text-white/40 hover:text-white'}`}>
                          {m === 'timeline' ? '📋 Timeline' : '📊 جدول'}
                        </button>
                      ))}
                    </div>
                    <button onClick={() => printAgenda(selectedEvent)} className="text-white/30 hover:text-white text-xs border border-white/10 hover:border-white/20 px-3 py-1.5 rounded-xl transition-all">🖨 طباعة</button>
                    <button onClick={() => openEdit(selectedEvent)} className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-3 py-1.5 rounded-xl transition-all">✎ تعديل</button>
                    <button onClick={() => deleteEvent(selectedEvent.id)} className="text-white/20 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-3 py-1.5 rounded-xl transition-all">حذف</button>
                    <button onClick={openAddItem} className="bg-[#63A59F] text-black font-bold text-xs px-3 py-1.5 rounded-xl hover:bg-[#7ABFB9] transition-colors">+ بند</button>
                  </div>
                </div>

                {selectedEvent.agenda.length === 0 ? (
                  <div className="text-center py-16 text-white/30">
                    <p className="text-3xl mb-3">📝</p>
                    <p className="mb-3">لا توجد بنود في الأجندة</p>
                    <button onClick={openAddItem} className="text-[#63A59F] text-sm hover:underline">+ إضافة أول بند</button>
                  </div>
                ) : viewMode === 'timeline' ? (
                  <div className="p-5 space-y-2">
                    {selectedEvent.agenda.map((item, idx) => {
                      const cfg = TYPE_CONFIG[item.type]
                      return (
                        <div key={item.id} className={`flex gap-3 p-3 rounded-xl border transition-all hover:opacity-90 ${cfg.color}`}>
                          <div className="text-center shrink-0 w-16">
                            <p className="font-mono text-xs font-bold">{item.startTime}</p>
                            <div className="my-1 h-px bg-current opacity-20" />
                            <p className="font-mono text-[10px] opacity-60">{item.endTime}</p>
                            <p className="text-[9px] opacity-50">{item.duration}د</p>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start gap-2 flex-wrap">
                              <span className="text-[10px] opacity-70 font-bold uppercase tracking-wider">{cfg.label}</span>
                              {!item.isPublic && <span className="text-[9px] opacity-50 border border-current px-1 rounded">خاص</span>}
                              {item.language !== 'ar' && <span className="text-[9px] opacity-50 border border-current px-1 rounded">{LANG_LABELS[item.language]}</span>}
                            </div>
                            <p className="text-sm font-bold mt-0.5">{item.titleAr || item.title}</p>
                            {item.speaker && <p className="text-xs opacity-70 mt-0.5">🎤 {item.speaker}{item.speakerTitle ? ` — ${item.speakerTitle}` : ''}</p>}
                            {item.location && <p className="text-[10px] opacity-50">📍 {item.location}</p>}
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <button onClick={() => openEditItem(idx, selectedEvent)} className="opacity-40 hover:opacity-100 text-xs p-1 transition-all">✎</button>
                            <button onClick={() => deleteItem(selectedEvent.id, idx)} className="opacity-30 hover:opacity-100 hover:text-red-400 text-xs p-1 transition-all">✕</button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-white/[0.06]">
                          {['الوقت', 'النوع', 'العنوان', 'المتحدث', 'المكان', 'المدة', ''].map(h => (
                            <th key={h} className="text-white/30 text-xs font-mono py-3 px-4 text-right">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {selectedEvent.agenda.map((item, idx) => {
                          const cfg = TYPE_CONFIG[item.type]
                          return (
                            <tr key={item.id} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02] transition-colors">
                              <td className="py-3 px-4 font-mono text-white/60 text-xs">{item.startTime} – {item.endTime}</td>
                              <td className="py-3 px-4"><span className={`text-[10px] px-2 py-0.5 rounded border ${cfg.color}`}>{cfg.label}</span></td>
                              <td className="py-3 px-4"><p className="text-white/80">{item.titleAr || item.title}</p></td>
                              <td className="py-3 px-4 text-white/50 text-xs">{item.speaker || '—'}</td>
                              <td className="py-3 px-4 text-white/40 text-xs">{item.location || '—'}</td>
                              <td className="py-3 px-4 text-white/40 text-xs font-mono">{item.duration}د</td>
                              <td className="py-3 px-4">
                                <div className="flex gap-1">
                                  <button onClick={() => openEditItem(idx, selectedEvent)} className="text-white/30 hover:text-[#63A59F] p-1 transition-colors">✎</button>
                                  <button onClick={() => deleteItem(selectedEvent.id, idx)} className="text-white/20 hover:text-red-400 p-1 transition-colors">✕</button>
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Event Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-md shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold">{editEvent ? 'تعديل الفعالية' : 'فعالية جديدة'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <Field label="اسم الفعالية">
                <input required value={form.eventName} onChange={e => setForm(p => ({ ...p, eventName: e.target.value }))} className={inputCls} />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="العميل">
                  <input value={form.clientName} onChange={e => setForm(p => ({ ...p, clientName: e.target.value }))} className={inputCls} />
                </Field>
                <Field label="التاريخ">
                  <input type="date" value={form.eventDate} onChange={e => setForm(p => ({ ...p, eventDate: e.target.value }))} className={inputCls} />
                </Field>
              </div>
              <Field label="المكان">
                <input value={form.venue} onChange={e => setForm(p => ({ ...p, venue: e.target.value }))} className={inputCls} />
              </Field>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm disabled:opacity-50">
                  {saving ? 'جار الحفظ...' : editEvent ? 'حفظ' : 'إنشاء'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Agenda Item Modal */}
      {itemModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center px-4 overflow-y-auto py-8">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-xl shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold">{editItemIdx !== null ? 'تعديل البند' : 'إضافة بند'}</h2>
              <button onClick={() => setItemModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleItemSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <Field label="نوع البند">
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(TYPE_CONFIG).map(([k, v]) => (
                    <button key={k} type="button" onClick={() => setItemForm(p => ({ ...p, type: k as AgendaItem['type'] }))}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${itemForm.type === k ? v.color : 'bg-white/5 text-white/40 border-white/10 hover:border-white/20'}`}>
                      {v.label}
                    </button>
                  ))}
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="العنوان (AR)">
                  <input required value={itemForm.titleAr} onChange={e => setItemForm(p => ({ ...p, titleAr: e.target.value }))} className={inputCls} placeholder="العنوان بالعربي..." />
                </Field>
                <Field label="العنوان (EN)">
                  <input value={itemForm.title} onChange={e => setItemForm(p => ({ ...p, title: e.target.value }))} className={inputCls} placeholder="Title in English..." />
                </Field>
                <Field label="وقت البداية">
                  <input type="time" value={itemForm.startTime} onChange={e => setItemForm(p => ({ ...p, startTime: e.target.value }))} className={inputCls} />
                </Field>
                <Field label="وقت الانتهاء">
                  <input type="time" value={itemForm.endTime} onChange={e => setItemForm(p => ({ ...p, endTime: e.target.value }))} className={inputCls} />
                </Field>
              </div>
              {itemForm.type !== 'break' && itemForm.type !== 'networking' && (
                <div className="grid grid-cols-2 gap-4">
                  <Field label="المتحدث">
                    <input value={itemForm.speaker} onChange={e => setItemForm(p => ({ ...p, speaker: e.target.value }))} className={inputCls} placeholder="الاسم..." />
                  </Field>
                  <Field label="المسمى الوظيفي">
                    <input value={itemForm.speakerTitle} onChange={e => setItemForm(p => ({ ...p, speakerTitle: e.target.value }))} className={inputCls} placeholder="CEO, Director..." />
                  </Field>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <Field label="القاعة / المكان">
                  <input value={itemForm.location} onChange={e => setItemForm(p => ({ ...p, location: e.target.value }))} className={inputCls} placeholder="القاعة A..." />
                </Field>
                <Field label="اللغة">
                  <select value={itemForm.language} onChange={e => setItemForm(p => ({ ...p, language: e.target.value as AgendaItem['language'] }))} className={inputCls}>
                    {Object.entries(LANG_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="وصف (اختياري)">
                <textarea value={itemForm.description} onChange={e => setItemForm(p => ({ ...p, description: e.target.value }))} className={`${inputCls} h-14 resize-none`} placeholder="وصف مختصر..." />
              </Field>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setItemModal(false)} className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm">إلغاء</button>
                <button type="submit" className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm">
                  {editItemIdx !== null ? 'حفظ التعديلات' : 'إضافة البند'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
