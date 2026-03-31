import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/requireAuth'
import { getData, setData, initDb } from '@/lib/db'

/* Ensure table exists (no-op after first run) */
let dbReady = false
async function ensureDb() {
  if (!dbReady) { await initDb(); dbReady = true }
}

const ALLOWED_SECTIONS = [
  'tech', 'marketing', 'events', 'blog', 'careers',
  'crm_clients', 'crm_deals', 'crm_activities', 'crm_tasks',
  'finance_quotes', 'finance_contracts', 'finance_invoices',
  'social_posts', 'tasks', 'users',
  'hr_employees', 'hr_attendance', 'hr_leaves', 'hr_payroll', 'hr_performance',
  'hr_loans', 'hr_warnings', 'hr_documents', 'hr_onboarding',
  'finance_expenses', 'crm_email_templates',
  'audit_log', 'employee_requests',
  'finance_recurring_invoices',
  'leads', 'applications',
  'mkt_campaigns', 'mkt_calendar', 'mkt_brandkit', 'mkt_reports', 'mkt_competitors',
  'evt_timeline', 'evt_vendors', 'evt_guests', 'evt_attendees', 'evt_feedback', 'evt_sponsors', 'evt_agenda',
  'repos', 'repo_files', 'repo_issues', 'repo_commits',
  'notifications', 'workflows', 'tickets', 'rewards', 'signatures', 'okrs', 'calendar_events', 'whatsapp_logs', 'push_subscriptions',
]

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const section = searchParams.get('section') ?? ''

  if (!section || !ALLOWED_SECTIONS.includes(section)) {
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

  if (!section || !ALLOWED_SECTIONS.includes(section)) {
    return NextResponse.json({ error: 'Invalid section' }, { status: 400 })
  }

  const authResult = await requireAuth(section)
  if (authResult.error) return authResult.error
  const currentUser = authResult.user

  await ensureDb()
  const data = await req.json()
  await setData(section, data)

  // Append audit log entry
  if (section !== 'audit_log') {
    try {
      const auditLog = await getData('audit_log') as object[]
      const entry = {
        id: `aud_${Date.now()}`,
        timestamp: new Date().toISOString(),
        user: currentUser.name || currentUser.username,
        action: 'update',
        section,
        target: Array.isArray(data) ? `${data.length} سجل` : 'بيانات',
        details: `تعديل قسم: ${section}`,
      }
      const updated = [entry, ...auditLog].slice(0, 1000)
      await setData('audit_log', updated)
    } catch { /* Audit failure must not break the main response */ }
  }

  return NextResponse.json({ ok: true })
}
