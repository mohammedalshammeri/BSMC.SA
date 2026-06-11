import { SignJWT, jwtVerify } from 'jose'
import type { UserRole } from './permissions'

export interface JWTPayload {
  id: string
  username: string
  name: string
  role: UserRole
}

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'bsmc-jwt-change-in-production-2026'
)

export async function signToken(payload: JWTPayload): Promise<string> {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('8h')
    .setIssuedAt()
    .sign(JWT_SECRET)
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    return {
      id:       payload.id as string,
      username: payload.username as string,
      name:     payload.name as string,
      role:     payload.role as UserRole,
    }
  } catch {
    return null
  }
}
