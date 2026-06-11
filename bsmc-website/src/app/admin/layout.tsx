'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { AdminContext } from './context'
import type { JWTPayload } from './context'
import {
  canAccessGroup,
  canAccessSection,
  checkAdminRouteAccess,
} from '@/lib/adminAccess'
import AccessDenied from '@/components/admin/AccessDenied'

/* ══ SVG Icon ══════════════════════════════════════════════ */
function Icon({ d, size = 16, className }: { d: string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}
      stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}

/* ══ Icon Paths ════════════════════════════════════════════ */
const IC = {
  home:      'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z',
  code:      'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
  bullhorn:  'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z',
  calendar:  'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
  edit:      'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
  briefcase: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  inbox:     'M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4',
  users:     'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
  pipeline:  'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  person:    'M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  doc:       'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  contract:  'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
  invoice:   'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
  globe:     'M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9',
  logout:    'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1',
  chLeft:    'M15 19l-7-7 7-7',
  chRight:   'M9 5l7 7-7 7',
  menu:      'M4 6h16M4 12h16M4 18h16',
  share:     'M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z',
  chart:     'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  bell:      'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9',
  tasks:     'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01',
  report:    'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  search:    'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z',
  idcard:    'M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c-2.33 0-7 1.17-7 3.5V19h14v-1.5c0-2.33-4.67-3.5-7-3.5z',
  clock:     'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
  money:     'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  star:      'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z',
  palm:      'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  warning:    'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
  folder:     'M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z',
  email:      'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  backup:     'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4',
  expenses:   'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
  audit:      'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01',
  target:     'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
  tag:        'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z',
  palette:    'M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01',
  competitor: 'M13 10V3L4 14h7v7l9-11h-7z',
  map:        'M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7',
  truck:      'M9 17a2 2 0 11-4 0 2 2 0 014 0zm10 0a2 2 0 11-4 0 2 2 0 014 0zM1 1h4l2.68 13.39a2 2 0 001.98 1.61h9.72a2 2 0 001.98-1.61L23 6H6',
  mic:        'M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z',
  qr:         'M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 4h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z',
  trophy:     'M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z',
  handshake:  'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0',
  listcheck:  'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
  gitbranch:  'M6 3v12m0 0a3 3 0 100 6 3 3 0 000-6zm0-12a3 3 0 100-6 3 3 0 000 6zm12 6a3 3 0 100 6 3 3 0 000-6zm0 0V9a3 3 0 00-3-3h-3',
  gitcommit:  'M16 12a4 4 0 01-8 0 4 4 0 018 0zM1.05 12H7m10 0h5.95',
  filetext:   'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8',
  codesquare: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
}

/* ══ Nav Config ════════════════════════════════════════════ */
const NAV_GROUPS = [
  {
    id: 'main', label: null,
    items: [
      { href: '/admin',              label: 'لوحة التحكم', icon: IC.home, exact: true },
      { href: '/admin/my-dashboard', label: 'لوحتي',       icon: IC.person },
    ],
  },
  {
    id: 'quick_access', label: 'الوصول السريع',
    items: [
      { href: '/admin/notifications', label: 'الإشعارات', icon: IC.bell     },
      { href: '/admin/calendar',      label: 'التقويم',   icon: IC.calendar },
    ],
  },
  {
    id: 'content', label: 'إدارة المحتوى',
    items: [
      { href: '/admin/tech',      label: 'التقنية',    icon: IC.code      },
      { href: '/admin/marketing', label: 'التسويق',   icon: IC.bullhorn  },
      { href: '/admin/events',    label: 'الفعاليات', icon: IC.calendar  },
      { href: '/admin/blog',      label: 'المدونة',   icon: IC.edit      },
      { href: '/admin/careers',   label: 'الوظائف',   icon: IC.briefcase },
    ],
  },
  {
    id: 'inbox', label: 'صندوق الوارد',
    items: [
      { href: '/admin/applications', label: 'طلبات التوظيف',    icon: IC.inbox },
      { href: '/admin/leads',        label: 'عملاء محتملون',    icon: IC.users },
    ],
  },
  {
    id: 'crm', label: 'CRM — إدارة العملاء',
    items: [
      { href: '/admin/crm',                  label: 'خط الصفقات',     icon: IC.pipeline },
      { href: '/admin/crm/clients',            label: 'العملاء',        icon: IC.person   },
      { href: '/admin/crm/email-templates',    label: 'قوالب البريد',   icon: IC.email    },
    ],
  },
  {
    id: 'social', label: 'التواصل الاجتماعي',
    items: [
      { href: '/admin/social', label: 'جدولة المحتوى', icon: IC.share },
    ],
  },
  {
    id: 'mkt_tools', label: 'أدوات التسويق',
    items: [
      { href: '/admin/marketing/campaigns',   label: 'الحملات التسويقية',    icon: IC.target     },
      { href: '/admin/marketing/calendar',    label: 'تقويم المحتوى',         icon: IC.calendar   },
      { href: '/admin/marketing/brandkit',    label: 'الهوية البصرية',        icon: IC.palette    },
      { href: '/admin/marketing/reports',     label: 'تقارير العملاء',        icon: IC.report     },
      { href: '/admin/marketing/competitors', label: 'تحليل المنافسين',       icon: IC.competitor },
    ],
  },
  {
    id: 'evt_tools', label: 'أدوات الفعاليات',
    items: [
      { href: '/admin/events/timeline',   label: 'مخطط الفعالية',          icon: IC.map        },
      { href: '/admin/events/vendors',    label: 'الموردون والمتعاقدون',   icon: IC.truck      },
      { href: '/admin/events/guests',     label: 'الضيوف والمتحدثون',      icon: IC.mic        },
      { href: '/admin/events/attendees',  label: 'التسجيل والحضور QR',     icon: IC.qr         },
      { href: '/admin/events/sponsors',   label: 'الرعاة',                  icon: IC.handshake  },
      { href: '/admin/events/agenda',     label: 'جدول الفعالية',           icon: IC.listcheck  },
      { href: '/admin/events/feedback',   label: 'تحليلات ما بعد الفعالية', icon: IC.trophy     },
    ],
  },
  {
    id: 'repos', label: 'مستودعات الكود',
    items: [
      { href: '/admin/repos', label: 'المستودعات', icon: IC.codesquare },
    ],
  },
  {
    id: 'tasks', label: 'المهام والعمليات',
    items: [
      { href: '/admin/tasks',     label: 'لوحة المهام',     icon: IC.tasks     },
      { href: '/admin/tickets',   label: 'التذاكر الداخلية', icon: IC.inbox     },
      { href: '/admin/workflows', label: 'محرك العمليات',   icon: IC.gitbranch },
      { href: '/admin/okrs',      label: 'الأهداف OKRs',    icon: IC.target    },
    ],
  },
  {
    id: 'hr', label: 'الموارد البشرية',
    items: [
      { href: '/admin/hr',             label: 'لوحة HR',        icon: IC.users,   exact: true },
      { href: '/admin/hr/employees',   label: 'الموظفون',       icon: IC.idcard   },
      { href: '/admin/hr/org-chart',   label: 'الهيكل التنظيمي', icon: IC.users  },
      { href: '/admin/hr/attendance',  label: 'الحضور والغياب', icon: IC.clock    },
      { href: '/admin/hr/leaves',      label: 'الإجازات',       icon: IC.palm     },
      { href: '/admin/hr/payroll',     label: 'الرواتب',        icon: IC.money    },
      { href: '/admin/hr/performance', label: 'تقييم الأداء',   icon: IC.star     },
      { href: '/admin/hr/loans',       label: 'السلف والقروض',   icon: IC.money    },
      { href: '/admin/hr/warnings',    label: 'الإنذارات',       icon: IC.warning  },
      { href: '/admin/hr/documents',   label: 'وثائق الموظفين',  icon: IC.folder   },
      { href: '/admin/hr/onboarding',  label: 'استقبال جدد',     icon: IC.tasks    },
      { href: '/admin/hr/analytics',   label: 'إحصائيات HR',     icon: IC.chart    },
      { href: '/admin/hr/requests',    label: 'طلبات الموظفين',  icon: IC.bell     },
    ],
  },
  {
    id: 'analytics', label: 'التحليلات والتقارير',
    items: [
      { href: '/admin/analytics',         label: 'لوحة التحليلات',  icon: IC.chart    },
      { href: '/admin/analytics/kpi',     label: 'مؤشرات الأداء',   icon: IC.pipeline },
      { href: '/admin/reports',           label: 'التقارير الشهرية', icon: IC.report   },
      { href: '/admin/reports/generator', label: 'مولّد التقارير',   icon: IC.doc      },
    ],
  },
  {
    id: 'finance', label: 'المستندات المالية',
    items: [
      { href: '/admin/finance/quotes',     label: 'عروض الأسعار',   icon: IC.doc      },
      { href: '/admin/finance/contracts',   label: 'العقود',          icon: IC.contract },
      { href: '/admin/finance/invoices',    label: 'الفواتير',        icon: IC.invoice  },
      { href: '/admin/finance/expenses',    label: 'المصروفات',       icon: IC.expenses },
      { href: '/admin/finance/reports',     label: 'التقارير المالية', icon: IC.report   },      { href: '/admin/finance/recurring',   label: 'الفواتير المتكررة', icon: IC.bell     },    ],
  },
  {
    id: 'engagement', label: 'المكافآت والأدوات',
    items: [
      { href: '/admin/rewards',    label: 'المكافآت والنقاط',    icon: IC.trophy },
      { href: '/admin/whatsapp',   label: 'تكامل واتساب',       icon: IC.share  },
      { href: '/admin/signatures', label: 'التوقيع الإلكتروني', icon: IC.edit   },
    ],
  },
  {
    id: 'users', label: 'إدارة النظام',
    items: [
      { href: '/admin/users',  label: 'المستخدمون والصلاحيات', icon: IC.users  },
      { href: '/admin/audit',  label: 'سجل النشاط',             icon: IC.audit  },
      { href: '/admin/backup', label: 'النسخ الاحتياطي',        icon: IC.backup },
    ],
  },
]

const ROLE_LABELS: Record<string, { ar: string; color: string }> = {
  superadmin: { ar: 'مدير عام',  color: '#A78BFA' },
  admin:      { ar: 'مشرف',      color: '#63A59F' },
  manager:    { ar: 'مدير',      color: '#60A5FA' },
  employee:   { ar: 'موظف',      color: '#FB923C' },
}

function canSeeGroup(role: string, groupId: string): boolean {
  return canAccessGroup(role as JWTPayload['role'], groupId)
}

/* ══ Login Screen ═══════════════════════════════════════════ */
function LoginScreen({ onLogin }: { onLogin: (u: JWTPayload) => void }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json()
      if (res.ok) {
        onLogin(data.user)
      } else {
        setError(data.error || 'خطأ في تسجيل الدخول')
      }
    } catch {
      setError('تعذّر الاتصال بالخادم')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0B0B14] flex items-center justify-center px-4 relative overflow-hidden" dir="rtl">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#63A59F]/6 rounded-full blur-[120px]" />
      </div>
      <div className="w-full max-w-xs relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex w-16 h-16 rounded-2xl bg-[#63A59F]/12 border border-[#63A59F]/20 items-center justify-center mb-5">
            <svg viewBox="0 0 32 32" fill="none" className="w-8 h-8">
              <rect x="2" y="2" width="12" height="12" rx="2.5" fill="#63A59F"/>
              <rect x="18" y="2" width="12" height="12" rx="2.5" fill="#63A59F" opacity="0.5"/>
              <rect x="2" y="18" width="12" height="12" rx="2.5" fill="#63A59F" opacity="0.5"/>
              <rect x="18" y="18" width="12" height="12" rx="2.5" fill="#63A59F" opacity="0.2"/>
            </svg>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">BSMC Admin</h1>
          <p className="text-white/25 text-[10px] font-mono tracking-[0.25em] mt-1 uppercase">Business Solutions Marketing</p>
        </div>

        <div className="bg-[#181825] border border-white/10 rounded-2xl p-6 shadow-2xl">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-white/50 text-[11px] font-mono uppercase tracking-wider mb-2">اسم المستخدم</label>
              <input
                type="text" value={username} onChange={e => setUsername(e.target.value)}
                placeholder="admin" autoFocus autoComplete="username"
                className={cn(
                  'w-full bg-white/[0.06] border rounded-xl px-4 py-3 text-white outline-none transition-all text-right placeholder-white/20',
                  error ? 'border-red-500/40 bg-red-500/5' : 'border-white/10 focus:border-[#63A59F]/50 focus:bg-white/[0.09]'
                )}
              />
            </div>
            <div>
              <label className="block text-white/50 text-[11px] font-mono uppercase tracking-wider mb-2">كلمة المرور</label>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" autoComplete="current-password"
                className={cn(
                  'w-full bg-white/[0.06] border rounded-xl px-4 py-3 text-white outline-none transition-all text-right font-mono tracking-widest placeholder-white/20',
                  error ? 'border-red-500/40 bg-red-500/5' : 'border-white/10 focus:border-[#63A59F]/50 focus:bg-white/[0.09]'
                )}
              />
            </div>
            {error && (
              <p className="text-red-400 text-sm bg-red-500/8 border border-red-500/15 rounded-lg px-3 py-2 flex items-center gap-2">
                <span>⚠</span> {error}
              </p>
            )}
            <button
              type="submit" disabled={loading || !username || !password}
              className="w-full bg-[#63A59F] text-black font-bold py-3 rounded-xl hover:bg-[#7ABFB9] active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed font-mono text-sm tracking-widest"
            >
              {loading ? '...' : 'دخول →'}
            </button>
          </form>
        </div>
        <p className="text-center text-white/15 text-[10px] font-mono mt-5">BSMC © {new Date().getFullYear()}</p>
      </div>
    </div>
  )
}

/* ══ Sidebar Nav Item (WordPress style) ════════════════════ */
function NavItem({ href, label, icon, active, collapsed, exact, badge, onClick }: {
  href: string; label: string; icon: string; active: boolean; collapsed: boolean; exact?: boolean; badge?: number; onClick: () => void
}) {
  return (
    <Link
      href={href} onClick={onClick}
      title={collapsed ? label : undefined}
      className={cn(
        'group relative flex items-center gap-3 transition-all duration-200 w-full rounded-2xl border',
        collapsed ? 'px-0 py-3.5 mx-auto justify-center w-14 border-slate-200 bg-white/90' : 'px-4 py-3 mx-0 my-1.5 w-full border-slate-200 bg-white/80',
        active
          ? 'border-[#4318FF]/20 bg-[#4318FF] text-white shadow-md shadow-[#4318FF]/20'
          : 'text-[#64748B] hover:text-[#2B3674] hover:border-[#C7D2FE] hover:bg-[#F8FAFF]'
      )}
    >
      <span className={cn(
        'shrink-0 transition-colors relative flex items-center justify-center rounded-xl',
        collapsed ? 'w-10 h-10' : 'w-9 h-9',
        active ? 'bg-white/16 text-white' : 'bg-[#F4F7FE] text-[#4318FF] group-hover:bg-[#EEF2FF]'
      )}>
        <Icon d={icon} size={collapsed ? 20 : 18} />
        {badge != null && badge > 0 && collapsed && (
          <span className="absolute -top-1 -left-1 w-3.5 h-3.5 bg-red-500 rounded-full text-[8px] text-white flex items-center justify-center font-bold leading-none">
            {badge > 9 ? '9+' : badge}
          </span>
        )}
      </span>
      {!collapsed && <span className="truncate text-[14px] leading-none flex-1 font-bold">{label}</span>}
      {!collapsed && badge != null && badge > 0 && (
        <span className="shrink-0 min-w-[20px] h-[20px] bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold px-1.5 shadow-sm">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </Link>
  )
}
/* ══ Notif type ═══════════════════════════════════════════════ */
type Notif = { id: string; icon: string; title: string; body: string; href: string; read: boolean; createdAt: string }
/* ══ Admin Layout ═══════════════════════════════════════════ */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser]       = useState<JWTPayload | null>(null)
  const [authed, setAuthed]   = useState(false)
  const [checking, setChecking] = useState(true)
  const [deniedBanner, setDeniedBanner] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed]   = useState(false)
  const [notifs, setNotifs]         = useState<Notif[]>([])
  const [notifOpen, setNotifOpen]   = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [pendingReqCount, setPendingReqCount] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchData, setSearchData] = useState<{
    clients: { id: string; name: string; company?: string; email?: string }[]
    invoices: { id: string; number: string; clientName: string }[]
    deals: { id: string; clientName?: string; title?: string; stage: string }[]
    leads: { id: string; name: string; email?: string; company?: string }[]
  } | null>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Restore session from JWT cookie
  useEffect(() => {
    if (localStorage.getItem('bsmc_sbar') === '1') setCollapsed(true)
    fetch('/api/admin/auth/me')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data?.user) { setUser(data.user); setAuthed(true) }
      })
      .finally(() => setChecking(false))
  }, [])

  // Show banner when middleware redirects due to missing permission
  useEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    const denied = params.get('denied')
    if (denied) {
      setDeniedBanner(decodeURIComponent(denied))
      params.delete('denied')
      const next = params.toString()
      const clean = `${window.location.pathname}${next ? `?${next}` : ''}`
      window.history.replaceState({}, '', clean)
    }
  }, [pathname])

  // Fetch notifications
  useEffect(() => {
    if (!authed) return
    const load = () => fetch('/api/admin/notifications').then(r => r.ok ? r.json() : []).then(setNotifs).catch(() => {})
    load()
    const t = setInterval(load, 30_000)
    return () => clearInterval(t)
  }, [authed])

  // Register Service Worker for push notifications (once)
  useEffect(() => {
    if (!authed || typeof window === 'undefined' || !('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('/sw-push.js').catch(() => {})
  }, [authed])

  // Auto contract expiry check (once per day per session)
  useEffect(() => {
    if (!authed) return
    const key = 'bsmc_expiry_' + new Date().toDateString()
    if (sessionStorage.getItem(key)) return
    fetch('/api/admin/expiry-check')
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (d?.created > 0) {
          fetch('/api/admin/notifications').then(r => r.ok ? r.json() : []).then(setNotifs).catch(() => {})
        }
      })
      .catch(() => {})
    sessionStorage.setItem(key, '1')
  }, [authed])

  // Auto-generate recurring invoices (once per day per session)
  useEffect(() => {
    if (!authed) return
    const key = 'bsmc_recurring_' + new Date().toDateString()
    if (sessionStorage.getItem(key)) return
    fetch('/api/admin/finance/check-recurring', { method: 'POST' }).catch(() => {})
    sessionStorage.setItem(key, '1')
  }, [authed])

  // Auto notifications check (approvals, contracts, invoices, tasks)
  useEffect(() => {
    if (!authed) return
    const key = 'bsmc_autonotif_' + new Date().toDateString()
    if (sessionStorage.getItem(key)) return
    fetch('/api/admin/notifications/auto')
      .then(r => r.ok ? r.json() : null)
      .then(() => {
        fetch('/api/admin/notifications').then(r => r.ok ? r.json() : []).then(setNotifs).catch(() => {})
      })
      .catch(() => {})
    sessionStorage.setItem(key, '1')
  }, [authed])

  // Pending employee requests badge
  useEffect(() => {
    if (!authed) return
    const loadPending = () =>
      fetch('/api/admin/data?section=employee_requests')
        .then(r => r.ok ? r.json() : [])
        .then((reqs: { status: string }[]) => {
          setPendingReqCount(reqs.filter(r => r.status === 'pending').length)
        })
        .catch(() => {})
    loadPending()
    const t = setInterval(loadPending, 60_000)
    return () => clearInterval(t)
  }, [authed])

  // Global search keyboard shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(p => !p)
      }
      if (e.key === 'Escape') setSearchOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // Load search data on demand
  const loadSearchData = useCallback(async () => {
    const [cRes, iRes, dRes, lRes] = await Promise.all([
      fetch('/api/admin/data?section=crm_clients'),
      fetch('/api/admin/data?section=finance_invoices'),
      fetch('/api/admin/data?section=crm_deals'),
      fetch('/api/admin/data?section=leads'),
    ])
    setSearchData({
      clients:  cRes.ok ? await cRes.json() : [],
      invoices: iRes.ok ? await iRes.json() : [],
      deals:    dRes.ok ? await dRes.json() : [],
      leads:    lRes.ok ? await lRes.json() : [],
    })
  }, [])

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50)
      if (!searchData) loadSearchData()
    } else {
      setSearchQuery('')
    }
  }, [searchOpen, searchData, loadSearchData])

  // Compute search results
  const searchResults = (() => {
    if (!searchData || searchQuery.trim().length < 2) return []
    const q = searchQuery.trim().toLowerCase()
    const results: { type: string; label: string; sub: string; href: string; emoji: string }[] = []
    searchData.clients.forEach(c => {
      if (c.name?.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q) || c.company?.toLowerCase().includes(q))
        results.push({ type: 'عميل', label: c.name, sub: c.company || c.email || '', href: '/admin/crm/clients', emoji: '👤' })
    })
    searchData.invoices.forEach(inv => {
      if (inv.number?.toLowerCase().includes(q) || inv.clientName?.toLowerCase().includes(q))
        results.push({ type: 'فاتورة', label: inv.number, sub: inv.clientName, href: '/admin/finance/invoices', emoji: '🧾' })
    })
    searchData.deals.forEach(d => {
      if ((d.clientName || d.title || '')?.toLowerCase().includes(q))
        results.push({ type: 'صفقة', label: d.clientName || d.title || '', sub: d.stage || '', href: '/admin/crm', emoji: '📊' })
    })
    searchData.leads.forEach(l => {
      if (l.name?.toLowerCase().includes(q) || l.email?.toLowerCase().includes(q) || l.company?.toLowerCase().includes(q))
        results.push({ type: 'عميل محتمل', label: l.name, sub: l.company || l.email || '', href: '/admin/leads', emoji: '🎯' })
    })
    return results.slice(0, 12)
  })()

  const markRead = async (id: string) => {
    await fetch('/api/admin/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
    setNotifs(p => p.map(n => n.id === id ? { ...n, read: true } : n))
  }
  const markAllRead = async () => {
    await fetch('/api/admin/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ all: true }) })
    setNotifs(p => p.map(n => ({ ...n, read: true })))
  }

  const handleLogin = (u: JWTPayload) => { setUser(u); setAuthed(true) }

  const handleLogout = async () => {
    await fetch('/api/admin/auth/logout', { method: 'POST' })
    setUser(null); setAuthed(false)
    router.push('/admin')
  }

  const canAccess = (section: string) =>
    user ? canAccessSection(user.role, section) : false
  const routeAccess = user ? checkAdminRouteAccess(pathname, user.role) : { allowed: true }
  const toggleCollapse = () => {
    setCollapsed(c => {
      localStorage.setItem('bsmc_sbar', c ? '0' : '1')
      return !c
    })
  }

  if (checking) return null
  if (!authed)  return <LoginScreen onLogin={handleLogin} />

  const visibleGroups = NAV_GROUPS.filter(g => canSeeGroup(user!.role, g.id))
  const allItems = visibleGroups.flatMap(g => g.items)
  const current = allItems.find(i => (i as any).exact ? pathname === i.href : pathname.startsWith(i.href))
  const currentGroup = visibleGroups.find(g => g.items.some(i => (i as any).exact ? pathname === i.href : pathname.startsWith(i.href)))
  const desktopSidebarOffset = collapsed ? '112px' : '336px'

  return (
    <AdminContext.Provider value={{ user, authed, canAccess }}>
      <style>{`
        .admin-main {
          transition: padding-right 0.3s ease;
        }
        @media (min-width: 768px) {
          .admin-main {
            padding-right: ${desktopSidebarOffset};
          }
        }
        .admin-content {
          --admin-block-gap: 1rem;
          --admin-card-padding: 1.25rem;
          --admin-card-padding-lg: 1.5rem;
          --admin-text-gap-xs: 0.125rem;
          --admin-text-gap-sm: 0.25rem;
          --admin-text-gap-md: 0.5rem;
          --admin-surface: #ffffff;
          --admin-surface-alt: #f8fbff;
          --admin-border: #e2e8f0;
          --admin-text: #1e293b;
          --admin-text-muted: #64748b;
          --admin-text-soft: #94a3b8;
        }
        .admin-content .space-y-8 > :not([hidden]) ~ :not([hidden]) {
          margin-top: 1rem;
        }
        .admin-content .space-y-6 > :not([hidden]) ~ :not([hidden]) {
          margin-top: 0.75rem;
        }
        .admin-content .space-y-4 > :not([hidden]) ~ :not([hidden]) {
          margin-top: 0.5rem;
        }
        .admin-content .gap-8 {
          gap: 1rem;
        }
        .admin-content .gap-6 {
          gap: 0.75rem;
        }
        .admin-content .gap-5,
        .admin-content .gap-4 {
          gap: 0.625rem;
        }
        .admin-content .p-8 {
          padding: 1.25rem;
        }
        .admin-content .p-7,
        .admin-content .p-6,
        .admin-content .p-5 {
          padding: 1rem;
        }
        .admin-content .px-8,
        .admin-content .px-7,
        .admin-content .px-6 {
          padding-left: 1rem;
          padding-right: 1rem;
        }
        .admin-content .py-8,
        .admin-content .py-7,
        .admin-content .py-6 {
          padding-top: 1rem;
          padding-bottom: 1rem;
        }
        .admin-content .py-4 {
          padding-top: 0.625rem;
          padding-bottom: 0.625rem;
        }
        .admin-content .py-3 {
          padding-top: 0.5rem;
          padding-bottom: 0.5rem;
        }
        .admin-content .px-5,
        .admin-content .px-4 {
          padding-left: 0.875rem;
          padding-right: 0.875rem;
        }
        .admin-content .mt-6 {
          margin-top: 0.75rem;
        }
        .admin-content .mt-5,
        .admin-content .mt-4 {
          margin-top: 0.625rem;
        }
        .admin-content .mt-2,
        .admin-content .mt-1,
        .admin-content .mt-0\.5 {
          margin-top: var(--admin-text-gap-sm);
        }
        .admin-content .mb-5 {
          margin-bottom: 0.625rem;
        }
        .admin-content .mb-4 {
          margin-bottom: 0.5rem;
        }
        .admin-content .mb-2,
        .admin-content .mb-1,
        .admin-content .mb-0\.5 {
          margin-bottom: var(--admin-text-gap-sm);
        }
        .admin-content h1,
        .admin-content h2,
        .admin-content h3,
        .admin-content h4,
        .admin-content h5,
        .admin-content h6,
        .admin-content label,
        .admin-content p,
        .admin-content span,
        .admin-content td,
        .admin-content th,
        .admin-content li,
        .admin-content button {
          line-height: 1.25;
        }
        .admin-content input,
        .admin-content textarea,
        .admin-content select {
          line-height: 1.2;
        }
        .admin-content .text-4xl {
          line-height: 1.05;
        }
        .admin-content .text-3xl {
          line-height: 1.1;
        }
        .admin-content .text-2xl,
        .admin-content .text-xl,
        .admin-content .text-lg {
          line-height: 1.15;
        }
        .admin-content .leading-snug,
        .admin-content .leading-tight,
        .admin-content .leading-none {
          line-height: 1.15;
        }
        .admin-content .bg-\[\#181824\],
        .admin-content .bg-\[\#1A1A26\],
        .admin-content .bg-\[\#0F172A\],
        .admin-content .bg-\[\#111827\],
        .admin-content [class*="bg-[#0e0e1a]"],
        .admin-content [class*="bg-[#181824]"],
        .admin-content [class*="bg-[#1A1A26]"],
        .admin-content [class*="bg-[#0F172A]"],
        .admin-content [class*="bg-[#111827]"] {
          background: var(--admin-surface) !important;
          border-color: var(--admin-border) !important;
          box-shadow: 0 4px 24px rgba(15, 23, 42, 0.04);
        }
        .admin-content .bg-white\/\[0\.03\],
        .admin-content .bg-white\/\[0\.04\],
        .admin-content .bg-white\/\[0\.05\],
        .admin-content .bg-white\/\[0\.06\],
        .admin-content .bg-white\/\[0\.07\],
        .admin-content .bg-white\/5 {
          background: var(--admin-surface-alt) !important;
        }
        .admin-content .border-white\/\[0\.08\],
        .admin-content .border-white\/10,
        .admin-content .border-white\/12,
        .admin-content .border-white\/15,
        .admin-content .border-white\/20 {
          border-color: var(--admin-border) !important;
        }
        .admin-content .text-white,
        .admin-content [class*="text-white/"] {
          color: var(--admin-text) !important;
        }
        .admin-content .text-white\/90,
        .admin-content .text-white\/80,
        .admin-content .text-white\/70,
        .admin-content .text-white\/60,
        .admin-content .text-white\/50,
        .admin-content .text-white\/40 {
          color: var(--admin-text-muted) !important;
        }
        .admin-content .text-white\/35,
        .admin-content .text-white\/30,
        .admin-content .text-white\/25,
        .admin-content .text-white\/20,
        .admin-content .text-white\/15,
        .admin-content .text-white\/10 {
          color: var(--admin-text-soft) !important;
        }
        .admin-content .hover\:text-white:hover,
        .admin-content .hover\:text-white\/80:hover,
        .admin-content .hover\:text-white\/70:hover,
        .admin-content .hover\:text-white\/60:hover,
        .admin-content .hover\:text-white\/50:hover,
        .admin-content .group:hover .group-hover\:text-white,
        .admin-content .group:hover .group-hover\:text-white\/80,
        .admin-content .group:hover .group-hover\:text-white\/60,
        .admin-content .group:hover .group-hover\:text-white\/40 {
          color: var(--admin-text) !important;
        }
        .admin-content input.bg-white\/\[0\.07\],
        .admin-content input.bg-white\/\[0\.06\],
        .admin-content textarea.bg-white\/\[0\.07\],
        .admin-content textarea.bg-white\/\[0\.06\],
        .admin-content select.bg-white\/\[0\.07\],
        .admin-content select.bg-white\/\[0\.06\] {
          color: var(--admin-text) !important;
          background: var(--admin-surface-alt) !important;
        }
        .admin-content input::placeholder,
        .admin-content textarea::placeholder {
          color: var(--admin-text-soft) !important;
        }
        .admin-content .bg-emerald-500.text-white,
        .admin-content .bg-red-500.text-white,
        .admin-content .bg-red-600.text-white,
        .admin-content .bg-blue-500.text-white,
        .admin-content .bg-indigo-500.text-white,
        .admin-content .bg-\[\#63A59F\].text-white,
        .admin-content .bg-\[\#4318FF\].text-white,
        .admin-content .from-\[\#4318FF\].to-\[\#3B82F6\].text-white,
        .admin-content [class*="bg-[#63A59F]"].text-white,
        .admin-content [class*="bg-[#4318FF]"].text-white {
          color: #ffffff !important;
        }
      `}</style>
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,#FFFFFF_0%,#F6F7FB_48%,#EEF2F7_100%)] text-[#1E293B] cursor-default transition-all duration-300 admin-main" dir="rtl">

        {/* ══ SIDEBAR ══════════════════════════════════════ */}
        <aside className={cn(
          'fixed top-0 right-0 h-full flex flex-col z-40 transition-all duration-300 backdrop-blur-2xl',
          'bg-white/72 border-l border-white/60 shadow-[0_20px_60px_rgba(15,23,42,0.08)]',
          collapsed ? 'w-[88px]' : 'w-[312px]',
          mobileOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'
        )}>

          {/* Logo row */}
          <div className={cn(
            'h-24 flex items-center border-b border-white/70 shrink-0 bg-white/40 backdrop-blur-xl',
            collapsed ? 'justify-center px-0' : 'px-6 justify-between'
          )}>
            {collapsed ? (
              <button onClick={toggleCollapse} title="توسيع القائمة" className="p-3 rounded-2xl text-[#111827] bg-white/80 hover:bg-white transition-all shadow-[0_8px_24px_rgba(15,23,42,0.08)] border border-white/70">
                <Icon d={IC.chLeft} size={20} />
              </button>
            ) : (
              <>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-[22px] bg-[linear-gradient(180deg,#FFFFFF_0%,#F1F5F9_100%)] border border-white/80 flex items-center justify-center text-[#111827] shadow-[0_12px_32px_rgba(15,23,42,0.08)]">
                    <span className="font-black text-[24px] leading-none">B</span>
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-[#111827] font-black text-[23px] leading-tight tracking-tight">DealDeck</p>
                    <p className="text-[#6B7280] font-semibold text-[12px] tracking-[0.18em] mt-1 uppercase">Admin Panel</p>
                  </div>
                </div>
                <button onClick={toggleCollapse} title="طي القائمة" className="p-3 rounded-2xl text-[#6B7280] bg-white/80 hover:text-[#111827] hover:bg-white transition-all border border-white/70 shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
                  <Icon d={IC.chRight} size={18} />
                </button>
              </>
            )}
          </div>

          {/* Nav */}
          <nav className="flex-1 overflow-y-auto py-5 px-3" style={{ scrollbarWidth: 'thin', scrollbarColor: '#CBD5E1 transparent' }}>
            {NAV_GROUPS.filter(g => canSeeGroup(user!.role, g.id))
              .map(g => ({
                ...g,
                items: g.items.filter(item => checkAdminRouteAccess(item.href, user!.role).allowed),
              }))
              .filter(g => g.items.length > 0)
              .map((group, gi) => (
              <div
                key={group.id}
                className={cn(
                  'rounded-[24px] border border-white/70 bg-white/52 backdrop-blur-xl shadow-[0_12px_30px_rgba(15,23,42,0.05)]',
                  collapsed ? 'mb-3 p-2.5' : 'mb-4 p-3.5'
                )}
              >
                {!collapsed && group.label && (
                  <div className={cn(gi > 0 ? 'mt-0' : '')}>
                    <p className="px-3 pt-1 pb-2 text-[10px] font-bold text-[#94A3B8] tracking-[0.22em] select-none uppercase">
                      {group.label}
                    </p>
                  </div>
                )}
                {collapsed && group.label && gi > 0 && (
                  <div className="border-t border-white/70 mx-2 my-2" />
                )}
                {group.items.map(item => {
                  const active = (item as any).exact ? pathname === item.href : pathname.startsWith(item.href)
                  return (
                    <NavItem
                      key={item.href}
                      href={item.href}
                      label={item.label}
                      icon={item.icon}
                      active={active}
                      collapsed={collapsed}
                      exact={(item as any).exact}
                      badge={item.href === '/admin/hr/requests' ? pendingReqCount : undefined}
                      onClick={() => setMobileOpen(false)}
                    />
                  )
                })}
              </div>
            ))}
          </nav>

          {/* Footer — WordPress style */}
          <div className="border-t border-white/70 shrink-0 bg-white/38 backdrop-blur-xl p-4">
            {/* User row */}
            {!collapsed && (
              <div className="flex items-center gap-3 px-2 py-2 mb-3">
                <div className="w-11 h-11 rounded-full bg-white/80 border border-white/70 flex items-center justify-center text-[#111827] text-[16px] font-bold shrink-0 shadow-[0_8px_20px_rgba(15,23,42,0.06)]">
                  {user?.name?.[0]?.toUpperCase() ?? 'A'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[#111827] text-[15px] font-semibold leading-tight truncate">{user?.name}</p>
                  <p className="text-[12px] font-medium mt-1 leading-tight text-[#6B7280]">
                    {ROLE_LABELS[user?.role ?? 'employee']?.ar}
                  </p>
                </div>
              </div>
            )}
            {collapsed ? (
              <div className="flex flex-col items-center gap-2">
                <Link href="/" target="_blank" title="مشاهدة الموقع"
                  className="flex items-center justify-center w-11 h-11 rounded-2xl text-[#6B7280] bg-white/75 border border-white/70 hover:text-[#111827] hover:bg-white transition-colors shadow-[0_8px_20px_rgba(15,23,42,0.04)]">
                  <Icon d={IC.globe} size={18} />
                </Link>
                <button onClick={handleLogout} title="تسجيل الخروج"
                  className="flex items-center justify-center w-11 h-11 rounded-2xl text-red-500 bg-white/75 border border-white/70 hover:text-white hover:bg-red-500 transition-colors shadow-[0_8px_20px_rgba(15,23,42,0.04)]">
                  <Icon d={IC.logout} size={18} />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link href="/" target="_blank"
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-white/75 border border-white/70 rounded-2xl text-[#6B7280] hover:text-[#111827] hover:bg-white transition-all font-semibold text-[13px] shadow-[0_8px_20px_rgba(15,23,42,0.04)]">
                  <Icon d={IC.globe} size={18} />
                  <span>الموقع</span>
                </Link>
                <button onClick={handleLogout}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-white/75 border border-white/70 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all font-semibold text-[13px] shadow-[0_8px_20px_rgba(15,23,42,0.04)]">
                  <Icon d={IC.logout} size={18} />
                  <span>خروج</span>
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Mobile overlay */}
        {mobileOpen && (
          <div className="fixed inset-0 bg-[#2B3674]/40 backdrop-blur-sm z-30 md:hidden" onClick={() => setMobileOpen(false)} />
        )}

        {/* ══ MAIN ═════════════════════════════════════════ */}
        <main className="w-full min-h-screen flex flex-col">

          {/* Top bar — WordPress-style */}
          <header className="sticky top-0 z-20 h-[92px] bg-transparent backdrop-blur-none flex items-center gap-4 px-6 md:px-8 shrink-0">
            <button onClick={() => setMobileOpen(true)} className="md:hidden p-2 text-[#A3AED0] hover:text-[#2B3674] transition-colors rounded-xl bg-white shadow-sm">
              <Icon d={IC.menu} size={20} />
            </button>

            {/* Breadcrumb */}
            <nav className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5 text-sm font-medium text-[#A3AED0]">
                <span className="hidden sm:inline hover:text-[#2B3674] cursor-pointer">Pages</span>
                {currentGroup?.label && <>
                  <span className="hidden sm:inline">/</span>
                  <span className="hidden sm:inline truncate hover:text-[#2B3674] cursor-pointer">{currentGroup.label}</span>
                </>}
              </div>
              <span className="text-[#111827] font-semibold text-[32px] truncate leading-tight mt-1 tracking-[-0.03em]">{current?.label ?? 'لوحة التحكم'}</span>
            </nav>

            {/* Right side container */}
            <div className="flex items-center gap-3 mr-auto bg-white/70 backdrop-blur-2xl rounded-[28px] p-2 pr-3 border border-white/70 shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
              {/* Global Search Button */}
              <button
                onClick={() => setSearchOpen(true)}
                title="بحث عام (Ctrl+K)"
                className="hidden sm:flex items-center gap-2 text-[#94A3B8] bg-white/70 hover:bg-white hover:text-[#111827] px-5 py-3 rounded-full transition-all flex-1 min-w-[200px] border border-white/70"
              >
                <Icon d={IC.search} size={18} />
                <span className="text-sm">بحث...</span>
                <kbd className="mr-auto text-[11px] bg-[#F8FAFC] text-[#94A3B8] rounded-md px-2 py-0.5 shadow-sm font-sans font-bold border border-slate-200">⌃K</kbd>
              </button>

              <div className="flex items-center gap-2">
                {/* Notification Bell */}
                <div className="relative">
                  <button
                    onClick={() => setNotifOpen(p => !p)}
                    className="relative p-2.5 rounded-full text-[#94A3B8] hover:text-[#111827] hover:bg-white transition-all focus:outline-none"
                  >
                    <Icon d={IC.bell} size={20} />
                    {notifs.filter(n => !n.read).length > 0 && (
                      <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
                    )}
                  </button>
                  {notifOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                      <div className="absolute left-0 top-full mt-4 w-80 bg-white border border-slate-100 rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.08)] z-50 overflow-hidden" dir="rtl">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50 relative">
                          <p className="text-[#2B3674] text-base font-bold">الإشعارات</p>
                          {notifs.some(n => !n.read) && (
                            <button onClick={markAllRead} className="text-[#4318FF] text-xs font-bold hover:underline">تحديد كل مقروء</button>
                          )}
                        </div>
                        <div className="max-h-80 overflow-y-auto">
                          {notifs.length === 0 ? (
                            <p className="text-[#A3AED0] text-sm text-center py-10 font-medium">لا توجد إشعارات</p>
                          ) : (
                            notifs.slice(0, 30).map(n => (
                              <button
                                key={n.id}
                                onClick={() => { markRead(n.id); setNotifOpen(false); router.push(n.href) }}
                                className={cn('w-full text-right flex items-start gap-4 px-6 py-4 border-b border-slate-50 hover:bg-[#F4F7FE] transition-colors', !n.read && 'bg-indigo-50/50')}
                              >
                                <span className={cn("text-xl shrink-0 mt-0.5", !n.read ? "text-[#4318FF]" : "text-[#A3AED0]")}>{n.icon}</span>
                                <div className="flex-1 min-w-0">
                                  <p className={cn('text-sm truncate', !n.read ? 'text-[#2B3674] font-bold' : 'text-[#A3AED0] font-medium')}>{n.title}</p>
                                  <p className="text-[#8F9BBA] text-xs mt-1 truncate">{n.body}</p>
                                  <p className="text-[#A3AED0] text-[10px] mt-1.5 font-sans font-medium">{new Date(n.createdAt).toLocaleString('ar-SA', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                                </div>
                                {!n.read && <span className="w-2.5 h-2.5 rounded-full bg-[#4318FF] mt-1 shrink-0 shadow-sm shadow-[#4318FF]/40" />}
                              </button>
                            ))
                          )}
                        </div>
                        {typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default' && (
                          <div className="px-6 py-3 border-t border-slate-50 bg-[#F4F7FE]">
                            <button onClick={() => { Notification.requestPermission().then(p => { if (p === 'granted') navigator.serviceWorker?.getRegistration('/sw-push.js') }) }}
                              className="w-full text-center text-xs text-[#4318FF] font-bold hover:underline">
                              🔔 تفعيل إشعارات سطح المكتب
                            </button>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>

                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4318FF] to-[#3B82F6] flex items-center justify-center text-white text-[14px] font-bold shadow-md shadow-[#4318FF]/30 cursor-pointer">
                  {user?.name?.[0]?.toUpperCase() ?? 'A'}
                </div>
              </div>
            </div>
          </header>

          {/* Page content */}
          <div className="admin-content flex-1 p-5 md:p-8">
            {deniedBanner && pathname === '/admin' && (
              <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900 text-sm font-medium">
                تم منع الوصول إلى «{deniedBanner}» — لا تملك الصلاحية المطلوبة لهذه الصفحة.
              </div>
            )}
            {!routeAccess.allowed ? (
              <AccessDenied
                pageLabel={routeAccess.label}
                onBack={() => router.push('/admin')}
              />
            ) : (
              children
            )}
          </div>
        </main>
      </div>

      {/* ══ GLOBAL SEARCH MODAL ═══════════════════════════ */}
      {searchOpen && (
        <>
          <div className="fixed inset-0 bg-[#2B3674]/40 backdrop-blur-md z-[70]" onClick={() => setSearchOpen(false)} />
          <div className="fixed top-[15vh] left-1/2 -translate-x-1/2 w-full max-w-2xl z-[80] px-4" dir="rtl">
            <div className="bg-white rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.1)] overflow-hidden">
              <div className="flex items-center gap-4 px-6 py-5 border-b border-slate-100">
                <Icon d={IC.search} size={22} className="text-[#4318FF]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="ابحث في العملاء، الفواتير، الصفقات..."
                  className="flex-1 bg-transparent text-[#2B3674] text-lg font-bold outline-none placeholder-[#A3AED0]"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="text-[#A3AED0] hover:text-red-500 bg-slate-50 hover:bg-red-50 w-8 h-8 rounded-full flex items-center justify-center transition-colors">×</button>
                )}
                <kbd onClick={() => setSearchOpen(false)} className="text-xs text-[#A3AED0] border border-slate-200 bg-slate-50 rounded-lg px-2 py-1 cursor-pointer hover:bg-slate-100 font-bold font-sans">Esc</kbd>
              </div>
              <div className="max-h-[400px] overflow-y-auto p-2" style={{ scrollbarWidth: 'thin' }}>
                {searchQuery.trim().length < 2 ? (
                  <div className="text-center py-16">
                    <div className="w-16 h-16 bg-[#F4F7FE] rounded-full flex items-center justify-center mx-auto mb-4 text-[#4318FF]">
                      <Icon d={IC.search} size={24} />
                    </div>
                    <p className="text-[#A3AED0] text-sm font-bold">اكتب حرفين أو أكثر للبحث في النظام</p>
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="text-center py-16">
                    <p className="text-[#2B3674] text-lg font-bold mb-2">لم يتم العثور على نتائج</p>
                    <p className="text-[#A3AED0] text-sm">جرب البحث بكلمات مختلفة</p>
                  </div>
                ) : (
                  searchResults.map((r, i) => (
                    <button
                      key={i}
                      onClick={() => { setSearchOpen(false); router.push(r.href) }}
                      className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl hover:bg-[#F4F7FE] transition-colors text-right group"
                    >
                      <span className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-xl shrink-0 border border-slate-50 group-hover:shadow-md transition-shadow group-hover:scale-105 duration-200">{r.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-[#2B3674] text-base font-bold truncate">{r.label}</p>
                        {r.sub && <p className="text-[#A3AED0] text-sm truncate mt-0.5 font-medium">{r.sub}</p>}
                      </div>
                      <span className="text-[#4318FF] text-[11px] font-bold shrink-0 bg-indigo-50 rounded-lg px-3 py-1.5">{r.type}</span>
                    </button>
                  ))
                )}
              </div>
              <div className="px-6 py-3 bg-[#F4F7FE] flex items-center justify-between mt-auto">
                <p className="text-[#A3AED0] text-[11px] font-bold">↑↓ للتنقل · Enter للفتح · Esc للإغلاق</p>
                <p className="text-[#A3AED0] text-[11px] font-bold">{searchResults.length} نتيجة</p>
              </div>
            </div>
          </div>
        </>
      )}
    </AdminContext.Provider>
  )
}
