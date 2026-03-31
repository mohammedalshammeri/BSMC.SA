import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/requireAuth'
import { getData, setData, initDb } from '@/lib/db'

let dbReady = false
async function ensureDb() { if (!dbReady) { await initDb(); dbReady = true } }

/** POST /api/admin/notifications/push — register push subscription */
export async function POST(req: NextRequest) {
  const auth = await requireAuth()
  if (auth.error) return auth.error

  await ensureDb()
  const body = await req.json()
  const { subscription } = body

  if (!subscription?.endpoint) {
    return NextResponse.json({ error: 'Invalid subscription' }, { status: 400 })
  }

  // Store subscription keyed to user
  const subs = (await getData('push_subscriptions')) as any[] || []
  const existing = subs.findIndex((s: any) => s.userId === auth.user.id)
  const entry = {
    userId: auth.user.id,
    username: auth.user.username,
    subscription,
    updatedAt: new Date().toISOString(),
  }

  if (existing >= 0) {
    subs[existing] = entry
  } else {
    subs.push(entry)
  }

  await setData('push_subscriptions', subs)
  return NextResponse.json({ success: true })
}

/** GET /api/admin/notifications/push — check subscription status */
export async function GET(req: NextRequest) {
  const auth = await requireAuth()
  if (auth.error) return auth.error

  await ensureDb()
  const subs = (await getData('push_subscriptions')) as any[] || []
  const hasSub = subs.some((s: any) => s.userId === auth.user.id)
  return NextResponse.json({ subscribed: hasSub })
}
