import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/requireAuth'
import { getData, setData } from '@/lib/db'

/* ── Types ─────────────────────────────────────────────── */
type LineItem = { description: string; quantity: number; unitPrice: number }

type RecurringInvoice = {
  id: string; name: string; clientName: string; clientEmail: string; clientPhone: string
  items: LineItem[]; discount: number; tax: number
  frequency: 'monthly' | 'quarterly' | 'biannual' | 'annual'
  startDate: string; nextDueDate: string; endDate: string
  autoGenerate: boolean; status: 'active' | 'paused' | 'ended'
  lastGeneratedAt: string; timesGenerated: number; notes: string; createdAt: string
}

type Invoice = {
  id: string; number: string; clientName: string; clientPhone: string; clientEmail: string
  date: string; dueDate: string; items: LineItem[]; discount: number; tax: number
  status: string; notes: string; relatedQuote: string; createdAt: string
}

/* ── Helpers ────────────────────────────────────────────── */
const FREQ_DAYS: Record<string, number> = {
  monthly: 30, quarterly: 90, biannual: 182, annual: 365,
}

function advanceDate(from: string, freq: string): string {
  const d = new Date(from)
  d.setDate(d.getDate() + (FREQ_DAYS[freq] || 30))
  return d.toISOString().slice(0, 10)
}

function genInvoiceNumber(existing: Invoice[]): string {
  const year = new Date().getFullYear()
  const nums = existing
    .map(i => parseInt(i.number?.split('-').pop() || '0'))
    .filter(n => !isNaN(n))
  return `INV-${year}-${String(Math.max(0, ...nums) + 1).padStart(3, '0')}`
}

async function readJson<T>(section: string): Promise<T[]> {
  return getData(section) as Promise<T[]>
}

async function writeJson(section: string, data: unknown) {
  await setData(section, data as unknown[])
}

/* ── POST /api/admin/finance/check-recurring ────────────── */
export async function POST(req: NextRequest) {
  const auth = await requireAuth()
  if (auth.error) return auth.error

  const today = new Date().toISOString().slice(0, 10)

  const [recurring, invoices] = await Promise.all([
    readJson<RecurringInvoice>('finance_recurring_invoices'),
    readJson<Invoice>('finance_invoices'),
  ])

  let generated = 0
  let currentInvoices = [...invoices]

  const updatedRecurring = recurring.map(r => {
    // Skip if not active or autoGenerate is off
    if (r.status !== 'active' || !r.autoGenerate) return r

    // Auto-end if past endDate
    if (r.endDate && r.endDate < today) {
      return { ...r, status: 'ended' as const }
    }

    // Not due yet
    if (r.nextDueDate > today) return r

    // Generate the invoice
    const newInvoice: Invoice = {
      id: `inv_auto_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      number: genInvoiceNumber(currentInvoices),
      clientName: r.clientName,
      clientPhone: r.clientPhone,
      clientEmail: r.clientEmail,
      date: today,
      dueDate: advanceDate(today, r.frequency),
      items: r.items,
      discount: r.discount,
      tax: r.tax,
      status: 'unpaid',
      notes: `فاتورة متكررة تلقائية — ${r.name}${r.notes ? `\n${r.notes}` : ''}`,
      relatedQuote: '',
      createdAt: new Date().toISOString(),
    }

    currentInvoices = [...currentInvoices, newInvoice]
    generated++

    return {
      ...r,
      lastGeneratedAt: new Date().toISOString(),
      timesGenerated: (r.timesGenerated || 0) + 1,
      nextDueDate: advanceDate(r.nextDueDate, r.frequency),
    }
  })

  if (generated > 0 || updatedRecurring.some((r, i) => r.status !== recurring[i].status)) {
    await Promise.all([
      writeJson('finance_invoices', currentInvoices),
      writeJson('finance_recurring_invoices', updatedRecurring),
    ])
  }

  return NextResponse.json({ generated, checked: recurring.length })
}
