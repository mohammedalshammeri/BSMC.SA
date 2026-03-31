import { create } from 'zustand'
import * as SecureStore from 'expo-secure-store'
import { API_BASE, ENDPOINTS } from '../config/api'
import type { User, UserRole } from '../types/auth'

const TOKEN_KEY = 'bsmc_jwt'

interface AuthStore {
  user: User | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean

  login: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>
  logout: () => Promise<void>
  checkAuth: () => Promise<void>
  getToken: () => Promise<string | null>
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,

  login: async (username, password) => {
    try {
      const res = await fetch(`${API_BASE}${ENDPOINTS.login}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json()

      if (!res.ok || data.error) {
        return { ok: false, error: data.error || 'فشل تسجيل الدخول' }
      }

      const token = data.token
      if (token) {
        await SecureStore.setItemAsync(TOKEN_KEY, token)
        set({ token })
        await get().checkAuth()
        return { ok: true }
      }

      return { ok: false, error: 'لم يتم إرجاع التوكن' }
    } catch (e: any) {
      return { ok: false, error: e.message || 'خطأ في الاتصال' }
    }
  },

  logout: async () => {
    const token = get().token
    try {
      await fetch(`${API_BASE}${ENDPOINTS.logout}`, {
        method: 'POST',
        headers: token ? { 'Cookie': `bsmc_auth=${token}` } : {},
      })
    } catch { /* silent */ }
    await SecureStore.deleteItemAsync(TOKEN_KEY)
    set({ user: null, token: null, isAuthenticated: false })
  },

  checkAuth: async () => {
    set({ isLoading: true })
    try {
      let token = get().token
      if (!token) {
        token = await SecureStore.getItemAsync(TOKEN_KEY)
        if (!token) {
          set({ isLoading: false, isAuthenticated: false, user: null })
          return
        }
        set({ token })
      }

      const res = await fetch(`${API_BASE}${ENDPOINTS.me}`, {
        headers: { 'Cookie': `bsmc_auth=${token}` },
      })

      if (!res.ok) {
        await SecureStore.deleteItemAsync(TOKEN_KEY)
        set({ isLoading: false, isAuthenticated: false, user: null, token: null })
        return
      }

      const data = await res.json()
      set({
        user: {
          id: data.user.id,
          username: data.user.username,
          name: data.user.name,
          role: data.user.role as UserRole,
        },
        isLoading: false,
        isAuthenticated: true,
      })
    } catch {
      set({ isLoading: false, isAuthenticated: false })
    }
  },

  getToken: async () => {
    const token = get().token
    if (token) return token
    const stored = await SecureStore.getItemAsync(TOKEN_KEY)
    if (stored) set({ token: stored })
    return stored
  },
}))

// Helper: authenticated fetch
export async function apiFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = await useAuthStore.getState().getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  }
  if (token) headers['Cookie'] = `bsmc_auth=${token}`

  return fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  })
}

// Helper: fetch JSON data section
export async function fetchSection(section: string): Promise<any[]> {
  const res = await apiFetch(`${ENDPOINTS.data}?section=${section}`)
  if (!res.ok) return []
  const data = await res.json()
  return data.data || data || []
}

// Helper: save data section
export async function saveSection(section: string, data: any[]): Promise<boolean> {
  const res = await apiFetch(ENDPOINTS.data, {
    method: 'POST',
    body: JSON.stringify({ section, data }),
  })
  return res.ok
}
