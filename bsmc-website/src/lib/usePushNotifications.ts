'use client'

import { useState, useEffect, useCallback } from 'react'

export function usePushNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>('default')
  const [subscribed, setSubscribed] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermission(Notification.permission)
    }
  }, [])

  const registerSW = useCallback(async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return null
    const reg = await navigator.serviceWorker.register('/sw-push.js')
    await navigator.serviceWorker.ready
    return reg
  }, [])

  const subscribe = useCallback(async () => {
    setLoading(true)
    try {
      const perm = await Notification.requestPermission()
      setPermission(perm)
      if (perm !== 'granted') { setLoading(false); return false }

      const reg = await registerSW()
      if (!reg) { setLoading(false); return false }

      // Use a VAPID-less subscription for local notifications
      const sub = await reg.pushManager.getSubscription()
      if (!sub) {
        // For local push, we just register the SW — browser notifications via SW
        // Without a VAPID key, we use the Notification API directly
      }

      // Register with server
      await fetch('/api/admin/notifications/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription: { endpoint: `local_${Date.now()}`, type: 'browser' } }),
      })

      setSubscribed(true)
      setLoading(false)
      return true
    } catch {
      setLoading(false)
      return false
    }
  }, [registerSW])

  /** Show a local browser notification */
  const showNotification = useCallback(async (title: string, body: string, url?: string) => {
    if (Notification.permission !== 'granted') return
    try {
      const reg = await navigator.serviceWorker.getRegistration('/sw-push.js')
      if (reg) {
        reg.showNotification(title, {
          body, dir: 'rtl', lang: 'ar', tag: `bsmc-${Date.now()}`,
          data: { url: url || '/admin' },
        })
      } else {
        new Notification(title, { body, dir: 'rtl', lang: 'ar' })
      }
    } catch {
      new Notification(title, { body, dir: 'rtl', lang: 'ar' })
    }
  }, [])

  return { permission, subscribed, loading, subscribe, showNotification }
}
