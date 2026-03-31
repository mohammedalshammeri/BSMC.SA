'use client'

import { useState } from 'react'

/* ── Data sections catalog ──────────────────────────────── */
const SECTIONS = [
  { id: 'hr_employees',        label: 'الموظفون',                group: 'HR' },
  { id: 'hr_attendance',       label: 'الحضور والانصراف',         group: 'HR' },
  { id: 'hr_leaves',           label: 'الإجازات',                 group: 'HR' },
  { id: 'hr_payroll',          label: 'الرواتب',                  group: 'HR' },
  { id: 'hr_loans',            label: 'السلف والقروض',             group: 'HR' },
  { id: 'hr_warnings',         label: 'الإنذارات',                group: 'HR' },
  { id: 'hr_documents',        label: 'وثائق الموظفين',           group: 'HR' },
  { id: 'hr_onboarding',       label: 'استقبال الموظفين',         group: 'HR' },
  { id: 'finance_invoices',    label: 'الفواتير',                 group: 'المالية' },
  { id: 'finance_quotes',      label: 'عروض الأسعار',            group: 'المالية' },
  { id: 'finance_contracts',   label: 'العقود',                   group: 'المالية' },
  { id: 'finance_expenses',    label: 'المصروفات',               group: 'المالية' },
  { id: 'crm_clients',         label: 'العملاء',                  group: 'CRM' },
  { id: 'crm_deals',           label: 'الصفقات',                 group: 'CRM' },
  { id: 'crm_email_templates', label: 'قوالب البريد',            group: 'CRM' },
  { id: 'leads',               label: 'العملاء المحتملون',        group: 'التسويق' },
  { id: 'marketing',           label: 'التسويق',                 group: 'التسويق' },
  { id: 'blog',                label: 'المدونة',                  group: 'المحتوى' },
  { id: 'events',              label: 'الفعاليات',               group: 'المحتوى' },
  { id: 'careers',             label: 'الوظائف',                 group: 'المحتوى' },
  { id: 'applications',        label: 'طلبات التوظيف',           group: 'المحتوى' },
  { id: 'tech',                label: 'التقنية',                 group: 'المحتوى' },
  { id: 'audit_log',           label: 'سجل النشاط',              group: 'النظام' },
  { id: 'employee_requests',   label: 'طلبات الموظفين',          group: 'النظام' },
]

const GROUPS = [...new Set(SECTIONS.map(s => s.group))]

type BackupStatus = 'idle' | 'downloading' | 'success' | 'error'

export default function BackupPage() {
  const [status, setStatus]   = useState<Record<string, BackupStatus>>({})
  const [allStatus, setAllStatus] = useState<'idle' | 'running' | 'done'>('idle')
  const [restoreSection, setRestoreSection] = useState('')
  const [restoreFile, setRestoreFile]       = useState<File | null>(null)
  const [restoring, setRestoring]           = useState(false)
  const [restoreMsg, setRestoreMsg]         = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const downloadSection = async (section: string) => {
    setStatus(p => ({ ...p, [section]: 'downloading' }))
    try {
      const data = await fetch(`/api/admin/data?section=${section}`).then(r => {
        if (!r.ok) throw new Error(r.statusText)
        return r.json()
      })
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href = url
      a.download = `${section}_${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      setStatus(p => ({ ...p, [section]: 'success' }))
      setTimeout(() => setStatus(p => ({ ...p, [section]: 'idle' })), 2500)
    } catch {
      setStatus(p => ({ ...p, [section]: 'error' }))
      setTimeout(() => setStatus(p => ({ ...p, [section]: 'idle' })), 3000)
    }
  }

  const downloadAll = async () => {
    setAllStatus('running')
    const backup: Record<string, unknown> = {}
    for (const s of SECTIONS) {
      try {
        backup[s.id] = await fetch(`/api/admin/data?section=${s.id}`).then(r => r.ok ? r.json() : [])
      } catch {
        backup[s.id] = []
      }
    }
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url
    a.download = `BSMC_full_backup_${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setAllStatus('done')
    setTimeout(() => setAllStatus('idle'), 3000)
  }

  const handleRestore = async () => {
    if (!restoreSection || !restoreFile) return
    setRestoring(true); setRestoreMsg(null)
    try {
      const text = await restoreFile.text()
      const parsed = JSON.parse(text)
      if (!Array.isArray(parsed)) throw new Error('الملف يجب أن يكون مصفوفة JSON')
      const r = await fetch('/api/admin/data?section=' + restoreSection, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      })
      if (!r.ok) throw new Error('فشل الحفظ')
      setRestoreMsg({ type: 'ok', text: `تم استعادة ${parsed.length} سجل في "${SECTIONS.find(s => s.id === restoreSection)?.label}"` })
      setRestoreFile(null)
    } catch (err) {
      setRestoreMsg({ type: 'err', text: err instanceof Error ? err.message : 'خطأ غير معروف' })
    }
    setRestoring(false)
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">النسخ الاحتياطي</h1>
        <p className="text-white/40 text-sm">تصدير واستيراد بيانات النظام بصيغة JSON</p>
      </div>

      {/* Backup all */}
      <div className="bg-[#181824] border border-[#63A59F]/20 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-white font-bold">نسخة احتياطية شاملة</h2>
            <p className="text-white/40 text-sm mt-1">تصدير جميع بيانات النظام في ملف JSON واحد</p>
            <p className="text-white/25 text-xs mt-1">{SECTIONS.length} قسم · {new Date().toLocaleDateString('ar-SA')}</p>
          </div>
          <button onClick={downloadAll} disabled={allStatus === 'running'}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all disabled:opacity-50 ${
              allStatus === 'done' ? 'bg-emerald-500 text-white' :
              allStatus === 'running' ? 'bg-[#63A59F]/50 text-black' :
              'bg-[#63A59F] text-black hover:bg-[#7ABFB9]'
            }`}>
            {allStatus === 'running' ? '⏳ جار التحميل...' : allStatus === 'done' ? '✓ تم التحميل' : '⬇ تحميل كل البيانات'}
          </button>
        </div>
      </div>

      {/* Per-section backup */}
      {GROUPS.map(group => (
        <div key={group} className="bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden">
          <div className="px-5 py-3 border-b border-white/[0.06]">
            <h3 className="text-white/60 text-xs font-mono uppercase tracking-widest">{group}</h3>
          </div>
          <div className="divide-y divide-white/[0.04]">
            {SECTIONS.filter(s => s.group === group).map(s => {
              const st = status[s.id] || 'idle'
              return (
                <div key={s.id} className="px-5 py-3 flex items-center justify-between hover:bg-white/[0.02]">
                  <div>
                    <p className="text-white text-sm">{s.label}</p>
                    <p className="text-white/30 text-[10px] font-mono">{s.id}.json</p>
                  </div>
                  <button onClick={() => downloadSection(s.id)} disabled={st === 'downloading'}
                    className={`text-xs border px-3 py-1.5 rounded-lg transition-all disabled:opacity-50 ${
                      st === 'success' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' :
                      st === 'error'   ? 'text-red-400 border-red-500/20 bg-red-500/5' :
                      st === 'downloading' ? 'text-[#63A59F] border-[#63A59F]/20' :
                      'text-white/40 border-white/10 hover:text-[#63A59F] hover:border-[#63A59F]/30'
                    }`}>
                    {st === 'downloading' ? '⏳' : st === 'success' ? '✓ تم' : st === 'error' ? '✕ خطأ' : '⬇ تحميل'}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      ))}

      {/* Restore */}
      <div className="bg-[#181824] border border-amber-500/20 rounded-2xl p-6">
        <h2 className="text-white font-bold mb-1">استعادة بيانات</h2>
        <p className="text-white/40 text-sm mb-4">استيراد ملف JSON لاستعادة بيانات قسم معين — سيتم استبدال البيانات الحالية</p>
        <div className="space-y-3">
          <select value={restoreSection} onChange={e => setRestoreSection(e.target.value)}
            className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none cursor-pointer w-full">
            <option value="">اختر القسم المراد استعادته...</option>
            {SECTIONS.map(s => <option key={s.id} value={s.id}>{s.label} ({s.id})</option>)}
          </select>
          <div className="border border-dashed border-white/15 rounded-xl p-4 text-center">
            <input type="file" accept=".json" id="restoreFile" className="hidden"
              onChange={e => setRestoreFile(e.target.files?.[0] || null)} />
            <label htmlFor="restoreFile" className="cursor-pointer">
              {restoreFile ? (
                <p className="text-[#63A59F] text-sm font-medium">{restoreFile.name}</p>
              ) : (
                <>
                  <p className="text-white/30 text-sm">انقر لاختيار ملف JSON</p>
                  <p className="text-white/20 text-xs mt-1">يجب أن يكون الملف مصفوفة JSON</p>
                </>
              )}
            </label>
          </div>
          {restoreMsg && (
            <div className={`border rounded-xl p-3 text-sm ${restoreMsg.type === 'ok' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
              {restoreMsg.text}
            </div>
          )}
          <button onClick={handleRestore} disabled={!restoreSection || !restoreFile || restoring}
            className="w-full bg-amber-500/10 border border-amber-500/20 text-amber-400 hover:bg-amber-500/20 font-bold py-2.5 rounded-xl text-sm transition-all disabled:opacity-40">
            {restoring ? 'جار الاستعادة...' : '↑ استعادة البيانات'}
          </button>
          <p className="text-white/20 text-xs text-center">⚠ تحذير: الاستعادة ستحذف البيانات الحالية وتستبدلها بالملف المرفوع</p>
        </div>
      </div>
    </div>
  )
}
