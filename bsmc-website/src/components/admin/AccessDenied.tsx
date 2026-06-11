'use client'

import Link from 'next/link'

type Props = {
  pageLabel?: string
  onBack?: () => void
}

export default function AccessDenied({ pageLabel, onBack }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-6" dir="rtl">
      <div className="w-20 h-20 rounded-3xl bg-red-50 border border-red-100 flex items-center justify-center text-3xl mb-6">
        🔒
      </div>
      <h1 className="text-2xl font-black text-[#1E293B] mb-2">لا تملك صلاحية الوصول</h1>
      <p className="text-[#64748B] max-w-md mb-6">
        {pageLabel
          ? `صفحة «${pageLabel}» غير متاحة لدورك الحالي في النظام.`
          : 'هذه الصفحة غير متاحة لدورك الحالي في النظام.'}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="px-5 py-2.5 rounded-xl bg-[#4318FF] text-white font-bold text-sm hover:bg-[#3311DB] transition-colors"
          >
            العودة للوحة التحكم
          </button>
        ) : (
          <Link
            href="/admin"
            className="px-5 py-2.5 rounded-xl bg-[#4318FF] text-white font-bold text-sm hover:bg-[#3311DB] transition-colors"
          >
            العودة للوحة التحكم
          </Link>
        )}
        <Link
          href="/admin/my-dashboard"
          className="px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-[#64748B] font-bold text-sm hover:bg-slate-50 transition-colors"
        >
          لوحتي
        </Link>
      </div>
    </div>
  )
}
