'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

/* ── Types ──────────────────────────────────────────────── */
interface ChatFile {
  name: string
  type: string
  size: number
  url?: string
}

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  file?: ChatFile
  streaming?: boolean
  agent?: AgentId
}

type SupportedLanguage = 'ar' | 'en'

type AgentId = 'awatif' | 'sultan' | 'noura' | 'fahd' | 'haifa' | 'mona'

interface Agent {
  id: AgentId
  name: string
  title: string
  color: string
  colorFrom: string
  colorTo: string
  icon: string
  desc: string
}

interface AwatifChatProps {
  mode?: 'employee' | 'visitor'
  className?: string
}

/* ── Agent Definitions ──────────────────────────────────── */
const ALL_AGENTS: Agent[] = [
  { id: 'awatif', name: 'عواطف', title: 'سكرتيرة الاستقبال', color: 'var(--bsmc-gold)', colorFrom: '#7ECDC6', colorTo: '#4A8A84', icon: '✨', desc: 'عواطف الشمري — سكرتيرة الاستقبال الذكية' },
  { id: 'noura',  name: 'نورة',  title: 'التسويق', color: '#C06EC3', colorFrom: '#D284D5', colorTo: '#A855A8', icon: '📱', desc: 'متخصصة في التسويق الرقمي والحملات' },
  { id: 'fahd',   name: 'فهد',   title: 'التقنية', color: '#4B8FE2', colorFrom: '#60A5FA', colorTo: '#3B76CC', icon: '💻', desc: 'مسؤول الحلول التقنية والتطوير' },
  { id: 'mona',   name: 'منى',   title: 'الفعاليات', color: '#F59E0B', colorFrom: '#FBBF24', colorTo: '#D97706', icon: '🎉', desc: 'متخصصة في الفعاليات والاحتفالات' },
  { id: 'haifa',  name: 'هيفاء', title: 'الموارد البشرية', color: '#E85D75', colorFrom: '#F0788D', colorTo: '#D44460', icon: '👩‍💼', desc: 'مديرة الموارد البشرية' },
]

// الزوار يشوفون: عواطف + نورة + فهد + منى (بدون هيفاء)
// الموظفين يشوفون الكل: عواطف + نورة + فهد + منى + هيفاء
const VISITOR_AGENTS = ALL_AGENTS.filter(a => a.id !== 'haifa')
const EMPLOYEE_AGENTS = ALL_AGENTS
const VISITOR_AGENT = ALL_AGENTS[0] // عواطف

function getAgent(id: AgentId): Agent {
  return ALL_AGENTS.find(a => a.id === id) || ALL_AGENTS[0]
}

const LATIN_TERM_MAP: Record<string, string> = {
  bsmc: 'بي إس إم سي',
  ai: 'الذكاء الاصطناعي',
  roi: 'العائد على الاستثمار',
  crm: 'سي آر إم',
  erp: 'إي آر بي',
  api: 'واجهة برمجة التطبيقات',
  seo: 'تهيئة محركات البحث',
  ui: 'واجهة الاستخدام',
  ux: 'تجربة المستخدم',
  meta: 'ميتا',
  google: 'جوجل',
  instagram: 'إنستغرام',
  snapchat: 'سناب شات',
  tiktok: 'تيك توك',
  whatsapp: 'واتساب',
  website: 'موقع إلكتروني',
  app: 'تطبيق',
  apps: 'تطبيقات',
}

const LATIN_LETTER_MAP: Record<string, string> = {
  a: 'إيه', b: 'بي', c: 'سي', d: 'دي', e: 'إي', f: 'إف', g: 'جي', h: 'إتش',
  i: 'آي', j: 'جاي', k: 'كيه', l: 'إل', m: 'إم', n: 'إن', o: 'أو', p: 'بي',
  q: 'كيو', r: 'آر', s: 'إس', t: 'تي', u: 'يو', v: 'في', w: 'دبليو', x: 'إكس',
  y: 'واي', z: 'زد',
}

function normalizeArabicText(text: string): string {
  return text
    .replace(/\b([A-Za-z][A-Za-z0-9+-]*)\b/g, (token) => {
      const lower = token.toLowerCase()
      if (LATIN_TERM_MAP[lower]) return LATIN_TERM_MAP[lower]
      if (/^[A-Z]{2,6}$/.test(token) || /^[a-z]{2,4}$/.test(token)) {
        return token
          .toLowerCase()
          .split('')
          .map((char) => LATIN_LETTER_MAP[char] || '')
          .filter(Boolean)
          .join(' ')
      }
      return ''
    })
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([،.!?])/g, '$1')
    .trim()
}

function detectLanguage(text: string): SupportedLanguage {
  const arabicMatches = text.match(/[\u0600-\u06FF]/g) || []
  const latinMatches = text.match(/[A-Za-z]/g) || []
  return latinMatches.length > arabicMatches.length ? 'en' : 'ar'
}

/* ── Quick Actions per agent ────────────────────────────── */
const QUICK_ACTIONS: Record<AgentId, { icon: string; label: string; msg: string }[]> = {
  sultan: [
    { icon: '🏷️', label: 'أبي عرض سعر', msg: 'أبي عرض سعر لخدماتكم' },
    { icon: '📊', label: 'قارن الباقات', msg: 'وش الفرق بين باقاتكم؟' },
    { icon: '🤝', label: 'خصم خاص', msg: 'فيه خصومات أو عروض حالياً؟' },
    { icon: '📈', label: 'نتائج سابقة', msg: 'وريني نتائج حققتوها لعملائكم' },
    { icon: '📅', label: 'حجز موعد', msg: 'أبي أحجز موعد معكم' },
    { icon: '💡', label: 'وش أحتاج؟', msg: 'عندي مشروع جديد، وش تنصحني فيه؟' },
  ],
  noura: [
    { icon: '📋', label: 'خطة تسويق', msg: 'أبي خطة تسويقية لمشروعي' },
    { icon: '📝', label: 'أفكار محتوى', msg: 'اعطيني أفكار محتوى لسوشال ميديا' },
    { icon: '📣', label: 'حملة إعلانية', msg: 'كيف أسوي حملة إعلانية ناجحة؟' },
    { icon: '🔍', label: 'تحليل منافسين', msg: 'كيف أحلل منافسيني؟' },
    { icon: '🎨', label: 'هوية بصرية', msg: 'أحتاج هوية بصرية لمشروعي' },
    { icon: '📊', label: 'تقرير أداء', msg: 'كيف أقرأ تقارير الأداء التسويقي؟' },
  ],
  fahd: [
    { icon: '🌐', label: 'موقع إلكتروني', msg: 'أبي أسوي موقع إلكتروني احترافي' },
    { icon: '📲', label: 'تطبيق جوال', msg: 'كم يكلف تطبيق جوال؟' },
    { icon: '🛒', label: 'متجر إلكتروني', msg: 'أبي أفتح متجر إلكتروني' },
    { icon: '⚙️', label: 'نظام إدارة', msg: 'أحتاج نظام إدارة لشركتي' },
    { icon: '🔒', label: 'أمان الموقع', msg: 'كيف أأمّن موقعي؟' },
    { icon: '🚀', label: 'تسريع الأداء', msg: 'موقعي بطيء، كيف أسرّعه؟' },
  ],
  awatif: [
    { icon: '🏢', label: 'عن الشركة', msg: 'عرفيني على شركة BSMC' },
    { icon: '🎉', label: 'تنظيم فعالية', msg: 'أبي أنظم فعالية، تقدرون تساعدوني؟' },
    { icon: '📋', label: 'خدماتكم', msg: 'وش خدماتكم بالضبط؟' },
    { icon: '📞', label: 'تواصل معنا', msg: 'كيف أتواصل معكم؟' },
    { icon: '💡', label: 'عندي مشروع', msg: 'عندي مشروع جديد، وش تنصحوني فيه؟' },
    { icon: '📅', label: 'حجز موعد', msg: 'أبي أحجز موعد استشارة معكم' },
  ],
  haifa: [
    { icon: '📋', label: 'رصيد إجازاتي', msg: 'كم رصيد إجازاتي المتبقي؟' },
    { icon: '💰', label: 'كشف الراتب', msg: 'ابي تفاصيل كشف راتبي لهذا الشهر' },
    { icon: '📝', label: 'طلب إجازة', msg: 'أبي أطلب إجازة' },
    { icon: '📊', label: 'تقييم أدائي', msg: 'وش نتيجة تقييم أدائي؟' },
    { icon: '📄', label: 'سياسات الشركة', msg: 'وش سياسات الإجازات والدوام؟' },
    { icon: '🏥', label: 'تأمين طبي', msg: 'وش تفاصيل التأمين الطبي حقي؟' },
  ],
  mona: [
    { icon: '🎉', label: 'تنظيم فعالية', msg: 'أبي أنظم فعالية، وش تقدرون تسوون؟' },
    { icon: '💒', label: 'حفل أو مناسبة', msg: 'عندي مناسبة خاصة، أبي تنظيم احترافي' },
    { icon: '🏢', label: 'مؤتمر شركات', msg: 'أبي أنظم مؤتمر لشركتنا' },
    { icon: '🎪', label: 'معرض تجاري', msg: 'أبي أشارك في معرض، كيف تساعدوني؟' },
    { icon: '🎤', label: 'حفلة فنية', msg: 'أبي أنظم حفلة ترفيهية' },
    { icon: '📅', label: 'حجز موعد', msg: 'أبي أحجز موعد عشان نتكلم عن فعاليتي' },
  ],
}

/* ── Agent Avatar SVG ───────────────────────────────────── */
function AgentAvatar({ agent, size = 28 }: { agent: Agent; size?: number }) {
  const id = `av-${agent.id}-${size}`
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor={agent.colorFrom} />
          <stop offset="1" stopColor={agent.colorTo} />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill={`url(#${id})`} />
      <text x="20" y="26" textAnchor="middle" fontSize="18" fill="white">{agent.icon}</text>
    </svg>
  )
}

/* ── Big Logo for trigger button ────────────────────────── */
function TeamLogo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
      <defs>
        <linearGradient id="team-g" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7ECDC6" /><stop offset="1" stopColor="#4A8A84" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="38" fill="url(#team-g)" />
      <circle cx="40" cy="40" r="34" fill="white" fillOpacity="0.9" />
      {/* 4 connected nodes = 4 agents */}
      <circle cx="28" cy="28" r="6" fill="var(--bsmc-gold)" /><text x="28" y="31" textAnchor="middle" fontSize="8" fill="white">✨</text>
      <circle cx="52" cy="28" r="6" fill="#C06EC3" /><text x="52" y="31" textAnchor="middle" fontSize="8" fill="white">📱</text>
      <circle cx="28" cy="52" r="6" fill="#4B8FE2" /><text x="28" y="55" textAnchor="middle" fontSize="8" fill="white">💻</text>
      <circle cx="52" cy="52" r="6" fill="#E85D75" /><text x="52" y="55" textAnchor="middle" fontSize="8" fill="white">👩‍💼</text>
      {/* Connecting lines */}
      <g stroke="#e2e8f0" strokeWidth="1.5" opacity="0.5">
        <line x1="34" y1="28" x2="46" y2="28" />
        <line x1="34" y1="52" x2="46" y2="52" />
        <line x1="28" y1="34" x2="28" y2="46" />
        <line x1="52" y1="34" x2="52" y2="46" />
        <line x1="33" y1="33" x2="47" y2="47" />
        <line x1="47" y1="33" x2="33" y2="47" />
      </g>
      {/* Center hub */}
      <circle cx="40" cy="40" r="5" fill="url(#team-g)" />
      <circle cx="40" cy="40" r="2.5" fill="white" />
    </svg>
  )
}

/* ── Markdown-like renderer ─────────────────────────────── */
function renderContent(text: string) {
  const lines = text.split('\n')
  return lines.map((line, i) => {
    let processed = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    if (processed.startsWith('```')) return null
    processed = processed.replace(/`([^`]+)`/g, '<code class="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-md text-[12px] font-mono">$1</code>')
    if (/^[-•]\s/.test(processed)) {
      processed = processed.replace(/^[-•]\s/, '')
      return <li key={i} className="mr-4 list-disc" dangerouslySetInnerHTML={{ __html: processed }} />
    }
    if (/^\d+\.\s/.test(processed)) {
      return <li key={i} className="mr-4 list-decimal" dangerouslySetInnerHTML={{ __html: processed }} />
    }
    if (processed.startsWith('#')) {
      processed = processed.replace(/^#+\s*/, '')
      return <p key={i} className="font-bold text-[13px] mt-2.5 mb-1 text-slate-800" dangerouslySetInnerHTML={{ __html: processed }} />
    }
    return processed.trim() ? <p key={i} dangerouslySetInnerHTML={{ __html: processed }} /> : <br key={i} />
  })
}

/* ══════════════════════════════════════════════════════════
   Chat Component — Multi-Agent
   ══════════════════════════════════════════════════════════ */
export default function AwatifChat({ mode = 'visitor', className }: AwatifChatProps) {
  const isVisitor = mode === 'visitor'
  const [open, setOpen] = useState(false)
  // الزوار يبدؤون مع عواطف، الموظفين يختارون
  const [activeAgent, setActiveAgent] = useState<AgentId | null>(isVisitor ? 'awatif' : null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [attachedFile, setAttachedFile] = useState<ChatFile | null>(null)
  
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)
  const lastLanguageRef = useRef<SupportedLanguage>('ar')

  const currentAgent = activeAgent ? getAgent(activeAgent) : null
  const quickActions = activeAgent ? QUICK_ACTIONS[activeAgent] : []
  const displayAgents = isVisitor ? VISITOR_AGENTS : EMPLOYEE_AGENTS

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages, loading])

  useEffect(() => {
    if (open && activeAgent && inputRef.current) inputRef.current.focus()
  }, [open, activeAgent])

  const selectAgent = (id: AgentId) => {
    if (activeAgent !== id) {
      setMessages([])
      setInput('')
    }
    setActiveAgent(id)
  }

  const goBack = () => {
    setActiveAgent(null)
    setMessages([])
    setInput('')
  }

  /* ── Send message with streaming ─────────────────────── */
  const sendMessage = useCallback(async (content: string, meta?: { language?: SupportedLanguage }) => {
    if (!content.trim() || loading || !activeAgent) return

    const detectedLanguage = meta?.language || detectLanguage(content)
    const language: SupportedLanguage = detectedLanguage
    lastLanguageRef.current = language

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
      file: attachedFile || undefined,
    }

    const assistantId = (Date.now() + 1).toString()

    setMessages(prev => [...prev, userMsg])
    setInput('')
    setAttachedFile(null)
    setLoading(true)

    const allMessages = [...messages, userMsg].map(m => ({
      role: m.role,
      content: m.file ? `[ملف مرفق: ${m.file.name} (${m.file.type})] ${m.content}` : m.content,
    }))

    const controller = new AbortController()
    abortRef.current = controller

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: allMessages, mode, agent: activeAgent, stream: true, responseLanguage: language }),
        signal: controller.signal,
      })

      const contentType = res.headers.get('Content-Type') || ''
      if (contentType.includes('application/json')) {
        const data = await res.json()
        let reply = ''
        if (data.error === 'api_error' || data.error === 'no_api_key' || !res.ok) {
           reply = data.reply || data.error || 'عذراً، حدث خطأ شنيع.'
        } else {
           reply = language === 'ar'
             ? normalizeArabicText(data.reply || data.error || 'عذراً، حدث خطأ. حاول مرة أخرى 🙏')
             : (data.reply || data.error || 'Sorry, something went wrong. Please try again.')
        }

        setMessages(prev => [...prev, {
          id: assistantId, role: 'assistant', content: reply, timestamp: new Date(), agent: activeAgent || undefined,
        }])
        setLoading(false)
        return
      }

      if (!res.body) throw new Error('No body')

      setMessages(prev => [...prev, {
        id: assistantId, role: 'assistant', content: '', timestamp: new Date(), streaming: true, agent: activeAgent || undefined,
      }])

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line === 'data: [DONE]') break
          if (!line.startsWith('data: ')) continue
          try {
            const { token } = JSON.parse(line.slice(6))
            if (token) {
              fullText += token
              const text = fullText
              setMessages(prev => prev.map(m =>
                m.id === assistantId ? { ...m, content: text } : m
              ))
            }
          } catch { /* skip malformed */ }
        }
      }

      const finalText = fullText
      // نظام التحويل: إذا الوكيل قال [TRANSFER:xxx] — حوّل تلقائياً
      const transferMatch = finalText.match(/\[TRANSFER:(\w+)\]/)
      const cleanText = language === 'ar'
        ? normalizeArabicText(finalText.replace(/\[TRANSFER:\w+\]/g, '').trim())
        : finalText.replace(/\[TRANSFER:\w+\]/g, '').trim()
      
      setMessages(prev => prev.map(m =>
        m.id === assistantId ? { ...m, content: cleanText || 'عذراً، لم أتمكن من الرد.', streaming: false } : m
      ))

      if (transferMatch) {
        const targetAgent = transferMatch[1] as AgentId
        const validTargets: AgentId[] = ['noura', 'fahd', 'mona', 'haifa', 'awatif']
        if (validTargets.includes(targetAgent)) {
          // تأخير بسيط عشان العميل يقرأ رسالة التحويل
          setTimeout(() => {
            setActiveAgent(targetAgent)
          }, 2000)
        }
      }

    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setMessages(prev => prev.map(m =>
          m.id === assistantId && m.streaming ? { ...m, streaming: false } : m
        ))
      } else {
        setMessages(prev => {
          const existing = prev.find(m => m.id === assistantId)
          if (existing) {
            return prev.map(m => m.id === assistantId
              ? { ...m, content: m.content || 'عذراً، حدث خطأ في الاتصال. حاول مرة أخرى 🙏', streaming: false }
              : m)
          }
          return [...prev, {
            id: assistantId, role: 'assistant' as const,
            content: 'عذراً، حدث خطأ في الاتصال. حاول مرة أخرى 🙏',
            timestamp: new Date(),
          }]
        })
      }
    }

    abortRef.current = null
    setLoading(false)
  }, [messages, mode, loading, attachedFile, activeAgent])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) return
    const isImage = file.type.startsWith('image/')
    if (isImage) {
      const reader = new FileReader()
      reader.onload = () => setAttachedFile({ name: file.name, type: file.type, size: file.size, url: reader.result as string })
      reader.readAsDataURL(file)
    } else {
      setAttachedFile({ name: file.name, type: file.type, size: file.size })
    }
    e.target.value = ''
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input, { language: detectLanguage(input) })
  }

  const stopStreaming = () => {
    abortRef.current?.abort()
    abortRef.current = null
    setLoading(false)
  }

  const clearChat = () => {
    setMessages([])
  }

  return (
    <div className={cn('fixed z-[9999]', className)} style={{ bottom: 24, right: 24 }}>
      {/* Chat Window */}
      <div className={cn(
        'mb-4 w-[420px] max-w-[calc(100vw-48px)] overflow-hidden flex flex-col transition-all duration-500 ease-out origin-bottom-left',
        open
          ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 scale-90 translate-y-4 pointer-events-none h-0'
      )}
        style={{ height: open ? 'min(640px, calc(100vh - 120px))' : 0 }}
      >
        <div className="h-full flex flex-col rounded-[28px] shadow-[0_8px_60px_-12px_rgba(99,165,159,0.3),0_0_0_1px_rgba(99,165,159,0.08)] bg-white/95 backdrop-blur-xl overflow-hidden">
          
          {/* ── Header ─────────────────────────────────────── */}
          <div className="relative px-5 py-4 flex items-center gap-3 overflow-hidden"
            style={{ background: currentAgent
              ? `linear-gradient(135deg, ${currentAgent.colorTo} 0%, ${currentAgent.color} 50%, ${currentAgent.colorFrom} 100%)`
              : 'linear-gradient(135deg, #4A8A84 0%, var(--bsmc-gold) 50%, #7ECDC6 100%)'
            }}>
            <div className="absolute inset-0 opacity-[0.07]" style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
              backgroundSize: '16px 16px',
            }} />
            <div className="absolute -top-8 -left-8 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
            
            {/* Back button when agent selected */}
            {activeAgent ? (
              <button onClick={goBack} className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors relative">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            ) : (
              <div className="relative">
                <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md p-[3px] ring-1 ring-white/30 shadow-lg">
                  <div className="w-full h-full rounded-[13px] bg-white/90 flex items-center justify-center">
                    <TeamLogo size={32} />
                  </div>
                </div>
                <div className="absolute -bottom-0.5 -left-0.5 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-white shadow-sm awatif-pulse-dot" />
              </div>
            )}
            
            <div className="flex-1 relative">
              {activeAgent && currentAgent ? (
                <>
                  <h3 className="text-white font-bold text-[15px] tracking-wide flex items-center gap-2">
                    {currentAgent.icon} {currentAgent.name}
                    <span className="text-[9px] font-medium bg-white/20 px-2 py-0.5 rounded-full">{currentAgent.title}</span>
                  </h3>
                  <p className="text-white/60 text-[11px] mt-0.5">{currentAgent.desc}</p>
                </>
              ) : (
                <>
                  <h3 className="text-white font-bold text-[15px] tracking-wide flex items-center gap-2">
                    فريق BSMC الذكي
                    <span className="text-[9px] font-medium bg-white/20 px-2 py-0.5 rounded-full tracking-wider">AI</span>
                  </h3>
                  <p className="text-white/60 text-[11px] mt-0.5">اختر المتخصص اللي يخدمك</p>
                </>
              )}
            </div>

            <div className="relative flex items-center gap-2">
              {messages.length > 0 && (
                <button onClick={clearChat} className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors" title="محادثة جديدة">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.7">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </button>
              )}
              <button onClick={() => setOpen(false)} className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" opacity="0.7">
                  <path d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          </div>

          {/* ── Agent Selection Screen ─────── */}
          {!activeAgent && (
            <div className="flex-1 overflow-y-auto px-4 py-5 awatif-scrollbar" dir="rtl"
              style={{ background: 'linear-gradient(180deg, #f8fffe 0%, #ffffff 30%, #fafcfb 100%)' }}>
              <div className="text-center mb-5 awatif-fade-in">
                <h4 className="text-slate-800 font-bold text-[16px] mb-1">{isVisitor ? 'السلام عليكم ورحمة الله ❤️' : 'أهلاً بك! 👋'}</h4>
                <p className="text-slate-400 text-[13px]">{isVisitor ? 'فريقنا جاهز يخدمك — اختر المتخصص' : 'فريقنا الذكي جاهز يخدمك — اختر المتخصص'}</p>
              </div>

              <div className="space-y-3">
                {displayAgents.map((agent, i) => (
                  <button key={agent.id} onClick={() => selectAgent(agent.id)}
                    className="group w-full flex items-center gap-3.5 bg-white border border-slate-100 rounded-2xl px-4 py-3.5 hover:shadow-[0_4px_20px_-4px] transition-all duration-300 awatif-fade-in text-right"
                    style={{
                      animationDelay: `${i * 80}ms`,
                      ['--tw-shadow-color' as string]: `${agent.color}20`,
                    }}>
                    {/* Avatar */}
                    <div className="relative shrink-0">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm transition-transform duration-300 group-hover:scale-110"
                        style={{ background: `linear-gradient(135deg, ${agent.colorFrom}, ${agent.colorTo})` }}>
                        <span className="drop-shadow-sm">{agent.icon}</span>
                      </div>
                      <div className="absolute -bottom-0.5 -left-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-white" />
                    </div>
                    
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[14px] text-slate-800">{agent.name}</span>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                          style={{ background: `${agent.color}15`, color: agent.color }}>
                          {agent.title}
                        </span>
                      </div>
                      <p className="text-[12px] text-slate-400 mt-0.5">{agent.desc}</p>
                    </div>
                    
                    {/* Arrow */}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={agent.color} strokeWidth="2" strokeLinecap="round" className="shrink-0 opacity-40 group-hover:opacity-100 group-hover:-translate-x-1 transition-all">
                      <path d="M19 12H5M12 5l-7 7 7 7" />
                    </svg>
                  </button>
                ))}
              </div>

              <p className="text-center text-[10px] text-slate-300 mt-4">BSMC v4</p>
            </div>
          )}

          {/* ── Chat Messages ──────────────────────────────── */}
          {activeAgent && (
            <>
              <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4 awatif-scrollbar" dir="rtl"
                style={{ background: 'linear-gradient(180deg, #f8fffe 0%, #ffffff 30%, #fafcfb 100%)' }}>
                
                {/* Welcome for selected agent */}
                {messages.length === 0 && currentAgent && (
                  <div className="text-center py-4 awatif-fade-in">
                    <div className="relative inline-block mb-4">
                      <div className="absolute inset-0 rounded-full blur-2xl scale-150 awatif-breathe" style={{ background: `${currentAgent.color}20` }} />
                      <div className="relative w-20 h-20 mx-auto rounded-[24px] shadow-lg flex items-center justify-center text-4xl"
                        style={{ background: `linear-gradient(135deg, ${currentAgent.colorFrom}, ${currentAgent.colorTo})` }}>
                        <span className="drop-shadow-md">{currentAgent.icon}</span>
                      </div>
                    </div>
                    
                    <h4 className="text-slate-800 font-bold text-[16px] mb-1">أنا {currentAgent.name} 👋</h4>
                    <p className="text-slate-400 text-[13px] mb-1 leading-relaxed">{currentAgent.desc} — كيف أقدر أخدمك؟</p>
                    <div className="flex items-center justify-center gap-1.5 mb-5">
                      <div className="w-8 h-[1px]" style={{ background: `linear-gradient(to left, ${currentAgent.color}30, transparent)` }} />
                      <span className="text-[10px] font-medium tracking-wider" style={{ color: `${currentAgent.color}60` }}>{currentAgent.title}</span>
                      <div className="w-8 h-[1px]" style={{ background: `linear-gradient(to right, ${currentAgent.color}30, transparent)` }} />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 max-w-[340px] mx-auto">
                      {quickActions.slice(0, 6).map((qa, i) => (
                        <button key={i} onClick={() => sendMessage(qa.msg)}
                          className="group text-right flex items-center gap-2.5 bg-white border border-slate-100 px-3 py-2.5 rounded-2xl hover:shadow-[0_2px_12px_-4px] transition-all duration-300"
                          style={{
                            ['--tw-shadow-color' as string]: `${currentAgent.color}25`,
                            animationDelay: `${i * 60}ms`,
                          }}
                          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = `${currentAgent.color}30` }}
                          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '' }}>
                          <span className="text-base shrink-0 group-hover:scale-110 transition-transform duration-300">{qa.icon}</span>
                          <span className="text-[12px] text-slate-500 group-hover:text-slate-700 transition-colors leading-tight">{qa.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Message bubbles */}
                {messages.map((msg, idx) => {
                  const msgAgent = msg.agent ? getAgent(msg.agent) : currentAgent
                  return (
                    <div key={msg.id} className={cn('flex gap-2.5 awatif-msg-in', msg.role === 'user' ? 'flex-row-reverse' : '')}
                      style={{ animationDelay: `${idx * 30}ms` }}>
                      {msg.role === 'assistant' && msgAgent && (
                        <div className="shrink-0 mt-1">
                          <AgentAvatar agent={msgAgent} size={28} />
                        </div>
                      )}
                      <div className={cn(
                        'max-w-[80%] rounded-[20px] px-4 py-3 text-sm leading-relaxed',
                        msg.role === 'user'
                          ? 'text-white rounded-br-lg shadow-[0_2px_16px_-4px_rgba(0,0,0,0.15)]'
                          : 'bg-white text-slate-700 border border-slate-100/80 rounded-bl-lg shadow-[0_1px_8px_-2px_rgba(0,0,0,0.04)]'
                      )}
                        style={msg.role === 'user' && msgAgent ? {
                          background: `linear-gradient(135deg, ${msgAgent.colorFrom}, ${msgAgent.colorTo})`
                        } : undefined}
                      >
                        <div className="space-y-1.5 [&_li]:text-[13px] [&_p]:text-[13px] [&_strong]:font-bold [&_strong]:text-slate-800">
                          {msg.file && (
                            <div className={cn('mb-2.5 rounded-xl overflow-hidden', msg.role === 'user' ? 'bg-white/10' : 'bg-slate-50 border border-slate-100')}>
                              {msg.file.url && msg.file.type.startsWith('image/') ? (
                                <img src={msg.file.url} alt={msg.file.name} className="max-w-full max-h-40 rounded-xl" />
                              ) : (
                                <div className="flex items-center gap-2.5 px-3 py-2.5">
                                  <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', msg.role === 'user' ? 'bg-white/15' : 'bg-slate-100')}>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={msg.role === 'user' ? 'white' : '#666'} strokeWidth="2" strokeLinecap="round">
                                      <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
                                    </svg>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className={cn('text-[11px] font-semibold truncate', msg.role === 'user' ? 'text-white/90' : 'text-slate-600')}>{msg.file.name}</p>
                                    <p className={cn('text-[9px]', msg.role === 'user' ? 'text-white/40' : 'text-slate-400')}>{(msg.file.size / 1024).toFixed(1)} KB</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                          {renderContent(msg.content)}
                          {msg.streaming && msgAgent && (
                            <span className="inline-block w-[3px] h-[16px] rounded-full awatif-cursor ml-1 align-middle" style={{ background: msgAgent.color }} />
                          )}
                        </div>
                        {!msg.streaming && (
                          <div className={cn('flex items-center gap-2 mt-1.5', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                            <p className={cn('text-[9px]', msg.role === 'user' ? 'text-white/30' : 'text-slate-300')}>
                              {msg.timestamp.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}

                {/* Loading indicator */}
                {loading && !messages.some(m => m.streaming) && currentAgent && (
                  <div className="flex gap-2.5 awatif-msg-in">
                    <div className="shrink-0 mt-1"><AgentAvatar agent={currentAgent} size={28} /></div>
                    <div className="bg-white border border-slate-100/80 rounded-[20px] rounded-bl-lg px-5 py-4 shadow-sm">
                      <div className="flex gap-1.5 items-center">
                        <div className="w-2 h-2 rounded-full awatif-dot-1" style={{ background: currentAgent.color }} />
                        <div className="w-2 h-2 rounded-full awatif-dot-2" style={{ background: currentAgent.color }} />
                        <div className="w-2 h-2 rounded-full awatif-dot-3" style={{ background: currentAgent.color }} />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Actions (after messages) */}
              {messages.length > 0 && messages.length < 6 && !loading && currentAgent && (
                <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto awatif-scrollbar-x" dir="rtl">
                  {quickActions.slice(0, 3).map((qa, i) => (
                    <button key={i} onClick={() => sendMessage(qa.msg)}
                      className="text-[10px] whitespace-nowrap bg-white text-slate-500 border border-slate-100 px-3 py-1.5 rounded-full hover:text-slate-700 transition-all duration-300 shrink-0"
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = `${currentAgent.color}30` }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '' }}>
                      {qa.icon} {qa.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Input Area */}
              <form onSubmit={handleSubmit} className="px-4 pb-4 pt-2" dir="rtl">
                {attachedFile && (
                  <div className="flex items-center gap-2.5 mb-2.5 bg-slate-50 border border-slate-200/60 rounded-2xl px-3 py-2.5 awatif-fade-in">
                    {attachedFile.url && attachedFile.type.startsWith('image/') ? (
                      <img src={attachedFile.url} alt={attachedFile.name} className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-100" />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2" strokeLinecap="round">
                          <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
                        </svg>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-semibold text-slate-600 truncate">{attachedFile.name}</p>
                      <p className="text-[9px] text-slate-400">{(attachedFile.size / 1024).toFixed(1)} KB</p>
                    </div>
                    <button type="button" onClick={() => setAttachedFile(null)} className="w-6 h-6 rounded-lg bg-red-50 hover:bg-red-100 text-red-400 hover:text-red-500 flex items-center justify-center transition-colors text-xs">×</button>
                  </div>
                )}
                <div className="flex items-center gap-2 bg-white border border-slate-200/80 rounded-2xl px-4 py-2.5 focus-within:shadow-[0_0_0_3px] transition-all duration-300"
                  style={{ ['--tw-shadow-color' as string]: currentAgent ? `${currentAgent.color}10` : 'rgba(99,165,159,0.08)' }}>
                  <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt" />
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-300 hover:text-slate-500 flex items-center justify-center transition-all duration-300 shrink-0" title="إرفاق ملف">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
                    </svg>
                  </button>

                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder={currentAgent ? `اكتب رسالتك لـ${currentAgent.name}...` : 'اكتب رسالتك...'}
                    className="flex-1 bg-transparent outline-none text-slate-700 text-[13px] placeholder-slate-300/80"
                    disabled={loading}
                  />
                  {loading ? (
                    <button type="button" onClick={stopStreaming}
                      className="w-9 h-9 bg-gradient-to-br from-red-500 to-red-600 text-white rounded-xl flex items-center justify-center hover:shadow-lg transition-all duration-300 shrink-0 active:scale-90" title="إيقاف">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
                    </button>
                  ) : (
                    <button type="submit" disabled={!input.trim()}
                      className="w-9 h-9 text-white rounded-xl flex items-center justify-center hover:shadow-lg disabled:opacity-20 disabled:shadow-none transition-all duration-300 shrink-0 active:scale-90"
                      style={{ background: currentAgent ? `linear-gradient(135deg, ${currentAgent.colorFrom}, ${currentAgent.colorTo})` : undefined }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="rotate-180">
                        <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                    </button>
                  )}
                </div>
                <p className="text-center text-[9px] text-slate-300 mt-2">BSMC v4</p>
              </form>
            </>
          )}
        </div>
      </div>

      {/* ── Floating Trigger Button ──────────────────────── */}
      <div className="relative">
        {!open && (
          <>
            <div className="absolute inset-0 bg-[var(--bsmc-gold)]/20 rounded-2xl awatif-ping-1" />
            <div className="absolute inset-0 bg-[var(--bsmc-gold)]/10 rounded-2xl awatif-ping-2" />
          </>
        )}
        <button
          onClick={() => setOpen(!open)}
          className={cn(
            'relative w-12 h-12 md:w-[60px] md:h-[60px] rounded-2xl flex items-center justify-center transition-all duration-500 active:scale-90',
            open
              ? 'bg-slate-700 hover:bg-slate-600 shadow-[0_4px_20px_rgba(0,0,0,0.15)]'
              : 'bg-gradient-to-br from-[#7ECDC6] via-[var(--bsmc-gold)] to-[#4A8A84] hover:shadow-[0_8px_30px_rgba(99,165,159,0.5)] shadow-[0_4px_25px_rgba(99,165,159,0.4)]'
          )}
        >
          {open ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <TeamLogo size={36} />
          )}
        </button>
      </div>
    </div>
  )
}
