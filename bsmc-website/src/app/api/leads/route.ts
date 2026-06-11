import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/requireAuth'
import { createNotification } from '@/lib/notifications'
import { getData, setData } from '@/lib/db'

/* Public POST – visitor submits meeting/call request (no auth) */
export async function POST(req: NextRequest) {
  const body = await req.json()

  const { name, company, phone, email, service, contactMethod, preferredDate, preferredTime, message } = body
  if (!name || !phone) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const entry = {
    id:            `lead_${Date.now()}`,
    name:          String(name).trim().slice(0, 200),
    company:       String(company || '').trim().slice(0, 200),
    phone:         String(phone).trim().slice(0, 50),
    email:         String(email || '').trim().slice(0, 200),
    service:       String(service || '').trim().slice(0, 100),
    contactMethod: String(contactMethod || '').trim().slice(0, 50),
    preferredDate: String(preferredDate || '').slice(0, 20),
    preferredTime: String(preferredTime || '').trim().slice(0, 50),
    message:       String(message || '').trim().slice(0, 2000),
    status:        'new',
    date:          new Date().toISOString(),
  }

  const list = await getData('leads') as typeof entry[]
  list.unshift(entry)
  await setData('leads', list)

  // Notify admins
  await createNotification({
    icon: '👤',
    title: 'عميل محتمل جديد',
    body: `${entry.name}${entry.company ? ' — ' + entry.company : ''} طلب تواصل`,
    href: '/admin/leads',
  })

  return NextResponse.json({ ok: true })
}

/* Admin GET – requires JWT */
export async function GET() {
  const auth = await requireAuth('leads')
  if (auth.error) return auth.error

  return NextResponse.json(await getData('leads'))
}

/* Admin PATCH – update status */
export async function PATCH(req: NextRequest) {
  const auth = await requireAuth('leads')
  if (auth.error) return auth.error

  const { id, status } = await req.json()
  const allowed = ['new', 'contacted', 'converted', 'closed']
  if (!id || !allowed.includes(status)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const list = await getData('leads') as { id: string; status: string }[]
  const idx = list.findIndex((l) => l.id === id)
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  list[idx].status = status
  await setData('leads', list)
  return NextResponse.json({ ok: true })
}

/* Admin DELETE */
export async function DELETE(req: NextRequest) {
  const auth = await requireAuth('leads')
  if (auth.error) return auth.error

  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  const list = await getData('leads') as { id: string }[]
  await setData('leads', list.filter((l) => l.id !== id))
  return NextResponse.json({ ok: true })
}
