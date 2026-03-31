import { requireAuth } from '@/lib/requireAuth'
import { NextResponse } from 'next/server'

export async function GET() {
  const auth = await requireAuth()
  if (auth.error) return auth.error
  return NextResponse.json({ user: auth.user })
}
