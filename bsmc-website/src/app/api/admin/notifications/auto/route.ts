import { NextResponse } from 'next/server'
import { readFileSync, writeFileSync } from 'fs'
import { join } from 'path'
import { requireAuth } from '@/lib/requireAuth'
import { createNotification } from '@/lib/notifications'

const DATA = join(process.cwd(), 'public', 'data')

function readJSON(file: string): any[] {
  try {
    const raw = readFileSync(join(DATA, `${file}.json`), 'utf-8').trim()
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

function readAdminSection(section: string): any[] {
  try {
    const all = readJSON('admin_data') as any[]
    return Array.isArray(all) ? all : []
  } catch { return [] }
}

/* ── Auto notification triggers ─────────────────────────── */

/** Check approval/rejection of requests (leaves, loans, etc.) */
function checkRequestApprovals() {
  const leaves = readJSON('hr_leaves')
  const loans = readJSON('hr_loans')
  const requests = readJSON('employee_requests')
  const notifications = readJSON('notifications')
  const existingIds = new Set(notifications.map((n: any) => n.id))

  // Check recently approved/rejected leaves
  for (const leave of leaves) {
    if (leave.status === 'approved' || leave.status === 'rejected') {
      const notifId = `auto_leave_${leave.id}_${leave.status}`
      if (!existingIds.has(notifId)) {
        const isApproved = leave.status === 'approved'
        createNotification({
          icon: isApproved ? '✅' : '❌',
          title: isApproved ? 'تم قبول طلب الإجازة' : 'تم رفض طلب الإجازة',
          body: `طلب إجازة ${leave.employeeName || ''} — ${leave.type || ''} (${leave.days || 0} يوم) تم ${isApproved ? 'الموافقة عليه' : 'رفضه'}`,
          href: '/admin/hr/leaves',
        })
      }
    }
  }

  // Check loan approvals
  for (const loan of loans) {
    if (loan.status === 'approved' || loan.status === 'rejected') {
      const notifId = `auto_loan_${loan.id}_${loan.status}`
      if (!existingIds.has(notifId)) {
        const isApproved = loan.status === 'approved'
        createNotification({
          icon: isApproved ? '✅' : '❌',
          title: isApproved ? 'تم قبول طلب القرض' : 'تم رفض طلب القرض',
          body: `طلب قرض ${loan.employeeName || ''} — ${Number(loan.amount || 0).toLocaleString('ar-SA')} ريال تم ${isApproved ? 'الموافقة عليه' : 'رفضه'}`,
          href: '/admin/hr/loans',
        })
      }
    }
  }

  // Check employee requests (general)
  for (const req of requests) {
    if (req.status === 'approved' || req.status === 'rejected') {
      const notifId = `auto_req_${req.id}_${req.status}`
      if (!existingIds.has(notifId)) {
        const isApproved = req.status === 'approved'
        createNotification({
          icon: isApproved ? '✅' : '❌',
          title: isApproved ? 'تم قبول الطلب' : 'تم رفض الطلب',
          body: `طلب ${req.type || ''} من ${req.employeeName || ''} تم ${isApproved ? 'الموافقة عليه' : 'رفضه'}`,
          href: '/admin/hr/requests',
        })
      }
    }
  }
}

/** Check contracts nearing expiry (30 days) */
function checkExpiringContracts() {
  const contracts = readJSON('finance_contracts')
  const notifications = readJSON('notifications')
  const existingIds = new Set(notifications.map((n: any) => n.id))
  const now = new Date()
  const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

  for (const contract of contracts) {
    const endDate = contract.endDate ? new Date(contract.endDate) : null
    if (!endDate || endDate < now) continue

    if (endDate <= thirtyDaysLater) {
      const daysLeft = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      const notifId = `auto_contract_expiry_${contract.id}_${endDate.toISOString().split('T')[0]}`
      if (!existingIds.has(notifId)) {
        createNotification({
          icon: '⚠️',
          title: 'عقد يقترب من الانتهاء',
          body: `عقد "${contract.title || contract.clientName || contract.id}" ينتهي خلال ${daysLeft} يوم (${endDate.toLocaleDateString('ar-SA')})`,
          href: '/admin/finance/contracts',
        })
      }
    }
  }

  // Also check employee contracts
  const employees = readJSON('hr_employees')
  for (const emp of employees) {
    const contractEnd = emp.contractEnd ? new Date(emp.contractEnd) : null
    if (!contractEnd || contractEnd < now) continue

    if (contractEnd <= thirtyDaysLater) {
      const daysLeft = Math.ceil((contractEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      const notifId = `auto_emp_contract_${emp.id || emp.empId}_${contractEnd.toISOString().split('T')[0]}`
      if (!existingIds.has(notifId)) {
        createNotification({
          icon: '📋',
          title: 'عقد موظف يقترب من الانتهاء',
          body: `عقد الموظف "${emp.name}" ينتهي خلال ${daysLeft} يوم`,
          href: '/admin/hr/employees',
        })
      }
    }
  }
}

/** Check overdue invoices */
function checkDueInvoices() {
  const invoices = readJSON('finance_invoices')
  const notifications = readJSON('notifications')
  const existingIds = new Set(notifications.map((n: any) => n.id))
  const now = new Date()

  for (const inv of invoices) {
    if (inv.status === 'paid' || inv.status === 'cancelled') continue
    const dueDate = inv.dueDate ? new Date(inv.dueDate) : null
    if (!dueDate) continue

    // Overdue
    if (dueDate < now) {
      const notifId = `auto_inv_overdue_${inv.id || inv.number}`
      if (!existingIds.has(notifId)) {
        createNotification({
          icon: '🔴',
          title: 'فاتورة متأخرة',
          body: `فاتورة "${inv.number || inv.id}" للعميل "${inv.clientName || ''}" بمبلغ ${Number(inv.total || 0).toLocaleString('ar-SA')} ريال متأخرة عن الدفع`,
          href: '/admin/finance/invoices',
        })
      }
    }
    // Due within 7 days
    else {
      const sevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
      if (dueDate <= sevenDays) {
        const daysLeft = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        const notifId = `auto_inv_due_${inv.id || inv.number}_${dueDate.toISOString().split('T')[0]}`
        if (!existingIds.has(notifId)) {
          createNotification({
            icon: '💰',
            title: 'فاتورة مستحقة قريباً',
            body: `فاتورة "${inv.number || inv.id}" مستحقة خلال ${daysLeft} يوم`,
            href: '/admin/finance/invoices',
          })
        }
      }
    }
  }
}

/** Check new tasks assigned */
function checkNewTasks() {
  const tasks = readJSON('tasks')
  const notifications = readJSON('notifications')
  const existingIds = new Set(notifications.map((n: any) => n.id))

  // Tasks created in the last 24 hours
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)

  for (const task of tasks) {
    const created = task.createdAt ? new Date(task.createdAt) : null
    if (!created || created < oneDayAgo) continue

    const notifId = `auto_task_new_${task.id}`
    if (!existingIds.has(notifId)) {
      createNotification({
        icon: '📝',
        title: 'مهمة جديدة',
        body: `تم إسناد مهمة "${task.title || task.name}" ${task.assignee ? `إلى ${task.assignee}` : ''}`,
        href: '/admin/tasks',
      })
    }
  }
}

/* ── GET — run all auto-checks ──────────────────────────── */
export async function GET() {
  const auth = await requireAuth('leads')
  if (auth.error) return auth.error

  try {
    checkRequestApprovals()
    checkExpiringContracts()
    checkDueInvoices()
    checkNewTasks()

    return NextResponse.json({ ok: true, message: 'تم فحص الإشعارات التلقائية' })
  } catch (error) {
    console.error('Auto notifications error:', error)
    return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 })
  }
}
