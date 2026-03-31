import { NextRequest, NextResponse } from 'next/server'
import { readFileSync, writeFileSync } from 'fs'
import { join } from 'path'
import { createNotification } from '@/lib/notifications'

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

type Client = { id: string; name: string; email: string; portalToken?: string }
type Quote = { id: string; number: string; clientName: string; clientEmail?: string; status: string }
type Contract = { id: string; number: string; clientName: string; clientEmail?: string; status: string }

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({})) as {
    token?: string; docType?: string; docId?: string
  }
  const { token, docType, docId } = body

  if (!token || !docType || !docId) {
    return NextResponse.json({ error: 'بيانات ناقصة' }, { status: 400 })
  }
  // Validate token
  const clients = readJSON<Client>('crm_clients.json')
  const client = clients.find(c => c.portalToken === token)
  if (!client) {
    return NextResponse.json({ error: 'رمز غير صالح' }, { status: 403 })
  }

  const clientName = client.name.trim().toLowerCase()
  const clientEmail = client.email.trim().toLowerCase()

  if (docType === 'quote') {
    const quotes = readJSON<Quote>('finance_quotes.json')
    const q = quotes.find(q => q.id === docId)
    if (!q) return NextResponse.json({ error: 'عرض السعر غير موجود' }, { status: 404 })

    // Confirm ownership by name or email match
    const qName  = q.clientName?.trim().toLowerCase()
    const qEmail = (q.clientEmail ?? '').trim().toLowerCase()
    const owns = qName === clientName || (clientEmail && qEmail === clientEmail)
    if (!owns) return NextResponse.json({ error: 'غير مصرح' }, { status: 403 })

    if (!['sent', 'draft'].includes(q.status)) {
      return NextResponse.json({ error: 'لا يمكن قبول عرض بهذه الحالة' }, { status: 400 })
    }

    writeJSON('finance_quotes.json', quotes.map(item => item.id === docId ? { ...item, status: 'accepted' } : item))

    createNotification({
      icon: '✅',
      title: 'قبول عرض سعر',
      body: `${client.name} قبل عرض السعر ${q.number}`,
      href: '/admin/finance/quotes',
    })
    return NextResponse.json({ ok: true, status: 'accepted' })
  }

  if (docType === 'contract') {
    const contracts = readJSON<Contract>('finance_contracts.json')
    const c = contracts.find(c => c.id === docId)
    if (!c) return NextResponse.json({ error: 'العقد غير موجود' }, { status: 404 })

    const cName  = c.clientName?.trim().toLowerCase()
    const cEmail = (c.clientEmail ?? '').trim().toLowerCase()
    const owns = cName === clientName || (clientEmail && cEmail === clientEmail)
    if (!owns) return NextResponse.json({ error: 'غير مصرح' }, { status: 403 })

    if (c.status !== 'draft') {
      return NextResponse.json({ error: 'لا يمكن تفعيل هذا العقد' }, { status: 400 })
    }

    writeJSON('finance_contracts.json', contracts.map(item => item.id === docId ? { ...item, status: 'active' } : item))

    createNotification({
      icon: '📝',
      title: 'قبول عقد',
      body: `${client.name} وافق على العقد ${c.number}`,
      href: '/admin/finance/contracts',
    })
    return NextResponse.json({ ok: true, status: 'active' })
  }

  return NextResponse.json({ error: 'نوع غير مدعوم' }, { status: 400 })
}
