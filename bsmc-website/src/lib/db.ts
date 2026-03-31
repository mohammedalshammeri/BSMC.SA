import { neon }    from '@neondatabase/serverless'
import { drizzle }  from 'drizzle-orm/neon-http'
import { eq }       from 'drizzle-orm'
import * as schema  from './schema'
import { adminData } from './schema'

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set')
}

const sql = neon(process.env.DATABASE_URL)

/** Drizzle db instance — use this for all typed queries */
export const db = drizzle(sql, { schema })

// ── Legacy-compatible helpers used by route.ts ──────────────────────────────

export async function getData(section: string): Promise<unknown[]> {
  const rows = await db
    .select({ payload: adminData.payload })
    .from(adminData)
    .where(eq(adminData.section, section))
  return rows.length === 0 ? [] : (rows[0].payload as unknown[])
}

export async function setData(section: string, payload: unknown[]): Promise<void> {
  await db
    .insert(adminData)
    .values({ section, payload, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: adminData.section,
      set:    { payload, updatedAt: new Date() },
    })
}

/** No-op kept for backward-compat: schema is managed by drizzle-kit push */
export async function initDb() { /* managed by drizzle-kit */ }

