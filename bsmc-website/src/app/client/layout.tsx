import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'بوابة العملاء | BSMC',
  description: 'بوابة عملاء شركة حلول الأعمال للتسويق — اطلع على عروض الأسعار والفواتير والعقود الخاصة بك',
}

export default function ClientPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0e0e1a] font-[var(--font-noto-arabic)]">
      {/* Portal Header */}
      <header className="border-b border-white/[0.07] bg-[#181824]/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[var(--bsmc-gold)]/20 border border-[var(--bsmc-gold)]/30 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--bsmc-gold)" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 7H4a2 2 0 00-2 2v6a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z" />
              <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
            </svg>
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-none">BSMC</p>
            <p className="text-white/30 text-[10px] mt-0.5">بوابة العملاء</p>
          </div>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-8">
        {children}
      </main>
      <footer className="border-t border-white/[0.05] mt-16 py-6 text-center">
        <p className="text-white/20 text-xs">© {new Date().getFullYear()} شركة حلول الأعمال للتسويق ذ.م.م — جميع الحقوق محفوظة</p>
      </footer>
    </div>
  )
}
