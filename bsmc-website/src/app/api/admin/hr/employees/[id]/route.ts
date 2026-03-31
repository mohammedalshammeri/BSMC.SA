import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/requireAuth'
import { getData, setData, initDb } from '@/lib/db'

let dbReady = false
async function ensureDb() {
  if (!dbReady) { await initDb(); dbReady = true }
}

type Employee = {
  id: string; empId: string; name: string; nameEn: string; photo: string
  gender: string; nationalId: string; birthDate: string; nationality: string
  maritalStatus: string; department: string; jobTitle: string; hireDate: string
  contractType: string; contractEndDate: string; workLocation: string
  directManager: string; status: string
  basicSalary: number; housingAllowance: number; transportAllowance: number
  foodAllowance: number; phoneAllowance: number; otherAllowances: number
  bankName: string; iban: string
  phone: string; email: string; address: string
  emergencyName: string; emergencyPhone: string; emergencyRelation: string
  notes: string; createdAt: string; portalToken?: string
}

/** GET /api/admin/hr/employees/[id] — single employee with related data */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth('hr_employees')
  if (auth.error) return auth.error

  const { id } = await params
  await ensureDb()

  const employees = (await getData('hr_employees')) as Employee[]
  const emp = employees.find(e => e.id === id)
  if (!emp) {
    return NextResponse.json({ error: 'الموظف غير موجود' }, { status: 404 })
  }

  // Fetch related records in parallel
  const [payroll, leaves, attendance, performance, loans, warnings, documents] = await Promise.all([
    getData('hr_payroll'),
    getData('hr_leaves'),
    getData('hr_attendance'),
    getData('hr_performance'),
    getData('hr_loans'),
    getData('hr_warnings'),
    getData('hr_documents'),
  ]) as [any[], any[], any[], any[], any[], any[], any[]]

  return NextResponse.json({
    employee: emp,
    payroll:     payroll.filter((r: any) => r.employeeId === id),
    leaves:      leaves.filter((r: any) => r.employeeId === id),
    attendance:  attendance.filter((r: any) => r.employeeId === id),
    performance: performance.filter((r: any) => r.employeeId === id),
    loans:       loans.filter((r: any) => r.employeeId === id),
    warnings:    warnings.filter((r: any) => r.employeeId === id),
    documents:   documents.filter((r: any) => r.employeeId === id),
  })
}

/** PUT /api/admin/hr/employees/[id] — update employee data */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth('hr_employees')
  if (auth.error) return auth.error

  const { id } = await params
  await ensureDb()

  const employees = (await getData('hr_employees')) as Employee[]
  const idx = employees.findIndex(e => e.id === id)
  if (idx === -1) {
    return NextResponse.json({ error: 'الموظف غير موجود' }, { status: 404 })
  }

  const updates = await req.json()
  // Merge — preserving fields not sent
  employees[idx] = { ...employees[idx], ...updates, id }
  await setData('hr_employees', employees)

  // Audit log
  try {
    const auditLog = (await getData('audit_log')) as any[]
    auditLog.push({
      id: `aud_${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: auth.user.name || auth.user.username,
      action: 'update_employee',
      section: 'hr_employees',
      target: employees[idx].name,
      details: `تحديث بيانات الموظف: ${Object.keys(updates).join(', ')}`,
    })
    await setData('audit_log', auditLog)
  } catch { /* best-effort */ }

  return NextResponse.json({ success: true, employee: employees[idx] })
}
