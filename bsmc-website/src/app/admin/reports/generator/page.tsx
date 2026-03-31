'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

type ReportType = 'employees' | 'finance' | 'deals' | 'clients' | 'events' | 'tickets'

const REPORT_TYPES: { key: ReportType; label: string; icon: string; color: string; description: string }[] = [
  { key: 'employees', label: 'تقرير الموظفين', icon: '👥', color: '#6366F1', description: 'بيانات الموظفين والأقسام والحضور' },
  { key: 'finance', label: 'تقرير مالي', icon: '💰', color: '#10B981', description: 'الفواتير والإيرادات والمصروفات' },
  { key: 'deals', label: 'تقرير الصفقات', icon: '🤝', color: '#F59E0B', description: 'خط أنابيب الصفقات والأداء' },
  { key: 'clients', label: 'تقرير العملاء', icon: '👤', color: '#3B82F6', description: 'قاعدة العملاء والتوزيع' },
  { key: 'events', label: 'تقرير الفعاليات', icon: '📅', color: '#EC4899', description: 'الفعاليات والحضور' },
  { key: 'tickets', label: 'تقرير التذاكر', icon: '🎫', color: '#14B8A6', description: 'التذاكر والحل والأداء' },
]

export default function ReportsGeneratorPage() {
  const [data, setData] = useState<Record<string, any[]>>({})
  const [loading, setLoading] = useState(true)
  const [selectedType, setSelectedType] = useState<ReportType | null>(null)
  const [generating, setGenerating] = useState(false)
  const [schedules, setSchedules] = useState<any[]>([])
  const [showSchedule, setShowSchedule] = useState(false)
  const [schedForm, setSchedForm] = useState({ reportType: 'employees' as string, frequency: 'monthly' as string, email: '' })
  const [schedMsg, setSchedMsg] = useState('')

  const load = useCallback(async () => {
    const sections = ['hr_employees', 'finance_invoices', 'crm_deals', 'crm_clients', 'events', 'tickets']
    const results = await Promise.all(
      sections.map(s => fetch(`/api/admin/data?section=${s}`).then(r => r.ok ? r.json() : []).catch(() => []))
    )
    const map: Record<string, any[]> = {}
    sections.forEach((s, i) => map[s] = Array.isArray(results[i]) ? results[i] : [])
    setData(map)

    // Load schedules
    fetch('/api/admin/reports/schedule').then(r => r.ok ? r.json() : []).then(setSchedules).catch(() => {})

    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const generateCSV = (type: ReportType) => {
    setGenerating(true)
    setTimeout(() => {
      const { headers, rows } = getReportData(type)
      let csvContent = '\uFEFF'
      csvContent += [headers, ...rows].map(r => r.map(c => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n')
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      downloadBlob(blob, `report_${type}_${new Date().toISOString().split('T')[0]}.csv`)
      setGenerating(false)
    }, 500)
  }

  const generateExcel = (type: ReportType) => {
    setGenerating(true)
    setTimeout(() => {
      const { headers, rows } = getReportData(type)
      const title = REPORT_TYPES.find(r => r.key === type)?.label || type
      // Build Excel XML Spreadsheet
      const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      let xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
      xml += '<?mso-application progid="Excel.Sheet"?>\n'
      xml += '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">\n'
      xml += '<Styles><Style ss:ID="hdr"><Font ss:Bold="1" ss:Size="12"/><Interior ss:Color="#63A59F" ss:Pattern="Solid"/></Style></Styles>\n'
      xml += `<Worksheet ss:Name="${esc(title)}"><Table>\n`
      xml += '<Row>' + headers.map(h => `<Cell ss:StyleID="hdr"><Data ss:Type="String">${esc(h)}</Data></Cell>`).join('') + '</Row>\n'
      rows.forEach(r => { xml += '<Row>' + r.map(c => `<Cell><Data ss:Type="String">${esc(c)}</Data></Cell>`).join('') + '</Row>\n' })
      xml += '</Table></Worksheet></Workbook>'
      const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8;' })
      downloadBlob(blob, `report_${type}_${new Date().toISOString().split('T')[0]}.xls`)
      setGenerating(false)
    }, 500)
  }

  const generatePDF = (type: ReportType) => {
    setGenerating(true)
    setTimeout(() => {
      const { headers, rows } = getReportData(type)
      const title = REPORT_TYPES.find(r => r.key === type)?.label || type
      const date = new Date().toLocaleDateString('ar-SA')
      const html = `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>${title}</title>
        <style>@page{size:A4 landscape;margin:1.5cm}body{font-family:sans-serif;color:#333}
        h1{color:#63A59F;font-size:18px}table{width:100%;border-collapse:collapse;margin-top:16px}
        th{background:#63A59F;color:white;padding:8px;text-align:right;font-size:12px}
        td{border-bottom:1px solid #e5e7eb;padding:6px 8px;font-size:11px}
        tr:nth-child(even){background:#f8fafc}.footer{text-align:center;margin-top:24px;font-size:10px;color:#999}</style></head>
        <body><h1>📊 ${title}</h1><p style="color:#888;font-size:11px">تاريخ: ${date} — BSMC Admin System</p>
        <table><thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c || '—'}</td>`).join('')}</tr>`).join('')}</tbody></table>
        <p class="footer">BSMC — تقرير مولّد تلقائياً</p></body></html>`
      const win = window.open('', '_blank')
      if (win) { win.document.write(html); win.document.close(); setTimeout(() => win.print(), 300) }
      setGenerating(false)
    }, 500)
  }

  function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = filename; a.click()
    URL.revokeObjectURL(url)
  }

  function getReportData(type: ReportType): { headers: string[]; rows: string[][] } {
    const rows: string[][] = []
    let headers: string[] = []
    switch (type) {
      case 'employees': {
        const emp = data.hr_employees || []
        headers = ['الاسم', 'القسم', 'المسمى', 'الحالة', 'البريد', 'الهاتف', 'تاريخ التعيين']
        emp.forEach((e: any) => rows.push([e.name || '', e.department || '', e.position || '', e.status || '', e.email || '', e.phone || '', e.joinDate || '']))
        break
      }
      case 'finance': {
        const inv = data.finance_invoices || []
        headers = ['رقم الفاتورة', 'العميل', 'المبلغ', 'الحالة', 'التاريخ']
        inv.forEach((i: any) => rows.push([i.number || i.id || '', i.clientName || '', String(i.total || 0), i.status || '', i.date || i.createdAt || '']))
        break
      }
      case 'deals': {
        const deals = data.crm_deals || []
        headers = ['الصفقة', 'العميل', 'القيمة', 'المرحلة', 'التاريخ']
        deals.forEach((d: any) => rows.push([d.title || d.name || '', d.client || d.company || '', String(d.value || 0), d.stage || '', d.createdAt || '']))
        break
      }
      case 'clients': {
        const cli = data.crm_clients || []
        headers = ['الاسم', 'الشركة', 'البريد', 'الهاتف', 'الحالة']
        cli.forEach((c: any) => rows.push([c.name || '', c.company || '', c.email || '', c.phone || '', c.status || '']))
        break
      }
      case 'events': {
        const ev = data.events || []
        headers = ['الفعالية', 'النوع', 'التاريخ', 'المكان', 'الحالة']
        ev.forEach((e: any) => rows.push([e.title || e.name || '', e.type || '', e.date || '', e.location || '', e.status || '']))
        break
      }
      case 'tickets': {
        const tk = data.tickets || []
        headers = ['رقم التذكرة', 'العنوان', 'الفئة', 'الأولوية', 'الحالة', 'المُنشئ', 'التاريخ']
        tk.forEach((t: any) => rows.push([t.id || '', t.title || '', t.category || '', t.priority || '', t.status || '', t.createdBy || '', t.createdAt || '']))
        break
      }
    }
    return { headers, rows }
  }

  const getPreview = (type: ReportType) => {
    switch (type) {
      case 'employees': { const e = data.hr_employees || []; return { total: e.length, stats: [{ l: 'نشط', v: e.filter((x: any) => x.status === 'active').length }, { l: 'أقسام', v: new Set(e.map((x: any) => x.department)).size }] } }
      case 'finance': { const i = data.finance_invoices || []; return { total: i.length, stats: [{ l: 'مدفوعة', v: i.filter((x: any) => x.status === 'paid').length }, { l: 'إجمالي', v: `${(i.reduce((s: number, x: any) => s + (Number(x.total) || 0), 0) / 1000).toFixed(0)}K` }] } }
      case 'deals': { const d = data.crm_deals || []; return { total: d.length, stats: [{ l: 'فائزة', v: d.filter((x: any) => ['closed_won', 'won'].includes(x.stage)).length }] } }
      case 'clients': { return { total: (data.crm_clients || []).length, stats: [] } }
      case 'events': { return { total: (data.events || []).length, stats: [] } }
      case 'tickets': { const t = data.tickets || []; return { total: t.length, stats: [{ l: 'مفتوحة', v: t.filter((x: any) => x.status === 'open').length }] } }
    }
  }

  if (loading) return <div className="text-center py-20 text-slate-400">جار التحميل...</div>

  return (
    <div dir="rtl" className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">مولّد التقارير</h1>
        <p className="text-slate-400 text-sm">إنشاء وتصدير تقارير تلقائية بصيغة CSV / Excel / PDF</p>
      </div>

      {/* Schedule Button */}
      <div className="flex gap-2">
        <button onClick={() => setShowSchedule(!showSchedule)}
          className="bg-gradient-to-l from-[#63A59F] to-[#4A8A84] text-white font-bold px-5 py-2.5 rounded-xl text-sm hover:opacity-90 transition flex items-center gap-2">
          ⏰ جدولة التقارير
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {REPORT_TYPES.map(rt => {
          const p = getPreview(rt.key)
          const sel = selectedType === rt.key
          return (
            <div key={rt.key} onClick={() => setSelectedType(sel ? null : rt.key)}
              className={cn('bg-white border rounded-2xl p-5 shadow-sm hover:shadow-md transition cursor-pointer',
                sel ? 'border-[#63A59F] ring-2 ring-[#63A59F]/20' : 'border-slate-100')}>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: rt.color + '15', border: `1px solid ${rt.color}30` }}>{rt.icon}</div>
                <div><h3 className="text-sm font-bold text-slate-800">{rt.label}</h3><p className="text-[10px] text-slate-400">{rt.description}</p></div>
              </div>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl font-black" style={{ color: rt.color }}>{p?.total || 0}</span>
                <span className="text-xs text-slate-400">سجل</span>
                {p?.stats.map((s, i) => <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-slate-500">{s.l}: {s.v}</span>)}
              </div>
              {sel && (
                generating ? <div className="w-full text-center py-2 text-xs text-slate-400">⏳ جاري التصدير...</div> : (
                <div className="flex gap-2">
                  <button onClick={e => { e.stopPropagation(); generateCSV(rt.key) }}
                    className="flex-1 bg-[#63A59F] text-white py-2 rounded-xl text-xs font-bold hover:bg-[#579790] transition">📥 CSV</button>
                  <button onClick={e => { e.stopPropagation(); generateExcel(rt.key) }}
                    className="flex-1 bg-[#10B981] text-white py-2 rounded-xl text-xs font-bold hover:bg-[#059669] transition">📊 Excel</button>
                  <button onClick={e => { e.stopPropagation(); generatePDF(rt.key) }}
                    className="flex-1 bg-[#EF4444] text-white py-2 rounded-xl text-xs font-bold hover:bg-[#DC2626] transition">📄 PDF</button>
                </div>)
              )}
            </div>
          )
        })}
      </div>

      {selectedType && (() => {
        const sectionMap: Record<string, string> = { employees: 'hr_employees', finance: 'finance_invoices', deals: 'crm_deals', clients: 'crm_clients', events: 'events', tickets: 'tickets' }
        const items = data[sectionMap[selectedType]] || []
        const headers: Record<string, string[]> = {
          employees: ['الاسم', 'القسم', 'المسمى', 'الحالة'],
          finance: ['الرقم', 'العميل', 'المبلغ', 'الحالة'],
          deals: ['الصفقة', 'العميل', 'القيمة', 'المرحلة'],
          clients: ['الاسم', 'الشركة', 'البريد', 'الحالة'],
          events: ['الفعالية', 'النوع', 'التاريخ', 'المكان'],
          tickets: ['الرقم', 'العنوان', 'الأولوية', 'الحالة'],
        }
        const getRow = (item: any) => {
          switch (selectedType) {
            case 'employees': return [item.name, item.department, item.position, item.status === 'active' ? 'نشط' : item.status]
            case 'finance': return [item.number || item.id, item.clientName, Number(item.total || 0).toLocaleString('ar-SA'), item.status]
            case 'deals': return [item.title || item.name, item.client || item.company, Number(item.value || 0).toLocaleString('ar-SA'), item.stage]
            case 'clients': return [item.name, item.company, item.email, item.status || '—']
            case 'events': return [item.title || item.name, item.type, item.date, item.location || '—']
            case 'tickets': return [item.id, item.title, item.priority, item.status]
            default: return []
          }
        }
        return (
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-700 mb-3">معاينة: {REPORT_TYPES.find(r => r.key === selectedType)?.label}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-slate-100 text-slate-400 text-xs">{headers[selectedType].map(h => <th key={h} className="text-right py-2 font-medium">{h}</th>)}</tr></thead>
                <tbody>{items.slice(0, 8).map((item: any, i: number) => <tr key={i} className="border-b border-slate-50">{getRow(item).map((c: any, j: number) => <td key={j} className="py-2 text-slate-600 text-xs">{c || '—'}</td>)}</tr>)}</tbody>
              </table>
              {items.length === 0 && <p className="text-center py-4 text-slate-400 text-xs">لا يوجد بيانات</p>}
            </div>
          </div>
        )
      })()}

      {/* Report Scheduling Section */}
      {showSchedule && (
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-5">
          <h3 className="text-sm font-bold text-slate-800">⏰ جدولة إرسال التقارير تلقائياً</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select value={schedForm.reportType} onChange={e => setSchedForm({ ...schedForm, reportType: e.target.value })}
              className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F]">
              {REPORT_TYPES.map(r => <option key={r.key} value={r.key}>{r.icon} {r.label}</option>)}
            </select>
            <select value={schedForm.frequency} onChange={e => setSchedForm({ ...schedForm, frequency: e.target.value })}
              className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F]">
              <option value="daily">يومياً</option>
              <option value="weekly">أسبوعياً</option>
              <option value="monthly">شهرياً</option>
            </select>
            <input type="email" value={schedForm.email} onChange={e => setSchedForm({ ...schedForm, email: e.target.value })}
              placeholder="البريد الإلكتروني للإرسال"
              className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F]" />
          </div>
          <div className="flex gap-2 items-center">
            <button onClick={async () => {
              if (!schedForm.email) { setSchedMsg('يرجى إدخال البريد الإلكتروني'); return }
              const res = await fetch('/api/admin/reports/schedule', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(schedForm),
              })
              if (res.ok) {
                setSchedMsg('✅ تم حفظ الجدول بنجاح')
                fetch('/api/admin/reports/schedule').then(r => r.ok ? r.json() : []).then(setSchedules).catch(() => {})
              } else setSchedMsg('❌ فشل في الحفظ')
              setTimeout(() => setSchedMsg(''), 3000)
            }} className="bg-[#63A59F] text-white font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#579790] transition-colors">
              💾 حفظ الجدول
            </button>
            {schedMsg && <span className="text-xs text-slate-500">{schedMsg}</span>}
          </div>

          {/* Existing Schedules */}
          {schedules.length > 0 && (
            <div className="space-y-2 mt-4">
              <h4 className="text-xs font-bold text-slate-600">الجداول المحفوظة:</h4>
              {schedules.map((s: any) => {
                const rt = REPORT_TYPES.find(r => r.key === s.reportType)
                const freqLabel: Record<string, string> = { daily: 'يومياً', weekly: 'أسبوعياً', monthly: 'شهرياً' }
                return (
                  <div key={s.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                    <span className="text-lg">{rt?.icon || '📊'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-700">{rt?.label || s.reportType}</p>
                      <p className="text-[10px] text-slate-400">{freqLabel[s.frequency] || s.frequency} → {s.email}</p>
                      {s.lastRun && <p className="text-[10px] text-slate-300">آخر إرسال: {new Date(s.lastRun).toLocaleDateString('ar-SA')}</p>}
                    </div>
                    <button onClick={async () => {
                      await fetch('/api/admin/reports/schedule', {
                        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ action: 'send_now', id: s.id }),
                      }).then(r => r.json()).then(d => {
                        setSchedMsg(d.message || d.error || 'تم')
                        fetch('/api/admin/reports/schedule').then(r => r.ok ? r.json() : []).then(setSchedules).catch(() => {})
                        setTimeout(() => setSchedMsg(''), 3000)
                      })
                    }} className="text-[10px] bg-emerald-50 text-emerald-600 border border-emerald-200 px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition font-bold">
                      📧 أرسل الآن
                    </button>
                    <button onClick={async () => {
                      await fetch('/api/admin/reports/schedule', {
                        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ action: 'toggle', id: s.id }),
                      })
                      fetch('/api/admin/reports/schedule').then(r => r.ok ? r.json() : []).then(setSchedules).catch(() => {})
                    }} className={cn('text-[10px] px-3 py-1.5 rounded-lg font-bold transition border', s.enabled ? 'bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100' : 'bg-slate-50 text-slate-400 border-slate-200')}>
                      {s.enabled ? '⏸️ إيقاف' : '▶️ تفعيل'}
                    </button>
                    <button onClick={async () => {
                      await fetch(`/api/admin/reports/schedule?id=${s.id}`, { method: 'DELETE' })
                      fetch('/api/admin/reports/schedule').then(r => r.ok ? r.json() : []).then(setSchedules).catch(() => {})
                    }} className="text-slate-300 hover:text-red-400 text-sm transition">×</button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

    </div>
  )
}
