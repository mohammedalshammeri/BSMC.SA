'use client'

import { useState, useEffect, useCallback } from 'react'
import { deleteAdminItem, upsertAdminItem } from '@/lib/adminDataClient'

/* ── Types ──────────────────────────────────────────────── */
type Doc = {
  id: string; employeeId: string; employeeName: string; department: string
  docType: string; docNumber: string; issueDate: string; expiryDate: string
  fileUrl: string; notes: string; createdAt: string
}
type Employee = { id: string; name: string; department: string; status: string }

/* ── Config ─────────────────────────────────────────────── */
const DOC_TYPES = ['هوية وطنية', 'إقامة', 'جواز سفر', 'عقد عمل', 'شهادة مؤهل', 'تصريح عمل', 'شهادة خبرة', 'تأمين صحي', 'شهادة سلوك', 'أخرى']
const inputCls = 'bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 w-full placeholder-white/25'
const selectCls = `${inputCls} cursor-pointer`

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><label className="text-white/45 text-xs font-mono uppercase tracking-wider">{label}</label>{children}</div>
}

function daysUntil(dateStr: string): number | null {
  if (!dateStr) return null
  const diff = new Date(dateStr).getTime() - Date.now()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

function ExpiryBadge({ dateStr }: { dateStr: string }) {
  if (!dateStr) return <span className="text-white/30 text-xs">—</span>
  const days = daysUntil(dateStr)!
  if (days < 0) return <span className="text-red-400 text-xs font-medium bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-full">منتهية منذ {Math.abs(days)} يوم</span>
  if (days <= 30) return <span className="text-amber-400 text-xs font-medium bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">تنتهي بعد {days} يوم</span>
  if (days <= 90) return <span className="text-blue-400 text-xs">{dateStr} · {days} يوم</span>
  return <span className="text-white/50 text-xs">{dateStr}</span>
}

function emptyForm(): Omit<Doc, 'id' | 'createdAt'> {
  return { employeeId: '', employeeName: '', department: '', docType: 'هوية وطنية', docNumber: '', issueDate: '', expiryDate: '', fileUrl: '', notes: '' }
}

/* ── Main ───────────────────────────────────────────────── */
export default function DocumentsPage() {
  const [docs, setDocs] = useState<Doc[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState<Doc | null>(null)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterEmp, setFilterEmp] = useState('all')
  const [form, setForm] = useState(emptyForm())

  const load = useCallback(async () => {
    const [d, e] = await Promise.all([
      fetch('/api/admin/data?section=hr_documents').then(r => r.ok ? r.json() : []),
      fetch('/api/admin/data?section=hr_employees').then(r => r.ok ? r.json() : []),
    ])
    setDocs(d); setEmployees(e); setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault(); setSaving(true)
    try {
      const item: Doc = editItem
        ? { ...editItem, ...form }
        : { ...form, id: Date.now().toString(), createdAt: new Date().toISOString() }
      const saved = await upsertAdminItem('hr_documents', item)
      setDocs(prev => editItem ? prev.map(d => d.id === saved.id ? saved : d) : [...prev, saved])
      setShowModal(false)
    } finally {
      setSaving(false)
    }
  }

  const del = async (id: string) => {
    if (!confirm('حذف هذه الوثيقة؟')) return
    await deleteAdminItem('hr_documents', id)
    setDocs(prev => prev.filter(d => d.id !== id))
  }

  const f = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }))

  const filtered = docs
    .filter(d => filterType === 'all' || d.docType === filterType)
    .filter(d => filterEmp === 'all' || d.employeeId === filterEmp)
    .filter(d => !search || d.employeeName?.toLowerCase().includes(search.toLowerCase()) || d.docNumber?.toLowerCase().includes(search.toLowerCase()))

  /* Alerts */
  const expiring = docs.filter(d => { const days = daysUntil(d.expiryDate); return days !== null && days >= 0 && days <= 30 })
  const expired = docs.filter(d => { const days = daysUntil(d.expiryDate); return days !== null && days < 0 })

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">وثائق الموظفين</h1>
          <p className="text-white/40 text-sm">متابعة وثائق الموظفين ومواعيد انتهاء صلاحيتها</p>
        </div>
        <button onClick={() => { setForm(emptyForm()); setEditItem(null); setShowModal(true) }}
          className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">
          + وثيقة جديدة
        </button>
      </div>

      {/* Alerts */}
      {(expired.length > 0 || expiring.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {expired.length > 0 && (
            <div className="bg-red-500/8 border border-red-500/20 rounded-xl p-4">
              <p className="text-red-400 font-bold text-sm mb-2">🚨 وثائق منتهية الصلاحية ({expired.length})</p>
              {expired.slice(0, 3).map(d => (
                <p key={d.id} className="text-white/60 text-xs">· {d.employeeName} — {d.docType}</p>
              ))}
            </div>
          )}
          {expiring.length > 0 && (
            <div className="bg-amber-500/8 border border-amber-500/20 rounded-xl p-4">
              <p className="text-amber-400 font-bold text-sm mb-2">⚠️ تنتهي خلال 30 يوم ({expiring.length})</p>
              {expiring.slice(0, 3).map(d => (
                <p key={d.id} className="text-white/60 text-xs">· {d.employeeName} — {d.docType} ({daysUntil(d.expiryDate)} يوم)</p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { l: 'إجمالي الوثائق', v: docs.length,      c: 'text-white' },
          { l: 'عدد الموظفين',   v: new Set(docs.map(d => d.employeeId)).size, c: 'text-[#63A59F]' },
          { l: 'منتهية',         v: expired.length,   c: 'text-red-400' },
          { l: 'تنتهي قريباً',  v: expiring.length,  c: 'text-amber-400' },
        ].map(s => (
          <div key={s.l} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4 text-center">
            <p className="text-white/35 text-[10px] mb-1">{s.l}</p>
            <p className={`font-bold text-xl ${s.c}`}>{s.v}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <input type="text" placeholder="بحث بالاسم أو رقم الوثيقة..." value={search} onChange={e => setSearch(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 w-56 placeholder-white/25" />
        <select value={filterType} onChange={e => setFilterType(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none cursor-pointer">
          <option value="all">كل الأنواع</option>
          {DOC_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={filterEmp} onChange={e => setFilterEmp(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none cursor-pointer">
          <option value="all">كل الموظفين</option>
          {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">📂</p><p>لا يوجد وثائق</p></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06]">
                {['الموظف', 'نوع الوثيقة', 'رقم الوثيقة', 'تاريخ الإصدار', 'تاريخ الانتهاء', 'إجراءات'].map(h => (
                  <th key={h} className="text-right text-white/35 text-xs font-mono py-3 pr-2 first:pr-0">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(doc => (
                <tr key={doc.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 pr-0">
                    <p className="text-white font-medium">{doc.employeeName}</p>
                    <p className="text-white/35 text-[10px]">{doc.department}</p>
                  </td>
                  <td className="py-3 pr-2">
                    <span className="bg-[#63A59F]/10 text-[#63A59F] text-xs px-2.5 py-0.5 rounded-full border border-[#63A59F]/20">{doc.docType}</span>
                  </td>
                  <td className="py-3 pr-2 text-white/60 text-xs font-mono">{doc.docNumber || '—'}</td>
                  <td className="py-3 pr-2 text-white/50 text-xs">{doc.issueDate || '—'}</td>
                  <td className="py-3 pr-2"><ExpiryBadge dateStr={doc.expiryDate} /></td>
                  <td className="py-3 pr-2">
                    <div className="flex gap-1.5">
                      {doc.fileUrl && (
                        <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer"
                          className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1 rounded-lg transition-all">↗</a>
                      )}
                      <button onClick={() => { setForm({ ...doc }); setEditItem(doc); setShowModal(true) }}
                        className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1 rounded-lg transition-all">✎</button>
                      <button onClick={() => del(doc.id)}
                        className="text-white/25 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-2 py-1 rounded-lg transition-all">✕</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-white/70 backdrop-blur-sm z-50 flex items-start justify-center px-4 overflow-y-auto py-8">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-md shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold">{editItem ? 'تعديل الوثيقة' : 'إضافة وثيقة جديدة'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl leading-none">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <Field label="الموظف *">
                <select required value={form.employeeId} onChange={e => {
                  const emp = employees.find(x => x.id === e.target.value)
                  setForm(p => ({ ...p, employeeId: emp?.id || '', employeeName: emp?.name || '', department: emp?.department || '' }))
                }} className={selectCls}>
                  <option value="">اختر موظفاً</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.name} — {e.department}</option>)}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="نوع الوثيقة *">
                  <select value={form.docType} onChange={e => f('docType', e.target.value)} className={selectCls}>
                    {DOC_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </Field>
                <Field label="رقم الوثيقة">
                  <input type="text" value={form.docNumber} onChange={e => f('docNumber', e.target.value)} className={inputCls} placeholder="1234567890" />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="تاريخ الإصدار">
                  <input type="date" value={form.issueDate} onChange={e => f('issueDate', e.target.value)} className={inputCls} />
                </Field>
                <Field label="تاريخ الانتهاء">
                  <input type="date" value={form.expiryDate} onChange={e => f('expiryDate', e.target.value)} className={inputCls} />
                </Field>
              </div>
              <Field label="رابط الوثيقة (اختياري)">
                <input type="url" value={form.fileUrl} onChange={e => f('fileUrl', e.target.value)} className={inputCls} placeholder="https://..." />
              </Field>
              <Field label="ملاحظات">
                <textarea value={form.notes} onChange={e => f('notes', e.target.value)} className={`${inputCls} h-20 resize-none`} placeholder="أي ملاحظات..." />
              </Field>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm hover:text-white">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm hover:bg-[#7ABFB9] disabled:opacity-50">
                  {saving ? 'جار الحفظ...' : editItem ? 'حفظ' : 'إضافة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
