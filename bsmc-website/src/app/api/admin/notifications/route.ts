import { NextRequest, NextResponse } from 'next/server'
import { readFileSync, writeFileSync } from 'fs'
import { join } from 'path'
import { requireAuth } from '@/lib/requireAuth'
import type { Notification } from '@/lib/notifications'

const FILE = join(process.cwd(), 'public', 'data', 'notifications.json')

function read(): Notification[] {
  try {
    const raw = readFileSync(FILE, 'utf-8').trim()
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}
function write(data: Notification[]) {
  writeFileSync(FILE, JSON.stringify(data, null, 2), 'utf-8')
}

/* GET — list notifications (most recent 50) */
export async function GET() {
  const auth = await requireAuth('leads')
  if (auth.error) return auth.error

  const notifs = read()
  return NextResponse.json(notifs.slice(0, 50))
}

/* PATCH — mark one or all as read */
export async function PATCH(req: NextRequest) {
  const auth = await requireAuth('leads')
  if (auth.error) return auth.error

  const body = await req.json().catch(() => ({}))
  let notifs = read()

  if (body.all) {
    notifs = notifs.map(n => ({ ...n, read: true }))
  } else if (body.id) {
    notifs = notifs.map(n => n.id === body.id ? { ...n, read: true } : n)
  }

  write(notifs)
  return NextResponse.json({ ok: true })
}
