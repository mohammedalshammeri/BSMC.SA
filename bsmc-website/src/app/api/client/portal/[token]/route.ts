import { NextRequest, NextResponse } from 'next/server'
import { getData } from '@/lib/db'

type Client = {
  id: string; name: string; company: string; phone: string; email: string
  city: string; type: string; status: string; portalToken?: string
}
type LineItem = { description: string; quantity: number; unitPrice: number }
type Invoice = {
  id: string; number: string; clientName: string; clientEmail: string
  date: string; dueDate: string; items: LineItem[]; discount: number; tax: number
  status: string; notes: string; createdAt: string
}
type Quote = {
  id: string; number: string; clientName: string; clientEmail: string
  date: string; validUntil: string; items: LineItem[]; discount: number; tax: number
  status: string; notes: string; createdAt: string
}
type Contract = {
  id: string; number: string; clientName: string; clientEmail: string
  date: string; startDate: string; endDate: string; items: LineItem[]
  discount: number; tax: number; status: string; terms: string; notes: string; createdAt: string
}

function calcTotal(items: LineItem[], discount: number, tax: number) {
  const sub = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
  const after = sub * (1 - discount / 100)
  return after * (1 + tax / 100)
}

function matchDoc<T extends { clientName: string; clientEmail?: string }>(
  docs: T[], client: Client
): T[] {
  const name  = client.name.trim().toLowerCase()
  const email = client.email.trim().toLowerCase()
  return docs.filter(d => {
    const dn = d.clientName?.trim().toLowerCase()
    const de = (d.clientEmail ?? '').trim().toLowerCase()
    return dn === name || (email && de === email)
  })
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params
  if (!token || token.length < 8) {
    return NextResponse.json({ error: 'رمز غير صالح' }, { status: 400 })
  }

  const clients = await getData('crm_clients') as Client[]
  const client  = clients.find(c => c.portalToken === token)
  if (!client) {
    return NextResponse.json({ error: 'رمز الوصول غير صحيح أو منتهي الصلاحية' }, { status: 404 })
  }

  const [allInvoices, allQuotes, allContracts] = await Promise.all([
    getData('finance_invoices'),
    getData('finance_quotes'),
    getData('finance_contracts'),
  ]) as [Invoice[], Quote[], Contract[]]
  const invoices  = matchDoc(allInvoices, client)
  const quotes    = matchDoc(allQuotes, client)
  const contracts = matchDoc(allContracts, client)

  // Enrich each with a computed total, strip admin-only notes
  const sanitizeInvoice = (inv: Invoice) => ({
    id: inv.id, number: inv.number, date: inv.date, dueDate: inv.dueDate,
    items: inv.items, discount: inv.discount, tax: inv.tax, status: inv.status,
    total: calcTotal(inv.items, inv.discount, inv.tax),
  })
  const sanitizeQuote = (q: Quote) => ({
    id: q.id, number: q.number, date: q.date, validUntil: q.validUntil,
    items: q.items, discount: q.discount, tax: q.tax, status: q.status,
    total: calcTotal(q.items, q.discount, q.tax),
  })
  const sanitizeContract = (c: Contract) => ({
    id: c.id, number: c.number, date: c.date, startDate: c.startDate, endDate: c.endDate,
    items: c.items, discount: c.discount, tax: c.tax, status: c.status, terms: c.terms,
    total: calcTotal(c.items, c.discount, c.tax),
  })

  return NextResponse.json({
    client: {
      name: client.name,
      company: client.company,
      email: client.email,
      city: client.city,
      type: client.type,
    },
    invoices:  invoices.map(sanitizeInvoice),
    quotes:    quotes.map(sanitizeQuote),
    contracts: contracts.map(sanitizeContract),
  })
}
