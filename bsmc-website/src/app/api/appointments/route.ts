import { NextRequest, NextResponse } from 'next/server'
import { readFileSync, writeFileSync } from 'fs'
import { join } from 'path'
import { createNotification } from '@/lib/notifications'

const FILE = join(process.cwd(), 'public', 'data', 'appointments.json')

type Appointment = {
  id: string
  name: string
  email: string
  phone?: string
  service: string
  date: string
  time: string
  notes?: string
  status: 'pending' | 'confirmed' | 'cancelled'
  source: 'chat' | 'website' | 'manual'
  createdAt: string
}

function read(): Appointment[] {
  try {
    const raw = readFileSync(FILE, 'utf-8').trim()
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}
function write(data: Appointment[]) {
  writeFileSync(FILE, JSON.stringify(data, null, 2), 'utf-8')
}

/* GET — list appointments */
export async function GET() {
  return NextResponse.json(read())
}

/* POST — create appointment (from chat or website) */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, email, phone, service, date, time, notes, source } = body

    if (!name || !service || !date || !time) {
      return NextResponse.json({ error: 'يرجى تعبئة جميع الحقول المطلوبة (الاسم، الخدمة، التاريخ، الوقت)' }, { status: 400 })
    }

    const appointments = read()
    const newAppt: Appointment = {
      id: `appt_${Date.now()}`,
      name, email: email || '', phone: phone || '',
      service, date, time,
      notes: notes || '',
      status: 'pending',
      source: source || 'website',
      createdAt: new Date().toISOString(),
    }
    appointments.push(newAppt)
    write(appointments)

    // Create notification for admins
    createNotification({
      icon: '📅',
      title: 'حجز موعد جديد',
      body: `${name} حجز موعد — ${service} — ${date} الساعة ${time}`,
      href: '/admin/calendar',
    })

    return NextResponse.json({ ok: true, appointment: newAppt })
  } catch {
    return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 })
  }
}
