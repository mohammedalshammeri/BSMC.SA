'use client'

import { useState, useEffect, useCallback } from 'react'

/* ── Types ─────────────────────────────────────────────── */
type Attendee = {
  id: string
  fullName: string
  phone: string
  email: string
  organization: string
  ticketType: 'general' | 'vip' | 'speaker' | 'sponsor' | 'media' | 'staff'
  ticketNumber: string
  qrCode: string          // stores a unique token used for verification
  registeredAt: string
  checkedIn: boolean
  checkInTime: string
  checkedInBy: string
  seatNumber: string
  eventName: string
  sessionAccess: string[]
  notes: string
}

const TICKET_LABELS: Record<string, string> = {
  general: 'عام', vip: 'VIP', speaker: 'متحدث', sponsor: 'راعٍ', media: 'إعلام', staff: 'فريق عمل',
}
const TICKET_COLORS: Record<string, string> = {
  general: 'text-white/60 border-white/10 bg-white/5',
  vip: 'text-amber-400 border-amber-500/20 bg-amber-500/10',
  speaker: 'text-purple-400 border-purple-500/20 bg-purple-500/10',
  sponsor: 'text-[#63A59F] border-[#63A59F]/20 bg-[#63A59F]/10',
  media: 'text-blue-400 border-blue-500/20 bg-blue-500/10',
  staff: 'text-white/30 border-white/10 bg-white/5',
}

// Simple QR-looking SVG generator from text
function QrDisplay({ data, size = 80 }: { data: string; size?: number }) {
  // Create a deterministic visual pattern from the token
  const cells = 9
  const hash = data.split('').reduce((acc, c, i) => acc ^ (c.charCodeAt(0) * (i + 1)), 0)
  const grid: boolean[][] = Array.from({ length: cells }, (_, r) =>
    Array.from({ length: cells }, (_, c) => {
      const v = (hash >> ((r * cells + c) % 32)) & 1
      // Force finder patterns (corners)
      if ((r < 3 && c < 3) || (r < 3 && c >= cells - 3) || (r >= cells - 3 && c < 3)) return true
      return Boolean(v)
    })
  )
  const cell = size / cells
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rounded">
      <rect width={size} height={size} fill="white" />
      {grid.map((row, r) => row.map((filled, c) => filled ? (
        <rect key={`${r}-${c}`} x={c * cell} y={r * cell} width={cell} height={cell} fill="#1a1a2e" />
      ) : null))}
    </svg>
  )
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

const emptyForm = (): Omit<Attendee, 'id' | 'registeredAt' | 'qrCode' | 'ticketNumber'> => ({
  fullName: '', phone: '', email: '', organization: '',
  ticketType: 'general', checkedIn: false, checkInTime: '', checkedInBy: '',
  seatNumber: '', eventName: '', sessionAccess: [], notes: '',
})

function generateToken() {
  return Math.random().toString(36).slice(2, 10).toUpperCase() + Date.now().toString(36).toUpperCase().slice(-4)
}

export default function EvtAttendeesPage() {
  const [attendees, setAttendees] = useState<Attendee[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterEvent, setFilterEvent] = useState('all')
  const [filterCheckedIn, setFilterCheckedIn] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState<Attendee | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [saving, setSaving] = useState(false)
  const [selectedQr, setSelectedQr] = useState<Attendee | null>(null)
  const [scanInput, setScanInput] = useState('')
  const [scanResult, setScanResult] = useState<{ ok: boolean; msg: string } | null>(null)
  const [showScan, setShowScan] = useState(false)

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/data?section=evt_attendees')
    if (res.ok) setAttendees(await res.json())
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const persist = async (list: Attendee[]) => {
    await fetch('/api/admin/data?section=evt_attendees', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list),
    })
  }

  const openAdd = () => { setForm(emptyForm()); setEditItem(null); setShowModal(true) }
  const openEdit = (a: Attendee) => { setForm({ ...a }); setEditItem(a); setShowModal(true) }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let next: Attendee[]
    if (editItem) {
      next = attendees.map(a => a.id === editItem.id ? { ...a, ...form } : a)
    } else {
      const token = generateToken()
      const ticketNumber = `TKT-${token}`
      next = [...attendees, {
        ...form,
        id: `att_${Date.now()}`,
        registeredAt: new Date().toISOString(),
        qrCode: token,
        ticketNumber,
      }]
    }
    await persist(next); setAttendees(next); setSaving(false); setShowModal(false)
  }

  const deleteAttendee = async (id: string) => {
    if (!confirm('حذف هذا الحضور؟')) return
    const next = attendees.filter(a => a.id !== id)
    await persist(next); setAttendees(next)
  }

  const handleCheckIn = async (id: string, checkedInBy = 'Admin') => {
    const now = new Date().toISOString()
    const next = attendees.map(a => a.id === id ? { ...a, checkedIn: true, checkInTime: now, checkedInBy } : a)
    await persist(next); setAttendees(next)
  }

  const handleUndoCheckIn = async (id: string) => {
    const next = attendees.map(a => a.id === id ? { ...a, checkedIn: false, checkInTime: '', checkedInBy: '' } : a)
    await persist(next); setAttendees(next)
  }

  // Simulate QR scan
  const handleScan = async () => {
    const token = scanInput.trim().toUpperCase()
    const found = attendees.find(a => a.qrCode === token)
    if (!found) { setScanResult({ ok: false, msg: 'كود غير صحيح أو غير موجود' }); return }
    if (found.checkedIn) { setScanResult({ ok: false, msg: `${found.fullName} — مسجل مسبقاً في ${new Date(found.checkInTime).toLocaleTimeString('ar-SA')}` }); return }
    await handleCheckIn(found.id)
    setScanResult({ ok: true, msg: `✅ تم تسجيل دخول: ${found.fullName} (${TICKET_LABELS[found.ticketType]})` })
    setScanInput('')
  }

  const events = [...new Set(attendees.map(a => a.eventName).filter(Boolean))]

  const filtered = attendees.filter(a => {
    if (filterType !== 'all' && a.ticketType !== filterType) return false
    if (filterEvent !== 'all' && a.eventName !== filterEvent) return false
    if (filterCheckedIn === 'checked' && !a.checkedIn) return false
    if (filterCheckedIn === 'not_checked' && a.checkedIn) return false
    if (search && !a.fullName.toLowerCase().includes(search.toLowerCase()) && !a.ticketNumber.includes(search) && !a.email.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const checkedCount = attendees.filter(a => a.checkedIn).length
  const checkInRate = attendees.length > 0 ? ((checkedCount / attendees.length) * 100).toFixed(0) : '0'

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">التسجيل والحضور</h1>
          <p className="text-white/40 text-sm mt-0.5">رمز QR لكل حضور، تسجيل دخول فوري</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setScanInput(''); setScanResult(null); setShowScan(true) }}
            className="bg-white/10 text-white border border-white/10 font-bold px-4 py-2.5 rounded-xl text-sm hover:bg-white/15 transition-colors">📷 تسجيل دخول QR</button>
          <button onClick={openAdd} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ تسجيل حضور</button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { l: 'مسجلون', v: attendees.length, c: 'text-white' },
          { l: 'حضروا', v: checkedCount, c: 'text-emerald-400' },
          { l: 'لم يحضروا', v: attendees.length - checkedCount, c: 'text-amber-400' },
          { l: 'نسبة الحضور', v: checkInRate + '%', c: 'text-[#63A59F]' },
        ].map(s => (
          <div key={s.l} className="bg-[#181824] border border-white/[0.08] rounded-xl p-4">
            <p className="text-white/30 text-xs">{s.l}</p>
            <p className={`text-2xl font-bold font-mono mt-1 ${s.c}`}>{s.v}</p>
          </div>
        ))}
      </div>

      {/* Progress */}
      <div className="bg-[#181824] border border-white/[0.08] rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-white/50 text-sm">تقدم الحضور</p>
          <p className="text-white font-mono font-bold">{checkedCount} / {attendees.length}</p>
        </div>
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-[#63A59F] to-emerald-400 rounded-full transition-all" style={{ width: checkInRate + '%' }} />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث بالاسم / رقم التذكرة..." className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/25 w-56" />
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none">
          <option value="all">جميع التذاكر</option>
          {Object.entries(TICKET_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        {events.length > 0 && (
          <select value={filterEvent} onChange={e => setFilterEvent(e.target.value)} className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none">
            <option value="all">جميع الفعاليات</option>
            {events.map(ev => <option key={ev} value={ev}>{ev}</option>)}
          </select>
        )}
        <select value={filterCheckedIn} onChange={e => setFilterCheckedIn(e.target.value)} className="bg-[#181824] border border-white/[0.08] rounded-xl px-4 py-2 text-white text-sm outline-none">
          <option value="all">الكل</option>
          <option value="checked">حضر</option>
          <option value="not_checked">لم يحضر</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">🎫</p><p>لا يوجد مسجلون</p></div>
      ) : (
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06]">
                {['الحضور', 'التذكرة', 'الفعالية', 'الحالة', 'وقت الدخول', ''].map(h => (
                  <th key={h} className="text-white/30 text-xs font-mono py-3 px-4 text-right">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.id} className={`border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02] transition-colors ${a.checkedIn ? 'bg-emerald-500/[0.02]' : ''}`}>
                  <td className="py-3 px-4">
                    <p className="text-white/80 font-medium">{a.fullName}</p>
                    <p className="text-white/30 text-[10px]">{a.organization}</p>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => setSelectedQr(a)} title="عرض QR" className="hover:opacity-80 transition-opacity">
                        <QrDisplay data={a.qrCode} size={32} />
                      </button>
                      <div>
                        <p className="text-white/60 text-xs font-mono">{a.ticketNumber}</p>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded border ${TICKET_COLORS[a.ticketType]}`}>{TICKET_LABELS[a.ticketType]}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-white/40 text-xs">{a.eventName || '—'}</td>
                  <td className="py-3 px-4">
                    {a.checkedIn
                      ? <span className="text-[10px] px-2 py-0.5 rounded border text-emerald-400 border-emerald-500/20 bg-emerald-500/10">✓ حضر</span>
                      : <span className="text-[10px] px-2 py-0.5 rounded border text-white/30 border-white/10 bg-white/5">غائب</span>}
                  </td>
                  <td className="py-3 px-4 text-white/30 text-xs font-mono">
                    {a.checkInTime ? new Date(a.checkInTime).toLocaleTimeString('ar-SA') : '—'}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-1">
                      {!a.checkedIn
                        ? <button onClick={() => handleCheckIn(a.id)} className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded hover:bg-emerald-500/20 transition-colors">تسجيل دخول</button>
                        : <button onClick={() => handleUndoCheckIn(a.id)} className="text-[10px] bg-white/5 text-white/30 border border-white/10 px-2 py-0.5 rounded hover:bg-white/10 transition-colors">إلغاء</button>}
                      <button onClick={() => openEdit(a)} className="text-white/30 hover:text-[#63A59F] p-1 transition-colors">✎</button>
                      <button onClick={() => deleteAttendee(a.id)} className="text-white/20 hover:text-red-400 p-1 transition-colors">✕</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* QR Viewer Modal */}
      {selectedQr && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center px-4" onClick={() => setSelectedQr(null)}>
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl p-8 text-center shadow-2xl max-w-xs w-full" onClick={e => e.stopPropagation()}>
            <p className="text-white font-bold mb-1">{selectedQr.fullName}</p>
            <p className="text-white/40 text-xs mb-4">{selectedQr.ticketNumber}</p>
            <div className="flex justify-center mb-4">
              <QrDisplay data={selectedQr.qrCode} size={160} />
            </div>
            <p className="text-white/30 text-xs font-mono mb-1">رمز التحقق</p>
            <p className="text-[#63A59F] font-mono text-lg font-bold tracking-widest">{selectedQr.qrCode}</p>
            <p className="text-white/20 text-[10px] mt-2">{selectedQr.eventName}</p>
            <button onClick={() => setSelectedQr(null)} className="mt-4 text-white/40 text-sm hover:text-white">إغلاق</button>
          </div>
        </div>
      )}

      {/* Scan Modal */}
      {showScan && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl p-6 w-full max-w-sm shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-bold">تسجيل دخول QR</h2>
              <button onClick={() => setShowScan(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <p className="text-white/40 text-sm mb-3">أدخل رمز QR أو امسح التذكرة</p>
            <div className="flex gap-2 mb-4">
              <input
                autoFocus
                value={scanInput}
                onChange={e => setScanInput(e.target.value.toUpperCase())}
                onKeyDown={e => { if (e.key === 'Enter') handleScan() }}
                className={inputCls + ' font-mono tracking-widest uppercase'}
                placeholder="أدخل الرمز..."
              />
              <button onClick={handleScan} className="bg-[#63A59F] text-black font-bold px-4 rounded-xl">✓</button>
            </div>
            {scanResult && (
              <div className={`rounded-xl p-4 text-sm font-bold text-center ${scanResult.ok ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                {scanResult.msg}
              </div>
            )}
            <button onClick={() => { setScanResult(null); setScanInput('') }} className="mt-3 text-white/30 text-xs hover:text-white w-full text-center">مسح النتيجة</button>
          </div>
        </div>
      )}

      {/* Registration Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center px-4 overflow-y-auto py-8">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-xl shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold">{editItem ? 'تعديل الحضور' : 'تسجيل حضور جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <Field label="الاسم">
                  <input required value={form.fullName} onChange={e => setForm(p => ({ ...p, fullName: e.target.value }))} className={inputCls} placeholder="الاسم الكامل..." />
                </Field>
                <Field label="الجوال">
                  <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className={inputCls} placeholder="05..." />
                </Field>
                <Field label="البريد الإلكتروني">
                  <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} className={inputCls} placeholder="email@..." />
                </Field>
                <Field label="الجهة">
                  <input value={form.organization} onChange={e => setForm(p => ({ ...p, organization: e.target.value }))} className={inputCls} placeholder="الشركة / الجهة..." />
                </Field>
                <Field label="نوع التذكرة">
                  <select value={form.ticketType} onChange={e => setForm(p => ({ ...p, ticketType: e.target.value as Attendee['ticketType'] }))} className={inputCls}>
                    {Object.entries(TICKET_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </Field>
                <Field label="الفعالية">
                  <input value={form.eventName} onChange={e => setForm(p => ({ ...p, eventName: e.target.value }))} className={inputCls} placeholder="اسم الفعالية..." />
                </Field>
                <Field label="رقم المقعد">
                  <input value={form.seatNumber} onChange={e => setForm(p => ({ ...p, seatNumber: e.target.value }))} className={inputCls} placeholder="A-12..." />
                </Field>
              </div>
              <Field label="ملاحظات">
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} className={`${inputCls} h-12 resize-none`} placeholder="ملاحظات..." />
              </Field>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm disabled:opacity-50">
                  {saving ? 'جار الحفظ...' : editItem ? 'حفظ' : 'تسجيل وإنشاء QR'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
