import { getData, setData } from './db'

export type Notification = {
  id: string
  icon: string
  title: string
  body: string
  href: string
  read: boolean
  createdAt: string
}

export type NotificationInput =
  Omit<Notification, 'id' | 'read' | 'createdAt'> &
  Partial<Pick<Notification, 'id' | 'read' | 'createdAt'>>

export async function getNotifications(limit?: number): Promise<Notification[]> {
  const notifs = await getData('notifications') as Notification[]
  const sorted = Array.isArray(notifs)
    ? [...notifs].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    : []
  return typeof limit === 'number' ? sorted.slice(0, limit) : sorted
}

export async function saveNotifications(data: Notification[]): Promise<void> {
  await setData('notifications', data)
}

export async function createNotification(n: NotificationInput): Promise<void> {
  try {
    const notifs = await getNotifications()
    const entry: Notification = {
      ...n,
      id: n.id ?? `notif_${Date.now()}`,
      read: n.read ?? false,
      createdAt: n.createdAt ?? new Date().toISOString(),
    }
    // Keep at most 200 notifications
    const updated = [entry, ...notifs.filter(item => item.id !== entry.id)].slice(0, 200)
    await saveNotifications(updated)
  } catch { /* non-critical */ }
}
