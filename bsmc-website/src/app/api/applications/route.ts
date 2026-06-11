import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/requireAuth'
import { createNotification } from '@/lib/notifications'
import { getData, setData } from '@/lib/db'

/* Public POST – no auth required (applicant submits their form) */
export async function POST(req: NextRequest) {
  const body = await req.json()

  const { name, email, phone, linkedin, message, jobTitle, jobId } = body
  if (!name || !email || !jobTitle) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const entry = {
    id: `app_${Date.now()}`,
    name:     String(name).trim().slice(0, 200),
    email:    String(email).trim().slice(0, 200),
    phone:    String(phone || '').trim().slice(0, 50),
    linkedin: String(linkedin || '').trim().slice(0, 300),
    message:  String(message || '').trim().slice(0, 2000),
    jobTitle: String(jobTitle).trim().slice(0, 200),
    jobId:    String(jobId || '').trim().slice(0, 100),
    status:   'new',
    date:     new Date().toISOString(),
  }

  const list = await getData('applications') as typeof entry[]
  list.unshift(entry)
  await setData('applications', list)

  // Notify admins
  await createNotification({
    icon: '📌',
    title: 'طلب توظيف جديد',
    body: `${entry.name} تقدّم لوظيفة: ${entry.jobTitle}`,
    href: '/admin/applications',
  })

  return NextResponse.json({ ok: true })
}

/* Admin GET – requires JWT */
export async function GET() {
  const auth = await requireAuth('applications')
  if (auth.error) return auth.error

  return NextResponse.json(await getData('applications'))
}

/* Admin PATCH – update status of a single application */
export async function PATCH(req: NextRequest) {
  const auth = await requireAuth('applications')
  if (auth.error) return auth.error

  const { id, status } = await req.json()
  const allowed = ['new', 'reviewed', 'shortlisted', 'rejected']
  if (!id || !allowed.includes(status)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const list = await getData('applications') as { id: string; status: string }[]
  const idx = list.findIndex((a) => a.id === id)
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  list[idx].status = status
  await setData('applications', list)
  return NextResponse.json({ ok: true })
}

/* Admin DELETE – delete a single application */
export async function DELETE(req: NextRequest) {
  const auth = await requireAuth('applications')
  if (auth.error) return auth.error

  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  const list = await getData('applications') as { id: string }[]
  await setData('applications', list.filter((a) => a.id !== id))
  return NextResponse.json({ ok: true })
}
