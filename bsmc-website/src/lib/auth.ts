import { SignJWT, jwtVerify } from 'jose'
import { randomBytes, scryptSync, timingSafeEqual } from 'crypto'
import { db } from './db'
import { users as usersTable } from './schema'
import { eq } from 'drizzle-orm'

export type UserRole = 'superadmin' | 'admin' | 'manager' | 'employee'

export interface AdminUser {
  id: string
  name: string
  username: string
  passwordHash: string // format: "scrypt:salt:hash"
  role: UserRole
  active: boolean
  createdAt: string
}

export interface JWTPayload {
  id: string
  username: string
  name: string
  role: UserRole
}

// Sections each role can see in the nav
export const ROLE_SECTIONS: Record<UserRole, string[]> = {
  superadmin: ['users', 'content', 'inbox', 'crm', 'finance'],
  admin:      ['content', 'inbox', 'crm', 'finance'],
  manager:    ['inbox', 'crm', 'finance'],
  employee:   ['inbox'],
}

// Data section names → allowed roles
export const SECTION_ACCESS: Record<string, UserRole[]> = {
  tech:              ['superadmin', 'admin'],
  marketing:         ['superadmin', 'admin'],
  events:            ['superadmin', 'admin'],
  blog:              ['superadmin', 'admin'],
  careers:           ['superadmin', 'admin'],
  applications:      ['superadmin', 'admin', 'manager', 'employee'],
  leads:             ['superadmin', 'admin', 'manager', 'employee'],
  crm_clients:       ['superadmin', 'admin', 'manager'],
  crm_deals:         ['superadmin', 'admin', 'manager'],
  crm_activities:    ['superadmin', 'admin', 'manager'],
  crm_tasks:         ['superadmin', 'admin', 'manager'],
  finance_quotes:    ['superadmin', 'admin', 'manager'],
  finance_contracts: ['superadmin', 'admin', 'manager'],
  finance_invoices:  ['superadmin', 'admin', 'manager'],
  social_posts:      ['superadmin', 'admin'],
  hr_employees:      ['superadmin', 'admin', 'manager'],
  hr_attendance:     ['superadmin', 'admin', 'manager'],
  hr_leaves:         ['superadmin', 'admin', 'manager'],
  hr_payroll:        ['superadmin', 'admin'],
  hr_performance:    ['superadmin', 'admin', 'manager'],
}

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'bsmc-jwt-change-in-production-2026'
)

/* ── DB-backed user store ──────────────────────────────── */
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
  // Sync: upsert each user, delete any removed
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

  // Delete any users in DB that are no longer in the list
  const ids = users.map(u => u.id)
  if (ids.length > 0) {
    const existing = await db.select({ id: usersTable.id }).from(usersTable)
    const toRemove = existing.filter(r => !ids.includes(r.id)).map(r => r.id)
    for (const id of toRemove) {
      await db.delete(usersTable).where(eq(usersTable.id, id))
    }
  } else {
    // If empty list passed, remove all users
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
