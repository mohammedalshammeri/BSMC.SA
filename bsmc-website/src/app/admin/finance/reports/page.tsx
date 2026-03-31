'use client'

import { useState, useEffect, useCallback } from 'react'

/* ── Types ──────────────────────────────────────────────── */
type Invoice = {
  invoiceNumber: string; clientName: string; issueDate: string; dueDate: string
  total: number; vatAmount: number; status: string; items: { amount: number }[]
}
type Expense = { date: string; amount: number; category: string; status: string }

const SAR = (v: number) => (v || 0).toLocaleString('ar-SA', { maximumFractionDigits: 2 })
const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']

type Period = 'month' | 'quarter' | 'year'

function getPeriodRange(period: Period, ref: string): { start: string; end: string; label: string } {
  const d = new Date(ref + (period === 'year' ? '-01' : '') + (period === 'month' ? '-01' : ''))
  if (period === 'month') {
    const y = d.getFullYear(), m = d.getMonth()
    return {
      start: `${y}-${String(m + 1).padStart(2, '0')}-01`,
      end:   `${y}-${String(m + 1).padStart(2, '0')}-31`,
      label: `${MONTHS_AR[m]} ${y}`,
    }
  }
  if (period === 'quarter') {
    const y = parseInt(ref.slice(0, 4)), q = parseInt(ref.slice(1)) - 1
    const startM = q * 3
    const endM = startM + 2
    const endDay = new Date(y, endM + 1, 0).getDate()
    return {
      start: `${y}-${String(startM + 1).padStart(2, '0')}-01`,
      end:   `${y}-${String(endM + 1).padStart(2, '0')}-${endDay}`,
      label: `الربع ${q + 1} – ${y}`,
    }
  }
  // year
  const y = parseInt(ref.slice(0, 4))
  return { start: `${y}-01-01`, end: `${y}-12-31`, label: `سنة ${y}` }
}

function inRange(date: string, start: string, end: string) {
  return date >= start && date <= end
}

function Bar({ pct, color = '#63A59F', height = 'h-2' }: { pct: number; color?: string; height?: string }) {
  return (
    <div className={`${height} bg-white/[0.06] rounded-full overflow-hidden`}>
      <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: color }} />
    </div>
  )
}

/* ── Main ───────────────────────────────────────────────── */
export default function ReportsPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading]   = useState(true)
  const [period, setPeriod]     = useState<Period>('month')
  const [refMonth, setRefMonth] = useState(new Date().toISOString().slice(0, 7))
  const [refQuarter, setRefQuarter] = useState(`${new Date().getFullYear()}-Q${Math.ceil((new Date().getMonth() + 1) / 3)}`)
  const [refYear, setRefYear]   = useState(new Date().getFullYear().toString())

  const load = useCallback(async () => {
    const [inv, exp] = await Promise.all([
      fetch('/api/admin/data?section=finance_invoices').then(r => r.ok ? r.json() : []),
      fetch('/api/admin/data?section=finance_expenses').then(r => r.ok ? r.json() : []),
    ])
    setInvoices(inv); setExpenses(exp); setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const refValue = period === 'month' ? refMonth : period === 'quarter' ? refQuarter : refYear
  const range = getPeriodRange(period, refValue)

  // Revenue: paid + partial invoices in period
  const periodInvoices = invoices.filter(i => inRange(i.issueDate, range.start, range.end))
  const paidInvoices = periodInvoices.filter(i => ['paid', 'partially_paid'].includes(i.status))
  const totalRevenue = paidInvoices.reduce((a, i) => a + (i.total || 0), 0)
  const totalVATCollected = paidInvoices.reduce((a, i) => a + (i.vatAmount || i.total * 0.15), 0)
  const revenueExVAT = totalRevenue - totalVATCollected

  // Expenses in period
  const periodExpenses = expenses.filter(e => inRange(e.date, range.start, range.end) && e.status === 'approved')
  const totalExpenses = periodExpenses.reduce((a, e) => a + (e.amount || 0), 0)

  // P&L
  const netProfit = revenueExVAT - totalExpenses
  const profitMargin = revenueExVAT > 0 ? (netProfit / revenueExVAT) * 100 : 0

  // By category
  const catMap: Record<string, number> = {}
  periodExpenses.forEach(e => { catMap[e.category] = (catMap[e.category] || 0) + e.amount })
  const catEntries = Object.entries(catMap).sort((a, b) => b[1] - a[1])
  const maxCat = Math.max(1, ...catEntries.map(([, v]) => v))

  // Monthly revenue/expense for chart (last 6 months)
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(); d.setMonth(d.getMonth() - (5 - i))
    const ym = d.toISOString().slice(0, 7)
    const rev = invoices.filter(inv => inv.issueDate?.startsWith(ym) && ['paid', 'partially_paid'].includes(inv.status)).reduce((a, inv) => a + (inv.total || 0), 0)
    const exp = expenses.filter(e => e.date?.startsWith(ym) && e.status === 'approved').reduce((a, e) => a + (e.amount || 0), 0)
    return { label: `${MONTHS_AR[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`, rev, exp }
  })
  const maxBarVal = Math.max(1, ...monthlyData.flatMap(m => [m.rev, m.exp]))

  // Outstanding invoices
  const outstanding = invoices.filter(i => ['sent', 'overdue', 'partially_paid'].includes(i.status)).reduce((a, i) => a + (i.total || 0), 0)

  return (
    <div dir="rtl" className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">التقارير المالية</h1>
        <p className="text-white/40 text-sm">الأرباح والخسائر، تقرير ضريبة القيمة المضافة</p>
      </div>

      {/* Period Selector */}
      <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex gap-1 bg-white/[0.03] border border-white/[0.08] rounded-xl p-1">
            {(['month', 'quarter', 'year'] as Period[]).map(p => (
              <button key={p} onClick={() => setPeriod(p)}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${period === p ? 'bg-[#63A59F] text-black font-bold' : 'text-white/45 hover:text-white'}`}>
                {p === 'month' ? 'شهري' : p === 'quarter' ? 'ربع سنوي' : 'سنوي'}
              </button>
            ))}
          </div>

          {period === 'month' && (
            <input type="month" value={refMonth} onChange={e => setRefMonth(e.target.value)}
              className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-1.5 text-white text-sm outline-none" />
          )}
          {period === 'quarter' && (
            <select value={refQuarter} onChange={e => setRefQuarter(e.target.value)}
              className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-1.5 text-white text-sm outline-none cursor-pointer">
              {[2024, 2025, 2026].flatMap(y => [1, 2, 3, 4].map(q => (
                <option key={`${y}-Q${q}`} value={`${y}-Q${q}`}>الربع {q} – {y}</option>
              )))}
            </select>
          )}
          {period === 'year' && (
            <select value={refYear} onChange={e => setRefYear(e.target.value)}
              className="bg-white/[0.06] border border-white/10 rounded-xl px-3 py-1.5 text-white text-sm outline-none cursor-pointer">
              {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          )}

          <span className="text-[#63A59F] font-bold text-sm border border-[#63A59F]/20 bg-[#63A59F]/5 px-3 py-1.5 rounded-lg">{range.label}</span>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30">جار تحميل البيانات...</div>
      ) : (
        <>
          {/* P&L Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#181824] border border-emerald-500/20 rounded-2xl p-5 text-center">
              <p className="text-emerald-400/60 text-xs mb-2 font-mono uppercase tracking-widest">الإيرادات (بدون ضريبة)</p>
              <p className="text-emerald-400 font-black text-3xl">{SAR(revenueExVAT)}</p>
              <p className="text-emerald-400/40 text-xs mt-1">ر.س</p>
              <p className="text-white/30 text-[10px] mt-2">{paidInvoices.length} فاتورة مدفوعة</p>
            </div>
            <div className="bg-[#181824] border border-red-500/20 rounded-2xl p-5 text-center">
              <p className="text-red-400/60 text-xs mb-2 font-mono uppercase tracking-widest">المصروفات</p>
              <p className="text-red-400 font-black text-3xl">{SAR(totalExpenses)}</p>
              <p className="text-red-400/40 text-xs mt-1">ر.س</p>
              <p className="text-white/30 text-[10px] mt-2">{periodExpenses.length} مصروف معتمد</p>
            </div>
            <div className={`bg-[#181824] border rounded-2xl p-5 text-center ${netProfit >= 0 ? 'border-[#63A59F]/20' : 'border-red-500/20'}`}>
              <p className={`text-xs mb-2 font-mono uppercase tracking-widest ${netProfit >= 0 ? 'text-[#63A59F]/60' : 'text-red-400/60'}`}>
                {netProfit >= 0 ? 'صافي الربح' : 'صافي الخسارة'}
              </p>
              <p className={`font-black text-3xl ${netProfit >= 0 ? 'text-[#63A59F]' : 'text-red-400'}`}>{SAR(Math.abs(netProfit))}</p>
              <p className={`text-xs mt-1 ${netProfit >= 0 ? 'text-[#63A59F]/40' : 'text-red-400/40'}`}>ر.س</p>
              <p className="text-white/30 text-[10px] mt-2">
                هامش الربح: {profitMargin.toFixed(1)}%
              </p>
            </div>
          </div>

          {/* P&L Visual */}
          <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
            <h3 className="text-white font-bold mb-4 text-sm">بيان الأرباح والخسائر</h3>
            <div className="space-y-3 text-sm">
              {[
                { l: 'إجمالي الإيرادات (شامل الضريبة)', v: totalRevenue, c: 'text-emerald-400', indent: false },
                { l: 'ضريبة القيمة المضافة المحصّلة (15%)', v: -totalVATCollected, c: 'text-amber-400', indent: true },
                { l: 'صافي الإيرادات', v: revenueExVAT, c: 'text-emerald-300', indent: false, bold: true },
                { l: 'إجمالي المصروفات', v: -totalExpenses, c: 'text-red-400', indent: false },
                { l: 'صافي الربح / (الخسارة)', v: netProfit, c: netProfit >= 0 ? 'text-[#63A59F]' : 'text-red-400', indent: false, bold: true, border: true },
              ].map(row => (
                <div key={row.l} className={`flex justify-between py-2 ${row.border ? 'border-t border-white/[0.08] mt-2 pt-3' : 'border-b border-white/[0.04]'} ${row.indent ? 'pr-6' : ''}`}>
                  <span className={`text-white/55 ${row.bold ? 'font-bold text-white/80' : ''}`}>{row.l}</span>
                  <span className={`font-mono font-bold ${row.c}`}>
                    {row.v < 0 ? `(${SAR(Math.abs(row.v))})` : SAR(row.v)} ر.س
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* VAT Report */}
          <div className="bg-[#181824] border border-amber-500/20 rounded-2xl p-5">
            <h3 className="text-white font-bold mb-4 text-sm">تقرير ضريبة القيمة المضافة — {range.label}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              {[
                { l: 'مبيعات خاضعة للضريبة', v: revenueExVAT, c: 'text-white' },
                { l: 'ضريبة المبيعات (15%)', v: totalVATCollected, c: 'text-amber-400' },
                { l: 'إجمالي الفواتير غير المحصّلة', v: outstanding, c: 'text-white/50' },
              ].map(s => (
                <div key={s.l} className="bg-white/[0.03] border border-amber-500/10 rounded-xl p-4 text-center">
                  <p className="text-white/35 text-[10px] mb-2">{s.l}</p>
                  <p className={`font-black text-xl font-mono ${s.c}`}>{SAR(s.v)} ر.س</p>
                </div>
              ))}
            </div>
            <div className="bg-amber-500/5 border border-amber-500/15 rounded-xl p-3 text-xs text-amber-400/70">
              ملاحظة: يُحتسب مبلغ الضريبة على الفواتير المدفوعة فقط (حالة: مدفوعة / مدفوعة جزئيًا). النسبة المطبّقة: 15%.
            </div>
          </div>

          {/* Monthly bar chart */}
          <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
            <div className="flex items-center gap-4 mb-5">
              <h3 className="text-white font-bold text-sm">الإيرادات مقابل المصروفات — آخر 6 أشهر</h3>
              <div className="flex gap-3 text-[10px] text-white/40">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-500/60 inline-block" />إيرادات</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-500/60 inline-block" />مصروفات</span>
              </div>
            </div>
            <div className="flex items-end gap-3 h-36">
              {monthlyData.map(m => (
                <div key={m.label} className="flex-1 flex flex-col items-center gap-1">
                  <div className="flex items-end gap-0.5 w-full justify-center" style={{ height: '100px' }}>
                    <div className="w-full rounded-t bg-emerald-500/40 hover:bg-emerald-500/60 transition-all cursor-default"
                      style={{ height: `${(m.rev / maxBarVal) * 100}%`, minHeight: m.rev > 0 ? '2px' : '0' }}
                      title={`${SAR(m.rev)} ر.س`} />
                    <div className="w-full rounded-t bg-red-500/40 hover:bg-red-500/60 transition-all cursor-default"
                      style={{ height: `${(m.exp / maxBarVal) * 100}%`, minHeight: m.exp > 0 ? '2px' : '0' }}
                      title={`${SAR(m.exp)} ر.س`} />
                  </div>
                  <span className="text-white/30 text-[9px] text-center leading-tight">{m.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Expense breakdown */}
          {catEntries.length > 0 && (
            <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5">
              <h3 className="text-white font-bold text-sm mb-4">تفصيل المصروفات حسب الفئة</h3>
              <div className="space-y-3">
                {catEntries.map(([cat, total]) => (
                  <div key={cat}>
                    <div className="flex justify-between mb-1 text-xs">
                      <span className="text-white/60">{cat}</span>
                      <div className="flex gap-3">
                        <span className="text-white/40">{totalExpenses > 0 ? ((total / totalExpenses) * 100).toFixed(1) : 0}%</span>
                        <span className="text-red-400 font-mono font-bold">{SAR(total)} ر.س</span>
                      </div>
                    </div>
                    <Bar pct={(total / maxCat) * 100} color="#ef4444" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
