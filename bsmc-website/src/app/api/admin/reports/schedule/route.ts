import { NextRequest, NextResponse } from 'next/server'
import { readFileSync, writeFileSync } from 'fs'
import { join } from 'path'
import { requireAuth } from '@/lib/requireAuth'

const DATA = join(process.cwd(), 'public', 'data')
const SCHEDULE_FILE = join(DATA, 'report_schedules.json')

type ReportSchedule = {
  id: string
  reportType: string
  frequency: 'daily' | 'weekly' | 'monthly'
  email: string
  enabled: boolean
  lastRun?: string
  createdAt: string
}

function readSchedules(): ReportSchedule[] {
  try {
    const raw = readFileSync(SCHEDULE_FILE, 'utf-8').trim()
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}
function writeSchedules(data: ReportSchedule[]) {
  writeFileSync(SCHEDULE_FILE, JSON.stringify(data, null, 2), 'utf-8')
}

function readSection(file: string): any[] {
  try {
    const raw = readFileSync(join(DATA, `${file}.json`), 'utf-8').trim()
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

function generateReportHTML(type: string): string {
  const date = new Date().toLocaleDateString('ar-SA')
  let body = ''
  let title = ''

  switch (type) {
    case 'employees': {
      title = 'تقرير الموظفين'
      const emps = readSection('hr_employees')
      const active = emps.filter((e: any) => e.status === 'active').length
      body = `<div style="padding:24px 32px">
        <h2 style="color:#111;margin:0 0 8px">📊 ${title}</h2>
        <p style="color:#888;font-size:12px;margin:0 0 20px">تاريخ: ${date}</p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">
          <tr><td style="padding:12px;background:#f8f8fc;border-radius:8px"><strong style="color:#333">إجمالي الموظفين:</strong> <span style="color:#63A59F;font-weight:bold">${emps.length}</span></td></tr>
          <tr><td style="padding:12px;background:#fff"><strong style="color:#333">نشط:</strong> <span style="color:#10B981;font-weight:bold">${active}</span></td></tr>
          <tr><td style="padding:12px;background:#f8f8fc;border-radius:8px"><strong style="color:#333">أقسام:</strong> <span style="color:#6366F1;font-weight:bold">${new Set(emps.map((e: any) => e.department)).size}</span></td></tr>
        </table></div>`
      break
    }
    case 'finance': {
      title = 'تقرير مالي'
      const inv = readSection('finance_invoices')
      const paid = inv.filter((i: any) => i.status === 'paid')
      const pending = inv.filter((i: any) => i.status === 'pending' || i.status === 'sent')
      const totalPaid = paid.reduce((s: number, i: any) => s + (Number(i.total) || 0), 0)
      body = `<div style="padding:24px 32px">
        <h2 style="color:#111;margin:0 0 8px">💰 ${title}</h2>
        <p style="color:#888;font-size:12px;margin:0 0 20px">تاريخ: ${date}</p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">
          <tr><td style="padding:12px;background:#f8f8fc;border-radius:8px"><strong>إجمالي الفواتير:</strong> <span style="color:#63A59F;font-weight:bold">${inv.length}</span></td></tr>
          <tr><td style="padding:12px;background:#fff"><strong>مدفوعة:</strong> <span style="color:#10B981;font-weight:bold">${paid.length}</span></td></tr>
          <tr><td style="padding:12px;background:#f8f8fc;border-radius:8px"><strong>معلقة:</strong> <span style="color:#F59E0B;font-weight:bold">${pending.length}</span></td></tr>
          <tr><td style="padding:12px;background:#fff"><strong>إجمالي المدفوع:</strong> <span style="color:#10B981;font-weight:bold">${totalPaid.toLocaleString('ar-SA')} ر.س</span></td></tr>
        </table></div>`
      break
    }
    default: {
      title = `تقرير ${type}`
      body = `<div style="padding:24px 32px"><h2 style="color:#111">📊 ${title}</h2><p style="color:#888;font-size:12px">تاريخ: ${date}</p><p>تقرير مولّد تلقائياً من نظام BSMC</p></div>`
    }
  }

  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>${title}</title></head>
<body style="margin:0;padding:0;background:#f0f0f5;font-family:Arial,Helvetica,sans-serif;direction:rtl">
<div style="max-width:620px;margin:32px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 32px rgba(0,0,0,.12)">
  <div style="background:#111827;padding:28px 32px">
    <p style="margin:0;color:#63A59F;font-size:22px;font-weight:900">BSMC</p>
    <p style="margin:4px 0 0;color:#63A59F;font-size:9px;letter-spacing:3px;opacity:.7">BUSINESS SOLUTIONS MARKETING</p>
  </div>
  ${body}
  <div style="background:#f8f8fc;padding:16px 32px;border-top:1px solid #eee;text-align:center">
    <p style="margin:0;color:#aaa;font-size:11px">تقرير تلقائي من نظام BSMC الإداري</p>
  </div>
</div></body></html>`
}

/* GET — list schedules */
export async function GET() {
  const auth = await requireAuth('leads')
  if (auth.error) return auth.error
  return NextResponse.json(readSchedules())
}

/* POST — create/update schedule */
export async function POST(req: NextRequest) {
  const auth = await requireAuth('leads')
  if (auth.error) return auth.error

  const body = await req.json().catch(() => ({}))
  const { reportType, frequency, email } = body

  if (!reportType || !frequency || !email) {
    return NextResponse.json({ error: 'يرجى تعبئة جميع الحقول' }, { status: 400 })
  }

  const schedules = readSchedules()
  const existing = schedules.find(s => s.reportType === reportType)

  if (existing) {
    existing.frequency = frequency
    existing.email = email
    existing.enabled = true
  } else {
    schedules.push({
      id: `sched_${Date.now()}`,
      reportType, frequency, email,
      enabled: true,
      createdAt: new Date().toISOString(),
    })
  }

  writeSchedules(schedules)
  return NextResponse.json({ ok: true })
}

/* PATCH — toggle enable/disable or send now */
export async function PATCH(req: NextRequest) {
  const auth = await requireAuth('leads')
  if (auth.error) return auth.error

  const body = await req.json().catch(() => ({}))
  const schedules = readSchedules()

  if (body.action === 'toggle' && body.id) {
    const sched = schedules.find(s => s.id === body.id)
    if (sched) sched.enabled = !sched.enabled
    writeSchedules(schedules)
    return NextResponse.json({ ok: true })
  }

  if (body.action === 'send_now' && body.id) {
    const sched = schedules.find(s => s.id === body.id)
    if (!sched) return NextResponse.json({ error: 'جدول غير موجود' }, { status: 404 })

    const html = generateReportHTML(sched.reportType)
    const title = sched.reportType === 'employees' ? 'تقرير الموظفين' : sched.reportType === 'finance' ? 'تقرير مالي' : `تقرير ${sched.reportType}`

    // Try to send via Resend
    const key = process.env.RESEND_API_KEY
    if (key) {
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from: process.env.EMAIL_FROM ?? 'BSMC <onboarding@resend.dev>',
            to: sched.email,
            subject: `📊 ${title} — BSMC (${new Date().toLocaleDateString('ar-SA')})`,
            html,
          }),
        })
        if (!res.ok) {
          const err = await res.json().catch(() => ({})) as { message?: string }
          return NextResponse.json({ error: err.message || 'فشل الإرسال' }, { status: 500 })
        }
      } catch (e: any) {
        return NextResponse.json({ error: e.message || 'فشل الإرسال' }, { status: 500 })
      }
    }

    sched.lastRun = new Date().toISOString()
    writeSchedules(schedules)
    return NextResponse.json({ ok: true, message: key ? 'تم إرسال التقرير بنجاح' : 'تم حفظ الجدول (لم يتم الإرسال — RESEND_API_KEY غير مضبوط)' })
  }

  return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 })
}

/* DELETE — remove schedule */
export async function DELETE(req: NextRequest) {
  const auth = await requireAuth('leads')
  if (auth.error) return auth.error

  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'معرف مطلوب' }, { status: 400 })

  const schedules = readSchedules().filter(s => s.id !== id)
  writeSchedules(schedules)
  return NextResponse.json({ ok: true })
}
