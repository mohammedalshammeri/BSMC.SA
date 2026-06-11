import { randomBytes, scryptSync, timingSafeEqual } from 'crypto'
import { db } from './db'
import { users as usersTable } from './schema'
import { eq } from 'drizzle-orm'
import {
  type UserRole,
  SECTION_ACCESS,
  ROLE_SECTIONS,
  ALLOWED_DATA_SECTIONS,
  isAllowedDataSection,
  canAccessSection,
} from './permissions'
import { type JWTPayload, signToken, verifyToken } from './jwt'

export type { UserRole, JWTPayload }
export {
  SECTION_ACCESS,
  ROLE_SECTIONS,
  ALLOWED_DATA_SECTIONS,
  isAllowedDataSection,
  canAccessSection,
  signToken,
  verifyToken,
}

export interface AdminUser {
  id: string
  name: string
  username: string
  passwordHash: string // format: "scrypt:salt:hash"
  role: UserRole
  active: boolean
  createdAt: string
}

export async function getUsers(): Promise<AdminUser[]> {
  const rows = await db.select().from(usersTable)
  return rows.map(r => ({
    id:           r.id,
    name:         r.name,
    username:     r.username,
    passwordHash: r.passwordHash,
    role:         r.role as UserRole,
    active:       r.isActive,
    createdAt:    r.createdAt?.toISOString() ?? new Date().toISOString(),
  }))
}

export async function saveUsers(users: AdminUser[]): Promise<void> {
  for (const u of users) {
    await db.insert(usersTable).values({
      id:           u.id,
      username:     u.username,
      passwordHash: u.passwordHash,
      name:         u.name,
      role:         u.role,
      isActive:     u.active,
    }).onConflictDoUpdate({
      target: usersTable.id,
      set: {
        username:     u.username,
        passwordHash: u.passwordHash,
        name:         u.name,
        role:         u.role,
        isActive:     u.active,
      },
    })
  }

  const ids = users.map(u => u.id)
  if (ids.length > 0) {
    const existing = await db.select({ id: usersTable.id }).from(usersTable)
    const toRemove = existing.filter(r => !ids.includes(r.id)).map(r => r.id)
    for (const id of toRemove) {
      await db.delete(usersTable).where(eq(usersTable.id, id))
    }
  } else {
    await db.delete(usersTable)
  }
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 64).toString('hex')
  return `scrypt:${salt}:${hash}`
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const parts = stored.split(':')
    if (parts.length !== 3 || parts[0] !== 'scrypt') return false
    const [, salt, hash] = parts
    const hashBuf = Buffer.from(hash, 'hex')
    const derived = scryptSync(password, salt, 64)
    return timingSafeEqual(hashBuf, derived)
  } catch {
    return false
  }
}
