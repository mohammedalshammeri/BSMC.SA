import { NextResponse } from 'next/server'
import { requireAuth } from '@/lib/requireAuth'
import { createNotification, getNotifications } from '@/lib/notifications'
import { getData } from '@/lib/db'

type Contract = {
  id: string; number: string; clientName: string
  endDate: string; status: string
}

export async function GET() {
  const auth = await requireAuth('finance_contracts')
  if (auth.error) return auth.error

  const contracts = await getData('finance_contracts') as Contract[]
  const existingNotifs = await getNotifications()
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const in30 = new Date(today); in30.setDate(in30.getDate() + 30)

  // Find active contracts expiring within 30 days
  const expiring = contracts.filter(c => {
    if (c.status !== 'active') return false
    if (!c.endDate) return false
    const end = new Date(c.endDate)
    return end >= today && end <= in30
  })

  let created = 0
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

  for (const contract of expiring) {
    // Avoid duplicate notifications for same contract within last 7 days
    const alreadyNotified = existingNotifs.some(n =>
      n.href === '/admin/finance/contracts' &&
      n.title?.includes(contract.clientName) &&
      new Date(n.createdAt) > sevenDaysAgo
    )
    if (alreadyNotified) continue

    const end = new Date(contract.endDate)
    const days = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

    await createNotification({
      id: `expiry_contract_${contract.id}_${contract.endDate}`,
      icon: days <= 7 ? '🔴' : '⚠️',
      title: `عقد ${contract.clientName} ينتهي خلال ${days} يوم`,
      body: `${contract.number} · تاريخ الانتهاء: ${contract.endDate}`,
      href: '/admin/finance/contracts',
    })
    created++
  }

  return NextResponse.json({ checked: expiring.length, created })
}
