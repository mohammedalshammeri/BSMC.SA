'use client'

import { useState, useEffect, useCallback } from 'react'
import { deleteAdminItem, upsertAdminItem } from '@/lib/adminDataClient'

/* ── Types ──────────────────────────────────────────────── */
type CheckItem = { id: string; label: string; done: boolean; doneAt?: string; doneBy?: string }
type Onboarding = {
  id: string; employeeId: string; employeeName: string; department: string
  hireDate: string; items: CheckItem[]; notes: string; createdAt: string
}
type Employee = { id: string; name: string; department: string; hireDate: string; status: string }

/* ── Default checklist ──────────────────────────────────── */
const DEFAULT_ITEMS: Omit<CheckItem, 'id' | 'done'>[] = [
  { label: 'تسليم عقد العمل والتوقيع عليه' },
  { label: 'استلام بطاقة الدخول ومفاتيح المكتب' },
  { label: 'إنشاء حساب البريد الإلكتروني الرسمي' },
  { label: 'الوصول إلى أنظمة الشركة الداخلية' },
  { label: 'التسجيل في نظام الحضور والانصراف' },
  { label: 'التأمين الصحي وتأمين الحوادث' },
  { label: 'التعريف بالفريق وجولة في المكتب' },
  { label: 'تدريب على سياسات وإجراءات الشركة' },
  { label: 'تدريب على أنظمة العمل' },
  { label: 'مراجعة الوصف الوظيفي والأهداف' },
]

function buildItems(): CheckItem[] {
  return DEFAULT_ITEMS.map((item, i) => ({ id: `item_${i}`, label: item.label, done: false }))
}

function pct(items: CheckItem[]) {
  if (!items.length) return 0
  return Math.round((items.filter(i => i.done).length / items.length) * 100)
}

const inputCls = 'bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 w-full placeholder-white/25'
const selectCls = `${inputCls} cursor-pointer`
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><label className="text-white/45 text-xs font-mono uppercase tracking-wider">{label}</label>{children}</div>
}

/* ── Main ───────────────────────────────────────────────── */
export default function OnboardingPage() {
  const [records, setRecords] = useState<Onboarding[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [form, setForm] = useState({ employeeId: '', notes: '' })

  const load = useCallback(async () => {
    const [r, e] = await Promise.all([
      fetch('/api/admin/data?section=hr_onboarding').then(r => r.ok ? r.json() : []),
      fetch('/api/admin/data?section=hr_employees').then(r => r.ok ? r.json() : []),
    ])
    setRecords(r); setEmployees(e); setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const handleCreate = async (ev: React.FormEvent) => {
    ev.preventDefault(); setSaving(true)
    try {
      const emp = employees.find(e => e.id === form.employeeId)
      if (!emp) return
      const saved = await upsertAdminItem('hr_onboarding', {
        id: Date.now().toString(),
        employeeId: emp.id, employeeName: emp.name, department: emp.department, hireDate: emp.hireDate,
        items: buildItems(), notes: form.notes, createdAt: new Date().toISOString(),
      } as Onboarding)
      setRecords(prev => [...prev, saved])
      setShowModal(false)
      setActiveId(saved.id)
    } finally {
      setSaving(false)
    }
  }

  const toggleItem = async (recordId: string, itemId: string) => {
    const current = records.find(r => r.id === recordId)
    if (!current) return
    const saved = await upsertAdminItem('hr_onboarding', {
      ...current,
      items: current.items.map(i => i.id === itemId
        ? { ...i, done: !i.done, doneAt: !i.done ? new Date().toISOString() : undefined }
        : i)
    })
    setRecords(prev => prev.map(r => r.id === recordId ? saved : r))
  }

  const addCustomItem = async (recordId: string, label: string) => {
    if (!label.trim()) return
    const current = records.find(r => r.id === recordId)
    if (!current) return
    const saved = await upsertAdminItem('hr_onboarding', {
      ...current, items: [...current.items, { id: `ci_${Date.now()}`, label: label.trim(), done: false }]
    })
    setRecords(prev => prev.map(r => r.id === recordId ? saved : r))
  }

  const del = async (id: string) => {
    if (!confirm('حذف هذا السجل؟')) return
    await deleteAdminItem('hr_onboarding', id)
    setRecords(prev => prev.filter(r => r.id !== id))
    if (activeId === id) setActiveId(null)
  }

  const existingEmpIds = new Set(records.map(r => r.employeeId))
  const activeRecord = records.find(r => r.id === activeId) || records[0] || null
  const completion = activeRecord ? pct(activeRecord.items) : 0

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">استقبال الموظفين الجدد</h1>
          <p className="text-white/40 text-sm">قائمة مهام Onboarding لكل موظف جديد</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">
          + موظف جديد
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { l: 'إجمالي',     v: records.length,                                           c: 'text-white' },
          { l: 'مكتملة',    v: records.filter(r => pct(r.items) === 100).length,          c: 'text-emerald-400' },
          { l: 'قيد التأهيل', v: records.filter(r => pct(r.items) < 100).length,         c: 'text-amber-400' },
        ].map(s => (
          <div key={s.l} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4 text-center">
            <p className="text-white/35 text-[10px] mb-1">{s.l}</p>
            <p className={`font-bold text-2xl ${s.c}`}>{s.v}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : records.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">✅</p><p>لا يوجد قوائم Onboarding</p></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Employees list */}
          <div className="lg:col-span-1 space-y-2">
            {records.map(r => {
              const p = pct(r.items)
              const isActive = activeRecord?.id === r.id
              return (
                <div key={r.id} onClick={() => setActiveId(r.id)}
                  className={`cursor-pointer rounded-xl p-4 border transition-all ${isActive ? 'bg-[#63A59F]/10 border-[#63A59F]/30' : 'bg-[#181824] border-white/[0.08] hover:border-white/15'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-white font-bold text-sm">{r.employeeName}</p>
                    <span className={`text-[11px] font-bold ${p === 100 ? 'text-emerald-400' : 'text-amber-400'}`}>{p}%</span>
                  </div>
                  <p className="text-white/40 text-xs mb-2">{r.department} · {r.hireDate}</p>
                  <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${p}%`, background: p === 100 ? '#10b981' : '#f59e0b' }} />
                  </div>
                  <div className="flex justify-between text-[10px] text-white/25 mt-1">
                    <span>{r.items.filter(i => i.done).length} / {r.items.length}</span>
                    <button onClick={e => { e.stopPropagation(); del(r.id) }} className="hover:text-red-400">✕</button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Checklist */}
          {activeRecord && (
            <div className="lg:col-span-2 bg-[#181824] border border-white/[0.08] rounded-2xl">
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
                <div>
                  <p className="text-white font-bold">{activeRecord.employeeName}</p>
                  <p className="text-white/40 text-xs">{activeRecord.department}</p>
                </div>
                <div className="text-center">
                  <p className={`text-3xl font-black ${completion === 100 ? 'text-emerald-400' : 'text-amber-400'}`}>{completion}%</p>
                  <p className="text-white/30 text-[10px]">مكتمل</p>
                </div>
              </div>
              <div className="p-6 space-y-2">
                {activeRecord.items.map(item => (
                  <div key={item.id} onClick={() => toggleItem(activeRecord.id, item.id)}
                    className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all ${item.done ? 'bg-emerald-500/5 border border-emerald-500/15' : 'bg-white/[0.02] border border-white/[0.05] hover:border-white/10'}`}>
                    <div className={`w-5 h-5 rounded-full border-2 shrink-0 mt-0.5 flex items-center justify-center transition-all ${item.done ? 'bg-emerald-500 border-emerald-500' : 'border-white/20'}`}>
                      {item.done && <span className="text-black text-[10px] font-black">✓</span>}
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm ${item.done ? 'text-white/50 line-through' : 'text-white/80'}`}>{item.label}</p>
                      {item.done && item.doneAt && <p className="text-white/25 text-[10px] mt-0.5">{new Date(item.doneAt).toLocaleDateString('ar-SA')}</p>}
                    </div>
                  </div>
                ))}

                {/* Add custom item */}
                <AddItemRow onAdd={(label) => addCustomItem(activeRecord.id, label)} />
              </div>
              {activeRecord.notes && (
                <div className="px-6 pb-6">
                  <p className="text-white/30 text-[10px] font-mono uppercase mb-2">ملاحظات</p>
                  <p className="text-white/55 text-sm">{activeRecord.notes}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-white/70 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-sm shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold">إنشاء قائمة Onboarding</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl leading-none">×</button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <Field label="الموظف الجديد *">
                <select required value={form.employeeId} onChange={e => setForm(p => ({ ...p, employeeId: e.target.value }))} className={selectCls}>
                  <option value="">اختر موظفاً</option>
                  {employees.filter(e => !existingEmpIds.has(e.id)).map(e => <option key={e.id} value={e.id}>{e.name} — {e.department}</option>)}
                </select>
              </Field>
              <Field label="ملاحظات">
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} className={`${inputCls} h-20 resize-none`} placeholder="ملاحظات للمشرف..." />
              </Field>
              <p className="text-white/35 text-xs">سيتم إنشاء قائمة مهام بـ {DEFAULT_ITEMS.length} بند تلقائياً</p>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm hover:text-white">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm hover:bg-[#7ABFB9] disabled:opacity-50">
                  {saving ? 'جار الإنشاء...' : 'إنشاء القائمة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function AddItemRow({ onAdd }: { onAdd: (label: string) => void }) {
  const [label, setLabel] = useState('')
  return (
    <div className="flex gap-2 pt-3 border-t border-white/[0.05]">
      <input type="text" value={label} onChange={e => setLabel(e.target.value)} placeholder="إضافة بند مخصص..."
        className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-white/70 text-sm outline-none focus:border-[#63A59F]/40 placeholder-white/20"
        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); onAdd(label); setLabel('') } }}
      />
      <button type="button" onClick={() => { onAdd(label); setLabel('') }}
        className="bg-[#63A59F]/15 text-[#63A59F] border border-[#63A59F]/25 px-3 py-2 rounded-xl text-sm hover:bg-[#63A59F]/25 transition-colors">
        + إضافة
      </button>
    </div>
  )
}
