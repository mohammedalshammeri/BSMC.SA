'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

type UserRole = 'superadmin' | 'admin' | 'manager' | 'employee'

type User = {
  id: string
  name: string
  username: string
  role: UserRole
  active: boolean
  createdAt: string
}

const ROLE_LABELS: Record<UserRole, { ar: string; color: string; bg: string }> = {
  superadmin: { ar: 'مدير عام',  color: 'text-purple-400', bg: 'bg-purple-500/12 border-purple-500/25' },
  admin:      { ar: 'مشرف',      color: 'text-[#63A59F]',  bg: 'bg-[#63A59F]/12 border-[#63A59F]/25' },
  manager:    { ar: 'مدير',      color: 'text-blue-400',   bg: 'bg-blue-500/12 border-blue-500/25' },
  employee:   { ar: 'موظف',      color: 'text-orange-400', bg: 'bg-orange-500/12 border-orange-500/25' },
}

const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  superadmin: ['إدارة المستخدمين', 'المحتوى', 'صندوق الوارد', 'CRM', 'المالية'],
  admin:      ['المحتوى', 'صندوق الوارد', 'CRM', 'المالية'],
  manager:    ['صندوق الوارد', 'CRM', 'المالية'],
  employee:   ['صندوق الوارد'],
}

const ROLES: UserRole[] = ['superadmin', 'admin', 'manager', 'employee']

function emptyForm() {
  return { name: '', username: '', password: '', role: 'employee' as UserRole }
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editUser, setEditUser] = useState<User | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [newPassword, setNewPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/admin/users')
    if (res.ok) setUsers(await res.json())
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const openAdd = () => {
    setForm(emptyForm())
    setNewPassword('')
    setEditUser(null)
    setError('')
    setShowModal(true)
  }

  const openEdit = (u: User) => {
    setForm({ name: u.name, username: u.username, password: '', role: u.role })
    setNewPassword('')
    setEditUser(u)
    setError('')
    setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    if (!editUser && !form.password) {
      setError('كلمة المرور مطلوبة للمستخدم الجديد')
      setSaving(false)
      return
    }

    try {
      if (editUser) {
        const body: Record<string, unknown> = { id: editUser.id, name: form.name, role: form.role }
        if (newPassword) body.password = newPassword
        const res = await fetch('/api/admin/users', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        const data = await res.json()
        if (!res.ok) { setError(data.error); return }
        setUsers(prev => prev.map(u => u.id === editUser.id ? { ...u, ...data } : u))
      } else {
        const res = await fetch('/api/admin/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: form.name, username: form.username, password: form.password, role: form.role }),
        })
        const data = await res.json()
        if (!res.ok) { setError(data.error); return }
        setUsers(prev => [...prev, data])
      }
      setShowModal(false)
      setSuccess(editUser ? 'تم تحديث المستخدم' : 'تم إنشاء المستخدم')
      setTimeout(() => setSuccess(''), 3000)
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (u: User) => {
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: u.id, active: !u.active }),
    })
    if (res.ok) setUsers(prev => prev.map(x => x.id === u.id ? { ...x, active: !u.active } : x))
  }

  const deleteUser = async (u: User) => {
    if (!confirm(`حذف المستخدم "${u.name}" نهائياً؟`)) return
    const res = await fetch(`/api/admin/users?id=${u.id}`, { method: 'DELETE' })
    if (res.ok) setUsers(prev => prev.filter(x => x.id !== u.id))
    else {
      const data = await res.json()
      alert(data.error)
    }
  }

  return (
    <div dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <p className="font-mono text-xs text-purple-400 uppercase tracking-widest mb-1">BSMC // النظام</p>
          <h1 className="text-3xl font-black text-white">المستخدمون والصلاحيات 🔐</h1>
          <p className="text-white/30 text-sm mt-1">{users.length} مستخدم مسجل</p>
        </div>
        <div className="flex items-center gap-3">
          {success && <span className="text-[#63A59F] text-sm font-mono animate-pulse">✓ {success}</span>}
          <button onClick={openAdd}
            className="px-5 py-2.5 bg-purple-500/80 hover:bg-purple-500 text-white font-bold rounded-xl transition-colors text-sm">
            + إضافة مستخدم
          </button>
        </div>
      </div>

      {/* Roles legend */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {ROLES.map(role => (
          <div key={role} className={cn('rounded-xl border p-4', ROLE_LABELS[role].bg)}>
            <p className={cn('font-bold text-sm mb-1', ROLE_LABELS[role].color)}>{ROLE_LABELS[role].ar}</p>
            <div className="space-y-0.5">
              {ROLE_PERMISSIONS[role].map(p => (
                <p key={p} className="text-white/40 text-[10px] font-mono">✓ {p}</p>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Users table */}
      {loading ? (
        <div className="text-white/30 font-mono text-sm py-20 text-center">جاري التحميل...</div>
      ) : users.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-6xl mb-4">👤</p>
          <p className="text-white/40 text-lg font-bold">لا يوجد مستخدمون</p>
        </div>
      ) : (
        <div className="space-y-3">
          {users.map(u => {
            const rl = ROLE_LABELS[u.role]
            return (
              <div key={u.id}
                className={cn('bg-[#181825] border rounded-2xl p-5 flex items-center gap-4 flex-wrap transition-all',
                  u.active ? 'border-white/10' : 'border-white/5 opacity-60')}>
                {/* Avatar */}
                <div className={cn('w-10 h-10 rounded-full border flex items-center justify-center font-black text-sm shrink-0', rl.bg, rl.color)}>
                  {u.name[0]?.toUpperCase()}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-white font-bold text-sm">{u.name}</p>
                    <span className={cn('px-2 py-0.5 rounded-full border text-[10px] font-mono', rl.bg, rl.color)}>
                      {rl.ar}
                    </span>
                    {!u.active && (
                      <span className="px-2 py-0.5 rounded-full border border-white/10 text-[10px] font-mono text-white/30">
                        معطّل
                      </span>
                    )}
                  </div>
                  <p className="text-white/40 text-xs font-mono mt-0.5">@{u.username}</p>
                </div>

                {/* Permissions */}
                <div className="hidden md:flex items-center gap-1 flex-wrap">
                  {ROLE_PERMISSIONS[u.role].map(p => (
                    <span key={p} className="px-2 py-0.5 bg-white/[0.04] border border-white/8 rounded-lg text-white/30 text-[10px] font-mono">
                      {p}
                    </span>
                  ))}
                </div>

                {/* Created */}
                <p className="hidden lg:block text-white/20 text-xs font-mono shrink-0">
                  {new Date(u.createdAt).toLocaleDateString('ar-SA')}
                </p>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => toggleActive(u)}
                    className={cn('px-3 py-1.5 rounded-lg text-xs font-mono border transition-all',
                      u.active
                        ? 'border-white/15 text-white/40 hover:border-red-500/30 hover:text-red-400'
                        : 'border-[#63A59F]/20 text-[#63A59F]/60 hover:border-[#63A59F]/50 hover:text-[#63A59F]')}>
                    {u.active ? 'تعطيل' : 'تفعيل'}
                  </button>
                  <button onClick={() => openEdit(u)}
                    className="px-3 py-1.5 rounded-lg border border-white/15 text-white/50 hover:text-white hover:border-white/30 text-xs font-mono transition-all">
                    تعديل
                  </button>
                  <button onClick={() => deleteUser(u)}
                    className="px-3 py-1.5 rounded-lg border border-red-500/15 text-red-500/40 hover:text-red-400 hover:border-red-500/30 text-xs font-mono transition-all">
                    حذف
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-white/70 backdrop-blur-sm" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="bg-[#181825] border border-white/15 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-white font-black text-lg mb-5">
              {editUser ? `تعديل: ${editUser.name}` : 'إضافة مستخدم جديد'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="text-white/50 text-xs font-mono uppercase tracking-wider mb-1.5 block">الاسم الكامل</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="محمد الأحمد" required
                  className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-purple-500/50 transition-colors" dir="rtl" />
              </div>

              {/* Username — only for new users */}
              {!editUser && (
                <div>
                  <label className="text-white/50 text-xs font-mono uppercase tracking-wider mb-1.5 block">اسم المستخدم</label>
                  <input value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value.toLowerCase().replace(/\s/g, '') }))}
                    placeholder="mohammed" required
                    className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-purple-500/50 transition-colors font-mono" dir="ltr" />
                </div>
              )}

              {/* Password */}
              <div>
                <label className="text-white/50 text-xs font-mono uppercase tracking-wider mb-1.5 block">
                  {editUser ? 'كلمة مرور جديدة (اتركها فارغة للإبقاء)' : 'كلمة المرور'}
                </label>
                <input
                  type="password"
                  value={editUser ? newPassword : form.password}
                  onChange={e => editUser ? setNewPassword(e.target.value) : setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  required={!editUser}
                  className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-purple-500/50 transition-colors font-mono" dir="ltr" />
              </div>

              {/* Role */}
              <div>
                <label className="text-white/50 text-xs font-mono uppercase tracking-wider mb-1.5 block">الصلاحية</label>
                <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value as UserRole }))}
                  className="w-full bg-[#0D0D18] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-purple-500/50 transition-colors">
                  {ROLES.map(r => (
                    <option key={r} value={r} className="bg-[#0D0D18]">
                      {ROLE_LABELS[r].ar} — {ROLE_PERMISSIONS[r].join(', ')}
                    </option>
                  ))}
                </select>
              </div>

              {error && (
                <p className="text-red-400 text-sm bg-red-500/8 border border-red-500/15 rounded-lg px-3 py-2">
                  ⚠ {error}
                </p>
              )}

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving}
                  className="flex-1 bg-purple-500/80 hover:bg-purple-500 text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-40 text-sm">
                  {saving ? '...' : editUser ? 'حفظ التعديلات' : 'إنشاء المستخدم'}
                </button>
                <button type="button" onClick={() => setShowModal(false)}
                  className="px-5 border border-white/10 text-white/50 rounded-xl hover:border-white/20 hover:text-white transition-all text-sm">
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
