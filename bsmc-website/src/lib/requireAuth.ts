import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { verifyToken, type JWTPayload } from './jwt'
import { SECTION_ACCESS, type UserRole } from './permissions'

export type AuthResult =
  | { user: JWTPayload; error?: undefined }
  | { user?: undefined; error: NextResponse }

/**
 * Verifies the JWT cookie and checks role access for a given data section.
 * Pass section = undefined to just verify a valid JWT (any role).
 */
export async function requireAuth(section?: string): Promise<AuthResult> {
  const cookieStore = await cookies()
  const token = cookieStore.get('bsmc_auth')?.value

  if (!token) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }

  const user = await verifyToken(token)
  if (!user) {
    return { error: NextResponse.json({ error: 'Invalid token' }, { status: 401 }) }
  }

  if (section) {
    const allowed: UserRole[] = SECTION_ACCESS[section] ?? []
    if (!allowed.includes(user.role)) {
      return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }
    }
  }

  return { user }
}

/** Convenience: only superadmin can proceed */
export async function requireSuperAdmin(): Promise<AuthResult> {
  const result = await requireAuth()
  if (result.error) return result
  if (result.user!.role !== 'superadmin') {
    return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }
  }
  return result
}
