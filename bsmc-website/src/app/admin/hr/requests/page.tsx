'use client'

import { useState, useEffect, useCallback } from 'react'
import { upsertAdminItem } from '@/lib/adminDataClient'

type EmployeeRequest = {
  id: string
  employeeId: string
  employeeName: string
  department: string
  type: string
  details: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
  adminNotes?: string
}

const TYPE_LABELS: Record<string, { label: string; icon: string }> = {
  leave:       { label: 'طلب إجازة',     icon: '🌴' },
  loan:        { label: 'طلب سلفة',      icon: '💰' },
  certificate: { label: 'شهادة راتب/خبرة', icon: '📄' },
  complaint:   { label: 'شكوى/ملاحظة',   icon: '📬' },
  other:       { label: 'طلب آخر',       icon: '📋' },
}

const STATUS_CFG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  pending:  { label: 'قيد المراجعة', color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20' },
  approved: { label: 'موافق',         color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  rejected: { label: 'مرفوض',         color: 'text-red-400',     bg: 'bg-red-500/10',     border: 'border-red-500/20' },
}

export default function EmployeeRequestsPage() {
  const [requests, setRequests] = useState<EmployeeRequest[]>([])
  const [loading, setLoading]   = useState(true)
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterType, setFilterType]     = useState('all')
  const [notes, setNotes]               = useState<Record<string, string>>({})
  const [saving, setSaving]             = useState<string | null>(null)

  const load = useCallback(async () => {
    const data = await fetch('/api/admin/data?section=employee_requests').then(r => r.ok ? r.json() : [])
    setRequests([...data].sort((a: EmployeeRequest, b: EmployeeRequest) => b.createdAt.localeCompare(a.createdAt)))
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const setStatus = async (id: string, status: EmployeeRequest['status']) => {
    setSaving(id)
    try {
      const current = requests.find(r => r.id === id)
      if (!current) return
      const saved = await upsertAdminItem('employee_requests', { ...current, status, adminNotes: notes[id] || current.adminNotes })
      setRequests(prev => prev.map(r => r.id === id ? saved : r))
    } finally {
      setSaving(null)
    }
  }

  const filtered = requests
    .filter(r => filterStatus === 'all' || r.status === filterStatus)
    .filter(r => filterType === 'all' || r.type === filterType)

  const pendingCount = requests.filter(r => r.status === 'pending').length

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">طلبات الموظفين</h1>
          <p className="text-white/40 text-sm">طلبات مُرسَلة من البوابة الشخصية للموظفين</p>
        </div>
        <button onClick={load} className="text-white/40 border border-white/10 px-4 py-2 rounded-xl text-sm hover:text-white">↻ تحديث</button>
      </div>

      {pendingCount > 0 && (
        <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 flex items-center gap-3">
          <span className="text-amber-400 text-xl">⏳</span>
          <p className="text-amber-400 font-medium">{pendingCount} طلب بانتظار المراجعة</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none cursor-pointer">
          <option value="all">كل الحالات</option>
          {Object.entries(STATUS_CFG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <select value={filterType} onChange={e => setFilterType(e.target.value)}
          className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none cursor-pointer">
          <option value="all">كل الأنواع</option>
          {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30">
          <p className="text-4xl mb-3">📬</p>
          <p>لا يوجد طلبات</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(req => {
            const typeInfo = TYPE_LABELS[req.type] || TYPE_LABELS.other
            const st = STATUS_CFG[req.status]
            return (
              <div key={req.id} className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="text-lg">{typeInfo.icon}</span>
                      <span className="text-white font-bold">{typeInfo.label}</span>
                      <span className={`text-[10px] border px-2 py-0.5 rounded-full ${st.color} ${st.bg} ${st.border}`}>{st.label}</span>
                    </div>
                    <p className="text-white/60 text-sm leading-relaxed mb-3">{req.details}</p>
                    <div className="flex flex-wrap gap-3 text-[10px] text-white/30">
                      <span>👤 {req.employeeName}</span>
                      <span>🏢 {req.department}</span>
                      <span>📅 {new Date(req.createdAt).toLocaleDateString('ar-SA')}</span>
                    </div>
                  </div>
                  {req.status === 'pending' && (
                    <div className="flex flex-col gap-2 min-w-[200px]">
                      <textarea
                        placeholder="ملاحظات اختيارية..."
                        value={notes[req.id] || ''}
                        onChange={e => setNotes(p => ({ ...p, [req.id]: e.target.value }))}
                        className="bg-white/[0.05] border border-white/10 rounded-xl px-3 py-2 text-white text-xs outline-none resize-none h-16 placeholder-white/20"
                      />
                      <div className="flex gap-2">
                        <button onClick={() => setStatus(req.id, 'approved')} disabled={saving === req.id}
                          className="flex-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 text-xs font-bold py-2 rounded-lg transition-all disabled:opacity-50">
                          ✓ موافقة
                        </button>
                        <button onClick={() => setStatus(req.id, 'rejected')} disabled={saving === req.id}
                          className="flex-1 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 text-xs font-bold py-2 rounded-lg transition-all disabled:opacity-50">
                          ✕ رفض
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                {req.adminNotes && (
                  <div className="mt-3 pt-3 border-t border-white/[0.04]">
                    <p className="text-white/30 text-[10px] mb-1">ملاحظات الإدارة:</p>
                    <p className="text-white/50 text-xs">{req.adminNotes}</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
