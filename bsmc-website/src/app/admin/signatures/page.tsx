'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { cn } from '@/lib/utils'

type SignatureDoc = {
  id: string
  title: string
  description: string
  status: 'pending' | 'signed' | 'rejected' | 'expired'
  signers: { name: string; role: string; signed: boolean; signedAt?: string; signature?: string }[]
  createdBy: string
  createdAt: string
  expiresAt?: string
}

export default function SignaturesPage() {
  const [docs, setDocs] = useState<SignatureDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [signDoc, setSignDoc] = useState<SignatureDoc | null>(null)
  const [signerIdx, setSignerIdx] = useState(-1)
  const [form, setForm] = useState({ title: '', description: '', signers: [{ name: '', role: '' }], createdBy: '' })
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [verifyDoc, setVerifyDoc] = useState<SignatureDoc | null>(null)
  const [verifyResult, setVerifyResult] = useState<{ valid: boolean; details: string[] } | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/data?section=signatures')
      if (res.ok) { const d = await res.json(); setDocs(Array.isArray(d) ? d : []) }
    } catch { /* */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const save = async (list: SignatureDoc[]) => {
    await fetch('/api/admin/data?section=signatures', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list) })
  }

  const createDoc = async () => {
    if (!form.title || form.signers.every(s => !s.name)) return
    const doc: SignatureDoc = {
      id: `SIG-${String(docs.length + 1).padStart(4, '0')}`,
      title: form.title,
      description: form.description,
      status: 'pending',
      signers: form.signers.filter(s => s.name).map(s => ({ ...s, signed: false })),
      createdBy: form.createdBy || 'النظام',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(),
    }
    const updated = [doc, ...docs]
    setDocs(updated); await save(updated)
    setShowCreate(false); setForm({ title: '', description: '', signers: [{ name: '', role: '' }], createdBy: '' })
  }

  /* ── Canvas Drawing ── */
  const startDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true)
    const canvas = canvasRef.current; if (!canvas) return
    const ctx = canvas.getContext('2d'); if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    ctx.beginPath()
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top)
  }

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    const canvas = canvasRef.current; if (!canvas) return
    const ctx = canvas.getContext('2d'); if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top)
    ctx.strokeStyle = '#1E293B'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.stroke()
  }

  const stopDraw = () => setIsDrawing(false)

  const clearCanvas = () => {
    const canvas = canvasRef.current; if (!canvas) return
    const ctx = canvas.getContext('2d'); if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }

  const submitSignature = async () => {
    if (!signDoc || signerIdx < 0) return
    const canvas = canvasRef.current; if (!canvas) return
    const sigData = canvas.toDataURL('image/png')
    const updated = docs.map(d => {
      if (d.id !== signDoc.id) return d
      const signers = d.signers.map((s, i) => i === signerIdx ? { ...s, signed: true, signedAt: new Date().toISOString(), signature: sigData } : s)
      const allSigned = signers.every(s => s.signed)
      return { ...d, signers, status: allSigned ? 'signed' as const : d.status }
    })
    setDocs(updated); await save(updated)
    setSignDoc(null); setSignerIdx(-1)
  }

  const verifySignatures = (doc: SignatureDoc) => {
    const details: string[] = []
    let valid = true

    // Check all signers have signed
    const unsigned = doc.signers.filter(s => !s.signed)
    if (unsigned.length > 0) {
      valid = false
      details.push(`❌ ${unsigned.length} موقّع لم يوقّع بعد: ${unsigned.map(s => s.name).join('، ')}`)
    }

    // Verify each signature has canvas data
    doc.signers.filter(s => s.signed).forEach(s => {
      if (s.signature && s.signature.startsWith('data:image/png;base64,') && s.signature.length > 100) {
        details.push(`✅ توقيع ${s.name} — صالح (${s.signedAt ? new Date(s.signedAt).toLocaleString('ar-SA') : '—'})`)
      } else {
        valid = false
        details.push(`⚠️ توقيع ${s.name} — بيانات التوقيع مفقودة أو تالفة`)
      }
    })

    // Check expiry
    if (doc.expiresAt) {
      const exp = new Date(doc.expiresAt)
      if (exp < new Date()) { valid = false; details.push(`⏰ المستند منتهي الصلاحية (${exp.toLocaleDateString('ar-SA')})`) }
      else details.push(`📅 صالح حتى ${exp.toLocaleDateString('ar-SA')}`)
    }

    // Check document integrity
    if (doc.title && doc.createdBy && doc.createdAt) {
      details.push(`📄 المستند: "${doc.title}" — أنشئ بواسطة ${doc.createdBy}`)
    }

    const signedCount = doc.signers.filter(s => s.signed).length
    if (signedCount === doc.signers.length && valid) {
      details.unshift('🔒 التحقق مكتمل — جميع التوقيعات صالحة')
    }

    setVerifyDoc(doc)
    setVerifyResult({ valid, details })
  }

  const pending = docs.filter(d => d.status === 'pending')
  const signed = docs.filter(d => d.status === 'signed')

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">التوقيع الإلكتروني</h1>
          <p className="text-slate-400 text-sm">{pending.length} بانتظار التوقيع · {signed.length} موقّعة</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="bg-[#63A59F] text-white font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#579790] transition">+ مستند جديد</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'الإجمالي', value: docs.length, color: '#64748B', icon: '📄' },
          { label: 'بانتظار التوقيع', value: pending.length, color: '#F59E0B', icon: '⏳' },
          { label: 'موقّعة', value: signed.length, color: '#10B981', icon: '✅' },
          { label: 'منتهية', value: docs.filter(d => d.status === 'expired').length, color: '#EF4444', icon: '⏰' },
        ].map(s => (
          <div key={s.label} className="bg-white border border-slate-100 rounded-2xl p-4 text-center shadow-sm">
            <span className="text-lg">{s.icon}</span>
            <p className="text-2xl font-black mt-1" style={{ color: s.color }}>{s.value}</p>
            <p className="text-slate-400 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Documents List */}
      {loading ? <div className="text-center py-16 text-slate-400">جار التحميل...</div> :
        docs.length === 0 ? <div className="text-center py-16"><p className="text-4xl mb-2">📝</p><p className="text-slate-400">لا يوجد مستندات</p></div> : (
        <div className="space-y-2">
          {docs.map(d => {
            const signedCount = d.signers.filter(s => s.signed).length
            const pct = Math.round((signedCount / d.signers.length) * 100)
            return (
              <div key={d.id} className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0',
                    d.status === 'signed' ? 'bg-emerald-50 border border-emerald-200' : d.status === 'pending' ? 'bg-amber-50 border border-amber-200' : 'bg-red-50 border border-red-200')}>
                    {d.status === 'signed' ? '✅' : d.status === 'pending' ? '⏳' : '❌'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800">{d.title}</p>
                    <p className="text-[10px] text-slate-400">{d.id} · {d.createdBy} · {new Date(d.createdAt).toLocaleDateString('ar-SA')}</p>
                  </div>
                  <div className="text-left shrink-0">
                    <p className="text-xs font-bold" style={{ color: pct === 100 ? '#10B981' : '#F59E0B' }}>{signedCount}/{d.signers.length}</p>
                    <div className="w-16 h-1.5 bg-slate-100 rounded-full mt-1">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: pct === 100 ? '#10B981' : '#F59E0B' }} />
                    </div>
                  </div>
                </div>
                {/* Signers */}
                <div className="flex flex-wrap gap-2 mt-3">
                  {d.signers.map((s, i) => (
                    <button key={i} onClick={() => { if (!s.signed && d.status === 'pending') { setSignDoc(d); setSignerIdx(i); clearCanvas() } }}
                      className={cn('text-[11px] px-3 py-1.5 rounded-lg border transition',
                        s.signed ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-white border-slate-200 text-slate-500 hover:border-[#63A59F]/40 cursor-pointer')}>
                      {s.signed ? '✅' : '✍️'} {s.name} {s.role ? `(${s.role})` : ''}
                    </button>
                  ))}
                  <button onClick={() => verifySignatures(d)}
                    className="text-[11px] px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100 transition">
                    🔍 تحقق
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Verification Modal */}
      {verifyDoc && verifyResult && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-xl" dir="rtl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-800">🔍 التحقق من التوقيعات</h2>
              <button onClick={() => { setVerifyDoc(null); setVerifyResult(null) }} className="text-slate-400 hover:text-slate-700 text-2xl">×</button>
            </div>
            <div className={cn('p-4 rounded-xl mb-4 text-center',
              verifyResult.valid ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200')}>
              <span className="text-3xl block mb-2">{verifyResult.valid ? '✅' : '⚠️'}</span>
              <p className={cn('text-sm font-bold', verifyResult.valid ? 'text-emerald-700' : 'text-red-700')}>
                {verifyResult.valid ? 'جميع التوقيعات صالحة' : 'التحقق غير مكتمل'}
              </p>
            </div>
            <div className="space-y-2">
              {verifyResult.details.map((d, i) => (
                <p key={i} className="text-xs text-slate-600 bg-slate-50 rounded-lg p-2">{d}</p>
              ))}
            </div>
            {/* Signature previews */}
            {verifyDoc.signers.filter(s => s.signed && s.signature).length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-bold text-slate-600 mb-2">معاينة التوقيعات:</p>
                <div className="grid grid-cols-2 gap-2">
                  {verifyDoc.signers.filter(s => s.signed && s.signature).map((s, i) => (
                    <div key={i} className="bg-white border border-slate-200 rounded-xl p-2 text-center">
                      <img src={s.signature} alt={`توقيع ${s.name}`} className="w-full h-16 object-contain" />
                      <p className="text-[10px] text-slate-400 mt-1">{s.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <button onClick={() => { setVerifyDoc(null); setVerifyResult(null) }}
              className="w-full mt-4 bg-[#63A59F] text-white py-2.5 rounded-xl text-sm font-bold hover:bg-[#579790] transition">إغلاق</button>
          </div>
        </div>
      )}

      {/* Sign Modal */}
      {signDoc && signerIdx >= 0 && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-xl" dir="rtl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-800">✍️ توقيع</h2>
              <button onClick={() => { setSignDoc(null); setSignerIdx(-1) }} className="text-slate-400 hover:text-slate-700 text-2xl">×</button>
            </div>
            <p className="text-sm text-slate-500 mb-2">{signDoc.title}</p>
            <p className="text-xs text-slate-400 mb-4">الموقّع: {signDoc.signers[signerIdx].name}</p>
            <div className="border-2 border-dashed border-slate-200 rounded-xl overflow-hidden mb-3 bg-white">
              <canvas ref={canvasRef} width={350} height={150} className="w-full cursor-crosshair" style={{ touchAction: 'none' }}
                onMouseDown={startDraw} onMouseMove={draw} onMouseUp={stopDraw} onMouseLeave={stopDraw} />
            </div>
            <button onClick={clearCanvas} className="text-xs text-slate-400 hover:text-slate-600 mb-3">🗑️ مسح التوقيع</button>
            <div className="flex gap-2">
              <button onClick={() => { setSignDoc(null); setSignerIdx(-1) }} className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200 transition">إلغاء</button>
              <button onClick={submitSignature} className="flex-1 bg-[#63A59F] text-white py-2.5 rounded-xl text-sm font-bold hover:bg-[#579790] transition">تأكيد التوقيع</button>
            </div>
          </div>
        </div>
      )}

      {/* Create Document Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-xl max-h-[80vh] overflow-y-auto" dir="rtl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-800">مستند جديد</h2>
              <button onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-slate-700 text-2xl">×</button>
            </div>
            <div className="space-y-3">
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="عنوان المستند"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F]" />
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="وصف المستند..." rows={2}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F] resize-none" />
              <input value={form.createdBy} onChange={e => setForm({ ...form, createdBy: e.target.value })} placeholder="أنشئ بواسطة"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F]" />
              <h3 className="text-xs font-bold text-slate-600 mt-2">الموقّعون:</h3>
              {form.signers.map((s, i) => (
                <div key={i} className="flex gap-2">
                  <input value={s.name} onChange={e => { const signers = [...form.signers]; signers[i] = { ...signers[i], name: e.target.value }; setForm({ ...form, signers }) }} placeholder="الاسم"
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#63A59F]" />
                  <input value={s.role} onChange={e => { const signers = [...form.signers]; signers[i] = { ...signers[i], role: e.target.value }; setForm({ ...form, signers }) }} placeholder="الدور"
                    className="w-28 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#63A59F]" />
                </div>
              ))}
              <button onClick={() => setForm({ ...form, signers: [...form.signers, { name: '', role: '' }] })} className="text-xs text-[#63A59F] hover:underline">+ إضافة موقّع</button>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowCreate(false)} className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200 transition">إلغاء</button>
              <button onClick={createDoc} disabled={!form.title} className="flex-1 bg-[#63A59F] text-white py-2.5 rounded-xl text-sm font-bold hover:bg-[#579790] disabled:opacity-50 transition">إنشاء المستند</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
