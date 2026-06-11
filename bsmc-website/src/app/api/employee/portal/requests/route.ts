import { NextRequest, NextResponse } from 'next/server'
import { getData, setData } from '@/lib/db'

type Employee = { id: string; portalToken?: string; name: string; department: string }
type EmployeeRequest = {
  id: string
  employeeId: string
  employeeName: string
  department: string
  token: string
  type: string
  details: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
}

async function findEmployee(token: string): Promise<Employee | undefined> {
  const employees = await getData('hr_employees') as Employee[]
  return employees.find(e => e.portalToken === token)
}

/* GET — return requests for this employee token */
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token')
  if (!token) return NextResponse.json({ error: 'missing token' }, { status: 400 })

  const emp = await findEmployee(token)
  if (!emp) return NextResponse.json({ error: 'invalid token' }, { status: 403 })

  const all = await getData('employee_requests') as EmployeeRequest[]
  const mine = all.filter(r => r.employeeId === emp.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return NextResponse.json(mine)
}

/* POST — submit a new request */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { token, type, details } = body as { token?: string; type?: string; details?: string }

    if (!token || !type || !details?.trim()) {
      return NextResponse.json({ error: 'missing fields' }, { status: 400 })
    }

    const emp = await findEmployee(token)
    if (!emp) return NextResponse.json({ error: 'invalid token' }, { status: 403 })

    const all = await getData('employee_requests') as EmployeeRequest[]
    const newEntry: EmployeeRequest = {
      id: Date.now().toString(),
      employeeId: emp.id,
      employeeName: emp.name,
      department: emp.department,
      token,
      type,
      details: details.trim(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    }

    await setData('employee_requests', [...all, newEntry])
    return NextResponse.json({ ok: true, id: newEntry.id })
  } catch {
    return NextResponse.json({ error: 'server error' }, { status: 500 })
  }
}
