'use client'

import { useState } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

export default function AiConcierge() {
  const { isRTL } = useLanguage()
  const [query, setQuery] = useState('')
  const [response, setResponse] = useState<string | null>(null)
  const [isTyping, setIsTyping] = useState(false)

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    setIsTyping(true)
    setResponse(null)

    // FAKE AI DELAY
    setTimeout(() => {
      setIsTyping(false)
      const fakeResponse = isRTL 
        ? `بناءً على طلبك، نوصي بحملة تسويقية رقمية متكاملة مدعومة بتطوير تطبيق ولاء ذكي. يمكننا بناء ذلك في 45 يوماً. هل نرتب اجتماعاً غداً؟`
        : `Based on your request, we recommend a full digital marketing campaign backed by an AI-loyalty app integration. We can launch this within 45 days. Shall we schedule a call tomorrow?`
      
      setResponse(fakeResponse)
    }, 2000)
  }

  return (
    <section className="relative w-full py-32 px-6 md:px-12 bg-bg text-text-main border-t border-white/5 overflow-hidden">
      
      <div className="absolute inset-0 bg-gradient-to-b from-surface to-bg opacity-50" />

      <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center">
        
        <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full border border-brand-accent/30 bg-brand-accent/5 mb-8">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-brand-accent animate-pulse">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="text-xs font-mono tracking-[0.2em] uppercase text-brand-accent">
            {isRTL ? 'مستشار الذكاء الاصطناعي' : 'AI Business Concierge'}
          </span>
        </div>

        <h2 className="text-4xl md:text-5xl font-bold mb-6 text-center tracking-tight">
          {isRTL ? 'كيف يمكننا تسريع نموك اليوم؟' : 'How can we accelerate your growth today?'}
        </h2>
        <p className="text-text-muted text-center max-w-2xl mb-12">
          {isRTL 
            ? 'اشرح لنا التحدي الذي تواجهه باختصار، وسيقوم نظامنا الذكي باقتراح خارطة طريق مخصصة لك فوراً.'
            : 'Describe your business challenge briefly, and our intelligent system will suggest a custom roadmap instantly.'}
        </p>

        {/* The Prompt Box */}
        <div className="w-full bg-surface border border-white/10 rounded-2xl p-2 shadow-2xl relative">
          <div className="absolute -inset-[0.5px] bg-gradient-to-r from-brand-accent to-purple-500 rounded-2xl opacity-20 blur-sm pointer-events-none" />
          
          <form onSubmit={handleGenerate} className="relative z-10 bg-surface rounded-xl flex flex-col md:flex-row items-center overflow-hidden">
            <input 
              type="text" 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isRTL ? "مثال: أريد زيادة مبيعات متجري الإلكتروني بنسبة 20%" : "e.g., I want to increase my e-commerce sales by 20%"}
              className={cn(
                "w-full bg-transparent px-6 py-5 text-white placeholder-white/30 focus:outline-none",
                isRTL && "text-right"
              )}
            />
            <button 
              type="submit"
              disabled={!query.trim() || isTyping}
              className="m-2 px-8 py-3 bg-brand-accent text-black font-bold uppercase tracking-widest text-sm rounded-lg hover:bg-white transition-colors flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isTyping ? '...' : (isRTL ? 'حلل الآن' : 'Analyze')}
            </button>
          </form>
        </div>

        {/* The Response Area */}
        <div className={cn(
          "w-full mt-8 p-6 rounded-2xl bg-surface border border-white/5 transition-all duration-500",
          !response && !isTyping ? "opacity-0 translate-y-4 pointer-events-none" : "opacity-100 translate-y-0"
        )}>
          {isTyping ? (
            <div className="flex items-center gap-3 text-brand-accent text-sm font-mono">
              <span className="w-2 h-2 bg-brand-accent rounded-full animate-bounce" />
              <span className="w-2 h-2 bg-brand-accent rounded-full animate-bounce delay-75" />
              <span className="w-2 h-2 bg-brand-accent rounded-full animate-bounce delay-150" />
              <span className="ml-2 uppercase tracking-widest text-[10px]">Processing data...</span>
            </div>
          ) : (
            response && (
              <div className={cn("text-white/90 text-lg leading-relaxed", isRTL && "text-right")}>
                <span className="text-brand-accent font-mono text-xs uppercase tracking-widest block mb-4">
                  {isRTL ? 'توصية النظام:' : 'System Recommendation:'}
                </span>
                {response}
                <div className={cn("mt-6 flex", isRTL && "justify-end")}>
                  <a href="/contact" className="text-brand-accent hover:text-white underline underline-offset-4 transition-colors">
                    {isRTL ? 'تحدث مع خبيرنا لتنفيذ ذلك →' : 'Speak with our expert to execute this →'}
                  </a>
                </div>
              </div>
            )
          )}
        </div>

      </div>
    </section>
  )
}