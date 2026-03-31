import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/requireAuth'
import { getData, setData } from '@/lib/db'

export async function POST(req: NextRequest) {
  const auth = await requireAuth('crm_deals')
  if (auth.error) return auth.error

  const { dealId } = await req.json()
  if (!dealId) return NextResponse.json({ error: 'dealId required' }, { status: 400 })

  type Deal = {
    id: string; title: string; clientName: string; value: number
    stage: string; dueDate: string; notes: string; createdAt: string
  }
  type Invoice = {
    id: string; number: string; clientName: string; clientPhone: string; clientEmail: string
    date: string; dueDate: string; items: { description: string; quantity: number; unitPrice: number }[]
    discount: number; tax: number; status: string; notes: string; relatedQuote: string; createdAt: string
    relatedDeal?: string
  }

  const deals = await getData('crm_deals') as Deal[]
  const deal = deals.find(d => d.id === dealId)
  if (!deal) return NextResponse.json({ error: 'Deal not found' }, { status: 404 })

  const invoices = await getData('finance_invoices') as Invoice[]
  const year = new Date().getFullYear()
  const nums = invoices.map(i => parseInt(i.number.split('-').pop() || '0')).filter(n => !isNaN(n))
  const nextNum = String(Math.max(0, ...nums) + 1).padStart(3, '0')
  const invoiceNumber = `INV-${year}-${nextNum}`

  const newInvoice: Invoice = {
    id: Date.now().toString(),
    number: invoiceNumber,
    clientName: deal.clientName,
    clientPhone: '',
    clientEmail: '',
    date: new Date().toISOString().split('T')[0],
    dueDate: deal.dueDate || '',
    items: [{ description: deal.title, quantity: 1, unitPrice: deal.value }],
    discount: 0,
    tax: 15,
    status: 'draft',
    notes: deal.notes || '',
    relatedQuote: '',
    relatedDeal: deal.id,
    createdAt: new Date().toISOString(),
  }

  await setData('finance_invoices', [...invoices, newInvoice])

  return NextResponse.json({ ok: true, invoiceId: newInvoice.id, invoiceNumber })
}

