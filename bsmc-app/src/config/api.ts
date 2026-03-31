// API Configuration — change this to your production URL
export const API_BASE = __DEV__
  ? 'http://192.168.1.100:3000'  // Dev: your local network IP
  : 'https://bsmc.sa'            // Prod: your domain

export const ENDPOINTS = {
  // Auth
  login: '/api/admin/auth/login',
  me: '/api/admin/auth/me',
  logout: '/api/admin/auth/logout',

  // Data (generic CRUD)
  data: '/api/admin/data',

  // Users
  users: '/api/admin/users',

  // HR
  employee: (id: string) => `/api/admin/hr/employees/${id}`,
  employeeHistory: (id: string) => `/api/admin/hr/employees/${id}/history`,
  employeeAvatar: (id: string) => `/api/admin/hr/employees/${id}/avatar`,

  // Finance
  checkRecurring: '/api/admin/finance/check-recurring',
  dealToInvoice: '/api/admin/crm/deal-to-invoice',

  // Notifications
  notifications: '/api/admin/notifications',
  notificationsAuto: '/api/admin/notifications/auto',
  notificationsPush: '/api/admin/notifications/push',

  // Upload
  upload: '/api/admin/upload',

  // Reports
  reportsSchedule: '/api/admin/reports/schedule',

  // Email
  emailSend: '/api/admin/email/send',

  // Expiry check
  expiryCheck: '/api/admin/expiry-check',

  // Chat (عواطف)
  chat: '/api/chat',
} as const
