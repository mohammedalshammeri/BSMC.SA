'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'

/* ─── Types ──────────────────────────────────────────────── */
type LineItem = { description: string; quantity: number; unitPrice: number }

type PortalInvoice = {
  id: string; number: string; date: string; dueDate: string
  items: LineItem[]; discount: number; tax: number; status: string; total: number
}
type PortalQuote = {
  id: string; number: string; date: string; validUntil: string
  items: LineItem[]; discount: number; tax: number; status: string; total: number
}
type PortalContract = {
  id: string; number: string; date: string; startDate: string; endDate: string
  items: LineItem[]; discount: number; tax: number; status: string; terms: string; total: number
}
type PortalData = {
  client: { name: string; company: string; email: string; city: string; type: string }
  invoices: PortalInvoice[]
  quotes: PortalQuote[]
  contracts: PortalContract[]
}

/* ─── Helpers ─────────────────────────────────────────────── */
const SAR = (v: number) => v.toLocaleString('ar-SA', { style: 'currency', currency: 'SAR', minimumFractionDigits: 2 })
const fmt = (iso: string) => iso ? new Date(iso).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'

/* ─── Status badges ───────────────────────────────────────── */
const INV_STATUS: Record<string, { label: string; color: string; dot: string }> = {
  draft:   { label: 'مسودة',  color: 'text-white/40',   dot: 'bg-white/25' },
  sent:    { label: 'مرسلة',  color: 'text-blue-400',   dot: 'bg-blue-400' },
  paid:    { label: 'مدفوعة', color: 'text-emerald-400', dot: 'bg-emerald-400' },
  overdue: { label: 'متأخرة', color: 'text-red-400',    dot: 'bg-red-400' },
}
const QUO_STATUS: Record<string, { label: string; color: string; dot: string }> = {
  draft:    { label: 'مسودة',  color: 'text-white/40',   dot: 'bg-white/25' },
  sent:     { label: 'مرسل',   color: 'text-blue-400',   dot: 'bg-blue-400' },
  accepted: { label: 'مقبول',  color: 'text-emerald-400', dot: 'bg-emerald-400' },
  rejected: { label: 'مرفوض', color: 'text-red-400',    dot: 'bg-red-400' },
}
const CON_STATUS: Record<string, { label: string; color: string; dot: string }> = {
  draft:     { label: 'مسودة',  color: 'text-white/40',   dot: 'bg-white/25' },
  active:    { label: 'نشط',    color: 'text-emerald-400', dot: 'bg-emerald-400' },
  expired:   { label: 'منتهي', color: 'text-amber-400',  dot: 'bg-amber-400' },
  cancelled: { label: 'ملغي',  color: 'text-red-400',    dot: 'bg-red-400' },
}

function StatusDot({ label, color, dot }: { label: string; color: string; dot: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />{label}
    </span>
  )
}

/* ─── Document Card ───────────────────────────────────────── */
function DocCard({ title, number, date, extra, badge, total, items, discount, tax, onClick }: {
  title: string; number: string; date: string; extra?: string
  badge: React.ReactNode; total: number; items: LineItem[]
  discount: number; tax: number; onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="w-full text-right bg-[#181824] border border-white/[0.08] hover:border-[var(--bsmc-gold)]/40 rounded-2xl p-5 transition-all group"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {badge}
          </div>
          <p className="text-white font-semibold">{number}</p>
          <p className="text-white/40 text-xs mt-0.5">{title} — {date}{extra ? ` · ${extra}` : ''}</p>
        </div>
        <div className="shrink-0 text-left">
          <p className="text-[var(--bsmc-gold)] font-bold text-lg">{SAR(total)}</p>
          <p className="text-white/25 text-xs">{items.length} بند</p>
        </div>
      </div>
    </button>
  )
}

/* ─── Document Detail Modal ───────────────────────────────── */
function DocModal({
  title, number, date, badge, items, discount, tax, total, extraFields, terms, onClose
}: {
  title: string; number: string; date: string; badge: React.ReactNode
  items: LineItem[]; discount: number; tax: number; total: number
  extraFields?: { label: string; value: string }[]
  terms?: string
  onClose: () => void
}) {
  const sub = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
  const discAmt = sub * discount / 100
  const afterDisc = sub - discAmt
  const taxAmt = afterDisc * tax / 100

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-white/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-2xl bg-[#181824] border border-white/[0.12] rounded-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
          <div>
            <p className="text-white font-bold text-lg">{number}</p>
            <div className="flex items-center gap-3 mt-0.5">
              {badge}
              <span className="text-white/30 text-[10px]">{title}</span>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white transition-all">
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-6 py-4 space-y-5">
          {/* Meta fields */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/[0.03] rounded-xl p-3">
              <p className="text-white/35 text-[10px] mb-0.5">التاريخ</p>
              <p className="text-white/80 text-sm">{date}</p>
            </div>
            {extraFields?.map(f => (
              <div key={f.label} className="bg-white/[0.03] rounded-xl p-3">
                <p className="text-white/35 text-[10px] mb-0.5">{f.label}</p>
                <p className="text-white/80 text-sm">{f.value}</p>
              </div>
            ))}
          </div>

          {/* Items table */}
          <div>
            <p className="text-white/50 text-xs mb-2 font-medium">تفاصيل البنود</p>
            <div className="border border-white/[0.08] rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-white/[0.04]">
                    <th className="text-right px-4 py-2.5 text-white/40 font-medium text-xs">الوصف</th>
                    <th className="text-center px-3 py-2.5 text-white/40 font-medium text-xs">الكمية</th>
                    <th className="text-left px-4 py-2.5 text-white/40 font-medium text-xs">سعر الوحدة</th>
                    <th className="text-left px-4 py-2.5 text-white/40 font-medium text-xs">الإجمالي</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, i) => (
                    <tr key={i} className="border-t border-white/[0.05]">
                      <td className="px-4 py-3 text-white/80">{item.description}</td>
                      <td className="px-3 py-3 text-center text-white/50 font-mono">{item.quantity}</td>
                      <td className="px-4 py-3 text-white/50 font-mono">{SAR(item.unitPrice)}</td>
                      <td className="px-4 py-3 text-white/80 font-mono">{SAR(item.quantity * item.unitPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals */}
          <div className="bg-white/[0.03] rounded-xl p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-white/40">المجموع الفرعي</span>
              <span className="text-white/70 font-mono">{SAR(sub)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-white/40">الخصم ({discount}%)</span>
                <span className="text-red-400 font-mono">−{SAR(discAmt)}</span>
              </div>
            )}
            {tax > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-white/40">ضريبة القيمة المضافة ({tax}%)</span>
                <span className="text-white/60 font-mono">{SAR(taxAmt)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-white/[0.08] pt-2 mt-2">
              <span className="text-white font-bold">الإجمالي النهائي</span>
              <span className="text-[var(--bsmc-gold)] font-bold text-lg font-mono">{SAR(total)}</span>
            </div>
          </div>

          {/* Terms */}
          {terms && (
            <div>
              <p className="text-white/50 text-xs mb-2 font-medium">الشروط والأحكام</p>
              <p className="text-white/50 text-xs leading-relaxed bg-white/[0.03] rounded-xl p-4 whitespace-pre-wrap">{terms}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/[0.08] flex justify-between items-center">
          <p className="text-white/25 text-xs">للاستفسار: info@bsmc.sa</p>
          <button onClick={onClose} className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-white/60 text-sm transition-colors">
            إغلاق
          </button>
        </div>
      </div>
    </div>
  )
}

/* ─── Main ────────────────────────────────────────────────── */
type ModalData = {
  title: string; number: string; date: string; badge: React.ReactNode
  items: LineItem[]; discount: number; tax: number; total: number
  extraFields?: { label: string; value: string }[]
  terms?: string
}

type AcceptTarget = { docType: 'quote' | 'contract'; docId: string; number: string; label: string }

export default function ClientPortalPage() {
  const { token } = useParams<{ token: string }>()
  const [data, setData]   = useState<PortalData | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [tab, setTab]     = useState<'invoices' | 'quotes' | 'contracts'>('invoices')
  const [modal, setModal] = useState<ModalData | null>(null)
  const [acceptTarget, setAcceptTarget] = useState<AcceptTarget | null>(null)
  const [accepting, setAccepting] = useState(false)
  const [acceptDone, setAcceptDone] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return
    const load = () => fetch(`/api/client/portal/${token}`)
      .then(async r => {
        if (!r.ok) { const d = await r.json().catch(() => ({})); throw new Error(d.error ?? 'خطأ') }
        return r.json()
      })
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
    load()
  }, [token])

  const doAccept = async () => {
    if (!acceptTarget) return
    setAccepting(true)
    try {
      const res = await fetch('/api/client/portal/accept', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, docType: acceptTarget.docType, docId: acceptTarget.docId }),
      })
      const d = await res.json()
      if (res.ok) {
        // Optimistically update local state
        setData(prev => {
          if (!prev) return prev
          if (acceptTarget.docType === 'quote') {
            return { ...prev, quotes: prev.quotes.map(q => q.id === acceptTarget.docId ? { ...q, status: 'accepted' } : q) }
          }
          return { ...prev, contracts: prev.contracts.map(c => c.id === acceptTarget.docId ? { ...c, status: 'active' } : c) }
        })
        setAcceptDone(acceptTarget.docId)
        setAcceptTarget(null)
        setTimeout(() => setAcceptDone(null), 4000)
      } else {
        alert(d.error ?? 'حدث خطأ')
      }
    } finally {
      setAccepting(false)
    }
  }

  if (loading) return (
    <div dir="rtl" className="flex items-center justify-center py-32 text-white/30">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 border-2 border-[var(--bsmc-gold)] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm">جار تحميل ملفك...</p>
      </div>
    </div>
  )

  if (error) return (
    <div dir="rtl" className="flex flex-col items-center justify-center py-32 text-center gap-4">
      <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-2xl">🔒</div>
      <p className="text-white/50 text-sm max-w-xs">{error}</p>
      <Link href="/client" className="px-4 py-2 bg-[var(--bsmc-gold)]/20 border border-[var(--bsmc-gold)]/30 rounded-xl text-[var(--bsmc-gold)] text-sm hover:bg-[var(--bsmc-gold)]/30 transition-colors">
        العودة لصفحة الدخول
      </Link>
    </div>
  )

  if (!data) return null

  const { client, invoices, quotes, contracts } = data
  const totalPaid = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.total, 0)
  const totalPending = invoices.filter(i => ['sent', 'overdue'].includes(i.status)).reduce((s, i) => s + i.total, 0)

  const openInvoice = (inv: PortalInvoice) => setModal({
    title: 'فاتورة',
    number: inv.number,
    date: fmt(inv.date),
    badge: <StatusDot {...(INV_STATUS[inv.status] ?? INV_STATUS.draft)} />,
    items: inv.items,
    discount: inv.discount,
    tax: inv.tax,
    total: inv.total,
    extraFields: [{ label: 'تاريخ الاستحقاق', value: fmt(inv.dueDate) }],
  })

  const openQuote = (q: PortalQuote) => setModal({
    title: 'عرض سعر',
    number: q.number,
    date: fmt(q.date),
    badge: <StatusDot {...(QUO_STATUS[q.status] ?? QUO_STATUS.draft)} />,
    items: q.items,
    discount: q.discount,
    tax: q.tax,
    total: q.total,
    extraFields: [{ label: 'صالح حتى', value: fmt(q.validUntil) }],
  })

  const openContract = (c: PortalContract) => setModal({
    title: 'عقد',
    number: c.number,
    date: fmt(c.date),
    badge: <StatusDot {...(CON_STATUS[c.status] ?? CON_STATUS.draft)} />,
    items: c.items,
    discount: c.discount,
    tax: c.tax,
    total: c.total,
    terms: c.terms,
    extraFields: [
      { label: 'تاريخ البدء', value: fmt(c.startDate) },
      { label: 'تاريخ الانتهاء', value: fmt(c.endDate) },
    ],
  })

  return (
    <div dir="rtl" className="space-y-6">
      {/* Greeting */}
      <div className="bg-gradient-to-l from-[var(--bsmc-gold)]/10 to-transparent border border-[var(--bsmc-gold)]/15 rounded-2xl p-5">
        <p className="text-white/40 text-sm">مرحباً،</p>
        <h1 className="text-white font-bold text-xl mt-0.5">{client.name}</h1>
        {client.company && <p className="text-white/50 text-sm mt-0.5">{client.company} · {client.city}</p>}
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'إجمالي الفواتير', value: invoices.length, icon: '🧾' },
          { label: 'مدفوع', value: SAR(totalPaid), icon: '✅', green: true },
          { label: 'معلق / متأخر', value: SAR(totalPending), icon: '⏳', warn: totalPending > 0 },
        ].map(k => (
          <div key={k.label} className="bg-[#181824] border border-white/[0.08] rounded-2xl p-4 text-center">
            <span className="text-xl">{k.icon}</span>
            <p className={`font-bold text-lg mt-1 ${k.green ? 'text-emerald-400' : k.warn ? 'text-amber-400' : 'text-white'}`}>{k.value}</p>
            <p className="text-white/30 text-[11px] mt-0.5">{k.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white/5 border border-white/[0.08] rounded-2xl p-1">
        {([
          { id: 'invoices',  label: 'الفواتير',       count: invoices.length },
          { id: 'quotes',    label: 'عروض الأسعار',   count: quotes.length },
          { id: 'contracts', label: 'العقود',         count: contracts.length },
        ] as const).map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm transition-all ${tab === t.id ? 'bg-[var(--bsmc-gold)] text-black font-bold' : 'text-white/40 hover:text-white'}`}>
            {t.label}
            {t.count > 0 && (
              <span className={`text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold ${tab === t.id ? 'bg-white/20' : 'bg-white/10'}`}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Documents list */}
      <div className="space-y-3">
        {tab === 'invoices' && (
          invoices.length === 0
            ? <EmptyState label="لا توجد فواتير بعد" />
            : invoices.map(inv => (
              <DocCard key={inv.id}
                title="فاتورة" number={inv.number} date={fmt(inv.date)}
                extra={`الاستحقاق: ${fmt(inv.dueDate)}`}
                badge={<StatusDot {...(INV_STATUS[inv.status] ?? INV_STATUS.draft)} />}
                items={inv.items} discount={inv.discount} tax={inv.tax} total={inv.total}
                onClick={() => openInvoice(inv)}
              />
            ))
        )}
        {tab === 'quotes' && (
          quotes.length === 0
            ? <EmptyState label="لا توجد عروض أسعار بعد" />
            : quotes.map(q => (
              <div key={q.id} className="space-y-2">
                <DocCard
                  title="عرض سعر" number={q.number} date={fmt(q.date)}
                  extra={`صالح حتى: ${fmt(q.validUntil)}`}
                  badge={<StatusDot {...(QUO_STATUS[q.status] ?? QUO_STATUS.draft)} />}
                  items={q.items} discount={q.discount} tax={q.tax} total={q.total}
                  onClick={() => openQuote(q)}
                />
                {['sent', 'draft'].includes(q.status) && (
                  <div className="px-1">
                    {acceptDone === q.id ? (
                      <p className="text-emerald-400 text-xs flex items-center gap-2">✅ تم قبول عرض السعر بنجاح — سيتواصل معك فريقنا قريباً</p>
                    ) : (
                      <button
                        onClick={() => setAcceptTarget({ docType: 'quote', docId: q.id, number: q.number, label: 'عرض السعر' })}
                        className="text-emerald-400 hover:text-emerald-300 text-xs border border-emerald-500/25 hover:border-emerald-400/40 bg-emerald-500/5 hover:bg-emerald-500/10 px-4 py-2 rounded-xl transition-all font-medium"
                      >
                        ✅ أقبل عرض السعر
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
        )}
        {tab === 'contracts' && (
          contracts.length === 0
            ? <EmptyState label="لا توجد عقود بعد" />
            : contracts.map(c => (
              <div key={c.id} className="space-y-2">
                <DocCard
                  title="عقد" number={c.number} date={fmt(c.date)}
                  extra={`من ${fmt(c.startDate)} إلى ${fmt(c.endDate)}`}
                  badge={<StatusDot {...(CON_STATUS[c.status] ?? CON_STATUS.draft)} />}
                  items={c.items} discount={c.discount} tax={c.tax} total={c.total}
                  onClick={() => openContract(c)}
                />
                {c.status === 'draft' && (
                  <div className="px-1">
                    {acceptDone === c.id ? (
                      <p className="text-emerald-400 text-xs flex items-center gap-2">✅ تم تفعيل العقد بنجاح</p>
                    ) : (
                      <button
                        onClick={() => setAcceptTarget({ docType: 'contract', docId: c.id, number: c.number, label: 'العقد' })}
                        className="text-emerald-400 hover:text-emerald-300 text-xs border border-emerald-500/25 hover:border-emerald-400/40 bg-emerald-500/5 hover:bg-emerald-500/10 px-4 py-2 rounded-xl transition-all font-medium"
                      >
                        📝 أقبل وأوافق على العقد
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
        )}
      </div>

      {/* Modal */}
      {modal && <DocModal {...modal} onClose={() => setModal(null)} />}

      {/* Accept confirmation modal */}
      {acceptTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-white/70 backdrop-blur-sm" onClick={() => !accepting && setAcceptTarget(null)}>
          <div className="w-full max-w-sm bg-[#181824] border border-white/[0.12] rounded-2xl p-6 text-center" onClick={e => e.stopPropagation()}>
            <div className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-2xl">✅</div>
            <h3 className="text-white font-bold text-lg mb-2">تأكيد القبول</h3>
            <p className="text-white/50 text-sm mb-1">هل أنت متأكد من قبول</p>
            <p className="text-[var(--bsmc-gold)] font-bold mb-1">{acceptTarget.label}</p>
            <p className="text-white/70 font-mono text-sm mb-6">{acceptTarget.number}</p>
            <p className="text-white/30 text-xs mb-6">بالضغط على "تأكيد القبول" توافق على شروط وأحكام هذه الوثيقة</p>
            <div className="flex gap-3">
              <button
                onClick={doAccept}
                disabled={accepting}
                className="flex-1 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-colors text-sm"
              >
                {accepting ? 'جار التأكيد...' : 'تأكيد القبول'}
              </button>
              <button
                onClick={() => setAcceptTarget(null)}
                disabled={accepting}
                className="px-4 bg-white/5 border border-white/10 text-white/50 hover:text-white rounded-xl text-sm transition-colors"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="text-center py-16 text-white/20">
      <p className="text-4xl mb-3">📂</p>
      <p className="text-sm">{label}</p>
    </div>
  )
}
