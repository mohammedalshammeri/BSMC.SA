import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/requireAuth'
import { getData, initDb } from '@/lib/db'

let dbReady = false
async function ensureDb() {
  if (!dbReady) { await initDb(); dbReady = true }
}

/** GET /api/admin/hr/employees/[id]/history — employee change history from audit log */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth('hr_employees')
  if (auth.error) return auth.error

  const { id } = await params
  await ensureDb()

  // Verify employee exists
  const employees = (await getData('hr_employees')) as any[]
  const emp = employees.find((e: any) => e.id === id)
  if (!emp) {
    return NextResponse.json({ error: 'الموظف غير موجود' }, { status: 404 })
  }

  // Get audit log filtered for this employee
  const auditLog = (await getData('audit_log')) as any[]
  const history = auditLog
    .filter(entry =>
      entry.section === 'hr_employees' &&
      (entry.target === emp.name || entry.target === emp.nameEn || entry.target === id)
    )
    .sort((a: any, b: any) => (b.timestamp || '').localeCompare(a.timestamp || ''))

  return NextResponse.json({ employee: { id: emp.id, name: emp.name }, history })
}
