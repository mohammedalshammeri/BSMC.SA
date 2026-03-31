'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

type WhatsAppTemplate = {
  id: string
  name: string
  message: string
  category: 'marketing' | 'notification' | 'reminder' | 'greeting'
}

type WhatsAppLog = {
  id: string
  to: string
  message: string
  templateId?: string
  status: 'sent' | 'delivered' | 'read' | 'failed'
  sentAt: string
}

const TEMPLATES: WhatsAppTemplate[] = [
  { id: 't1', name: 'ترحيب عميل جديد', category: 'greeting', message: 'مرحباً {name}! شكراً لاختيارك BSMC. نحن سعداء بخدمتك. فريقنا جاهز لمساعدتك في أي وقت. 🤝' },
  { id: 't2', name: 'تذكير فاتورة', category: 'reminder', message: 'مرحباً {name}، نود تذكيرك بالفاتورة رقم {invoice} بقيمة {amount} ر.س. نرجو السداد في أقرب وقت. شكراً لتعاونكم.' },
  { id: 't3', name: 'عرض خاص', category: 'marketing', message: '🎉 عرض حصري لعملائنا المميزين! احصل على خصم {discount}% على خدمات {service}. العرض ساري حتى {date}. تواصل معنا الآن!' },
  { id: 't4', name: 'تأكيد موعد', category: 'notification', message: 'مرحباً {name}، تم تأكيد موعدك يوم {date} الساعة {time}. نتطلع لرؤيتك! 📅' },
  { id: 't5', name: 'تحديث مشروع', category: 'notification', message: 'مرحباً {name}، نود إبلاغكم بتحديث على مشروعكم "{project}". الحالة: {status}. لا تتردد في التواصل لمزيد من التفاصيل.' },
  { id: 't6', name: 'استبيان رضا', category: 'marketing', message: 'مرحباً {name}! رأيك مهم لنا. كيف تقيم تجربتك مع BSMC؟ نرجو مشاركتنا ملاحظاتك لتحسين خدماتنا. شكراً لوقتك! 🌟' },
]

const CATEGORY_CONFIG: Record<string, { label: string; icon: string; color: string }> = {
  marketing:     { label: 'تسويقي',  icon: '📢', color: '#EC4899' },
  notification:  { label: 'إشعار',   icon: '🔔', color: '#3B82F6' },
  reminder:      { label: 'تذكير',   icon: '⏰', color: '#F59E0B' },
  greeting:      { label: 'ترحيب',   icon: '👋', color: '#10B981' },
}

export default function WhatsAppPage() {
  const [logs, setLogs] = useState<WhatsAppLog[]>([])
  const [loading, setLoading] = useState(true)
  const [showSend, setShowSend] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<WhatsAppTemplate | null>(null)
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [tab, setTab] = useState<'templates' | 'logs'>('templates')

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/data?section=whatsapp_logs')
      if (res.ok) { const d = await res.json(); setLogs(Array.isArray(d) ? d : []) }
    } catch { /* */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const save = async (list: WhatsAppLog[]) => {
    await fetch('/api/admin/data?section=whatsapp_logs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list) })
  }

  const sendMessage = async () => {
    if (!phone || !message) return
    const log: WhatsAppLog = {
      id: `wa_${Date.now()}`,
      to: phone,
      message,
      templateId: selectedTemplate?.id,
      status: 'sent',
      sentAt: new Date().toISOString(),
    }
    // Open WhatsApp Web with the message
    const encoded = encodeURIComponent(message)
    const cleanPhone = phone.replace(/[^0-9]/g, '')
    window.open(`https://wa.me/${cleanPhone}?text=${encoded}`, '_blank')

    const updated = [log, ...logs]
    setLogs(updated); await save(updated)
    setShowSend(false); setPhone(''); setMessage(''); setSelectedTemplate(null)
  }

  const stats = {
    sent: logs.filter(l => l.status === 'sent').length,
    delivered: logs.filter(l => l.status === 'delivered').length,
    read: logs.filter(l => l.status === 'read').length,
    failed: logs.filter(l => l.status === 'failed').length,
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">🟢 تكامل واتساب</h1>
          <p className="text-slate-400 text-sm">{logs.length} رسالة مرسلة · {TEMPLATES.length} قالب</p>
        </div>
        <button onClick={() => { setShowSend(true); setMessage(''); setSelectedTemplate(null) }} className="bg-emerald-500 text-white font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-emerald-600 transition flex items-center gap-2">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          إرسال رسالة
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'مرسلة', value: stats.sent, icon: '📤', color: '#3B82F6' },
          { label: 'تم التسليم', value: stats.delivered, icon: '✅', color: '#10B981' },
          { label: 'مقروءة', value: stats.read, icon: '👀', color: '#6366F1' },
          { label: 'فشل', value: stats.failed, icon: '❌', color: '#EF4444' },
        ].map(s => (
          <div key={s.label} className="bg-white border border-slate-100 rounded-2xl p-4 text-center shadow-sm">
            <span className="text-lg">{s.icon}</span>
            <p className="text-2xl font-black mt-1" style={{ color: s.color }}>{s.value}</p>
            <p className="text-slate-400 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {([['templates', '📋 القوالب'], ['logs', `📜 السجل (${logs.length})`]] as const).map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)}
            className={cn('text-xs px-4 py-2 rounded-xl border transition',
              tab === k ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-400')}>
            {label}
          </button>
        ))}
      </div>

      {/* Templates */}
      {tab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {TEMPLATES.map(t => {
            const cat = CATEGORY_CONFIG[t.category]
            return (
              <div key={t.id} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-xl">{cat.icon}</span>
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-slate-800">{t.name}</h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-full border" style={{ color: cat.color, borderColor: cat.color + '40', background: cat.color + '10' }}>{cat.label}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-500 mb-3 bg-slate-50 rounded-xl p-3 leading-5">{t.message}</p>
                <button onClick={() => { setSelectedTemplate(t); setMessage(t.message); setShowSend(true) }}
                  className="w-full bg-emerald-50 text-emerald-600 border border-emerald-200 py-2 rounded-xl text-xs font-bold hover:bg-emerald-100 transition">
                  استخدم هذا القالب
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Logs */}
      {tab === 'logs' && (
        logs.length === 0 ? <div className="text-center py-16"><p className="text-4xl mb-2">📭</p><p className="text-slate-400">لا يوجد رسائل مرسلة</p></div> : (
        <div className="space-y-2">
          {logs.map(l => (
            <div key={l.id} className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-4 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-lg shrink-0">💬</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-800">{l.to}</p>
                <p className="text-xs text-slate-500 truncate">{l.message}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{new Date(l.sentAt).toLocaleString('ar-SA')}</p>
              </div>
              <span className={cn('text-[11px] px-2.5 py-1 rounded-full border shrink-0', {
                'bg-blue-50 border-blue-200 text-blue-600': l.status === 'sent',
                'bg-emerald-50 border-emerald-200 text-emerald-600': l.status === 'delivered',
                'bg-indigo-50 border-indigo-200 text-indigo-600': l.status === 'read',
                'bg-red-50 border-red-200 text-red-600': l.status === 'failed',
              })}>{l.status === 'sent' ? 'مرسلة' : l.status === 'delivered' ? 'تم التسليم' : l.status === 'read' ? 'مقروءة' : 'فشل'}</span>
            </div>
          ))}
        </div>
      ))}

      {/* Send Modal */}
      {showSend && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-xl" dir="rtl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-800">📱 إرسال رسالة واتساب</h2>
              <button onClick={() => setShowSend(false)} className="text-slate-400 hover:text-slate-700 text-2xl">×</button>
            </div>
            {selectedTemplate && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 mb-3">
                <p className="text-[10px] text-emerald-600 font-bold">قالب: {selectedTemplate.name}</p>
              </div>
            )}
            <div className="space-y-3">
              <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="رقم الهاتف (مع رمز الدولة: 966...)"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-emerald-400" />
              <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="نص الرسالة..." rows={4}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-emerald-400 resize-none" />
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowSend(false)} className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200 transition">إلغاء</button>
              <button onClick={sendMessage} disabled={!phone || !message} className="flex-1 bg-emerald-500 text-white py-2.5 rounded-xl text-sm font-bold hover:bg-emerald-600 disabled:opacity-50 transition">إرسال</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
