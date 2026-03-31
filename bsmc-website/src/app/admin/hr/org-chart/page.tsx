'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

type OrgNode = {
  id: string
  name: string
  position: string
  department: string
  managerId?: string
  level: number
}

export default function OrgChartPage() {
  const [employees, setEmployees] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['root']))
  const [viewMode, setViewMode] = useState<'tree' | 'list'>('tree')

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/data?section=hr_employees')
      if (res.ok) setEmployees(await res.json())
    } catch { /* */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  // Build org hierarchy from departments
  const departments = Array.from(new Set(employees.map((e: any) => e.department || 'غير محدد')))
  const deptColors: Record<string, string> = {}
  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EC4899', '#6366F1', '#14B8A6', '#F97316', '#8B5CF6', '#EF4444', '#06B6D4']
  departments.forEach((d, i) => deptColors[d] = colors[i % colors.length])

  const toggleNode = (id: string) => {
    const newSet = new Set(expandedNodes)
    if (newSet.has(id)) newSet.delete(id); else newSet.add(id)
    setExpandedNodes(newSet)
  }

  const expandAll = () => {
    const all = new Set(['root', ...departments])
    setExpandedNodes(all)
  }

  const collapseAll = () => setExpandedNodes(new Set(['root']))

  if (loading) return <div className="text-center py-20 text-slate-400">جار التحميل...</div>

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">الهيكل التنظيمي</h1>
          <p className="text-slate-400 text-sm">{employees.length} موظف · {departments.length} قسم</p>
        </div>
        <div className="flex gap-2">
          <button onClick={expandAll} className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-500 hover:border-[#63A59F]/40 transition">توسيع الكل</button>
          <button onClick={collapseAll} className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-500 hover:border-[#63A59F]/40 transition">طي الكل</button>
          <button onClick={() => setViewMode(viewMode === 'tree' ? 'list' : 'tree')}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-500 hover:border-[#63A59F]/40 transition">
            {viewMode === 'tree' ? '📋 قائمة' : '🌳 شجرة'}
          </button>
        </div>
      </div>

      {/* Department Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2">
        {departments.map(dept => {
          const count = employees.filter((e: any) => (e.department || 'غير محدد') === dept).length
          return (
            <div key={dept} className="bg-white border border-slate-100 rounded-2xl p-3 text-center shadow-sm cursor-pointer hover:shadow-md transition"
              onClick={() => toggleNode(dept)}>
              <div className="w-8 h-8 rounded-lg mx-auto mb-1 flex items-center justify-center text-white text-sm font-bold" style={{ background: deptColors[dept] }}>
                {count}
              </div>
              <p className="text-xs font-bold text-slate-700 truncate">{dept}</p>
            </div>
          )
        })}
      </div>

      {/* Tree View */}
      {viewMode === 'tree' && (
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          {/* CEO / Root */}
          <div className="flex flex-col items-center">
            <div onClick={() => toggleNode('root')} className="bg-gradient-to-br from-[#63A59F] to-[#4A8A84] text-white rounded-2xl px-8 py-4 text-center cursor-pointer shadow-lg hover:shadow-xl transition mb-4">
              <p className="text-xs opacity-80">المدير العام</p>
              <p className="text-lg font-black">BSMC</p>
              <p className="text-[10px] opacity-70">{employees.length} موظف</p>
            </div>

            {expandedNodes.has('root') && (
              <>
                <div className="w-0.5 h-6 bg-slate-200" />
                <div className="flex flex-wrap justify-center gap-6">
                  {departments.map(dept => {
                    const deptEmps = employees.filter((e: any) => (e.department || 'غير محدد') === dept)
                    const isExpanded = expandedNodes.has(dept)
                    return (
                      <div key={dept} className="flex flex-col items-center">
                        <div className="w-0.5 h-4 bg-slate-200" />
                        <div onClick={() => toggleNode(dept)}
                          className={cn('rounded-2xl px-5 py-3 text-center cursor-pointer border-2 transition hover:shadow-md min-w-[120px]',
                            isExpanded ? 'border-solid shadow-sm' : 'border-dashed')}
                          style={{ borderColor: deptColors[dept] + '60', background: deptColors[dept] + '08' }}>
                          <p className="text-xs font-black" style={{ color: deptColors[dept] }}>{dept}</p>
                          <p className="text-[10px] text-slate-400">{deptEmps.length} موظف</p>
                          <span className="text-[10px]">{isExpanded ? '▼' : '▶'}</span>
                        </div>

                        {isExpanded && deptEmps.length > 0 && (
                          <>
                            <div className="w-0.5 h-3 bg-slate-200" />
                            <div className="space-y-1.5">
                              {deptEmps.map((emp: any) => (
                                <div key={emp.id} className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100 min-w-[150px]">
                                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0" style={{ background: deptColors[dept] }}>
                                    {(emp.name || '?').charAt(0)}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-[11px] font-bold text-slate-700 truncate">{emp.name}</p>
                                    <p className="text-[9px] text-slate-400">{emp.position || '—'}</p>
                                  </div>
                                  <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', emp.status === 'active' ? 'bg-emerald-400' : 'bg-slate-300')} />
                                </div>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          {departments.map(dept => {
            const deptEmps = employees.filter((e: any) => (e.department || 'غير محدد') === dept)
            return (
              <div key={dept} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-3 h-3 rounded-full" style={{ background: deptColors[dept] }} />
                  <h3 className="text-sm font-bold text-slate-800">{dept}</h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-slate-500">{deptEmps.length} موظف</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {deptEmps.map((emp: any) => (
                    <div key={emp.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ background: deptColors[dept] }}>
                        {(emp.name || '?').charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-700 truncate">{emp.name}</p>
                        <p className="text-[10px] text-slate-400">{emp.position || '—'}</p>
                      </div>
                      <span className={cn('text-[10px] px-2 py-0.5 rounded-full border',
                        emp.status === 'active' ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-slate-50 border-slate-200 text-slate-400')}>
                        {emp.status === 'active' ? 'نشط' : emp.status || '—'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
