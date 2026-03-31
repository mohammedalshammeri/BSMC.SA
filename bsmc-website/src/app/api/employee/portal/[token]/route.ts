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

type Employee = {
  id: string; empId: string; name: string; nameEn: string; photo: string
  gender: string; nationalId: string; birthDate: string; nationality: string; maritalStatus: string
  department: string; jobTitle: string; hireDate: string
  contractType: string; contractEndDate: string; workLocation: string; directManager: string
  status: string
  basicSalary: number; housingAllowance: number; transportAllowance: number
  foodAllowance: number; phoneAllowance: number; otherAllowances: number
  bankName: string; iban: string
  phone: string; email: string; address: string
  emergencyName: string; emergencyPhone: string; emergencyRelation: string
  notes: string; createdAt: string
  portalToken?: string
}

type Payroll = {
  id: string; month: string; employeeId: string; employeeName: string
  basicSalary: number; housingAllowance: number; transportAllowance: number
  foodAllowance: number; phoneAllowance: number; otherAllowances: number
  bonus: number; overtimePay: number
  deductionAbsence: number; deductionLate: number; deductionAdvance: number; deductionOther: number
  grossSalary: number; netSalary: number; status: string; paidAt: string; notes: string; createdAt: string
}

type Leave = {
  id: string; employeeId: string; employeeName: string
  type: string; startDate: string; endDate: string; days: number
  reason: string; status: string; approvedBy: string; approvedAt: string; createdAt: string
}

type Attendance = {
  id: string; employeeId: string; date: string
  checkIn: string; checkOut: string; status: string
  lateMinutes: number; overtimeHours: number; notes: string
}

type Performance = {
  id: string; employeeId: string; employeeName: string
  period: string; reviewDate: string; reviewerName: string
  workQuality: number; punctuality: number; teamwork: number; communication: number; initiative: number
  overallRating: number; comments: string; goals: string; status: string; createdAt: string
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params
  if (!token || token.length < 12) {
    return NextResponse.json({ error: 'رمز غير صالح' }, { status: 400 })
  }

  const employees = readJSON<Employee>('hr_employees.json')
  const employee = employees.find(e => e.portalToken === token)
  if (!employee) {
    return NextResponse.json({ error: 'رمز الوصول غير صحيح' }, { status: 404 })
  }

  const allPayroll    = readJSON<Payroll>('hr_payroll.json')
  const allLeaves     = readJSON<Leave>('hr_leaves.json')
  const allAttendance = readJSON<Attendance>('hr_attendance.json')
  const allPerformance = readJSON<Performance>('hr_performance.json')

  // Filter to this employee only
  const payroll    = allPayroll.filter(p => p.employeeId === employee.id)
    .sort((a, b) => b.month.localeCompare(a.month))
  const leaves     = allLeaves.filter(l => l.employeeId === employee.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const attendance = allAttendance.filter(a => a.employeeId === employee.id)
    .sort((a, b) => b.date.localeCompare(a.date))
  const performance = allPerformance.filter(p => p.employeeId === employee.id && p.status === 'completed')
    .sort((a, b) => b.reviewDate.localeCompare(a.reviewDate))

  // Compute leave balances for current year
  const currYear = new Date().getFullYear().toString()
  const usedAnnual = leaves
    .filter(l => l.type === 'annual' && l.status === 'approved' && l.startDate.startsWith(currYear))
    .reduce((s, l) => s + (l.days || 0), 0)
  const usedSick = leaves
    .filter(l => l.type === 'sick' && l.status === 'approved' && l.startDate.startsWith(currYear))
    .reduce((s, l) => s + (l.days || 0), 0)

  // Compute attendance stats for current month
  const curMonth = new Date().toISOString().slice(0, 7)
  const monthAtt = attendance.filter(a => a.date.startsWith(curMonth))
  const attStats = {
    present:  monthAtt.filter(a => a.status === 'present').length,
    absent:   monthAtt.filter(a => a.status === 'absent').length,
    late:     monthAtt.filter(a => a.status === 'late').length,
    overtime: +monthAtt.reduce((s, a) => s + (a.overtimeHours || 0), 0).toFixed(1),
  }

  // Latest payslip
  const latestPayroll = payroll[0] ?? null

  // Compute years of service + next anniversary info
  const hireDate = employee.hireDate ? new Date(employee.hireDate) : null
  const now = new Date()
  let yearsOfService = 0
  let nextAnniversaryDays = 0
  if (hireDate) {
    const diff = now.getTime() - hireDate.getTime()
    yearsOfService = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25))
    const nextAnniv = new Date(hireDate)
    nextAnniv.setFullYear(now.getFullYear())
    if (nextAnniv <= now) nextAnniv.setFullYear(now.getFullYear() + 1)
    nextAnniversaryDays = Math.ceil((nextAnniv.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  }

  // Salary summary
  const grossSalary = (employee.basicSalary || 0) +
    (employee.housingAllowance || 0) + (employee.transportAllowance || 0) +
    (employee.foodAllowance || 0) + (employee.phoneAllowance || 0) + (employee.otherAllowances || 0)

  return NextResponse.json({
    employee: {
      id: employee.id,
      empId: employee.empId,
      name: employee.name,
      nameEn: employee.nameEn,
      photo: employee.photo,
      gender: employee.gender,
      department: employee.department,
      jobTitle: employee.jobTitle,
      hireDate: employee.hireDate,
      contractType: employee.contractType,
      contractEndDate: employee.contractEndDate,
      workLocation: employee.workLocation,
      directManager: employee.directManager,
      status: employee.status,
      phone: employee.phone,
      email: employee.email,
      nationality: employee.nationality,
      // Salary (visible to employee)
      basicSalary: employee.basicSalary,
      housingAllowance: employee.housingAllowance,
      transportAllowance: employee.transportAllowance,
      foodAllowance: employee.foodAllowance,
      phoneAllowance: employee.phoneAllowance,
      otherAllowances: employee.otherAllowances,
      grossSalary,
      bankName: employee.bankName,
      // Do NOT expose IBAN fully — mask it
      ibanMasked: employee.iban ? `SA••••••••••${employee.iban.slice(-4)}` : '',
    },
    latestPayroll,
    leaves: leaves.slice(0, 20), // last 20 leave requests
    leaveBalance: {
      annualTotal: 21,
      annualUsed: usedAnnual,
      annualRemaining: Math.max(0, 21 - usedAnnual),
      sickTotal: 30,
      sickUsed: usedSick,
      sickRemaining: Math.max(0, 30 - usedSick),
    },
    attendance: attendance.slice(0, 30), // last 30 records
    attStats,
    performance,
    yearsOfService,
    nextAnniversaryDays,
  })
}

/** PUT — employee can update limited personal fields */
const EDITABLE_FIELDS = ['phone', 'email', 'address', 'emergencyName', 'emergencyPhone', 'emergencyRelation'] as const

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params
  if (!token || token.length < 12) {
    return NextResponse.json({ error: 'رمز غير صالح' }, { status: 400 })
  }

  const filePath = join(DATA, 'hr_employees.json')
  const employees = readJSON<Employee>('hr_employees.json')
  const idx = employees.findIndex(e => e.portalToken === token)
  if (idx === -1) {
    return NextResponse.json({ error: 'رمز الوصول غير صحيح' }, { status: 404 })
  }

  const body = await req.json()

  // Only allow whitelisted fields
  for (const field of EDITABLE_FIELDS) {
    if (field in body && typeof body[field] === 'string') {
      (employees[idx] as any)[field] = body[field].trim()
    }
  }

  writeFileSync(filePath, JSON.stringify(employees, null, 2), 'utf-8')

  return NextResponse.json({
    success: true,
    employee: {
      phone: employees[idx].phone,
      email: employees[idx].email,
      address: (employees[idx] as any).address || '',
      emergencyName: employees[idx].emergencyName,
      emergencyPhone: employees[idx].emergencyPhone,
      emergencyRelation: employees[idx].emergencyRelation,
    },
  })
}
