import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/requireAuth'
import { getNotifications, saveNotifications } from '@/lib/notifications'

/* GET — list notifications (most recent 50) */
export async function GET() {
  const auth = await requireAuth('leads')
  if (auth.error) return auth.error

  const notifs = await getNotifications(50)
  return NextResponse.json(notifs)
}

/* PATCH — mark one or all as read */
export async function PATCH(req: NextRequest) {
  const auth = await requireAuth('leads')
  if (auth.error) return auth.error

  const body = await req.json().catch(() => ({}))
  let notifs = await getNotifications()

  if (body.all) {
    notifs = notifs.map(n => ({ ...n, read: true }))
  } else if (body.id) {
    notifs = notifs.map(n => n.id === body.id ? { ...n, read: true } : n)
  }

  await saveNotifications(notifs)
  return NextResponse.json({ ok: true })
}
