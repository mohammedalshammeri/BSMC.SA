export type UserRole = 'superadmin' | 'admin' | 'manager' | 'employee'

export const ROLE_SECTIONS: Record<UserRole, string[]> = {
  superadmin: ['users', 'content', 'inbox', 'crm', 'finance'],
  admin:      ['content', 'inbox', 'crm', 'finance'],
  manager:    ['inbox', 'crm', 'finance'],
  employee:   ['inbox'],
}

const ADMINS: UserRole[] = ['superadmin', 'admin']
const MANAGERS: UserRole[] = ['superadmin', 'admin', 'manager']
const EVERYONE: UserRole[] = ['superadmin', 'admin', 'manager', 'employee']

/** Data section names → allowed roles (single source of truth for API + UI) */
export const SECTION_ACCESS: Record<string, UserRole[]> = {
  tech:      ADMINS,
  marketing: ADMINS,
  events:    ADMINS,
  blog:      ADMINS,
  careers:   ADMINS,

  applications: EVERYONE,
  leads:        EVERYONE,

  crm_clients:         MANAGERS,
  crm_deals:           MANAGERS,
  crm_activities:      MANAGERS,
  crm_tasks:           MANAGERS,
  crm_email_templates: MANAGERS,

  finance_quotes:             MANAGERS,
  finance_contracts:          MANAGERS,
  finance_invoices:           MANAGERS,
  finance_expenses:           MANAGERS,
  finance_recurring_invoices: MANAGERS,

  hr_employees:   MANAGERS,
  hr_attendance:  MANAGERS,
  hr_leaves:      MANAGERS,
  hr_payroll:     MANAGERS,
  hr_performance: MANAGERS,
  hr_loans:       MANAGERS,
  hr_warnings:    MANAGERS,
  hr_documents:   MANAGERS,
  hr_onboarding:  MANAGERS,

  mkt_campaigns:   MANAGERS,
  mkt_calendar:    MANAGERS,
  mkt_brandkit:    MANAGERS,
  mkt_reports:     MANAGERS,
  mkt_competitors: MANAGERS,

  evt_timeline:  MANAGERS,
  evt_vendors:   MANAGERS,
  evt_guests:    MANAGERS,
  evt_attendees: MANAGERS,
  evt_feedback:  MANAGERS,
  evt_sponsors:  MANAGERS,
  evt_agenda:    MANAGERS,

  social_posts:     ADMINS,
  tasks:            EVERYONE,
  users:            EVERYONE,
  tickets:          EVERYONE,
  workflows:        EVERYONE,
  okrs:             EVERYONE,
  calendar_events:  EVERYONE,
  appointments:     EVERYONE,
  company_news:     EVERYONE,
  notifications:    EVERYONE,
  report_schedules: MANAGERS,
  leads_capture:    MANAGERS,
  whatsapp_logs:    MANAGERS,
  rewards:          MANAGERS,
  signatures:       MANAGERS,

  employee_requests: MANAGERS,

  repos:       MANAGERS,
  repo_files:  MANAGERS,
  repo_issues: MANAGERS,
  repo_commits: MANAGERS,

  audit_log:          ADMINS,
  push_subscriptions: EVERYONE,
}

export const ALLOWED_DATA_SECTIONS = Object.keys(SECTION_ACCESS)

export function isAllowedDataSection(section: string): boolean {
  return Object.prototype.hasOwnProperty.call(SECTION_ACCESS, section)
}

export function canAccessSection(role: UserRole, section: string): boolean {
  const allowed = SECTION_ACCESS[section]
  if (!allowed) return false
  return allowed.includes(role)
}
