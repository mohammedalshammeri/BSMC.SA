import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/requireAuth'
import { isAllowedDataSection } from '@/lib/auth'
import { getData, setData, initDb } from '@/lib/db'

/* Ensure table exists (no-op after first run) */
let dbReady = false
async function ensureDb() {
  if (!dbReady) { await initDb(); dbReady = true }
}

type DataItem = Record<string, unknown> & { id?: string | number }

function sameId(item: DataItem, id: string) {
  return String(item.id ?? '') === id
}

async function appendAuditLog(
  user: { name?: string; username?: string },
  action: 'update' | 'create' | 'delete' | 'upsert',
  section: string,
  target: string,
  details: string,
) {
  if (section === 'audit_log') return
  try {
    const auditLog = await getData('audit_log') as object[]
    const entry = {
      id: `aud_${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: user.name || user.username,
      action,
      section,
      target,
      details,
    }
    const updated = [entry, ...auditLog].slice(0, 1000)
    await setData('audit_log', updated)
  } catch { /* Audit failure must not break the main response */ }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const section = searchParams.get('section') ?? ''

  if (!section || !isAllowedDataSection(section)) {
    return NextResponse.json({ error: 'Invalid section' }, { status: 400 })
  }

  const auth = await requireAuth(section)
  if (auth.error) return auth.error

  await ensureDb()
  const data = await getData(section)
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const section = searchParams.get('section') ?? ''

  if (!section || !isAllowedDataSection(section)) {
    return NextResponse.json({ error: 'Invalid section' }, { status: 400 })
  }

  const authResult = await requireAuth(section)
  if (authResult.error) return authResult.error
  const currentUser = authResult.user

  await ensureDb()
  const data = await req.json()
  await setData(section, data)

  await appendAuditLog(
    currentUser,
    'update',
    section,
    Array.isArray(data) ? `${data.length} سجل` : 'بيانات',
    `تعديل قسم كامل: ${section}`,
  )

  return NextResponse.json({ ok: true })
}

export async function PATCH(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const section = searchParams.get('section') ?? ''

  if (!section || !isAllowedDataSection(section)) {
    return NextResponse.json({ error: 'Invalid section' }, { status: 400 })
  }

  const authResult = await requireAuth(section)
  if (authResult.error) return authResult.error

  await ensureDb()
  const body = await req.json().catch(() => ({})) as {
    id?: string | number
    item?: DataItem
    patch?: DataItem
  }
  const incoming = body.item ?? body.patch
  const rawId = body.id ?? incoming?.id
  const id = rawId !== undefined && rawId !== null ? String(rawId) : ''

  if (!id || !incoming || typeof incoming !== 'object') {
    return NextResponse.json({ error: 'id and item/patch are required' }, { status: 400 })
  }

  const list = await getData(section) as DataItem[]
  const idx = list.findIndex(item => sameId(item, id))
  const nextItem: DataItem = idx >= 0
    ? { ...list[idx], ...incoming, id: list[idx].id ?? incoming.id ?? id }
    : { ...incoming, id: incoming.id ?? id }
  const nextList = idx >= 0
    ? list.map((item, itemIdx) => itemIdx === idx ? nextItem : item)
    : [...list, nextItem]

  await setData(section, nextList)
  await appendAuditLog(
    authResult.user,
    idx >= 0 ? 'update' : 'create',
    section,
    id,
    idx >= 0 ? `تحديث سجل في ${section}` : `إنشاء سجل في ${section}`,
  )

  return NextResponse.json({ ok: true, item: nextItem, action: idx >= 0 ? 'updated' : 'created' })
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const section = searchParams.get('section') ?? ''
  const id = searchParams.get('id') ?? ''

  if (!section || !isAllowedDataSection(section)) {
    return NextResponse.json({ error: 'Invalid section' }, { status: 400 })
  }
  if (!id) {
    return NextResponse.json({ error: 'id is required' }, { status: 400 })
  }

  const authResult = await requireAuth(section)
  if (authResult.error) return authResult.error

  await ensureDb()
  const list = await getData(section) as DataItem[]
  const nextList = list.filter(item => !sameId(item, id))
  if (nextList.length === list.length) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  await setData(section, nextList)
  await appendAuditLog(authResult.user, 'delete', section, id, `حذف سجل من ${section}`)

  return NextResponse.json({ ok: true })
}
