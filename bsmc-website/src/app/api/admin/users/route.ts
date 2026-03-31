import { NextRequest, NextResponse } from 'next/server'
import { getUsers, saveUsers, hashPassword } from '@/lib/auth'
import { requireAuth, requireSuperAdmin } from '@/lib/requireAuth'

/* ── GET /api/admin/users ── list all users (superadmin only) */
export async function GET() {
  const auth = await requireSuperAdmin()
  if (auth.error) return auth.error

  const users = await getUsers()
  // Never return passwordHash
  return NextResponse.json(users.map(({ passwordHash: _, ...u }) => u))
}

/* ── POST /api/admin/users ── create user (superadmin only) */
export async function POST(req: NextRequest) {
  const auth = await requireSuperAdmin()
  if (auth.error) return auth.error

  const body = await req.json().catch(() => ({}))
  const { name, username, password, role } = body as {
    name?: string; username?: string; password?: string; role?: string
  }

  if (!name || !username || !password || !role) {
    return NextResponse.json({ error: 'جميع الحقول مطلوبة' }, { status: 400 })
  }

  const validRoles = ['superadmin', 'admin', 'manager', 'employee']
  if (!validRoles.includes(role)) {
    return NextResponse.json({ error: 'دور غير صالح' }, { status: 400 })
  }

  const users = await getUsers()
  if (users.find(u => u.username === username)) {
    return NextResponse.json({ error: 'اسم المستخدم مستخدم بالفعل' }, { status: 409 })
  }

  const newUser = {
    id:           crypto.randomUUID(),
    name:         String(name).trim().slice(0, 100),
    username:     String(username).trim().toLowerCase().slice(0, 50),
    passwordHash: hashPassword(password),
    role:         role as 'superadmin' | 'admin' | 'manager' | 'employee',
    active:       true,
    createdAt:    new Date().toISOString(),
  }

  users.push(newUser)
  await saveUsers(users)

  const { passwordHash: _, ...safe } = newUser
  return NextResponse.json(safe, { status: 201 })
}

/* ── PATCH /api/admin/users ── update user (superadmin only) */
export async function PATCH(req: NextRequest) {
  const auth = await requireSuperAdmin()
  if (auth.error) return auth.error

  const body = await req.json().catch(() => ({}))
  const { id, name, role, active, password } = body as {
    id?: string; name?: string; role?: string; active?: boolean; password?: string
  }

  if (!id) return NextResponse.json({ error: 'id مطلوب' }, { status: 400 })

  const users = await getUsers()
  const idx = users.findIndex(u => u.id === id)
  if (idx === -1) return NextResponse.json({ error: 'المستخدم غير موجود' }, { status: 404 })

  // Prevent superadmin from demoting themselves
  if (users[idx].id === auth.user!.id && role && role !== 'superadmin') {
    return NextResponse.json({ error: 'لا يمكنك تغيير دورك الخاص' }, { status: 400 })
  }

  if (name)   users[idx].name   = String(name).trim().slice(0, 100)
  if (role)   users[idx].role   = role as 'superadmin' | 'admin' | 'manager' | 'employee'
  if (active !== undefined) users[idx].active = Boolean(active)
  if (password) users[idx].passwordHash = hashPassword(password)

  await saveUsers(users)
  const { passwordHash: _, ...safe } = users[idx]
  return NextResponse.json(safe)
}

/* ── DELETE /api/admin/users ── delete user (superadmin only) */
export async function DELETE(req: NextRequest) {
  const auth = await requireSuperAdmin()
  if (auth.error) return auth.error

  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id مطلوب' }, { status: 400 })

  // Prevent self-deletion
  if (id === auth.user!.id) {
    return NextResponse.json({ error: 'لا يمكنك حذف حسابك الخاص' }, { status: 400 })
  }

  const users = await getUsers()
  const filtered = users.filter(u => u.id !== id)
  if (filtered.length === users.length) {
    return NextResponse.json({ error: 'المستخدم غير موجود' }, { status: 404 })
  }

  await saveUsers(filtered)
  return NextResponse.json({ ok: true })
}
