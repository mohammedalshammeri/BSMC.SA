'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

type Deal = {
  id: string
  title: string
  clientName: string
  value: number
  stage: 'new' | 'proposal' | 'negotiation' | 'won' | 'lost'
  dueDate: string
  notes: string
  createdAt: string
}

type Activity = {
  id: string
  dealId: string
  type: 'note' | 'call' | 'email' | 'meeting' | 'stage_change'
  text: string
  by: string
  createdAt: string
}

const ACT_TYPES: { id: Activity['type']; label: string; icon: string }[] = [
  { id: 'note',    label: 'ملاحظة',  icon: '📝' },
  { id: 'call',    label: 'مكالمة',  icon: '📞' },
  { id: 'email',   label: 'بريد',    icon: '📧' },
  { id: 'meeting', label: 'اجتماع',  icon: '🤝' },
]

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })

const STAGES: { id: Deal['stage']; label: string; color: string; bg: string }[] = [
  { id: 'new',         label: 'جديد',         color: '#6B7280', bg: 'bg-gray-500/10' },
  { id: 'proposal',   label: 'مقترح',        color: '#3B82F6', bg: 'bg-blue-500/10' },
  { id: 'negotiation',label: 'تفاوض',        color: '#F59E0B', bg: 'bg-amber-500/10' },
  { id: 'won',        label: 'مكسوب ✓',     color: '#10B981', bg: 'bg-emerald-500/10' },
  { id: 'lost',       label: 'خسران ✗',     color: '#EF4444', bg: 'bg-red-500/10' },
]

const SAR = (v: number) => v.toLocaleString('ar-SA', { style: 'currency', currency: 'SAR', maximumFractionDigits: 0 })

const emptyDeal = (): Omit<Deal, 'id' | 'createdAt'> => ({
  title: '', clientName: '', value: 0, stage: 'new', dueDate: '', notes: ''
})

export default function CRMPage() {
  const [deals, setDeals] = useState<Deal[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)

  // Deal form modal
  const [showModal, setShowModal] = useState(false)
  const [editDeal, setEditDeal] = useState<Deal | null>(null)
  const [form, setForm] = useState(emptyDeal())
  const [saving, setSaving] = useState(false)

  // Activity log panel
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null)
  const [actText, setActText] = useState('')
  const [actType, setActType] = useState<Activity['type']>('note')
  const [savingAct, setSavingAct] = useState(false)

  // Convert to invoice
  const [converting, setConverting] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [dealsRes, actsRes] = await Promise.all([
        fetch('/api/admin/data?section=crm_deals'),
        fetch('/api/admin/data?section=crm_activities'),
      ])
      if (dealsRes.ok) setDeals(await dealsRes.json())
      if (actsRes.ok) setActivities(await actsRes.json())
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const saveDeals = async (list: Deal[]) => {
    await fetch('/api/admin/data?section=crm_deals', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(list),
    })
  }
  const saveActivities = async (list: Activity[]) => {
    await fetch('/api/admin/data?section=crm_activities', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(list),
    })
  }

  const openAdd = () => { setForm(emptyDeal()); setEditDeal(null); setShowModal(true) }
  const openEdit = (d: Deal) => { setForm({ title: d.title, clientName: d.clientName, value: d.value, stage: d.stage, dueDate: d.dueDate, notes: d.notes }); setEditDeal(d); setShowModal(true) }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let updated: Deal[]
    if (editDeal) {
      updated = deals.map(d => d.id === editDeal.id ? { ...d, ...form } : d)
    } else {
      const newDeal: Deal = { ...form, id: Date.now().toString(), createdAt: new Date().toISOString() }
      updated = [...deals, newDeal]
    }
    await saveDeals(updated); setDeals(updated); setSaving(false); setShowModal(false)
  }

  const deleteDeal = async (id: string) => {
    if (!confirm('حذف هذه الصفقة؟')) return
    const updated = deals.filter(d => d.id !== id)
    await saveDeals(updated); setDeals(updated)
    if (selectedDeal?.id === id) setSelectedDeal(null)
  }

  const moveStage = async (id: string, stage: Deal['stage']) => {
    const deal = deals.find(d => d.id === id)
    const updated = deals.map(d => d.id === id ? { ...d, stage } : d)
    await saveDeals(updated); setDeals(updated)
    if (selectedDeal?.id === id) setSelectedDeal(prev => prev ? { ...prev, stage } : null)

    // Auto-log stage change
    const oldLabel = STAGES.find(s => s.id === deal?.stage)?.label ?? ''
    const newLabel = STAGES.find(s => s.id === stage)?.label ?? ''
    const act: Activity = {
      id: Date.now().toString(), dealId: id, type: 'stage_change',
      text: `تم نقل الصفقة من "${oldLabel}" إلى "${newLabel}"`,
      by: '', createdAt: new Date().toISOString(),
    }
    const updatedActs = [...activities, act]
    await saveActivities(updatedActs); setActivities(updatedActs)
  }

  const addActivity = async () => {
    if (!selectedDeal || !actText.trim()) return
    setSavingAct(true)
    const act: Activity = {
      id: Date.now().toString(), dealId: selectedDeal.id, type: actType,
      text: actText.trim(), by: '', createdAt: new Date().toISOString(),
    }
    const updated = [...activities, act]
    await saveActivities(updated); setActivities(updated)
    setActText(''); setSavingAct(false)
  }

  const convertToInvoice = async (deal: Deal) => {
    if (!confirm(`تحويل الصفقة "${deal.title}" إلى فاتورة؟`)) return
    setConverting(deal.id)
    try {
      const res = await fetch('/api/admin/crm/deal-to-invoice', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dealId: deal.id }),
      })
      const data = await res.json()
      if (res.ok) {
        alert(`تم إنشاء الفاتورة ${data.invoiceNumber} بنجاح!\nيمكنك مراجعتها في قسم الفواتير.`)
        if (deal.stage !== 'won') await moveStage(deal.id, 'won')
      } else {
        alert('حدث خطأ: ' + (data.error ?? 'Unknown error'))
      }
    } finally { setConverting(null) }
  }

  const byStage = (s: Deal['stage']) => deals.filter(d => d.stage === s)
  const pipelineValue = deals.filter(d => d.stage !== 'lost').reduce((s, d) => s + d.value, 0)
  const wonValue = deals.filter(d => d.stage === 'won').reduce((s, d) => s + d.value, 0)
  const activeDeals = deals.filter(d => d.stage !== 'won' && d.stage !== 'lost').length
  const dealActivities = selectedDeal
    ? activities.filter(a => a.dealId === selectedDeal.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    : []

  return (
    <div dir="rtl" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">خط الصفقات</h1>
          <p className="text-white/40 text-sm mt-0.5">إدارة صفقات CRM ومراحل المبيعات</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">
          + صفقة جديدة
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'إجمالي الصفقات', value: deals.length.toString(), sub: 'صفقة' },
          { label: 'الصفقات النشطة', value: activeDeals.toString(), sub: 'في المسار' },
          { label: 'قيمة المسار', value: SAR(pipelineValue), sub: 'ريال سعودي' },
          { label: 'المكتسبة', value: SAR(wonValue), sub: 'إيرادات محققة' },
        ].map(s => (
          <div key={s.label} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4">
            <p className="text-white/40 text-xs mb-1">{s.label}</p>
            <p className="text-white font-bold text-lg leading-tight">{s.value}</p>
            <p className="text-white/25 text-xs">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Main layout: Kanban + Activity Panel */}
      <div className="flex gap-4">
        {/* Kanban */}
        <div className="flex-1 overflow-x-auto pb-4">
          {loading ? (
            <div className="text-center py-16 text-white/30">جار التحميل...</div>
          ) : (
            <div className="flex gap-4 min-w-max">
              {STAGES.map(stage => {
                const stageDels = byStage(stage.id)
                const stageValue = stageDels.reduce((s, d) => s + d.value, 0)
                return (
                  <div key={stage.id} className="flex flex-col min-w-[220px] w-56 shrink-0">
                    <div className={cn('flex items-center justify-between px-3 py-2.5 rounded-xl mb-2 border', stage.bg)} style={{ borderColor: stage.color + '30' }}>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ background: stage.color }} />
                        <span className="text-sm font-semibold" style={{ color: stage.color }}>{stage.label}</span>
                      </div>
                      <span className="text-xs font-mono text-white/40 bg-white/5 px-1.5 py-0.5 rounded-full">{stageDels.length}</span>
                    </div>

                    {stageValue > 0 && (
                      <p className="text-xs text-white/25 font-mono text-center mb-2">{SAR(stageValue)}</p>
                    )}

                    <div className="flex flex-col gap-2 flex-1">
                      {stageDels.map(deal => {
                        const actCount = activities.filter(a => a.dealId === deal.id).length
                        const isSelected = selectedDeal?.id === deal.id
                        return (
                          <div key={deal.id}
                            className={cn(
                              'border rounded-xl p-3 transition-all cursor-pointer group',
                              isSelected ? 'bg-[#63A59F]/5 border-[#63A59F]/40' : 'bg-[#181824] border-white/[0.08] hover:border-white/15'
                            )}
                            onClick={() => setSelectedDeal(isSelected ? null : deal)}>
                            <p className={cn('text-sm font-medium leading-snug mb-1.5 transition-colors', isSelected ? 'text-[#63A59F]' : 'text-white group-hover:text-[#63A59F]')}>{deal.title}</p>
                            <p className="text-white/40 text-xs mb-2">{deal.clientName}</p>
                            <div className="flex items-center justify-between">
                              <span className="text-[#63A59F] text-xs font-mono font-semibold">{SAR(deal.value)}</span>
                              <div className="flex items-center gap-2">
                                {actCount > 0 && <span className="text-white/30 text-[10px]">💬 {actCount}</span>}
                                {deal.dueDate && <span className="text-white/25 text-[10px] font-mono">{deal.dueDate}</span>}
                              </div>
                            </div>

                            <div className="mt-2 pt-2 border-t border-white/5 flex flex-wrap gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                              <button onClick={() => openEdit(deal)} className="text-[9px] px-1.5 py-0.5 rounded border border-white/15 text-white/50 bg-white/5 hover:text-white transition-all">تعديل</button>
                              {deal.stage === 'won' && (
                                <button onClick={() => convertToInvoice(deal)} disabled={converting === deal.id}
                                  className="text-[9px] px-1.5 py-0.5 rounded border border-emerald-500/30 text-emerald-400/80 bg-emerald-500/5 hover:text-emerald-300 transition-all disabled:opacity-50">
                                  {converting === deal.id ? '...' : '🧾 فاتورة'}
                                </button>
                              )}
                              {STAGES.filter(s => s.id !== stage.id).map(s => (
                                <button key={s.id} onClick={() => moveStage(deal.id, s.id)}
                                  className="text-[9px] px-1.5 py-0.5 rounded border transition-all"
                                  style={{ borderColor: s.color + '40', color: s.color, background: s.color + '10' }}>
                                  {s.label}
                                </button>
                              ))}
                              <button onClick={() => deleteDeal(deal.id)} className="text-[9px] px-1.5 py-0.5 rounded border border-red-500/30 text-red-400/60 hover:text-red-400 bg-red-500/5 transition-all mr-auto">حذف</button>
                            </div>
                          </div>
                        )
                      })}

                      <button onClick={() => { setForm({ ...emptyDeal(), stage: stage.id }); setEditDeal(null); setShowModal(true) }}
                        className="py-2.5 rounded-xl border border-dashed border-white/10 text-white/20 text-xs hover:border-white/20 hover:text-white/40 transition-all">
                        + إضافة
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Activity Panel */}
        {selectedDeal && (
          <div className="w-80 shrink-0 flex flex-col bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden self-start sticky top-4">
            <div className="px-4 py-3 border-b border-white/[0.06] flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-white text-sm font-semibold truncate">{selectedDeal.title}</p>
                <p className="text-white/40 text-xs mt-0.5">{selectedDeal.clientName} · {SAR(selectedDeal.value)}</p>
              </div>
              <button onClick={() => setSelectedDeal(null)} className="text-white/30 hover:text-white text-lg leading-none mt-0.5 shrink-0 transition-colors">×</button>
            </div>

            {selectedDeal.stage === 'won' && (
              <div className="px-4 py-2.5 border-b border-white/[0.06]">
                <button onClick={() => convertToInvoice(selectedDeal)} disabled={converting === selectedDeal.id}
                  className="w-full py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold hover:bg-emerald-500/15 transition-all disabled:opacity-50">
                  {converting === selectedDeal.id ? 'جار التحويل...' : '🧾 تحويل إلى فاتورة'}
                </button>
              </div>
            )}

            <div className="px-4 py-3 border-b border-white/[0.06] space-y-2">
              <div className="flex gap-1">
                {ACT_TYPES.map(t => (
                  <button key={t.id} onClick={() => setActType(t.id)}
                    className={cn('flex-1 py-1.5 rounded-lg text-[10px] font-medium transition-all border',
                      actType === t.id ? 'bg-[#63A59F]/20 border-[#63A59F]/40 text-[#63A59F]' : 'bg-white/5 border-white/10 text-white/40 hover:text-white/70')}>
                    {t.icon} {t.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={actText} onChange={e => setActText(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); addActivity() } }}
                  placeholder="اكتب ملاحظة أو نشاط..."
                  className="flex-1 bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-[#63A59F]/50 placeholder-white/20 transition-colors"
                />
                <button onClick={addActivity} disabled={!actText.trim() || savingAct}
                  className="px-3 py-2 bg-[#63A59F] text-black text-xs font-bold rounded-xl hover:bg-[#7ABFB9] disabled:opacity-40 transition-colors shrink-0">
                  {savingAct ? '...' : 'إضافة'}
                </button>
              </div>
            </div>

            <div className="overflow-y-auto px-4 py-3 space-y-3 max-h-[420px]">
              {dealActivities.length === 0 ? (
                <p className="text-white/20 text-xs text-center py-8">لا توجد أنشطة بعد — اكتب أول ملاحظة</p>
              ) : (
                dealActivities.map(act => {
                  const t = ACT_TYPES.find(x => x.id === act.type)
                  const icon = act.type === 'stage_change' ? '🔄' : (t?.icon ?? '📝')
                  return (
                    <div key={act.id} className="flex gap-2.5">
                      <span className="text-sm mt-0.5 shrink-0">{icon}</span>
                      <div className="min-w-0">
                        <p className="text-white/70 text-xs leading-relaxed">{act.text}</p>
                        <p className="text-white/25 text-[10px] mt-0.5 font-mono">{fmtDate(act.createdAt)}</p>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl p-6 w-full max-w-md shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-bold">{editDeal ? 'تعديل الصفقة' : 'صفقة جديدة'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-xl leading-none transition-colors">×</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {[
                { label: 'عنوان الصفقة', key: 'title', type: 'text', required: true },
                { label: 'اسم العميل', key: 'clientName', type: 'text', required: true },
                { label: 'القيمة (ر.س)', key: 'value', type: 'number', required: true },
                { label: 'تاريخ الإغلاق المتوقع', key: 'dueDate', type: 'date', required: false },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-white/50 text-xs mb-1.5">{f.label}</label>
                  <input
                    type={f.type} required={f.required}
                    value={(form as Record<string, unknown>)[f.key] as string | number}
                    onChange={e => setForm(p => ({ ...p, [f.key]: f.type === 'number' ? +e.target.value : e.target.value }))}
                    className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 transition-colors"
                  />
                </div>
              ))}

              <div>
                <label className="block text-white/50 text-xs mb-1.5">المرحلة</label>
                <select value={form.stage} onChange={e => setForm(p => ({ ...p, stage: e.target.value as Deal['stage'] }))}
                  className="w-full bg-[#111119] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50">
                  {STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-white/50 text-xs mb-1.5">ملاحظات</label>
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} rows={2}
                  className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 resize-none" />
              </div>

              <div className="flex gap-3 pt-1">
                <button type="submit" disabled={saving}
                  className="flex-1 bg-[#63A59F] text-black font-bold py-2.5 rounded-xl hover:bg-[#7ABFB9] disabled:opacity-50 transition-colors text-sm">
                  {saving ? '...' : editDeal ? 'حفظ التغييرات' : 'إضافة الصفقة'}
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
