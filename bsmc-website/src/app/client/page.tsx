'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'

export default function ClientPortalEntryPage() {
  const [token, setToken]   = useState('')
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const t = token.trim()
    if (!t) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/client/portal/${encodeURIComponent(t)}`)
      if (res.ok) {
        router.push(`/client/${encodeURIComponent(t)}`)
      } else {
        const data = await res.json().catch(() => ({}))
        setError(data.error ?? 'رمز الوصول غير صحيح، تحقق من الرابط المُرسَل إليك')
      }
    } catch {
      setError('حدث خطأ في الاتصال، يرجى المحاولة مرة أخرى')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div dir="rtl" className="flex flex-col items-center justify-center min-h-[60vh] py-16">
      {/* Icon */}
      <div className="w-16 h-16 rounded-2xl bg-[var(--bsmc-gold)]/10 border border-[var(--bsmc-gold)]/20 flex items-center justify-center mb-6">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--bsmc-gold)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0110 0v4" />
        </svg>
      </div>

      <h1 className="text-2xl font-bold text-white mb-2">بوابة العملاء</h1>
      <p className="text-white/40 text-sm text-center max-w-sm mb-10">
        أدخل رمز الوصول الخاص بك للاطلاع على عروض الأسعار والفواتير والعقود المرتبطة بحسابك
      </p>

      <form onSubmit={submit} className="w-full max-w-sm space-y-4">
        <div>
          <label className="block text-white/50 text-xs mb-1.5">رمز الوصول</label>
          <input
            type="text"
            value={token}
            onChange={e => setToken(e.target.value)}
            placeholder="الصق رمز الوصول هنا..."
            autoFocus
            className="w-full bg-[#181824] border border-white/[0.12] rounded-xl px-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-[var(--bsmc-gold)]/60 transition-colors font-mono"
          />
        </div>
        {error && (
          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5">
            <span className="text-red-400 text-lg">⚠</span>
            <p className="text-red-300 text-xs">{error}</p>
          </div>
        )}
        <button
          type="submit"
          disabled={loading || !token.trim()}
          className="w-full bg-[var(--bsmc-gold)] hover:bg-[#52948e] disabled:opacity-40 text-black font-bold py-3 rounded-xl transition-colors text-sm"
        >
          {loading ? 'جار التحقق...' : 'عرض ملفي'}
        </button>
      </form>

      <p className="text-white/20 text-xs mt-8 text-center max-w-xs">
        هل لديك رابط مباشر؟ ابحث في بريدك الإلكتروني عن الرسالة المُرسَلة من فريق BSMC
      </p>
    </div>
  )
}
