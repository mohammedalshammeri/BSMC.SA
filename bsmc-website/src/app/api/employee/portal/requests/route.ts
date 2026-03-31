import { NextRequest, NextResponse } from 'next/server'
import { readFileSync, writeFileSync } from 'fs'
import { join } from 'path'

const DATA = join(process.cwd(), 'public', 'data')

function readJSON<T>(file: string): T[] {
  try {
    const raw = readFileSync(join(DATA, file), 'utf-8').trim()
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

function writeJSON(file: string, data: unknown) {
  writeFileSync(join(DATA, file), JSON.stringify(data, null, 2), 'utf-8')
}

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

function findEmployee(token: string): Employee | undefined {
  const employees = readJSON<Employee>('hr_employees.json')
  return employees.find(e => e.portalToken === token)
}

/* GET — return requests for this employee token */
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token')
  if (!token) return NextResponse.json({ error: 'missing token' }, { status: 400 })

  const emp = findEmployee(token)
  if (!emp) return NextResponse.json({ error: 'invalid token' }, { status: 403 })

  const all = readJSON<EmployeeRequest>('employee_requests.json')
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

    const emp = findEmployee(token)
    if (!emp) return NextResponse.json({ error: 'invalid token' }, { status: 403 })

    const all = readJSON<EmployeeRequest>('employee_requests.json')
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

    writeJSON('employee_requests.json', [...all, newEntry])
    return NextResponse.json({ ok: true, id: newEntry.id })
  } catch {
    return NextResponse.json({ error: 'server error' }, { status: 500 })
  }
}
