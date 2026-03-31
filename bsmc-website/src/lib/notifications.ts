import { readFileSync, writeFileSync } from 'fs'
import { join } from 'path'

const FILE = join(process.cwd(), 'public', 'data', 'notifications.json')

export type Notification = {
  id: string
  icon: string
  title: string
  body: string
  href: string
  read: boolean
  createdAt: string
}

function readNotifs(): Notification[] {
  try {
    const raw = readFileSync(FILE, 'utf-8').trim()
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

export function createNotification(n: Omit<Notification, 'id' | 'read' | 'createdAt'>) {
  try {
    const notifs = readNotifs()
    const entry: Notification = {
      ...n,
      id: `notif_${Date.now()}`,
      read: false,
      createdAt: new Date().toISOString(),
    }
    // Keep at most 200 notifications
    const updated = [entry, ...notifs].slice(0, 200)
    writeFileSync(FILE, JSON.stringify(updated, null, 2), 'utf-8')
  } catch { /* non-critical */ }
}
