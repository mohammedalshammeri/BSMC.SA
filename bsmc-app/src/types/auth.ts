export type UserRole = 'superadmin' | 'admin' | 'manager' | 'employee'

export interface User {
  id: string
  username: string
  name: string
  role: UserRole
}

export interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean
}

// Section access: which roles can access which sections
export const SECTION_ACCESS: Record<string, UserRole[]> = {
  // Content
  tech: ['superadmin', 'admin'],
  marketing: ['superadmin', 'admin'],
  events: ['superadmin', 'admin'],
  blog: ['superadmin', 'admin'],
  careers: ['superadmin', 'admin'],

  // Inbox
  applications: ['superadmin', 'admin', 'manager', 'employee'],
  leads: ['superadmin', 'admin', 'manager', 'employee'],

  // CRM
  crm_clients: ['superadmin', 'admin', 'manager'],
  crm_deals: ['superadmin', 'admin', 'manager'],
  crm_activities: ['superadmin', 'admin', 'manager'],
  crm_email_templates: ['superadmin', 'admin', 'manager'],
  crm_tasks: ['superadmin', 'admin', 'manager'],

  // HR
  hr_employees: ['superadmin', 'admin', 'manager'],
  hr_attendance: ['superadmin', 'admin', 'manager'],
  hr_leaves: ['superadmin', 'admin', 'manager'],
  hr_payroll: ['superadmin', 'admin'],
  hr_performance: ['superadmin', 'admin', 'manager'],
  hr_loans: ['superadmin', 'admin', 'manager'],
  hr_warnings: ['superadmin', 'admin', 'manager'],
  hr_documents: ['superadmin', 'admin', 'manager'],
  hr_onboarding: ['superadmin', 'admin', 'manager'],

  // Finance
  finance_quotes: ['superadmin', 'admin', 'manager'],
  finance_contracts: ['superadmin', 'admin', 'manager'],
  finance_invoices: ['superadmin', 'admin', 'manager'],
  finance_expenses: ['superadmin', 'admin', 'manager'],
  finance_recurring_invoices: ['superadmin', 'admin', 'manager'],

  // Tasks & Workflows
  tasks: ['superadmin', 'admin', 'manager', 'employee'],
  notifications: ['superadmin', 'admin', 'manager', 'employee'],

  // System
  users: ['superadmin'],
  audit_log: ['superadmin', 'admin'],

  // Social & Marketing tools
  social_posts: ['superadmin', 'admin'],
  mkt_campaigns: ['superadmin', 'admin'],
  mkt_calendar: ['superadmin', 'admin'],
  mkt_brandkit: ['superadmin', 'admin'],
  mkt_competitors: ['superadmin', 'admin'],
  mkt_reports: ['superadmin', 'admin'],

  // Repos
  repos: ['superadmin', 'admin'],
}

export function canAccess(role: UserRole, section: string): boolean {
  const allowed = SECTION_ACCESS[section]
  if (!allowed) return true // No restriction → allow
  return allowed.includes(role)
}

// Navigation group access
export const GROUP_ACCESS: Record<string, UserRole[]> = {
  main: ['superadmin', 'admin', 'manager', 'employee'],
  quick_access: ['superadmin', 'admin', 'manager', 'employee'],
  users: ['superadmin', 'admin'],
  content: ['superadmin', 'admin'],
  inbox: ['superadmin', 'admin', 'manager', 'employee'],
  crm: ['superadmin', 'admin', 'manager'],
  hr: ['superadmin', 'admin', 'manager'],
  finance: ['superadmin', 'admin', 'manager'],
  analytics: ['superadmin', 'admin', 'manager'],
  social: ['superadmin', 'admin'],
  tasks: ['superadmin', 'admin', 'manager', 'employee'],
}

export function canAccessGroup(role: UserRole, group: string): boolean {
  const allowed = GROUP_ACCESS[group]
  if (!allowed) return true
  return allowed.includes(role)
}
