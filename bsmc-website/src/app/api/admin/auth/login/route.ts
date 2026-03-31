import { NextRequest, NextResponse } from 'next/server'
import {
  getUsers, saveUsers, verifyPassword, signToken, hashPassword,
  type AdminUser,
} from '@/lib/auth'

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'bsmc2025'

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}))
  const { username, password } = body as { username?: string; password?: string }

  if (!username || !password) {
    return NextResponse.json({ error: 'Missing credentials' }, { status: 400 })
  }

  let users = await getUsers()

  // Auto-create superadmin on first run (empty users file)
  if (users.length === 0) {
    const firstUser: AdminUser = {
      id:           crypto.randomUUID(),
      name:         'المدير العام',
      username:     'admin',
      passwordHash: hashPassword(ADMIN_PASSWORD),
      role:         'superadmin',
      active:       true,
      createdAt:    new Date().toISOString(),
    }
    users = [firstUser]
    await saveUsers(users)
  }

  const user = users.find(u => u.username === username && u.active)
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' }, { status: 401 })
  }

  const token = await signToken({
    id:       user.id,
    username: user.username,
    name:     user.name,
    role:     user.role,
  })

  const res = NextResponse.json({
    user: { id: user.id, username: user.username, name: user.name, role: user.role },
  })

  res.cookies.set('bsmc_auth', token, {
    httpOnly: true,
    sameSite: 'lax',
    path:     '/',
    maxAge:   60 * 60 * 8, // 8 hours
    secure:   process.env.NODE_ENV === 'production',
  })

  return res
}
