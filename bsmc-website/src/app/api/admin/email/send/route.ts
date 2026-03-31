import { NextRequest, NextResponse } from 'next/server'
import { readFileSync, writeFileSync } from 'fs'
import { join } from 'path'
import { requireAuth } from '@/lib/requireAuth'

const DATA = join(process.cwd(), 'public', 'data')

function readJSON<T>(file: string): T[] {
  try {
    const raw = readFileSync(join(DATA, file), 'utf-8').trim()
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}
function writeJSON(file: string, data: unknown) {
  writeFileSync(join(DATA, file), JSON.stringify(data, null, 2), 'utf-8')
}

type LineItem = { description: string; quantity: number; unitPrice: number }
type Invoice = {
  id: string; number: string; clientName: string; clientEmail: string
  date: string; dueDate: string; items: LineItem[]; discount: number; tax: number
  status: string; notes: string
}
type Quote = {
  id: string; number: string; clientName: string; clientEmail: string
  date: string; validUntil: string; items: LineItem[]; discount: number; tax: number
  status: string; notes: string
}

function calcTotal(items: LineItem[], discount: number, tax: number) {
  const sub = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
  return sub * (1 - discount / 100) * (1 + tax / 100)
}
const SAR = (v: number) => v.toLocaleString('ar-SA', { minimumFractionDigits: 2 }) + ' ر.س'

async function sendViaResend(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY
  if (!key) throw new Error('RESEND_API_KEY غير مضبوط — أضفه في ملف .env.local')
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.EMAIL_FROM ?? 'BSMC <onboarding@resend.dev>', to, subject, html }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { message?: string }
    throw new Error(err.message ?? 'فشل إرسال البريد الإلكتروني')
  }
}

function baseEmail(title: string, body: string) {
  return `<!DOCTYPE html><html dir="rtl" lang="ar">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title></head>
<body style="margin:0;padding:0;background:#f0f0f5;font-family:Arial,Helvetica,sans-serif;direction:rtl">
<div style="max-width:620px;margin:32px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 32px rgba(0,0,0,.12)">
  <div style="background:#111827;padding:28px 32px;display:flex;align-items:center;gap:16px">
    <div>
      <p style="margin:0;color:#63A59F;font-size:22px;font-weight:900;letter-spacing:-0.5px">BSMC</p>
      <p style="margin:4px 0 0;color:#63A59F;font-size:9px;letter-spacing:3px;opacity:.7">BUSINESS SOLUTIONS MARKETING</p>
    </div>
  </div>
  ${body}
  <div style="background:#f8f8fc;padding:20px 32px;border-top:1px solid #eee;text-align:center">
    <p style="margin:0;color:#aaa;font-size:12px">للاستفسار: <a href="mailto:info@bsmc.sa" style="color:#63A59F;text-decoration:none">info@bsmc.sa</a></p>
    <p style="margin:6px 0 0;color:#ccc;font-size:10px">© ${new Date().getFullYear()} شركة حلول الأعمال للتسويق ذ.م.م — جميع الحقوق محفوظة</p>
  </div>
</div></body></html>`
}

function itemsTable(items: LineItem[]) {
  const rows = items.map((it, i) => `
    <tr style="background:${i % 2 === 0 ? '#fafafe' : '#fff'}">
      <td style="padding:10px 14px;font-size:13px;color:#333;border-bottom:1px solid #f0f0f5">${it.description}</td>
      <td style="padding:10px 14px;text-align:center;font-size:12px;color:#666;border-bottom:1px solid #f0f0f5;font-family:monospace">${it.quantity}</td>
      <td style="padding:10px 14px;text-align:left;font-size:12px;color:#555;border-bottom:1px solid #f0f0f5;font-family:monospace">${SAR(it.unitPrice)}</td>
      <td style="padding:10px 14px;text-align:left;font-size:12px;font-weight:600;border-bottom:1px solid #f0f0f5;font-family:monospace">${SAR(it.quantity * it.unitPrice)}</td>
    </tr>`).join('')
  return `<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-bottom:20px">
    <thead><tr style="background:#111827">
      <th style="padding:10px 14px;text-align:right;color:rgba(255,255,255,.7);font-size:11px;font-weight:600">الوصف</th>
      <th style="padding:10px 14px;text-align:center;color:rgba(255,255,255,.7);font-size:11px;font-weight:600">الكمية</th>
      <th style="padding:10px 14px;text-align:left;color:rgba(255,255,255,.7);font-size:11px;font-weight:600;direction:ltr">سعر الوحدة</th>
      <th style="padding:10px 14px;text-align:left;color:rgba(255,255,255,.7);font-size:11px;font-weight:600;direction:ltr">الإجمالي</th>
    </tr></thead>
    <tbody>${rows}</tbody>
  </table>`
}

function totalsBlock(items: LineItem[], discount: number, tax: number) {
  const sub = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
  const disc = sub * discount / 100
  const after = sub - disc
  const taxAmt = after * tax / 100
  const total = after + taxAmt
  return `<div style="display:flex;justify-content:flex-end;margin-bottom:24px">
    <div style="min-width:260px">
      ${disc > 0 ? `<div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px;color:#777;border-bottom:1px solid #f0f0f5"><span>الإجمالي الفرعي</span><span style="font-family:monospace">${SAR(sub)}</span></div>
      <div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px;color:#F59E0B;border-bottom:1px solid #f0f0f5"><span>خصم (${discount}%)</span><span style="font-family:monospace">−${SAR(disc)}</span></div>` : ''}
      <div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px;color:#777;border-bottom:1px solid #f0f0f5"><span>ضريبة القيمة المضافة (${tax}%)</span><span style="font-family:monospace">${SAR(taxAmt)}</span></div>
      <div style="display:flex;justify-content:space-between;padding:12px 0;font-size:16px;font-weight:700;border-top:3px solid #63A59F;margin-top:4px"><span>الإجمالي ${discount > 0 ? 'بعد الخصم' : 'المستحق'}</span><span style="color:#63A59F;font-family:monospace">${SAR(total)}</span></div>
    </div>
  </div>`
}

function invoiceEmailHTML(inv: Invoice) {
  const table = itemsTable(inv.items)
  const totals = totalsBlock(inv.items, inv.discount, inv.tax)
  const body = `
  <div style="padding:28px 32px">
    <div style="background:#f8f8fc;border-radius:10px;padding:18px 20px;margin-bottom:22px;display:flex;justify-content:space-between;align-items:flex-start;gap:16px">
      <div>
        <p style="margin:0 0 4px;color:#aaa;font-size:10px;letter-spacing:2px;text-transform:uppercase">فاتورة إلى</p>
        <p style="margin:0;font-size:18px;font-weight:700;color:#111">${inv.clientName}</p>
      </div>
      <div style="text-align:left">
        <p style="margin:0;color:#63A59F;font-size:15px;font-weight:700;font-family:monospace">${inv.number}</p>
        <p style="margin:4px 0 0;color:#aaa;font-size:11px">تاريخ الإصدار: ${inv.date}</p>
        ${inv.dueDate ? `<p style="margin:3px 0 0;color:#EF4444;font-size:11px">الاستحقاق: <b>${inv.dueDate}</b></p>` : ''}
      </div>
    </div>
    ${table}${totals}
    ${inv.notes ? `<div style="background:#f8f8fc;border-right:4px solid #63A59F;padding:14px 16px;border-radius:4px;margin-top:4px">
      <p style="margin:0 0 5px;color:#aaa;font-size:10px;letter-spacing:2px">ملاحظات</p>
      <p style="margin:0;font-size:13px;color:#555;line-height:1.6">${inv.notes}</p>
    </div>` : ''}
    <p style="margin:24px 0 0;font-size:13px;color:#777;text-align:center">شكراً لتعاملكم مع شركة BSMC — نتطلع إلى خدمتكم</p>
  </div>`
  return baseEmail(`فاتورة ${inv.number}`, body)
}

function quoteEmailHTML(q: Quote) {
  const table = itemsTable(q.items)
  const totals = totalsBlock(q.items, q.discount, q.tax)
  const body = `
  <div style="padding:28px 32px">
    <p style="margin:0 0 20px;font-size:16px;color:#111;font-weight:600">مرحباً ${q.clientName}،</p>
    <p style="margin:0 0 22px;font-size:14px;color:#555;line-height:1.7">يسعدنا تقديم عرض السعر التالي لخدماتنا. نأمل أن يلبي توقعاتكم.</p>
    <div style="background:#f8f8fc;border-radius:10px;padding:18px 20px;margin-bottom:22px;display:flex;justify-content:space-between;align-items:flex-start;gap:16px">
      <div>
        <p style="margin:0 0 4px;color:#aaa;font-size:10px;letter-spacing:2px;text-transform:uppercase">عرض سعر</p>
        <p style="margin:0;color:#63A59F;font-size:15px;font-weight:700;font-family:monospace">${q.number}</p>
      </div>
      <div style="text-align:left">
        <p style="margin:0;color:#aaa;font-size:11px">تاريخ الإصدار: ${q.date}</p>
        ${q.validUntil ? `<p style="margin:3px 0 0;color:#F59E0B;font-size:11px">صالح حتى: <b>${q.validUntil}</b></p>` : ''}
      </div>
    </div>
    ${table}${totals}
    ${q.notes ? `<div style="background:#f8f8fc;border-right:4px solid #63A59F;padding:14px 16px;border-radius:4px;margin-bottom:20px">
      <p style="margin:0 0 5px;color:#aaa;font-size:10px;letter-spacing:2px">ملاحظات</p>
      <p style="margin:0;font-size:13px;color:#555;line-height:1.6">${q.notes}</p>
    </div>` : ''}
    <div style="background:#e8faf5;border-radius:10px;padding:20px 24px;text-align:center;margin-top:8px">
      <p style="margin:0 0 6px;font-size:15px;font-weight:700;color:#111">هل أعجبك عرضنا؟</p>
      <p style="margin:0 0 14px;font-size:13px;color:#555">تواصل معنا الآن لإتمام الاتفاقية وبدء العمل</p>
      <a href="mailto:info@bsmc.sa" style="display:inline-block;background:#63A59F;color:white;padding:11px 28px;border-radius:25px;text-decoration:none;font-size:13px;font-weight:700">📩 تواصل معنا</a>
    </div>
  </div>`
  return baseEmail(`عرض سعر ${q.number}`, body)
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth('finance_invoices')
  if (auth.error) return auth.error

  const body = await req.json().catch(() => ({})) as { docType?: string; docId?: string }
  const { docType, docId } = body

  if (!docType || !docId) {
    return NextResponse.json({ error: 'docType و docId مطلوبان' }, { status: 400 })
  }

  try {
    if (docType === 'invoice') {
      const list = readJSON<Invoice>('finance_invoices.json')
      const inv = list.find(i => i.id === docId)
      if (!inv) return NextResponse.json({ error: 'الفاتورة غير موجودة' }, { status: 404 })
      if (!inv.clientEmail?.trim()) return NextResponse.json({ error: 'لا يوجد بريد إلكتروني للعميل' }, { status: 400 })

      await sendViaResend(inv.clientEmail, `فاتورة ${inv.number} من شركة BSMC`, invoiceEmailHTML(inv))

      // Update status → sent
      writeJSON('finance_invoices.json', list.map(i => i.id === docId ? { ...i, status: 'sent' } : i))
      return NextResponse.json({ ok: true })
    }

    if (docType === 'quote') {
      const list = readJSON<Quote>('finance_quotes.json')
      const q = list.find(i => i.id === docId)
      if (!q) return NextResponse.json({ error: 'عرض السعر غير موجود' }, { status: 404 })
      if (!q.clientEmail?.trim()) return NextResponse.json({ error: 'لا يوجد بريد إلكتروني للعميل' }, { status: 400 })

      await sendViaResend(q.clientEmail, `عرض سعر ${q.number} من شركة BSMC`, quoteEmailHTML(q))

      writeJSON('finance_quotes.json', list.map(i => i.id === docId ? { ...i, status: 'sent' } : i))
      return NextResponse.json({ ok: true })
    }

    if (docType === 'reminder') {
      const list = readJSON<Invoice>('finance_invoices.json')
      const inv = list.find(i => i.id === docId)
      if (!inv) return NextResponse.json({ error: 'الفاتورة غير موجودة' }, { status: 404 })
      if (!inv.clientEmail?.trim()) return NextResponse.json({ error: 'لا يوجد بريد إلكتروني للعميل' }, { status: 400 })

      const total = calcTotal(inv.items, inv.discount, inv.tax)
      const reminderHTML = baseEmail(`تذكير: فاتورة ${inv.number} مستحقة السداد`, `
      <div style="padding:28px 32px">
        <div style="background:#FEF3C7;border-right:4px solid #F59E0B;border-radius:8px;padding:16px 20px;margin-bottom:24px">
          <p style="margin:0;font-size:14px;font-weight:700;color:#92400E">⏰ تذكير بفاتورة مستحقة السداد</p>
        </div>
        <p style="margin:0 0 16px;font-size:15px;color:#111;font-weight:600">مرحباً ${inv.clientName}،</p>
        <p style="margin:0 0 20px;font-size:14px;color:#555;line-height:1.7">نودّ تذكيركم بأن الفاتورة رقم <strong style="color:#111;font-family:monospace">${inv.number}</strong> لا تزال بانتظار السداد.</p>
        <div style="background:#f8f8fc;border-radius:10px;padding:20px 24px;margin-bottom:24px">
          <div style="display:flex;justify-content:space-between;margin-bottom:10px">
            <span style="color:#888;font-size:13px">رقم الفاتورة</span>
            <span style="font-family:monospace;font-weight:700;color:#63A59F">${inv.number}</span>
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:10px">
            <span style="color:#888;font-size:13px">تاريخ الإصدار</span>
            <span style="font-size:13px">${inv.date}</span>
          </div>
          ${inv.dueDate ? `<div style="display:flex;justify-content:space-between;margin-bottom:10px">
            <span style="color:#888;font-size:13px">تاريخ الاستحقاق</span>
            <span style="font-size:13px;color:#EF4444;font-weight:600">${inv.dueDate}</span>
          </div>` : ''}
          <div style="display:flex;justify-content:space-between;border-top:2px solid #63A59F;padding-top:12px;margin-top:6px">
            <span style="font-size:15px;font-weight:700;color:#111">المبلغ المستحق</span>
            <span style="font-size:17px;font-weight:800;color:#63A59F;font-family:monospace">${SAR(total)}</span>
          </div>
        </div>
        <p style="margin:0 0 20px;font-size:13px;color:#777;line-height:1.7">نرجو منكم تسوية المبلغ في أقرب وقت ممكن. للاستفسار أو في حال واجهتم أي مشكلة، لا تترددوا في التواصل معنا.</p>
        <div style="text-align:center">
          <a href="mailto:info@bsmc.sa" style="display:inline-block;background:#63A59F;color:white;padding:11px 28px;border-radius:25px;text-decoration:none;font-size:13px;font-weight:700">📩 تواصل معنا</a>
        </div>
      </div>`)

      await sendViaResend(inv.clientEmail, `تذكير: فاتورة ${inv.number} مستحقة السداد — BSMC`, reminderHTML)
      return NextResponse.json({ ok: true })
    }

    if (docType === 'contract_expiry') {
      type Contract = { id: string; number: string; clientName: string; clientEmail: string; endDate: string; items: LineItem[]; discount: number; tax: number; notes: string }
      const list = readJSON<Contract>('finance_contracts.json')
      const c = list.find(i => i.id === docId)
      if (!c) return NextResponse.json({ error: 'العقد غير موجود' }, { status: 404 })
      if (!c.clientEmail?.trim()) return NextResponse.json({ error: 'لا يوجد بريد إلكتروني للعميل' }, { status: 400 })

      const daysLeft = c.endDate ? Math.ceil((new Date(c.endDate).getTime() - Date.now()) / 86400000) : null
      const total = calcTotal(c.items, c.discount, c.tax)
      const expiryHTML = baseEmail(`تذكير: انتهاء عقد ${c.number}`, `
      <div style="padding:28px 32px">
        <div style="background:#FEF3C7;border-right:4px solid #F59E0B;border-radius:8px;padding:16px 20px;margin-bottom:24px">
          <p style="margin:0;font-size:14px;font-weight:700;color:#92400E">⏰ تذكير بانتهاء العقد${daysLeft !== null && daysLeft > 0 ? ` خلال ${daysLeft} يوم` : ''}</p>
        </div>
        <p style="margin:0 0 16px;font-size:15px;color:#111;font-weight:600">مرحباً ${c.clientName}،</p>
        <p style="margin:0 0 20px;font-size:14px;color:#555;line-height:1.7">نودّ إحاطتكم بأن عقد الخدمات رقم <strong style="color:#111;font-family:monospace">${c.number}</strong> ${daysLeft !== null && daysLeft <= 0 ? 'قد انتهت مدته' : `سينتهي في تاريخ <strong>${c.endDate}</strong>`}.</p>
        <div style="background:#f8f8fc;border-radius:10px;padding:20px 24px;margin-bottom:24px">
          <div style="display:flex;justify-content:space-between;margin-bottom:10px">
            <span style="color:#888;font-size:13px">رقم العقد</span>
            <span style="font-family:monospace;font-weight:700;color:#63A59F">${c.number}</span>
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:10px">
            <span style="color:#888;font-size:13px">تاريخ الانتهاء</span>
            <span style="font-size:13px;color:#F59E0B;font-weight:600">${c.endDate}</span>
          </div>
          <div style="display:flex;justify-content:space-between;border-top:2px solid #63A59F;padding-top:12px;margin-top:6px">
            <span style="font-size:15px;font-weight:700;color:#111">قيمة العقد</span>
            <span style="font-size:17px;font-weight:800;color:#63A59F;font-family:monospace">${SAR(total)}</span>
          </div>
        </div>
        <p style="margin:0 0 20px;font-size:13px;color:#777;line-height:1.7">للتجديد أو الاستفسار، لا تترددوا في التواصل معنا. يسعدنا الاستمرار في تقديم خدماتنا لكم.</p>
        <div style="text-align:center">
          <a href="mailto:info@bsmc.sa" style="display:inline-block;background:#63A59F;color:white;padding:11px 28px;border-radius:25px;text-decoration:none;font-size:13px;font-weight:700">📩 تواصل للتجديد</a>
        </div>
      </div>`)

      await sendViaResend(c.clientEmail, `تذكير: انتهاء عقد ${c.number} — BSMC`, expiryHTML)
      return NextResponse.json({ ok: true })
    }

    return NextResponse.json({ error: 'نوع غير مدعوم' }, { status: 400 })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'خطأ في الإرسال'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
