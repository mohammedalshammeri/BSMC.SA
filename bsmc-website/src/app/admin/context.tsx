'use client'

import { createContext, useContext } from 'react'
import type { JWTPayload, UserRole } from '@/lib/auth'

export type { JWTPayload, UserRole }

export interface AdminCtx {
  user: JWTPayload | null
  authed: boolean
  canAccess: (section: string) => boolean
}

export const AdminContext = createContext<AdminCtx>({
  user:      null,
  authed:    false,
  canAccess: () => false,
})

export const useAdmin = () => useContext(AdminContext)
