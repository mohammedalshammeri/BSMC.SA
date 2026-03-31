'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

/* ── Types ──────────────────────────────────────────────── */
type WorkflowTemplate = {
  id: string
  name: string
  description: string
  icon: string
  steps: WorkflowStep[]
  category: string
}

type WorkflowStep = {
  id: string
  title: string
  type: 'approval' | 'notification' | 'action' | 'condition'
  assignee: string
  status: 'pending' | 'approved' | 'rejected' | 'skipped'
  note?: string
  completedAt?: string
}

type WorkflowInstance = {
  id: string
  templateId: string
  templateName: string
  requester: string
  status: 'active' | 'completed' | 'rejected' | 'cancelled'
  steps: WorkflowStep[]
  data: Record<string, string>
  createdAt: string
  updatedAt: string
}

const TEMPLATES: WorkflowTemplate[] = [
  {
    id: 'leave_request', name: 'طلب إجازة', description: 'سير عمل الموافقة على الإجازات', icon: '🏖️', category: 'HR',
    steps: [
      { id: 's1', title: 'مراجعة المدير المباشر', type: 'approval', assignee: 'المدير المباشر', status: 'pending' },
      { id: 's2', title: 'موافقة الموارد البشرية', type: 'approval', assignee: 'HR', status: 'pending' },
      { id: 's3', title: 'إشعار الموظف', type: 'notification', assignee: 'مقدم الطلب', status: 'pending' },
    ]
  },
  {
    id: 'purchase_request', name: 'طلب شراء', description: 'سير عمل الموافقة على طلبات الشراء', icon: '🛒', category: 'مالية',
    steps: [
      { id: 's1', title: 'مراجعة مدير القسم', type: 'approval', assignee: 'مدير القسم', status: 'pending' },
      { id: 's2', title: 'مراجعة المالية', type: 'approval', assignee: 'المالية', status: 'pending' },
      { id: 's3', title: 'موافقة المدير العام', type: 'condition', assignee: 'المدير العام', status: 'pending' },
      { id: 's4', title: 'تنفيذ الشراء', type: 'action', assignee: 'المشتريات', status: 'pending' },
    ]
  },
  {
    id: 'loan_request', name: 'طلب سلفة', description: 'سير عمل الموافقة على السلف', icon: '💳', category: 'مالية',
    steps: [
      { id: 's1', title: 'مراجعة المدير', type: 'approval', assignee: 'المدير المباشر', status: 'pending' },
      { id: 's2', title: 'موافقة المالية', type: 'approval', assignee: 'المالية', status: 'pending' },
      { id: 's3', title: 'تحويل المبلغ', type: 'action', assignee: 'المحاسبة', status: 'pending' },
    ]
  },
  {
    id: 'onboarding', name: 'تأهيل موظف جديد', description: 'سير عمل تأهيل الموظفين الجدد', icon: '🎓', category: 'HR',
    steps: [
      { id: 's1', title: 'إعداد الحساب', type: 'action', assignee: 'IT', status: 'pending' },
      { id: 's2', title: 'تجهيز المكتب', type: 'action', assignee: 'الإدارة', status: 'pending' },
      { id: 's3', title: 'التدريب الأولي', type: 'action', assignee: 'المدير المباشر', status: 'pending' },
      { id: 's4', title: 'ملف HR', type: 'action', assignee: 'HR', status: 'pending' },
      { id: 's5', title: 'إشعار إتمام', type: 'notification', assignee: 'الكل', status: 'pending' },
    ]
  },
  {
    id: 'contract_approval', name: 'اعتماد عقد', description: 'سير عمل اعتماد العقود', icon: '📄', category: 'قانوني',
    steps: [
      { id: 's1', title: 'مراجعة قانونية', type: 'approval', assignee: 'القانونية', status: 'pending' },
      { id: 's2', title: 'مراجعة مالية', type: 'approval', assignee: 'المالية', status: 'pending' },
      { id: 's3', title: 'توقيع المدير العام', type: 'approval', assignee: 'المدير العام', status: 'pending' },
    ]
  },
]

const STEP_TYPE_CONFIG: Record<string, { icon: string; label: string; color: string }> = {
  approval:     { icon: '✅', label: 'موافقة', color: '#10B981' },
  notification: { icon: '🔔', label: 'إشعار',  color: '#3B82F6' },
  action:       { icon: '⚡', label: 'إجراء',  color: '#F59E0B' },
  condition:    { icon: '🔀', label: 'شرط',    color: '#8B5CF6' },
}

const STEP_STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  pending:  { label: 'معلق',    color: 'text-slate-500',   bg: 'bg-slate-50 border-slate-200' },
  approved: { label: 'تمت الموافقة', color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
  rejected: { label: 'مرفوض',   color: 'text-red-600',     bg: 'bg-red-50 border-red-200' },
  skipped:  { label: 'تم تخطيه', color: 'text-slate-400',   bg: 'bg-slate-50 border-slate-100' },
}

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<WorkflowInstance[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'templates' | 'active' | 'completed'>('templates')
  const [showStart, setShowStart] = useState<WorkflowTemplate | null>(null)
  const [viewWf, setViewWf] = useState<WorkflowInstance | null>(null)
  const [formData, setFormData] = useState<Record<string, string>>({})

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/data?section=workflows')
      if (res.ok) { const d = await res.json(); setWorkflows(Array.isArray(d) ? d : []) }
    } catch { /* */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const save = async (list: WorkflowInstance[]) => {
    await fetch('/api/admin/data?section=workflows', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list) })
  }

  const startWorkflow = async (template: WorkflowTemplate) => {
    const instance: WorkflowInstance = {
      id: `WF-${String(workflows.length + 1).padStart(4, '0')}`,
      templateId: template.id,
      templateName: template.name,
      requester: formData.requester || 'الموظف',
      status: 'active',
      steps: template.steps.map(s => ({ ...s, status: 'pending' })),
      data: { ...formData },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const updated = [instance, ...workflows]
    setWorkflows(updated); await save(updated)
    setShowStart(null); setFormData({}); setTab('active')
  }

  const updateStep = async (wfId: string, stepId: string, status: 'approved' | 'rejected', note?: string) => {
    const updated = workflows.map(wf => {
      if (wf.id !== wfId) return wf
      const steps = wf.steps.map(s => s.id === stepId ? { ...s, status, note, completedAt: new Date().toISOString() } : s)
      const allDone = steps.every(s => s.status !== 'pending')
      const anyRejected = steps.some(s => s.status === 'rejected')
      return { ...wf, steps, status: allDone ? (anyRejected ? 'rejected' as const : 'completed' as const) : 'active' as const, updatedAt: new Date().toISOString() }
    })
    setWorkflows(updated); await save(updated)
    const wf = updated.find(w => w.id === wfId)
    if (wf && viewWf?.id === wfId) setViewWf(wf)
  }

  const activeWfs = workflows.filter(w => w.status === 'active')
  const completedWfs = workflows.filter(w => w.status !== 'active')

  const inputCls = 'w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F] transition-colors'

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">محرك سير العمل</h1>
          <p className="text-slate-400 text-sm">{activeWfs.length} نشط · {completedWfs.length} مكتمل</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {([['templates', '📋 القوالب'], ['active', `🔄 نشط (${activeWfs.length})`], ['completed', `✅ مكتمل (${completedWfs.length})`]] as const).map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)}
            className={cn('text-xs px-4 py-2 rounded-xl border transition',
              tab === k ? 'bg-[#63A59F] text-white border-[#63A59F]' : 'bg-white text-slate-500 border-slate-200 hover:border-[#63A59F]/40')}>
            {label}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      {tab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {TEMPLATES.map(t => (
            <div key={t.id} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">{t.icon}</span>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">{t.name}</h3>
                  <p className="text-[10px] text-slate-400">{t.category} · {t.steps.length} خطوات</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 mb-4">{t.description}</p>
              {/* Flow preview */}
              <div className="flex items-center gap-1 mb-4 overflow-x-auto">
                {t.steps.map((s, i) => (
                  <div key={s.id} className="flex items-center gap-1">
                    <span className="text-[10px] px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 whitespace-nowrap">
                      {STEP_TYPE_CONFIG[s.type]?.icon} {s.title}
                    </span>
                    {i < t.steps.length - 1 && <span className="text-slate-300 text-xs">←</span>}
                  </div>
                ))}
              </div>
              <button onClick={() => { setShowStart(t); setFormData({}) }} className="w-full bg-[#63A59F] text-white py-2 rounded-xl text-xs font-bold hover:bg-[#579790] transition">بدء سير العمل</button>
            </div>
          ))}
        </div>
      )}

      {/* Active Workflows */}
      {tab === 'active' && (
        activeWfs.length === 0 ? <div className="text-center py-16"><p className="text-4xl mb-2">🔄</p><p className="text-slate-400">لا يوجد سير عمل نشط</p></div> : (
        <div className="space-y-2">
          {activeWfs.map(wf => {
            const done = wf.steps.filter(s => s.status !== 'pending').length
            const pct = Math.round((done / wf.steps.length) * 100)
            return (
              <div key={wf.id} onClick={() => setViewWf(wf)} className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-4 hover:shadow-sm transition cursor-pointer">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-lg">🔄</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-800">{wf.templateName}</p>
                  <p className="text-[10px] text-slate-400">{wf.id} · {wf.requester} · {new Date(wf.createdAt).toLocaleDateString('ar-SA')}</p>
                </div>
                <div className="text-left shrink-0">
                  <p className="text-xs font-bold text-amber-600">{pct}%</p>
                  <div className="w-16 h-1.5 bg-slate-100 rounded-full mt-1"><div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} /></div>
                </div>
              </div>
            )
          })}
        </div>
      ))}

      {/* Completed */}
      {tab === 'completed' && (
        completedWfs.length === 0 ? <div className="text-center py-16"><p className="text-4xl mb-2">📭</p><p className="text-slate-400">لا يوجد سير عمل مكتمل</p></div> : (
        <div className="space-y-2">
          {completedWfs.map(wf => (
            <div key={wf.id} onClick={() => setViewWf(wf)} className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-4 hover:shadow-sm transition cursor-pointer opacity-80">
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-lg',
                wf.status === 'completed' ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200')}>
                {wf.status === 'completed' ? '✅' : '❌'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-800">{wf.templateName}</p>
                <p className="text-[10px] text-slate-400">{wf.id} · {wf.requester}</p>
              </div>
              <span className={cn('text-[11px] px-2.5 py-1 rounded-full border',
                wf.status === 'completed' ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-red-50 border-red-200 text-red-600')}>
                {wf.status === 'completed' ? 'مكتمل' : 'مرفوض'}
              </span>
            </div>
          ))}
        </div>
      ))}

      {/* View Workflow Drawer */}
      {viewWf && (
        <>
          <div className="fixed inset-0 bg-black/40 z-40" onClick={() => setViewWf(null)} />
          <div className="fixed top-0 left-0 h-full w-full max-w-lg bg-white border-r border-slate-200 z-50 overflow-y-auto shadow-xl" dir="rtl">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <span className="text-slate-400 font-mono text-sm">{viewWf.id}</span>
                <button onClick={() => setViewWf(null)} className="text-slate-400 hover:text-slate-700 text-2xl">×</button>
              </div>
              <h2 className="text-xl font-black text-slate-800 mb-1">{viewWf.templateName}</h2>
              <p className="text-slate-400 text-xs mb-6">مقدم الطلب: {viewWf.requester} · {new Date(viewWf.createdAt).toLocaleDateString('ar-SA')}</p>

              {/* Steps */}
              <div className="space-y-3">
                {viewWf.steps.map((step, i) => {
                  const st = STEP_STATUS_CONFIG[step.status]
                  const tp = STEP_TYPE_CONFIG[step.type]
                  const isCurrent = step.status === 'pending' && (i === 0 || viewWf.steps[i - 1].status === 'approved')
                  return (
                    <div key={step.id} className={cn('border rounded-2xl p-4 transition', isCurrent ? 'border-[#63A59F] bg-[#63A59F]/5' : st.bg)}>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-lg">{tp.icon}</span>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-slate-800">{step.title}</p>
                          <p className="text-[10px] text-slate-400">{step.assignee} · {tp.label}</p>
                        </div>
                        <span className={cn('text-[11px] px-2 py-0.5 rounded-full border', st.bg, st.color)}>{st.label}</span>
                      </div>
                      {step.note && <p className="text-xs text-slate-500 mt-1 mr-8">💬 {step.note}</p>}
                      {step.completedAt && <p className="text-[10px] text-slate-300 mt-1 mr-8">{new Date(step.completedAt).toLocaleString('ar-SA')}</p>}
                      {isCurrent && viewWf.status === 'active' && (
                        <div className="flex gap-2 mt-3 mr-8">
                          <button onClick={() => updateStep(viewWf.id, step.id, 'approved')} className="bg-emerald-500 text-white px-4 py-1.5 rounded-xl text-xs font-bold hover:bg-emerald-600 transition">✅ موافقة</button>
                          <button onClick={() => updateStep(viewWf.id, step.id, 'rejected', 'مرفوض')} className="bg-red-500 text-white px-4 py-1.5 rounded-xl text-xs font-bold hover:bg-red-600 transition">❌ رفض</button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Data */}
              {Object.keys(viewWf.data).length > 0 && (
                <div className="mt-6">
                  <h3 className="text-sm font-bold text-slate-700 mb-2">📋 بيانات الطلب</h3>
                  <div className="bg-slate-50 rounded-xl p-3 space-y-1">
                    {Object.entries(viewWf.data).filter(([k]) => k !== 'requester').map(([k, v]) => (
                      <div key={k} className="flex justify-between text-xs">
                        <span className="text-slate-500">{k}</span>
                        <span className="text-slate-700 font-medium">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Start Workflow Modal */}
      {showStart && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-xl" dir="rtl">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{showStart.icon}</span>
                <h2 className="text-lg font-bold text-slate-800">{showStart.name}</h2>
              </div>
              <button onClick={() => setShowStart(null)} className="text-slate-400 hover:text-slate-700 text-2xl">×</button>
            </div>
            <p className="text-sm text-slate-500 mb-4">{showStart.description}</p>
            <div className="space-y-3">
              <input value={formData.requester || ''} onChange={e => setFormData({ ...formData, requester: e.target.value })} placeholder="اسم مقدم الطلب" className={inputCls} />
              {showStart.id === 'leave_request' && <>
                <select value={formData.type || ''} onChange={e => setFormData({ ...formData, type: e.target.value })} className={inputCls}>
                  <option value="">نوع الإجازة</option>
                  <option value="annual">سنوية</option><option value="sick">مرضية</option><option value="emergency">طارئة</option>
                </select>
                <input type="number" value={formData.days || ''} onChange={e => setFormData({ ...formData, days: e.target.value })} placeholder="عدد الأيام" className={inputCls} />
              </>}
              {showStart.id === 'purchase_request' && <>
                <input value={formData.item || ''} onChange={e => setFormData({ ...formData, item: e.target.value })} placeholder="الصنف المطلوب" className={inputCls} />
                <input type="number" value={formData.amount || ''} onChange={e => setFormData({ ...formData, amount: e.target.value })} placeholder="المبلغ التقريبي" className={inputCls} />
              </>}
              {showStart.id === 'loan_request' && <>
                <input type="number" value={formData.amount || ''} onChange={e => setFormData({ ...formData, amount: e.target.value })} placeholder="مبلغ السلفة" className={inputCls} />
                <input value={formData.reason || ''} onChange={e => setFormData({ ...formData, reason: e.target.value })} placeholder="السبب" className={inputCls} />
              </>}
              {showStart.id === 'onboarding' && <>
                <input value={formData.employee || ''} onChange={e => setFormData({ ...formData, employee: e.target.value })} placeholder="اسم الموظف الجديد" className={inputCls} />
                <input value={formData.department || ''} onChange={e => setFormData({ ...formData, department: e.target.value })} placeholder="القسم" className={inputCls} />
              </>}
              {showStart.id === 'contract_approval' && <>
                <input value={formData.client || ''} onChange={e => setFormData({ ...formData, client: e.target.value })} placeholder="العميل" className={inputCls} />
                <input type="number" value={formData.value || ''} onChange={e => setFormData({ ...formData, value: e.target.value })} placeholder="قيمة العقد" className={inputCls} />
              </>}
              <textarea value={formData.notes || ''} onChange={e => setFormData({ ...formData, notes: e.target.value })} placeholder="ملاحظات إضافية..." rows={2} className={cn(inputCls, 'resize-none')} />
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowStart(null)} className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200 transition">إلغاء</button>
              <button onClick={() => startWorkflow(showStart)} className="flex-1 bg-[#63A59F] text-white py-2.5 rounded-xl text-sm font-bold hover:bg-[#579790] transition">بدء سير العمل</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
