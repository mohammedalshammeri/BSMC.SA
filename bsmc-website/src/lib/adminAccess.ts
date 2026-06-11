import { canAccessSection, type UserRole } from './permissions'

export type AdminRouteRule = {
  /** Primary data section checked against SECTION_ACCESS */
  section?: string
  /** User must have access to every listed section */
  sections?: string[]
  /** Explicit role allow-list (overrides section checks) */
  roles?: UserRole[]
  /** Any authenticated admin user */
  public?: boolean
}

type RouteEntry = {
  pattern: RegExp
  rule: AdminRouteRule
  label?: string
}

/** Navigation group → allowed roles (sidebar visibility) */
export const GROUP_ACCESS: Record<string, UserRole[]> = {
  main:         ['superadmin', 'admin', 'manager', 'employee'],
  quick_access: ['superadmin', 'admin', 'manager', 'employee'],
  content:      ['superadmin', 'admin'],
  inbox:        ['superadmin', 'admin', 'manager', 'employee'],
  crm:          ['superadmin', 'admin', 'manager'],
  social:       ['superadmin', 'admin'],
  mkt_tools:    ['superadmin', 'admin', 'manager'],
  evt_tools:    ['superadmin', 'admin', 'manager'],
  repos:        ['superadmin', 'admin', 'manager'],
  tasks:        ['superadmin', 'admin', 'manager', 'employee'],
  hr:           ['superadmin', 'admin', 'manager'],
  analytics:    ['superadmin', 'admin', 'manager'],
  finance:      ['superadmin', 'admin', 'manager'],
  engagement:   ['superadmin', 'admin', 'manager'],
  users:        ['superadmin', 'admin'],
}

const ADMIN_ROUTE_RULES: RouteEntry[] = [
  // System — match API restrictions
  { pattern: /^\/admin\/users$/, rule: { roles: ['superadmin'] }, label: 'المستخدمون' },
  { pattern: /^\/admin\/backup$/, rule: { roles: ['superadmin', 'admin'] }, label: 'النسخ الاحتياطي' },
  { pattern: /^\/admin\/audit$/, rule: { section: 'audit_log' }, label: 'سجل النشاط' },

  // Dashboards — any authenticated user
  { pattern: /^\/admin$/, rule: { public: true }, label: 'لوحة التحكم' },
  { pattern: /^\/admin\/my-dashboard$/, rule: { public: true }, label: 'لوحتي' },

  // Quick access
  { pattern: /^\/admin\/notifications$/, rule: { section: 'notifications' }, label: 'الإشعارات' },
  { pattern: /^\/admin\/calendar$/, rule: { section: 'calendar_events' }, label: 'التقويم' },

  // Content
  { pattern: /^\/admin\/tech$/, rule: { section: 'tech' }, label: 'التقنية' },
  { pattern: /^\/admin\/marketing\/campaigns$/, rule: { section: 'mkt_campaigns' }, label: 'الحملات' },
  { pattern: /^\/admin\/marketing\/calendar$/, rule: { section: 'mkt_calendar' }, label: 'تقويم المحتوى' },
  { pattern: /^\/admin\/marketing\/brandkit$/, rule: { section: 'mkt_brandkit' }, label: 'الهوية البصرية' },
  { pattern: /^\/admin\/marketing\/reports$/, rule: { section: 'mkt_reports' }, label: 'تقارير العملاء' },
  { pattern: /^\/admin\/marketing\/competitors$/, rule: { section: 'mkt_competitors' }, label: 'المنافسون' },
  { pattern: /^\/admin\/marketing$/, rule: { section: 'marketing' }, label: 'التسويق' },
  { pattern: /^\/admin\/events\/timeline$/, rule: { section: 'evt_timeline' }, label: 'مخطط الفعالية' },
  { pattern: /^\/admin\/events\/vendors$/, rule: { section: 'evt_vendors' }, label: 'الموردون' },
  { pattern: /^\/admin\/events\/guests$/, rule: { section: 'evt_guests' }, label: 'الضيوف' },
  { pattern: /^\/admin\/events\/attendees$/, rule: { section: 'evt_attendees' }, label: 'الحضور' },
  { pattern: /^\/admin\/events\/sponsors$/, rule: { section: 'evt_sponsors' }, label: 'الرعاة' },
  { pattern: /^\/admin\/events\/agenda$/, rule: { section: 'evt_agenda' }, label: 'جدول الفعالية' },
  { pattern: /^\/admin\/events\/feedback$/, rule: { section: 'evt_feedback' }, label: 'تحليلات الفعالية' },
  { pattern: /^\/admin\/events$/, rule: { section: 'events' }, label: 'الفعاليات' },
  { pattern: /^\/admin\/blog$/, rule: { section: 'blog' }, label: 'المدونة' },
  { pattern: /^\/admin\/careers$/, rule: { section: 'careers' }, label: 'الوظائف' },

  // Inbox
  { pattern: /^\/admin\/applications$/, rule: { section: 'applications' }, label: 'طلبات التوظيف' },
  { pattern: /^\/admin\/leads$/, rule: { section: 'leads' }, label: 'عملاء محتملون' },

  // CRM
  { pattern: /^\/admin\/crm\/clients$/, rule: { section: 'crm_clients' }, label: 'العملاء' },
  { pattern: /^\/admin\/crm\/email-templates$/, rule: { section: 'crm_email_templates' }, label: 'قوالب البريد' },
  { pattern: /^\/admin\/crm$/, rule: { section: 'crm_deals' }, label: 'خط الصفقات' },

  // Social & engagement
  { pattern: /^\/admin\/social$/, rule: { section: 'social_posts' }, label: 'السوشال' },
  { pattern: /^\/admin\/rewards$/, rule: { section: 'rewards' }, label: 'المكافآت' },
  { pattern: /^\/admin\/whatsapp$/, rule: { section: 'whatsapp_logs' }, label: 'واتساب' },
  { pattern: /^\/admin\/signatures$/, rule: { section: 'signatures' }, label: 'التوقيع' },

  // Repos (dynamic id segments)
  { pattern: /^\/admin\/repos\/[^/]+\/files$/, rule: { section: 'repo_files' }, label: 'ملفات المستودع' },
  { pattern: /^\/admin\/repos\/[^/]+\/issues$/, rule: { section: 'repo_issues' }, label: 'Issues' },
  { pattern: /^\/admin\/repos\/[^/]+\/commits$/, rule: { section: 'repo_commits' }, label: 'Commits' },
  { pattern: /^\/admin\/repos\/[^/]+$/, rule: { section: 'repos' }, label: 'المستودع' },
  { pattern: /^\/admin\/repos$/, rule: { section: 'repos' }, label: 'المستودعات' },

  // Tasks & operations
  { pattern: /^\/admin\/tasks$/, rule: { section: 'tasks' }, label: 'المهام' },
  { pattern: /^\/admin\/tickets$/, rule: { section: 'tickets' }, label: 'التذاكر' },
  { pattern: /^\/admin\/workflows$/, rule: { section: 'workflows' }, label: 'سير العمل' },
  { pattern: /^\/admin\/okrs$/, rule: { section: 'okrs' }, label: 'OKRs' },

  // HR
  { pattern: /^\/admin\/hr\/employees\/[^/]+$/, rule: { section: 'hr_employees' }, label: 'ملف الموظف' },
  { pattern: /^\/admin\/hr\/employees$/, rule: { section: 'hr_employees' }, label: 'الموظفون' },
  { pattern: /^\/admin\/hr\/org-chart$/, rule: { section: 'hr_employees' }, label: 'الهيكل التنظيمي' },
  { pattern: /^\/admin\/hr\/attendance$/, rule: { section: 'hr_attendance' }, label: 'الحضور' },
  { pattern: /^\/admin\/hr\/leaves$/, rule: { section: 'hr_leaves' }, label: 'الإجازات' },
  { pattern: /^\/admin\/hr\/payroll$/, rule: { section: 'hr_payroll' }, label: 'الرواتب' },
  { pattern: /^\/admin\/hr\/performance$/, rule: { section: 'hr_performance' }, label: 'تقييم الأداء' },
  { pattern: /^\/admin\/hr\/loans$/, rule: { section: 'hr_loans' }, label: 'السلف' },
  { pattern: /^\/admin\/hr\/warnings$/, rule: { section: 'hr_warnings' }, label: 'الإنذارات' },
  { pattern: /^\/admin\/hr\/documents$/, rule: { section: 'hr_documents' }, label: 'الوثائق' },
  { pattern: /^\/admin\/hr\/onboarding$/, rule: { section: 'hr_onboarding' }, label: 'استقبال جدد' },
  { pattern: /^\/admin\/hr\/analytics$/, rule: { section: 'hr_employees' }, label: 'إحصائيات HR' },
  { pattern: /^\/admin\/hr\/requests$/, rule: { section: 'employee_requests' }, label: 'طلبات الموظفين' },
  { pattern: /^\/admin\/hr$/, rule: { section: 'hr_employees' }, label: 'لوحة HR' },

  // Analytics & reports
  { pattern: /^\/admin\/analytics\/kpi$/, rule: { roles: ['superadmin', 'admin', 'manager'] }, label: 'مؤشرات الأداء' },
  { pattern: /^\/admin\/analytics$/, rule: { roles: ['superadmin', 'admin', 'manager'] }, label: 'التحليلات' },
  { pattern: /^\/admin\/reports\/generator$/, rule: { roles: ['superadmin', 'admin', 'manager'] }, label: 'مولّد التقارير' },
  { pattern: /^\/admin\/reports$/, rule: { roles: ['superadmin', 'admin', 'manager'] }, label: 'التقارير' },

  // Finance
  { pattern: /^\/admin\/finance\/quotes$/, rule: { section: 'finance_quotes' }, label: 'عروض الأسعار' },
  { pattern: /^\/admin\/finance\/contracts$/, rule: { section: 'finance_contracts' }, label: 'العقود' },
  { pattern: /^\/admin\/finance\/invoices$/, rule: { section: 'finance_invoices' }, label: 'الفواتير' },
  { pattern: /^\/admin\/finance\/expenses$/, rule: { section: 'finance_expenses' }, label: 'المصروفات' },
  { pattern: /^\/admin\/finance\/recurring$/, rule: { section: 'finance_recurring_invoices' }, label: 'الفواتير المتكررة' },
  { pattern: /^\/admin\/finance\/reports$/, rule: { section: 'finance_invoices' }, label: 'التقارير المالية' },
]

export { canAccessSection } from './permissions'

export function canAccessGroup(role: UserRole, group: string): boolean {
  const allowed = GROUP_ACCESS[group]
  if (!allowed) return false
  return allowed.includes(role)
}

function normalizeAdminPath(pathname: string): string {
  const base = pathname.split('?')[0].replace(/\/+$/, '')
  return base || '/admin'
}

function matchesRule(path: string, entry: RouteEntry): boolean {
  return entry.pattern.test(path)
}

export function resolveAdminRoute(pathname: string): RouteEntry | null {
  const path = normalizeAdminPath(pathname)
  for (const entry of ADMIN_ROUTE_RULES) {
    if (matchesRule(path, entry)) return entry
  }
  return null
}

export type AdminRouteAccess = {
  allowed: boolean
  section?: string
  label?: string
  reason?: 'unknown_route' | 'forbidden'
}

function evaluateRule(rule: AdminRouteRule, role: UserRole): boolean {
  if (rule.public) return true
  if (rule.roles) return rule.roles.includes(role)
  if (rule.sections) {
    return rule.sections.every(section => canAccessSection(role, section))
  }
  if (rule.section) return canAccessSection(role, rule.section)
  return false
}

/** Check whether a role may open an admin page path */
export function checkAdminRouteAccess(pathname: string, role: UserRole): AdminRouteAccess {
  const entry = resolveAdminRoute(pathname)
  if (!entry) {
    return { allowed: false, reason: 'unknown_route' }
  }

  const allowed = evaluateRule(entry.rule, role)
  return {
    allowed,
    section: entry.rule.section ?? entry.rule.sections?.[0],
    label: entry.label,
    reason: allowed ? undefined : 'forbidden',
  }
}
