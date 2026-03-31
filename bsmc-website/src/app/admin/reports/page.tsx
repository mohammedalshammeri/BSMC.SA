'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

/* ── Types ────────────────────────────────────────────────── */
type Invoice = {
  id: string; number: string; clientName: string; clientEmail: string
  date: string; dueDate: string; items: { quantity: number; unitPrice: number }[]
  discount: number; tax: number; status: string; createdAt: string
  payments?: { id: string; amount: number; method: string; date: string }[]
}
type Deal = {
  id: string; clientName: string; value: number
  stage: 'new' | 'proposal' | 'negotiation' | 'won' | 'lost'; createdAt: string
}
type Lead = { id: string; name: string; status?: string; createdAt: string }
type Contract = { id: string; clientName: string; value: number; status: string; startDate: string; endDate: string }

const SAR = (v: number) => v.toLocaleString('ar-SA', { minimumFractionDigits: 0, maximumFractionDigits: 0 })

function calcInvoiceTotal(inv: Invoice) {
  const sub = inv.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
  const after = sub * (1 - inv.discount / 100)
  return after * (1 + inv.tax / 100)
}

function calcPaid(inv: Invoice) {
  if (inv.status === 'paid') {
    if (inv.payments && inv.payments.length > 0) {
      return inv.payments.reduce((s, p) => s + p.amount, 0)
    }
    return calcInvoiceTotal(inv)
  }
  if (inv.payments && inv.payments.length > 0) {
    return inv.payments.reduce((s, p) => s + p.amount, 0)
  }
  return 0
}

function getMonthKey(date: string) { return date.substring(0, 7) }

function getMonthRange(months: number) {
  const result: string[] = []
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i)
    result.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }
  return result
}

function monthLabel(key: string, short = false) {
  const [y, m] = key.split('-').map(Number)
  const opts: Intl.DateTimeFormatOptions = short
    ? { month: 'short' }
    : { year: 'numeric', month: 'long' }
  return new Date(y, m - 1, 1).toLocaleDateString('ar-SA', opts)
}

const DEAL_STAGES: Record<string, string> = {
  new: 'جديدة', proposal: 'عرض', negotiation: 'تفاوض', won: 'مكتسبة', lost: 'خسارة',
}
const DEAL_COLORS: Record<string, string> = {
  new: '#3B82F6', proposal: '#8B5CF6', negotiation: '#F59E0B', won: '#10B981', lost: '#EF4444',
}

/* ── Main Component ───────────────────────────────────────── */
export default function ReportsPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [deals, setDeals] = useState<Deal[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [contracts, setContracts] = useState<Contract[]>([])
  const [loading, setLoading] = useState(true)
  const [rangeMonths, setRangeMonths] = useState(6)
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null)
  const printRef = useRef<HTMLDivElement>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [invRes, dealRes, leadRes, cnRes] = await Promise.all([
        fetch('/api/admin/data?section=finance_invoices'),
        fetch('/api/admin/data?section=crm_deals'),
        fetch('/api/admin/data?section=leads'),
        fetch('/api/admin/data?section=finance_contracts'),
      ])
      const [invData, dealData, leadData, cnData] = await Promise.all([
        invRes.ok ? invRes.json() : [],
        dealRes.ok ? dealRes.json() : [],
        leadRes.ok ? leadRes.json() : [],
        cnRes.ok ? cnRes.json() : [],
      ])
      setInvoices(invData); setDeals(dealData); setLeads(leadData); setContracts(cnData)
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  // ── Computed Data ────────────────────────────────────────
  const months = getMonthRange(rangeMonths)

  const revenueByMonth: Record<string, number> = {}
  const invoicesByMonth: Record<string, Invoice[]> = {}
  months.forEach(m => { revenueByMonth[m] = 0; invoicesByMonth[m] = [] })
  invoices.forEach(inv => {
    const key = getMonthKey(inv.date || inv.createdAt)
    const paid = calcPaid(inv)
    if (paid > 0 && key in revenueByMonth) {
      revenueByMonth[key] += paid
      invoicesByMonth[key].push(inv)
    }
  })

  const dealsByStage: Record<string, number> = { new: 0, proposal: 0, negotiation: 0, won: 0, lost: 0 }
  deals.forEach(d => { if (d.stage in dealsByStage) dealsByStage[d.stage]++ })

  const wonDealsValue = deals.filter(d => d.stage === 'won').reduce((s, d) => s + (d.value || 0), 0)

  const leadsByMonth: Record<string, number> = {}
  months.forEach(m => { leadsByMonth[m] = 0 })
  leads.forEach(l => {
    const key = getMonthKey(l.createdAt)
    if (key in leadsByMonth) leadsByMonth[key]++
  })

  // Top clients by revenue
  const clientRevMap: Record<string, number> = {}
  invoices.forEach(inv => {
    const paid = calcPaid(inv)
    if (paid > 0) clientRevMap[inv.clientName] = (clientRevMap[inv.clientName] || 0) + paid
  })
  const topClients = Object.entries(clientRevMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)

  const maxRevenue = Math.max(...Object.values(revenueByMonth), 1)
  const maxLeads = Math.max(...Object.values(leadsByMonth), 1)
  const totalRevenue = Object.values(revenueByMonth).reduce((s, v) => s + v, 0)
  const totalLeads = Object.values(leadsByMonth).reduce((s, v) => s + v, 0)
  const totalDeals = deals.length
  const activeContracts = contracts.filter(c => c.status === 'active').length

  // Selected month detail
  const monthDetail = selectedMonth ? {
    invoices: invoices.filter(inv => getMonthKey(inv.date || inv.createdAt) === selectedMonth),
    deals: deals.filter(d => getMonthKey(d.createdAt) === selectedMonth),
    leads: leads.filter(l => getMonthKey(l.createdAt) === selectedMonth),
    revenue: revenueByMonth[selectedMonth] ?? 0,
  } : null

  const handlePrint = () => window.print()

  if (loading) {
    return <div className="flex items-center justify-center min-h-[300px] text-white/30">جار تحميل التقارير...</div>
  }

  return (
    <div dir="rtl" className="space-y-6 print:space-y-4" ref={printRef}>
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-xl font-bold text-white">التقارير الشهرية</h1>
          <p className="text-white/40 text-sm mt-0.5">ملخص الأداء المالي والتشغيلي</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
            {[3, 6, 12].map(n => (
              <button key={n} onClick={() => setRangeMonths(n)}
                className={`px-3 py-1 rounded-lg text-xs transition-all ${rangeMonths === n ? 'bg-[#63A59F] text-black font-bold' : 'text-white/50 hover:text-white'}`}>
                {n} أشهر
              </button>
            ))}
          </div>
          <button onClick={handlePrint}
            className="flex items-center gap-2 bg-[#63A59F] text-black font-bold px-4 py-2 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
              <path d="M6 14h12v8H6z" />
            </svg>
            طباعة / PDF
          </button>
        </div>
      </div>

      {/* Print Header */}
      <div className="hidden print:block mb-6">
        <h1 className="text-black text-2xl font-black">BSMC — التقرير الشهري</h1>
        <p className="text-gray-500 text-sm">آخر {rangeMonths} أشهر · تاريخ الإصدار: {new Date().toLocaleDateString('ar-SA')}</p>
      </div>

      {/* ── KPI Cards ───────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'إجمالي الإيرادات المحصّلة', value: `${SAR(totalRevenue)} ر.س`, sub: `خلال ${rangeMonths} أشهر`, color: 'border-emerald-500/20' },
          { label: 'إجمالي العملاء المحتملين', value: totalLeads, sub: `خلال ${rangeMonths} أشهر`, color: 'border-blue-500/20' },
          { label: 'قيمة الصفقات المكتسبة', value: `${SAR(wonDealsValue)} ر.س`, sub: `${deals.filter(d => d.stage === 'won').length} صفقة`, color: 'border-[#63A59F]/20' },
          { label: 'العقود النشطة', value: activeContracts, sub: `من ${contracts.length} إجمالي`, color: 'border-amber-500/20' },
        ].map(k => (
          <div key={k.label} className={`bg-[#181824] border ${k.color} rounded-xl p-4 print:border-gray-200 print:bg-white`}>
            <p className="text-white/40 text-xs mb-1 print:text-gray-500">{k.label}</p>
            <p className="text-white font-bold text-xl print:text-black">{k.value}</p>
            <p className="text-white/25 text-[11px] mt-0.5 print:text-gray-400">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* ── Revenue Chart ────────────────────────────────────── */}
      <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5 print:border-gray-200 print:bg-white">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-bold text-sm print:text-black">الإيرادات المحصّلة شهرياً</h2>
          <p className="text-[#63A59F] font-bold text-sm">{SAR(totalRevenue)} ر.س</p>
        </div>
        <div className="flex items-end gap-2" style={{ height: 140 }}>
          {months.map(m => {
            const val = revenueByMonth[m] || 0
            const pct = (val / maxRevenue) * 100
            const isActive = selectedMonth === m
            return (
              <div key={m} className="flex-1 flex flex-col items-center gap-1 group cursor-pointer"
                onClick={() => setSelectedMonth(isActive ? null : m)}>
                <span className="hidden group-hover:block text-[10px] text-white/60 font-mono whitespace-nowrap">{SAR(val)}</span>
                <div
                  className={`w-full rounded-t-md transition-all duration-200 ${isActive ? 'bg-[#63A59F]' : 'bg-[#63A59F]/40 hover:bg-[#63A59F]/70'}`}
                  style={{ height: `${Math.max(4, pct)}%` }}
                />
                <span className="text-[9px] text-white/30 mt-1 truncate w-full text-center">{monthLabel(m, true)}</span>
              </div>
            )
          })}
        </div>
        <p className="text-white/25 text-[10px] mt-2 print:hidden">انقر على الشريط لعرض تفاصيل الشهر</p>
      </div>

      {/* ── Leads + Deals Grid ──────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Leads Chart */}
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5 print:border-gray-200 print:bg-white">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold text-sm print:text-black">العملاء المحتملون شهرياً</h2>
            <p className="text-blue-400 font-bold text-sm">{totalLeads}</p>
          </div>
          <div className="flex items-end gap-2" style={{ height: 100 }}>
            {months.map(m => {
              const val = leadsByMonth[m] || 0
              const pct = (val / maxLeads) * 100
              return (
                <div key={m} className="flex-1 flex flex-col items-center gap-1 group">
                  <span className="hidden group-hover:block text-[10px] text-white/60">{val}</span>
                  <div className="w-full rounded-t-md bg-blue-500/40 hover:bg-blue-500/70 transition-all" style={{ height: `${Math.max(4, pct)}%` }} />
                  <span className="text-[9px] text-white/30 mt-1 truncate w-full text-center">{monthLabel(m, true)}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Deals by Stage */}
        <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5 print:border-gray-200 print:bg-white">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold text-sm print:text-black">توزيع الصفقات</h2>
            <p className="text-white/40 text-sm">{totalDeals} صفقة</p>
          </div>
          <div className="space-y-2">
            {Object.entries(dealsByStage).map(([stage, count]) => {
              const pct = totalDeals > 0 ? (count / totalDeals) * 100 : 0
              return (
                <div key={stage} className="flex items-center gap-3">
                  <span className="text-white/50 text-xs w-16 shrink-0">{DEAL_STAGES[stage]}</span>
                  <div className="flex-1 h-2 bg-white/[0.05] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: DEAL_COLORS[stage] }} />
                  </div>
                  <span className="text-white/40 text-xs w-6 text-left shrink-0">{count}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── Top Clients ──────────────────────────────────────── */}
      <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5 print:border-gray-200 print:bg-white">
        <h2 className="text-white font-bold text-sm mb-4 print:text-black">أعلى العملاء من حيث الإيرادات</h2>
        {topClients.length === 0 ? (
          <p className="text-white/25 text-sm">لا توجد بيانات</p>
        ) : (
          <div className="space-y-2">
            {topClients.map(([name, rev], i) => {
              const maxRev = topClients[0]?.[1] || 1
              return (
                <div key={name} className="flex items-center gap-3">
                  <span className="text-white/20 text-xs w-5 shrink-0 font-mono">{i + 1}</span>
                  <span className="text-white/70 text-sm flex-1 truncate">{name}</span>
                  <div className="w-32 h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-[#63A59F]/70 transition-all duration-500" style={{ width: `${(rev / maxRev) * 100}%` }} />
                  </div>
                  <span className="text-[#63A59F] font-mono text-sm w-28 text-left shrink-0">{SAR(rev)} ر.س</span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ── Month Detail Panel ───────────────────────────────── */}
      {selectedMonth && monthDetail && (
        <div className="bg-[#181824] border border-[#63A59F]/20 rounded-2xl p-5 print:hidden">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold">تفاصيل: {monthLabel(selectedMonth)}</h2>
            <button onClick={() => setSelectedMonth(null)} className="text-white/30 hover:text-white text-xl leading-none">×</button>
          </div>
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              { l: 'الإيرادات المحصّلة', v: `${SAR(monthDetail.revenue)} ر.س`, c: 'text-emerald-400' },
              { l: 'عدد الفواتير', v: monthDetail.invoices.length, c: 'text-white' },
              { l: 'عملاء محتملون', v: monthDetail.leads.length, c: 'text-blue-400' },
            ].map(x => (
              <div key={x.l} className="bg-white/[0.04] rounded-xl p-3">
                <p className="text-white/40 text-xs">{x.l}</p>
                <p className={`font-bold text-lg ${x.c}`}>{x.v}</p>
              </div>
            ))}
          </div>
          {monthDetail.invoices.length > 0 && (
            <div>
              <p className="text-white/40 text-xs font-mono uppercase tracking-wider mb-2">الفواتير</p>
              <div className="space-y-1.5">
                {monthDetail.invoices.map(inv => {
                  const paid = calcPaid(inv)
                  const total = calcInvoiceTotal(inv)
                  return (
                    <div key={inv.id} className="flex items-center gap-3 text-sm">
                      <span className="text-white/30 font-mono text-xs">{inv.number}</span>
                      <span className="text-white/70 flex-1 truncate">{inv.clientName}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${inv.status === 'paid' ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'}`}>
                        {paid > 0 && paid < total ? `جزئي: ${SAR(paid)} ر.س` : `${SAR(total)} ر.س`}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Contracts Summary ────────────────────────────────── */}
      <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5 print:border-gray-200 print:bg-white">
        <h2 className="text-white font-bold text-sm mb-4 print:text-black">ملخص العقود</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { l: 'نشطة', v: contracts.filter(c => c.status === 'active').length, c: 'text-emerald-400' },
            { l: 'مكتملة', v: contracts.filter(c => c.status === 'completed').length, c: 'text-white/50' },
            { l: 'منتهية', v: contracts.filter(c => c.status === 'expired').length, c: 'text-red-400' },
            {
              l: 'القيمة الإجمالية',
              v: `${SAR(contracts.filter(c => c.status === 'active').reduce((s, c) => s + (c.value || 0), 0))} ر.س`,
              c: 'text-[#63A59F]',
            },
          ].map(x => (
            <div key={x.l} className="bg-white/[0.04] rounded-xl p-3 print:bg-gray-50">
              <p className="text-white/40 text-xs print:text-gray-500">{x.l}</p>
              <p className={`font-bold text-lg ${x.c} print:text-black`}>{x.v}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          body { background: white !important; color: black !important; }
          .print\\:hidden { display: none !important; }
          .print\\:block { display: block !important; }
          .print\\:text-black { color: black !important; }
          .print\\:bg-white { background: white !important; }
          .print\\:border-gray-200 { border-color: #e5e7eb !important; }
          aside, header, .admin-sidebar { display: none !important; }
        }
      `}</style>
    </div>
  )
}
