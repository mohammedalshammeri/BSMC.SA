import {
  pgTable,
  text,
  jsonb,
  timestamp,
  uuid,
  integer,
  boolean,
  numeric,
  pgEnum,
} from 'drizzle-orm/pg-core'

/* ═══════════════════════════════════════════════════════════
   ENUMS
════════════════════════════════════════════════════════════ */
export const visibilityEnum   = pgEnum('visibility',   ['private', 'internal', 'public'])
export const issueStateEnum   = pgEnum('issue_state',  ['open', 'closed'])
export const dealStageEnum    = pgEnum('deal_stage',   ['lead', 'qualified', 'proposal', 'negotiation', 'won', 'lost'])
export const leaveStatusEnum  = pgEnum('leave_status', ['pending', 'approved', 'rejected'])
export const invoiceStatusEnum = pgEnum('invoice_status', ['draft', 'sent', 'paid', 'overdue', 'cancelled'])
export const contractStatusEnum = pgEnum('contract_status', ['draft', 'active', 'completed', 'cancelled'])
export const campaignStatusEnum = pgEnum('campaign_status', ['draft', 'active', 'paused', 'completed'])

/* ═══════════════════════════════════════════════════════════
   CORE — Users
════════════════════════════════════════════════════════════ */
export const users = pgTable('users', {
  id:           uuid('id').primaryKey().defaultRandom(),
  username:     text('username').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name:         text('name').notNull(),
  role:         text('role').notNull().default('viewer'),
  isActive:     boolean('is_active').notNull().default(true),
  createdAt:    timestamp('created_at', { withTimezone: true }).defaultNow(),
})

/* ═══════════════════════════════════════════════════════════
   CRM
════════════════════════════════════════════════════════════ */
export const crmClients = pgTable('crm_clients', {
  id:          uuid('id').primaryKey().defaultRandom(),
  name:        text('name').notNull(),
  nameAr:      text('name_ar'),
  email:       text('email'),
  phone:       text('phone'),
  industry:    text('industry'),
  address:     text('address'),
  website:     text('website'),
  notes:       text('notes'),
  tags:        jsonb('tags').$type<string[]>().default([]),
  createdAt:   timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt:   timestamp('updated_at', { withTimezone: true }).defaultNow(),
})

export const crmDeals = pgTable('crm_deals', {
  id:          uuid('id').primaryKey().defaultRandom(),
  clientId:    uuid('client_id').references(() => crmClients.id),
  title:       text('title').notNull(),
  value:       numeric('value', { precision: 15, scale: 2 }).default('0'),
  stage:       dealStageEnum('stage').default('lead'),
  probability: integer('probability').default(0),
  closingDate: timestamp('closing_date', { withTimezone: true }),
  assignedTo:  text('assigned_to'),
  notes:       text('notes'),
  createdAt:   timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt:   timestamp('updated_at', { withTimezone: true }).defaultNow(),
})

/* ═══════════════════════════════════════════════════════════
   FINANCE
════════════════════════════════════════════════════════════ */
export const financeInvoices = pgTable('finance_invoices', {
  id:          uuid('id').primaryKey().defaultRandom(),
  number:      text('number').notNull(),
  clientId:    uuid('client_id').references(() => crmClients.id),
  clientName:  text('client_name').notNull(),
  amount:      numeric('amount', { precision: 15, scale: 2 }).default('0'),
  tax:         numeric('tax',    { precision: 15, scale: 2 }).default('0'),
  total:       numeric('total',  { precision: 15, scale: 2 }).default('0'),
  status:      invoiceStatusEnum('status').default('draft'),
  issueDate:   timestamp('issue_date',   { withTimezone: true }),
  dueDate:     timestamp('due_date',     { withTimezone: true }),
  paidDate:    timestamp('paid_date',    { withTimezone: true }),
  items:       jsonb('items').$type<object[]>().default([]),
  notes:       text('notes'),
  createdAt:   timestamp('created_at',   { withTimezone: true }).defaultNow(),
})

export const financeQuotes = pgTable('finance_quotes', {
  id:          uuid('id').primaryKey().defaultRandom(),
  number:      text('number').notNull(),
  clientName:  text('client_name').notNull(),
  amount:      numeric('amount', { precision: 15, scale: 2 }).default('0'),
  status:      text('status').default('draft'),
  validUntil:  timestamp('valid_until', { withTimezone: true }),
  items:       jsonb('items').$type<object[]>().default([]),
  createdAt:   timestamp('created_at',  { withTimezone: true }).defaultNow(),
})

export const financeContracts = pgTable('finance_contracts', {
  id:          uuid('id').primaryKey().defaultRandom(),
  clientName:  text('client_name').notNull(),
  title:       text('title').notNull(),
  value:       numeric('value', { precision: 15, scale: 2 }).default('0'),
  status:      contractStatusEnum('status').default('draft'),
  startDate:   timestamp('start_date', { withTimezone: true }),
  endDate:     timestamp('end_date',   { withTimezone: true }),
  content:     text('content'),
  createdAt:   timestamp('created_at', { withTimezone: true }).defaultNow(),
})

/* ═══════════════════════════════════════════════════════════
   HR
════════════════════════════════════════════════════════════ */
export const hrEmployees = pgTable('hr_employees', {
  id:           uuid('id').primaryKey().defaultRandom(),
  employeeId:   text('employee_id').unique(),
  name:         text('name').notNull(),
  nameAr:       text('name_ar'),
  email:        text('email'),
  phone:        text('phone'),
  department:   text('department'),
  position:     text('position'),
  salary:       numeric('salary', { precision: 15, scale: 2 }).default('0'),
  joinDate:     timestamp('join_date',  { withTimezone: true }),
  isActive:     boolean('is_active').default(true),
  createdAt:    timestamp('created_at', { withTimezone: true }).defaultNow(),
})

export const hrLeaves = pgTable('hr_leaves', {
  id:          uuid('id').primaryKey().defaultRandom(),
  employeeId:  uuid('employee_id').references(() => hrEmployees.id),
  type:        text('type').notNull(),
  startDate:   timestamp('start_date', { withTimezone: true }),
  endDate:     timestamp('end_date',   { withTimezone: true }),
  days:        integer('days').default(0),
  status:      leaveStatusEnum('status').default('pending'),
  reason:      text('reason'),
  createdAt:   timestamp('created_at', { withTimezone: true }).defaultNow(),
})

export const hrPayroll = pgTable('hr_payroll', {
  id:            uuid('id').primaryKey().defaultRandom(),
  employeeId:    uuid('employee_id').references(() => hrEmployees.id),
  month:         text('month').notNull(),
  basicSalary:   numeric('basic_salary',   { precision: 15, scale: 2 }).default('0'),
  allowances:    numeric('allowances',     { precision: 15, scale: 2 }).default('0'),
  deductions:    numeric('deductions',     { precision: 15, scale: 2 }).default('0'),
  netSalary:     numeric('net_salary',     { precision: 15, scale: 2 }).default('0'),
  isPaid:        boolean('is_paid').default(false),
  paidAt:        timestamp('paid_at', { withTimezone: true }),
  createdAt:     timestamp('created_at', { withTimezone: true }).defaultNow(),
})

/* ═══════════════════════════════════════════════════════════
   MARKETING
════════════════════════════════════════════════════════════ */
export const mktCampaigns = pgTable('mkt_campaigns', {
  id:          uuid('id').primaryKey().defaultRandom(),
  name:        text('name').notNull(),
  clientName:  text('client_name'),
  platform:    text('platform'),
  status:      campaignStatusEnum('status').default('draft'),
  budget:      numeric('budget', { precision: 15, scale: 2 }).default('0'),
  spent:       numeric('spent',  { precision: 15, scale: 2 }).default('0'),
  impressions: integer('impressions').default(0),
  clicks:      integer('clicks').default(0),
  conversions: integer('conversions').default(0),
  startDate:   timestamp('start_date', { withTimezone: true }),
  endDate:     timestamp('end_date',   { withTimezone: true }),
  createdAt:   timestamp('created_at', { withTimezone: true }).defaultNow(),
})

/* ═══════════════════════════════════════════════════════════
   EVENTS
════════════════════════════════════════════════════════════ */
export const events = pgTable('events', {
  id:          uuid('id').primaryKey().defaultRandom(),
  name:        text('name').notNull(),
  nameAr:      text('name_ar'),
  date:        timestamp('date',  { withTimezone: true }),
  endDate:     timestamp('end_date', { withTimezone: true }),
  location:    text('location'),
  description: text('description'),
  status:      text('status').default('upcoming'),
  capacity:    integer('capacity').default(0),
  createdAt:   timestamp('created_at', { withTimezone: true }).defaultNow(),
})

/* ═══════════════════════════════════════════════════════════
   REPOS
════════════════════════════════════════════════════════════ */
export const repos = pgTable('repos', {
  id:            uuid('id').primaryKey().defaultRandom(),
  name:          text('name').notNull(),
  description:   text('description'),
  language:      text('language').default('TypeScript'),
  visibility:    visibilityEnum('visibility').default('private'),
  topics:        jsonb('topics').$type<string[]>().default([]),
  defaultBranch: text('default_branch').default('main'),
  readme:        text('readme'),
  stars:         integer('stars').default(0),
  isArchived:    boolean('is_archived').default(false),
  createdAt:     timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt:     timestamp('updated_at', { withTimezone: true }).defaultNow(),
})

export const repoFiles = pgTable('repo_files', {
  id:            uuid('id').primaryKey().defaultRandom(),
  repoId:        uuid('repo_id').references(() => repos.id, { onDelete: 'cascade' }),
  path:          text('path').notNull(),
  type:          text('type').notNull().default('file'),
  content:       text('content').default(''),
  language:      text('language').default('text'),
  commitMessage: text('commit_message').default(''),
  updatedAt:     timestamp('updated_at', { withTimezone: true }).defaultNow(),
})

export const repoIssues = pgTable('repo_issues', {
  id:          uuid('id').primaryKey().defaultRandom(),
  repoId:      uuid('repo_id').references(() => repos.id, { onDelete: 'cascade' }),
  number:      integer('number').notNull(),
  title:       text('title').notNull(),
  body:        text('body'),
  state:       issueStateEnum('state').default('open'),
  labels:      jsonb('labels').$type<string[]>().default([]),
  assignee:    text('assignee'),
  createdAt:   timestamp('created_at', { withTimezone: true }).defaultNow(),
  closedAt:    timestamp('closed_at',  { withTimezone: true }),
})

export const repoCommits = pgTable('repo_commits', {
  id:           text('id').primaryKey(),
  repoId:       uuid('repo_id').references(() => repos.id, { onDelete: 'cascade' }),
  message:      text('message').notNull(),
  description:  text('description'),
  author:       text('author').notNull(),
  branch:       text('branch').default('main'),
  filesChanged: integer('files_changed').default(1),
  additions:    integer('additions').default(0),
  deletions:    integer('deletions').default(0),
  date:         timestamp('date', { withTimezone: true }).defaultNow(),
})

/* ═══════════════════════════════════════════════════════════
   CONTENT — Blog / Careers / Leads / Applications
════════════════════════════════════════════════════════════ */
export const blog = pgTable('blog', {
  id:          uuid('id').primaryKey().defaultRandom(),
  title:       text('title').notNull(),
  titleAr:     text('title_ar'),
  slug:        text('slug').unique(),
  content:     text('content'),
  contentAr:   text('content_ar'),
  coverImage:  text('cover_image'),
  tags:        jsonb('tags').$type<string[]>().default([]),
  published:   boolean('published').default(false),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  createdAt:   timestamp('created_at',   { withTimezone: true }).defaultNow(),
})

export const leads = pgTable('leads', {
  id:        uuid('id').primaryKey().defaultRandom(),
  name:      text('name').notNull(),
  email:     text('email'),
  phone:     text('phone'),
  company:   text('company'),
  service:   text('service'),
  message:   text('message'),
  source:    text('source'),
  status:    text('status').default('new'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
})

export const applications = pgTable('applications', {
  id:          uuid('id').primaryKey().defaultRandom(),
  jobTitle:    text('job_title'),
  name:        text('name').notNull(),
  email:       text('email'),
  phone:       text('phone'),
  cvUrl:       text('cv_url'),
  coverLetter: text('cover_letter'),
  status:      text('status').default('new'),
  createdAt:   timestamp('created_at', { withTimezone: true }).defaultNow(),
})

/* ═══════════════════════════════════════════════════════════
   SYSTEM — Audit Log / Tasks / Social Posts
════════════════════════════════════════════════════════════ */
export const auditLog = pgTable('audit_log', {
  id:        uuid('id').primaryKey().defaultRandom(),
  timestamp: timestamp('timestamp', { withTimezone: true }).defaultNow(),
  user:      text('user').notNull(),
  action:    text('action').notNull(),
  section:   text('section').notNull(),
  target:    text('target'),
  details:   text('details'),
})

export const tasks = pgTable('tasks', {
  id:          uuid('id').primaryKey().defaultRandom(),
  title:       text('title').notNull(),
  description: text('description'),
  status:      text('status').default('todo'),
  priority:    text('priority').default('medium'),
  assignedTo:  text('assigned_to'),
  dueDate:     timestamp('due_date', { withTimezone: true }),
  tags:        jsonb('tags').$type<string[]>().default([]),
  createdAt:   timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt:   timestamp('updated_at', { withTimezone: true }).defaultNow(),
})

/* ═══════════════════════════════════════════════════════════
   LEGACY JSONB — sections not yet migrated to typed tables
   (audit trail, social posts, notifications, etc.)
════════════════════════════════════════════════════════════ */
export const adminData = pgTable('admin_data', {
  section:   text('section').primaryKey(),
  payload:   jsonb('payload').notNull().default([]),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})
