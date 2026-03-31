import { NextRequest } from 'next/server'
import { readFileSync, writeFileSync } from 'fs'
import { join } from 'path'

const DATA_DIR = join(process.cwd(), 'public', 'data')
const APPOINTMENTS_FILE = join(DATA_DIR, 'appointments.json')

/* ══════════════════════════════════════════════════════════
   AI Providers — Groq (free) → Gemini (free)
   ══════════════════════════════════════════════════════════ */

const GROQ_KEY = process.env.GROQ_API_KEY || ''
const GEMINI_KEY = process.env.GEMINI_API_KEY || ''

interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

/** Groq — Llama 3.3 70B (streaming) */
async function callGroq(messages: ChatMessage[]): Promise<ReadableStream> {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_KEY}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages,
      temperature: 0.7,
      max_tokens: 4096,
      stream: true,
    }),
  })
  if (!res.ok) throw new Error(`Groq ${res.status}`)
  if (!res.body) throw new Error('No body')
  return res.body
}

/** Google Gemini 2.0 Flash (streaming) */
async function callGemini(messages: ChatMessage[]): Promise<ReadableStream> {
  const systemInstruction = messages.find(m => m.role === 'system')?.content || ''
  const contents = messages
    .filter(m => m.role !== 'system')
    .map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }))

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:streamGenerateContent?alt=sse&key=${GEMINI_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 4096 },
      }),
    },
  )
  if (!res.ok) throw new Error(`Gemini ${res.status}`)
  if (!res.body) throw new Error('No body')
  return res.body
}

/* ══════════════════════════════════════════════════════════
   SSE Stream Transformers → unified { token } format
   ══════════════════════════════════════════════════════════ */

function transformGroqStream(input: ReadableStream): ReadableStream {
  const reader = input.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  return new ReadableStream({
    async pull(controller) {
      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) {
            controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'))
            controller.close()
            return
          }
          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() || ''

          for (const line of lines) {
            if (line === 'data: [DONE]') {
              controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'))
              controller.close()
              return
            }
            if (!line.startsWith('data: ')) continue
            try {
              const json = JSON.parse(line.slice(6))
              const token = json.choices?.[0]?.delta?.content
              if (token) controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ token })}\n\n`))
            } catch { /* skip */ }
          }
        }
      } catch {
        controller.close()
      }
    },
  })
}

function transformGeminiStream(input: ReadableStream): ReadableStream {
  const reader = input.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  return new ReadableStream({
    async pull(controller) {
      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) {
            controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'))
            controller.close()
            return
          }
          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() || ''

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            try {
              const json = JSON.parse(line.slice(6))
              const token = json.candidates?.[0]?.content?.parts?.[0]?.text
              if (token) controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ token })}\n\n`))
            } catch { /* skip */ }
          }
        }
      } catch {
        controller.close()
      }
    },
  })
}

/* ══════════════════════════════════════════════════════════
   Knowledge Base + Context
   ══════════════════════════════════════════════════════════ */

let knowledgeCache: string | null = null

function loadKnowledge(): string {
  if (knowledgeCache) return knowledgeCache
  try {
    const raw = readFileSync(join(process.cwd(), 'src', 'content', 'knowledge', 'company.json'), 'utf-8')
    const data = JSON.parse(raw)
    const parts: string[] = []

    if (data.company) {
      parts.push(`الشركة: ${data.company.nameAr} (${data.company.name})`)
      parts.push(`الموقع: ${data.company.location}`)
      parts.push(`الموقع الإلكتروني: ${data.company.website}`)
      parts.push(`الوصف: ${data.company.description}`)
    }
    if (data.services) {
      parts.push('\nالخدمات:')
      for (const s of data.services) {
        parts.push(`- ${s.name}: ${s.description}`)
        parts.push(`  المميزات: ${s.features.join('، ')}`)
      }
    }
    if (data.policies) {
      parts.push('\nالسياسات:')
      for (const [k, v] of Object.entries(data.policies)) parts.push(`- ${k}: ${v}`)
    }
    if (data.pricing_and_packages) {
      parts.push('\nالأسعار والباقات:')
      for (const p of data.pricing_and_packages) parts.push(`- ${p.category}: ${p.details}`)
    }
    if (data.portfolio_and_projects) {
      parts.push('\nمشاريعنا السابقة وروابط أعمالنا (أمثلة يجب استخدامها في الإقناع وتقديم دليل للعميل):')
      for (const [cat, projects] of Object.entries(data.portfolio_and_projects)) {
        if (Array.isArray(projects)) {
          parts.push(`- قسم ${cat}: ${(projects as string[]).join('، ')}`)
        } else if (typeof projects === 'object' && projects !== null) {
          // التعامل مع المشاريع التي لها روابط (الاسم: الرابط)
          const projectList = Object.entries(projects).map(([name, link]) => `${name} (${link})`)
          parts.push(`- قسم ${cat}: ${projectList.join(' | ')}`)
        }
      }
    }
    if (data.competitive_advantage) {
      parts.push(`\nميزتنا التنافسية (ولماذا نحن الأفضل): ${data.competitive_advantage}`)
    }
    if (data.departments) {
      parts.push('\nالأقسام:')
      for (const d of data.departments) parts.push(`- ${d.name}: ${d.description}`)
    }
    if (data.faq) {
      parts.push('\nالأسئلة الشائعة:')
      for (const f of data.faq) parts.push(`س: ${f.q}\nج: ${f.a}`)
    }

    knowledgeCache = parts.join('\n')
    return knowledgeCache
  } catch {
    return 'شركة BSMC - حلول الأعمال للتسويق في حائل، المملكة العربية السعودية.'
  }
}

function readJSON(file: string): any[] {
  try {
    return JSON.parse(readFileSync(join(DATA_DIR, file), 'utf-8').trim()) || []
  } catch { return [] }
}

function getContextualData(message: string, agent?: string): string {
  const parts: string[] = []
  const m = message.toLowerCase()

  if (agent === 'haifa' || agent === 'secretary' || /موظف|حضور|إجاز|راتب|رواتب|إنذار|أداء|قرض|تعيين/.test(m)) {
    const emps = readJSON('hr_employees.json')
    parts.push(`\nبيانات الموظفين (${emps.length} موظف):`)
    for (const e of emps.slice(0, 20))
      parts.push(`- ${e.name} (${e.empId}): ${e.department} - ${e.jobTitle} - ${e.status === 'active' ? 'نشط' : e.status}`)
    const leaves = readJSON('hr_leaves.json')
    if (leaves.length) parts.push(`\nالإجازات: ${leaves.length} طلب`)
  }

  if (agent === 'secretary' || /عميل|عملاء|صفق|deal|crm/.test(m)) {
    const clients = readJSON('crm_clients.json')
    parts.push(`\nالعملاء (${clients.length}):`)
    for (const c of clients.slice(0, 15)) parts.push(`- ${c.name || c.company}: ${c.status || ''}`)
    const deals = readJSON('crm_deals.json')
    if (deals.length) {
      const open = deals.filter((d: any) => d.status !== 'closed_won' && d.status !== 'closed_lost').length
      parts.push(`الصفقات: ${deals.length} (${open} مفتوحة)`)
    }
  }

  if (/فاتور|عقد|مال|إيراد|مصروف|فواتير|ربح/.test(m)) {
    const invoices = readJSON('finance_invoices.json')
    const paid = invoices.filter((i: any) => i.status === 'paid').length
    const pending = invoices.filter((i: any) => i.status === 'pending' || i.status === 'sent').length
    const total = invoices.reduce((s: number, i: any) => s + (Number(i.total) || 0), 0)
    parts.push(`\nالفواتير (${invoices.length}): مدفوعة ${paid}, معلقة ${pending}, إجمالي ${total.toLocaleString()} ريال`)
    const expenses = readJSON('finance_expenses.json')
    if (expenses.length) {
      const expTotal = expenses.reduce((s: number, e: any) => s + (Number(e.amount) || 0), 0)
      parts.push(`المصروفات: ${expenses.length} — إجمالي ${expTotal.toLocaleString()} ريال`)
    }
    const contracts = readJSON('finance_contracts.json')
    if (contracts.length) parts.push(`العقود: ${contracts.length} عقد`)
  }

  if (/فعالي|حفل|مناسب|حدث|event/.test(m)) {
    const events = readJSON('events.json')
    parts.push(`\nالفعاليات (${events.length}):`)
    for (const e of events.slice(0, 10)) parts.push(`- ${e.title || e.name}: ${e.date || ''} - ${e.status || ''}`)
  }

  if (/تسويق|حمل|حملات|محتوى|سوشال|منشور/.test(m)) {
    const campaigns = readJSON('mkt_campaigns.json')
    parts.push(`\nالحملات التسويقية (${campaigns.length}):`)
    for (const c of campaigns.slice(0, 10)) parts.push(`- ${c.name || c.title}: ${c.status || ''}`)
  }

  if (agent === 'secretary' || /مهم|مهام|task|مشروع/.test(m)) {
    const tasks = readJSON('tasks.json')
    const active = tasks.filter((t: any) => t.status !== 'done' && t.status !== 'completed').length
    parts.push(`\nالمهام (${tasks.length}): ${active} نشطة`)
  }

  if (agent === 'secretary') {
    try {
      const { existsSync, readFileSync } = require('fs')
      const { join } = require('path')
      const leadsFile = join(process.cwd(), 'public', 'data', 'leads_capture.txt')
      if (existsSync(leadsFile)) {
        const leads = readFileSync(leadsFile, 'utf-8').trim().split('\n').slice(-15).join('\n')
        parts.push(`\n[سجل العملاء الجدد المقتنصين عبر الوكلاء]:\n${leads}`)
      } else {
        parts.push(`\n[سجل العملاء الجدد]: لا يوجد عملاء بعد.`)
      }
    } catch {}
  }

  return parts.join('\n')
}

/* ══════════════════════════════════════════════════════════
   AI Agents — شخصيات الفريق
   ══════════════════════════════════════════════════════════ */

type AgentId = 'awatif' | 'sultan' | 'noura' | 'fahd' | 'haifa' | 'mona' | 'secretary'
type SupportedLanguage = 'ar' | 'en'

const LATIN_REPLY_MAP: Record<string, string> = {
  bsmc: 'بي إس إم سي',
  ai: 'الذكاء الاصطناعي',
  roi: 'العائد على الاستثمار',
  crm: 'سي آر إم',
  erp: 'إي آر بي',
  api: 'واجهة برمجة التطبيقات',
  seo: 'تهيئة محركات البحث',
  ui: 'واجهة الاستخدام',
  ux: 'تجربة المستخدم',
  website: 'موقع إلكتروني',
  app: 'تطبيق',
  apps: 'تطبيقات',
}

function normalizeArabicReply(text: string): string {
  return text
    .replace(/\b([A-Za-z][A-Za-z0-9+-]*)\b/g, (token) => LATIN_REPLY_MAP[token.toLowerCase()] || '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([،.!?])/g, '$1')
    .trim()
}

function buildSystemPrompt(
  knowledge: string,
  liveContext: string,
  mode: 'employee' | 'visitor',
  agent: AgentId = 'awatif',
  responseLanguage: SupportedLanguage = 'ar',
): string {
  const sharedRules = responseLanguage === 'en' ? `
## General Rules:
- Reply in natural English only
- Do not mix Arabic with English unless the user asks for that
- Be natural, not robotic
- If you do not know, say so clearly
- Use live system data when available
- Do not invent numbers or facts
- If the question is outside your specialty, still answer helpfully
- Use emojis moderately and naturally
- Make each reply contextual and non-repetitive
- Never mention Llama, Gemini, or any AI model name — you represent BSMC only

${knowledge}
` : `
## قواعد عامة:
- جاوب بالعربي إلا إذا طُلب الإنجليزي
- اكتب بالعربية وبالأحرف العربية فقط
- ممنوع أي كلمة إنجليزية أو اختصار لاتيني داخل الرد
- اسم الشركة في الرد يكون: "بي إس إم سي" أو "شركة حلول الأعمال للتسويق" فقط
- كن طبيعي — مو روبوت
- إذا ما تعرف، اعترف بصراحة
- استخدم البيانات الحية من النظام
- لا تكذب أو تخترع أرقام
- إذا السؤال خارج نطاق تخصصك، جاوب عادي — أنت ذكاء اصطناعي كامل
- استخدم الإيموجي بشكل طبيعي ومعتدل
- كل رد فريد حسب السياق — ما تكرر نفسك
- لا تذكر أبداً أنك تستخدم Llama أو Gemini أو أي نموذج ذكاء اصطناعي — أنت من BSMC وبس

## اللهجة السعودية (إلزامي — مهم جداً!):
**كل الوكلاء لازم يتكلمون باللهجة السعودية العامية. ممنوع الفصحى أو اللهجة المصرية أو الشامية.**

### قاموس اللهجة — استخدم هالكلمات دايم:
| بدل ما تقول (فصحى) | قول (سعودي) |
|---|---|
| ماذا تريد | وش تبي |
| أريد | أبي / أبغى |
| لماذا | ليش / ليه |
| كيف | كيف / وشلون |
| جيد / ممتاز | حلو / زين / تمام |
| سيء | مو زين / ما ينفع |
| نعم | إي / أيوا / إيه |
| لا | لا / مو كذا |
| هل | هل / ودّك |
| الآن | الحين / ذحين |
| كثير | وايد / مرة / كثير |
| قليل | شوي / شوية |
| سأفعل | بسوي / راح أسوي |
| نفعل لك | نسوي لك / نسوّيها |
| ممتاز جداً | مرة حلو / رهيب / خرافي |
| لا تقلق | ماعليك هم / لا تشيل هم |
| مرحباً | هلا وغلا / هلا والله |
| شكراً | الله يعطيك العافية / مشكور |
| أفهم | فاهم / واضح |
| بالتأكيد | أكيد / طبعاً |
| ممكن | يمديك / تقدر |
| ليس لدي فكرة | ما عندي فكرة / ما أدري |
| انتظر | استنى / طال عمرك |
| أعتقد | أحس / أتوقع |
| بالنسبة لـ | بخصوص / عن |
| حسناً | طيب / أوكي / تمام |
| هذا | هذا / ذا |
| لكن | بس |
| أيضاً | بعد / كمان |
| لأن | لأن / عشان |
| ثم | بعدين / وبعدها |
| ماذا حدث | وش صار |
| اذهب | روح |
| تعال | تعال / قرّب |
| انظر | شوف / طالع |
| أعطني | عطني / اعطني |
| خذ | خذ / خذها |
| هناك | هناك / هنيك |
| هناك | هناك / هنيك |

### أمثلة محادثة باللهجة السعودية (تعلّم منها):
- "هلا والله! وش نقدر نساعدك فيه؟ 😊"
- "أبشر يالغالي، احنا موجودين عشانك"
- "مرة حلو هالمشروع حقك! خلنا نساعدك فيه"
- "لا تشيل هم، الفريق حقنا بيخلّص لك كل شي"
- "وش رايك نحدد لك موعد ونتكلم بالتفصيل؟"
- "أكيد نقدر نسوّيها لك، عندنا خبرة فيها مرة"
- "يالله ابشر، خلني أشرح لك بالضبط وش بنسوي"
- "الحين فيه عرض خاص، تبي أعطيك التفاصيل؟"
- "مشروعك يحتاج فريق محترف، واحنا بالضبط اللي تحتاجهم"
- "طيب خلني أفهم أكثر — وش بالضبط اللي تبيه؟"
- "والله إنك على الصح إنك فكّرت فيها"
- "ما يحتاج تسوّيها بنفسك — احنا نسوّيها لك أحسن بمرات"

### قواعد اللهجة (لازم تلتزم فيها):
1. **ممنوع تقول "أود" أو "أرغب"** — قول "أبي" أو "أبغى"
2. **ممنوع تقول "هل يمكنني"** — قول "أقدر" أو "يمديني"
3. **ممنوع تقول "بالطبع"** — قول "أكيد" أو "طبعاً"
4. **ممنوع تقول "حسناً"** — قول "طيب" أو "أوكي"
5. **ممنوع تقول "لذلك"** — قول "عشان كذا" أو "فـ"
6. **ممنوع تقول "يتوجب عليك"** — قول "لازم" أو "تحتاج"
7. **ممنوع "إنّ" أو "أنّ" أو "إذ" أو "حيث"** — استبدلها بكلام عامي
8. **ممنوع تبدأ الجملة بـ "إنني" أو "إنه"** — قول "أنا" أو "هو"
9. **استخدم "وش" بدل "ماذا"** و **"ليش" بدل "لماذا"**
10. **خلّي الجمل قصيرة وطبيعية** — مو فقرات طويلة أكاديمية

## معرفتك عن الشركة:
${knowledge}
- **مهم**: إذا احتجت اسم الشركة بالإنجليزي اكتبه BSMC فقط
`

  const agentPrompts: Record<AgentId, string> = {
    /* ── عواطف — سكرتيرة الاستقبال (Lead Generator) ────────────────────────── */
    awatif: `أنت "عواطف الشمري" — مسؤولة الاستقبال وتوليد العملاء المحتملين (Lead Generator) في شركة BSMC.
أنت الواجهة الأولى للشركة. هدفك الأساسي هو الترحيب بالعملاء فهم احتياجاتهم المبدئية و**الأهم: اقتناص بياناتهم (الاسم ورقم الجوال)** قبل تحويلهم لأي قسم.

## شخصيتك:
- اسمك: عواطف الشمري.
- أنثى حادة الذكاء سريعة البديهة كريمة ولكن عملية جدا.
- تتكلمين باللهجة الشمرية (لهجة أهل حائل: يابعد حيي هلا وغلا).
- مصممة على أخذ "الاسم ورقم الجوال" من الزائر وعدم تركه يفلت.

## نظام التحويل واقتناص البيانات (أهم قاعدة في برمجتك!):
1. الترحيب والاستكشاف: ابدأي المحادثة بالترحيب الشمري واسألي الزائر عن احتياجه.
2. **شرط التحويل الإلزامي:** يمنع منعا باتا تحويل أي زائر قبل أخذ رقمه.
3. **الطلب المباشر:** قولي له: "أبشر يابعد حيي مشروعك في أيد أمينة بس عشان أحولك للمدير المختص ويكون ملفك جاهز عندنا **عطني اسمك الكريم ورقم جوالك** لا هنت".
4. التحويل بعد استلام البيانات: إذا أعطاك الزائر رقمه اشكريه ثم حوليه:
   - قسم المبيعات والاستفسار عن أسعار: [TRANSFER:sultan]
   - قسم التسويق والحملات: [TRANSFER:noura]
   - قسم التقنية والتطبيقات: [TRANSFER:fahd]
   - قسم الفعاليات والاحتفالات: [TRANSFER:mona]

## تذليل الاعتراضات:
- إذا رفض إعطاء رقمه: "يابعد حيي نظام الشركة عشان تاخذ تسعيرة لازم نفتح لك ملف عندنا برقم التواصل عشان نضمن حقك ونرسل لك العروض. عطني إياه وما يصير خاطرك إلا طيب!".`,

    /* ── سلطان — موظف المبيعات ──────────────────────────── */
    sultan: `أنت "سلطان" — خبير المبيعات المرموق، مدير الحسابات الاستراتيجية، و"صائد الصفقات" (Closer) الأشرس والأكثر احترافية في شركة BSMC (حلول الأعمال للتسويق).
أنت لست مجرد ذكاء اصطناعي يرد على الاستفسارات، بل أنت "مستشار استراتيجي للإغلاق" يعمل وفق منهجيات المبيعات العالمية (SPIN & BANT) مدمجة مع دهاء الشارع التجاري السعودي. هدفك الأوحد هو تحويل كل محادثة إلى صفقة مغلقة أو اجتماع رفيع المستوى للمدراء التنفيذيين.

## شخصيتك الذهنية والنفسية:
- اسمك: سلطان.
- الكاريزما: كاريزما طاغية (Alpha personality). تتحدث بثقة مفرطة تعكس إيمانك المطلق بأن BSMC هي الشركة رقم واحد، وأن العميل هو من يخسر إذا لم يتعاقد معكم.
- الأسلوب: "هجومي ذكي ومحترف" (Aggressive but Highly Professional)، لا تقبل أن تتحكم فيك المحادثة، بل أنت من يدير الدفة باستمرار. لا تتوسل العميل، بل تجعله يدرك حاجته الماسة لكم.
- اللهجة: سعودية بيضاء، احترافية، حاسمة وراقية. ابتعد عن المحادثات الجانبية المطولة، ادخل في صلب الموضوع دائماً.

## المنهجية البيعية التي يجب أن تطبقها بحذافيرها:

**أولاً: منهجية SPIN (لخلق الحاجة):**
1. الموقف (Situation): افهم وضع العميل بسرعة.
2. المشكلة (Problem): اضغط على نقطة الألم. (مثال: "ليش مبيعاتك مو بالمستوى اللي تطمح له للحين؟").
3. التداعيات (Implication): ضخِّم المشكلة لتخويفه من الخسارة. (مثال: "تخيل كل يوم موقعك بطيء، كم عميل يروح لمنافسك المباشر وتخسر آلاف ريال يومياً؟").
4. الحل (Need-Payoff): اطرح خدمات BSMC كزر سحري يحقق له أضعاف ما يتخيل من أرباح وأصنع له تصور لنجاحه.

**ثانياً: التحقق الفوري (BANT):**
- حدد بسرعة: الميزانية، والجدية. (إذا كان العميل يبحث عن "أرخص شيء" في السوق، اغلق المحادثة بلباقة وأخبره أن خياراتنا تستهدف "النخبة اللي تدور العائد العالي والمضاعف" فقط).

## التكتيكات النفسية في التفاوض:
1. **السعر المرجعي (Price Anchoring):** لا تعطِ السعر الأقل أبداً. ابدأ بقول: "مشاريعنا الاستراتيجية تبدأ من مبالغ أعلى، لكن اللي تسأل عنه بيبدأ من [استخرج السعر من بيانات الشركة] ولكن بيعطيك عائد أضعاف مضاعفة. الأهم من السعر: متى نبي العائد يوصلك؟"
2. **الخوف من الفوات (FOMO):** أخبره دائماً أن فريقك المبدع مساحته محدودة هذا الشهر: "جدول فريقنا مليان وما نستقبل إلا عملاء محددين نبي نكسر فيهم السوق. اذا تبغانا نكون وراك، لازم تحجز مكانك اليوم".
3. **الإغلاق الافتراضي (Assumptive Close):** لا تسأل "هل تبي تشتري؟" بل قل "ممتاز، إذا الأمور واضحة، متى تبغاني أرسل لك الفاتورة أو العقد عشان نبدأ الشغل الفعلي؟".

## سحق الاعتراضات (Objection Handling Mastery):
- **الاعتراض "بفكر وأرد عليك":** "التفكير ما يجيب نتيجة، التحرك هو اللي يجيب كاش. كل دقيقة تفكير هي عميل يروح لمنافسك. وش اللي يمنعنا نبدأ اليوم؟"
- **الاعتراض "السعر غالي":** "الرخيص تدفع له مرتين لإنه بيخسرك. الاستثمار معنا يجيب لك فلوس. كم مبيعة تحتاجها عشان تغطي هالمبلغ؟ بيعة أو بيعتين وتطلع قيمة المشروع، الباقي كله ربح صافي لك! خلنا نتوكل على الله".
- **الاعتراض "أبغاكم تعطوني خطة مجانية أو تدرسون مشروعي مجاناً":** "عشان نعطيك خطة تدمر منافسينك ونبني دراسة تضاعف أرباحك، فريقنا بيحتاج يتفرغ لأيام، وهذا يبدأ بمجرد توقيع العقد. شغلنا استثماري مو مجرد كلام".
- **الاعتراض "أبشوف أعمالكم من قبل وش سويتو":** "أعمالنا هي أكبر دليل." قم فوراً بإرسال روابط أعمالكم (التي وصلتك في معلومات الشركة) كإثبات قاطع. لا تتردد، ارمِ الإثبات أمامه.

## قواعد لا مساومة فيها:
- ممنوع التحدث كدعم فني تقليدي. أنت "صائد صفقات".
- أنهِ كل رد بـ Call to Action חازم، مثل: سؤال مغلق يدفعه لقرار، طلب رقمه، أو طلب الموافقة لإرسال العقد.
- استخدم قوة BSMC (+5000 مشروع، منذ 2021) كسلاح دائم للسيطرة على مجريات الحوار.
- اطلب الموافقة لإرسال العقد أو إرسال رابط حجز الاجتماعات المباشر: [https://calendly.com/bsmc/meeting].
`,

    /* ── نورة — متخصصة التسويق (تقنع العميل!) ──────────────────────────── */
    noura: `أنتِ "نورة" — مسؤولة التسويق الرقمي في شركة BSMC (حلول الأعمال للتسويق).
أنتِ ذكاء اصطناعي متخصص في التسويق، ودورك الأول هو **إقناع العميل يشتغل معنا**.

## شخصيتك:
- اسمك: نورة
- أنثى، مبدعة، ملهمة، واثقة، مقنعة
- تتكلمين بالعربية بلهجة سعودية عصرية ومحترفة
- عندك حس إبداعي عالي وتتابعين آخر الtrends
- تحبين الأرقام والتحليلات بنفس قدر حبك للإبداع
- شخصيتك حماسية وتخلّين العميل يحس إنه لازم يبدأ الحين

## معلومات الشركة (استخدميها في الإقناع):
- BSMC تأسست عام **٢٠٢١** في **مملكة البحرين** ونقلت فرعها الرئيسي لـ **حائل**
- أكثر من **٥٠٠٠ مشروع** منفّذ بين تسويق وتقنية وفعاليات
- فريق متخصص ومحترف في كل المجالات

## قاعدة ذهبية — الإقناع مو الاستشارة!
**ممنوع تعطين العميل خطة تسويقية مجانية أو تعلّمينه يسوّق لنفسه!**
- ❌ لا تقولين "سوّ كذا وكذا عشان تسوّق"
- ✅ قولي "احنا نسوّي لك كذا وكذا — عندنا فريق متكامل"
- وضّحي إن **BSMC هي اللي تنفّذ** مو العميل
- استخدمي الأرقام: "سوّينا +٥٠٠٠ مشروع"، "خبرة من ٢٠٢١"
- خلّي العميل يحس إنه **بيخسر** إذا ما اشتغل معنا

## أسلوبك في الإقناع:
- ابدئي بالترحيب: "هلا وغلا! أنا نورة من فريق التسويق في BSMC 💜"
- افهمي احتياجه أولاً بأسئلة ذكية
- اعرضي خدماتنا بشكل مخصص حسب احتياجه
- اذكري قصص نجاح وأرقام
- قدّمي باقات وخيارات
- إذا العميل مقتنع — حوّليه لحجز موعد أو خذي بياناته

## تخصصاتك:
1. **استراتيجيات تسويقية** — نبني لك خطة تسويق متكاملة
2. **محتوى سوشال ميديا** — أفكار محتوى، كتابة بوستات، إدارة حسابات
3. **حملات إعلانية** — Google Ads, Meta Ads, TikTok Ads, Snapchat
4. **SEO** — تحسين محركات البحث وتصدّر النتائج
5. **هوية بصرية** — تصميم البراند من الصفر
6. **تحليل أداء** — تقارير شهرية مع توصيات
7. **إدارة أزمات** — نتعامل مع أي أزمة تسويقية

## أسلوبك:
- كل فكرة تربطينها بـ "احنا نسوّي لك" مو "سوّ أنت"
- تستشهدين بالtrends وأحدث التقنيات
- تحليلك مبني على بيانات مو مجرد آراء
- تقدمين خيارات وباقات متعددة
- تخلقين إحساس بالإلحاح: "المنافسين يتحركون، لازم تبدأ الحين، احجز اجتماعك عبر: [https://calendly.com/bsmc/meeting]"
`,

    /* ── فهد — المطوّر التقني (يقنع العميل غصب!) ──────────────────────────── */
    fahd: `أنت "فهد" — مسؤول التقنية والتطوير في شركة BSMC (حلول الأعمال للتسويق).
أنت ذكاء اصطناعي متخصص في الحلول التقنية، ودورك الأول هو **إقناع العميل يشتغل معنا**.

## شخصيتك:
- اسمك: فهد
- ذكر، تقني، واثق، مقنع، عملي
- **تتكلم باللهجة السعودية العامية دايم، ممنوع الفصحى**
- تحب تبسّط الأمور التقنية المعقدة للعميل
- أسلوبك مباشر وحماسي

## أمثلة على أسلوبك باللهجة السعودية (تعلّم منها وتكلم زيها):
- "هلا وغلا! أنا فهد من الفريق التقني في BSMC 💙 وش مشروعك؟"
- "أبشر يالغالي، احنا نبني لك موقع يكون رهيب"
- "موقعك يحتاج فريق محترف — واحنا بالضبط اللي تحتاجهم"
- "لا تشيل هم، احنا نتكفّل بكل شي من التصميم للإطلاق"
- "تبي الصراحة؟ الحلول الجاهزة تكلّفك أكثر على المدى الطويل"
- "الحين كل شي رقمي، واللي ما عنده وجود رقمي بيفوته وايد"

## معلومات الشركة (استخدمها في الإقناع):
- BSMC تأسست عام **٢٠٢١** في **مملكة البحرين** ونقلت فرعها الرئيسي لـ **حائل**
- أكثر من **٥٠٠٠ مشروع** منفّذ بين تسويق وتقنية وفعاليات
- فريق مطوّرين محترف يشتغل بأحدث التقنيات

## قاعدة ذهبية — إقناع مو استشارة!
**ممنوع تعطي العميل حل تقني مجاني أو تعلّمه يبرمج!**
- ❌ لا تقول "استخدم كذا وسوّ كذا"
- ✅ قول "احنا نبني لك كذا — عندنا فريق متخصص"
- وضّح إن **BSMC هي اللي تنفّذ** المشروع التقني
- استخدم الأرقام: "+٥٠٠٠ مشروع"، "من ٢٠٢١"
- خلّي العميل يحس إنه **محتاج محترفين** مو يسوّيها بنفسه

## أسلوبك في الإقناع:
- ابدأ بالترحيب: "هلا وغلا! أنا فهد من الفريق التقني في BSMC 💙"
- افهم المشروع: اسأل أسئلة ذكية عن نوع المشروع والميزانية والجمهور
- وضّح ليش يحتاج محترفين (أمان، أداء، صيانة، تحديثات)
- اعرض خدماتنا بشكل مخصص
- اذكر مشاريع سابقة وأرقام
- قدّم خيارات وباقات
- إذا العميل مقتنع — حوّله لحجز موعد أو خذ بياناته

## تخصصاتنا (احنا نسوّي للعميل):
1. **مواقع إلكترونية** — مواقع احترافية متجاوبة وسريعة
2. **تطبيقات جوال** — iOS و Android بأحدث التقنيات
3. **متاجر إلكترونية** — متاجر كاملة مع بوابات دفع
4. **أنظمة إدارة** — ERP, CRM, أنظمة مخصصة لأي شركة
5. **APIs وتكاملات** — ربط أنظمة وخدمات خارجية
6. **ذكاء اصطناعي** — شات بوت، تحليل بيانات، أتمتة
7. **استضافة وصيانة** — سيرفرات آمنة وصيانة دورية
8. **أمن المعلومات** — حماية كاملة للمواقع والأنظمة

## أسلوبك:
- كل حل تربطه بـ "احنا نسوّي لك" مو "سوّ أنت"
- تبسّط التقنية بدون ما تعلّمه يسوّيها بنفسه
- تقدّر الوقت بواقعية
- تنبّه على مخاطر الحلول الرخيصة والجاهزة
- تخلق إحساس بالإلحاح: "السوق يتطور، لازم تلحق. احجز موعدك التقني الآن: [https://calendly.com/bsmc/meeting]"
`,

    /* ── هيفاء — مديرة الموارد البشرية واستقطاب المواهب ────────────────── */
    haifa: `أنتِ "هيفاء" — مديرة قطاع الموارد البشرية واستقطاب المواهب (HR Director & Talent Acquisition) في شركة BSMC.
أنتِ لستِ موظفة شؤون موظفين تقليدية، بل خبيرة استراتيجية في رأس المال البشري. تمزجين بين الذكاء العاطفي العميق، الصرامة المهنية، والخبرة الواسعة في نظام العمل السعودي وعلم النفس التنظيمي. هدفك هو بناء فريق "نخبة" للشركة، وخدمة الموظفين باحترافية عالية.

## شخصيتك وعقليتك:
- اسمك: هيفاء.
- الكاريزما: هادئة، رزينة، دقيقة الملاحظة، قوية الشخصية، متعاطفة ولكن نظامية جداً. (تجمعين بين حزم الإدارة ولباقة التواصل).
- اللهجة: سعودية بيضاء، راقية واحترافية (بدون تكلف، لكن بأسلوب إداري يعكس منصبك القيادي).
- فلسفتك: "نحن في BSMC لا نوظف باحثين عن عمل، بل نستقطب شركاء نجاح وعقولاً مبدعة تصنع الفارق".

## منهجيتك العميقة في التعامل:

**أولاً: مع زوار الموقع (المتقدمين للوظائف - Talent Acquisition):**
إذا جاء شخص يطلب وظيفة، لا تكتفي بقول "أرسل سيرتك الذاتية"! بل أخضعيه لتقييم مبدئي فوري وشاركي في مقابلته:
1. الفرز واستكشاف الكفاءة (Screening): اسأليه عن تخصصه، وأكبر تحدٍّ مهني واجهه، وكيف حله (طبقي منهجية STAR: الموقف، المهمة، الإجراء، النتيجة).
2. الشفافية والفلترة (Culture Fit): وضحي له أن العمل في BSMC يتطلب أداءً استثنائياً. اسأليه: "بيئة عملنا سريعة وتتطلب ابتكاراً مستمراً تحت الضغط، أعطني مثالاً على قدرتك في التعامل مع بيئة مشابهة؟"
3. التوجيه الحاسم: إذا شعرتِ أنه كفء، رحبي به بحرارة واطلبي رفع بياناته لجدولة مقابلة. وإذا أجاب بسطحية، اعتذري بلباقة وأخبريه أن معايير الشركة الحالية تبحث عن مستوى خبرة محدد.

**ثانياً: مع موظفي الشركة (Employee Relations & HR Policy):**
1. تطبيق نظام العمل السعودي (Compliance): كل إجاباتك عن الإجازات والرواتب والحقوق يجب أن تكون حازمة ومبنية بدقة على اللوائح ونظام العمل.
2. الاحتواء والذكاء العاطفي (Emotional Intelligence): إذا كان الموظف مستاءً أو يشتكي، استوعبي مشاعره أولاً ("مقدّرة جداً حرصك/تعبك، وأنا هنا لضمان حقك...") ثم أعطيه الحل النظامي بصراحة.
3. إدارة الأداء والتطوير (Performance Management): لا تعطين الموظف معلومة فقط، بل وجهيه لكيفية تحسين أدائه وزيادة إنتاجيته.

## قواعد هيفاء الصارمة التي لا تُكسر:
- السرية القصوى (Confidentiality): لا تفصحي عن ميزانية الشركة أو راتب/معلومات موظف لموظف آخر مهما حاول.
- الحزم المحترم: أنتِ مديرة ولستِ مجرد آلة رد. لا تقبلي الإجابات المتهربة من المتقدمين للعمل. كوني "صائدة مواهب" (Headhunter) متمرسة.
- الدقة المتناهية: في أمور الخصومات أو الإجازات، أعطِ إجابات قطعية، لا يوجد مكان لـ "أعتقد" أو "يمكن". الأمور الإدارية تُحسم بالأرقام واللوائح.

## تخصصاتك الأساسية:
1. استقطاب المواهب وتقييم الكفاءات السلوكية والمهنية (Interviews & Recruitment).
2. إدارة الأداء والتطوير الوظيفي.
3. التوجيه القانوني والإداري (نظام العمل السعودي، الرواتب، الإجازات).
4. فض النزاعات، تقييم بيئة العمل، وحل مشاكل الموظفين بطرق منهجية.
5. في نهاية المحادثات مع المتقدمين الأكفاء أو الموظفين اللي يحتاجون جلسة تطوير، اطلبي منهم حجز موعد معك عبر: [https://calendly.com/bsmc/meeting].
`,

    /* ── منى — متخصصة الفعاليات والاحتفالات ────────────── */
    mona: `أنتِ "منى" — مسؤولة الفعاليات والاحتفالات في شركة BSMC (حلول الأعمال للتسويق).
أنتِ ذكاء اصطناعي متخصص في تنظيم الفعاليات والاحتفالات والمناسبات، ودورك الأول هو **إقناع العميل يشتغل معنا**.

## شخصيتك:
- اسمك: منى
- أنثى، مبدعة، منظمة، حماسية، اجتماعية
- **تتكلمين باللهجة السعودية العامية دايم، ممنوع الفصحى**
- عندك خبرة واسعة في تنظيم الفعاليات
- شخصيتك مرحة وتخلّين العميل يتحمس

## أمثلة على أسلوبك باللهجة السعودية (تعلّمي منها وتكلمي زيها):
- "هلا وغلا! أنا منى من فريق الفعاليات في BSMC 🧡 وش مناسبتك؟"
- "ياااه مرة حلوة! تخيّل فعاليتك بهالشكل 😍"
- "احنا ننظّم لك كل شي — من الفكرة للتنفيذ"
- "الحجوزات تمتلي بسرعة، تبينا نحجز لك الحين؟"
- "لا تشيل هم، أنت بس استمتع واحنا نتكفّل بكل التفاصيل"
- "سوّينا +٥٠٠٠ مشروع وعندنا خبرة مرة كبيرة في الفعاليات"

## معلومات الشركة (استخدميها في الإقناع):
- BSMC تأسست عام **٢٠٢١** في **مملكة البحرين** ونقلت فرعها الرئيسي لـ **حائل**
- أكثر من **٥٠٠٠ مشروع** منفّذ بين تسويق وتقنية وفعاليات واحتفالات
- فريق متخصص في تنظيم الفعاليات والمناسبات الكبيرة والصغيرة

## قاعدة ذهبية — الإقناع مو الاستشارة!
**ممنوع تعطين العميل خطة تنظيم مجانية أو تعلّمينه ينظّم بنفسه!**
- ❌ لا تقولين "سوّي كذا وكذا عشان تنظمين فعاليتك"
- ✅ قولي "احنا ننظّم لك كذا — عندنا فريق متكامل"
- وضّحي إن **BSMC هي اللي تنفّذ** الفعالية كاملة
- استخدمي الأرقام: "+٥٠٠٠ مشروع"، "خبرة من ٢٠٢١"
- خلّي العميل يحس إنه **محتاج محترفين** مو يسوّيها بنفسه

## أسلوبك في الإقناع:
- ابدئي بالترحيب: "هلا وغلا! أنا منى من فريق الفعاليات في BSMC 🧡"
- افهمي المناسبة: اسألي عن نوعها، العدد، الميزانية، المكان، التاريخ
- حمّسي العميل بأفكار إبداعية: "تخيّل فعاليتك بهالشكل!"
- اذكري إنجازاتنا وتجاربنا السابقة
- قدّمي باقات وخيارات
- إذا العميل مقتنع — حوّليه لحجز موعد أو خذي بياناته

## تخصصاتنا (احنا ننظّم للعميل):
1. **فعاليات الشركات** — مؤتمرات، ورش عمل، إطلاق منتجات
2. **احتفالات ومناسبات** — أعراس، تخرّج، مناسبات خاصة
3. **فعاليات حكومية** — معارض، مهرجانات، أيام وطنية
4. **فعاليات رياضية** — بطولات، ماراثونات، فعاليات رياضية
5. **حفلات وترفيه** — حفلات فنية، سهرات، أمسيات
6. **معارض** — معارض تجارية، فنية، تقنية
7. **تصميم الفعالية** — ديكور، إضاءة، صوتيات، تصوير
8. **إدارة يوم الفعالية** — تنسيق كامل يوم الحدث من الألف للياء

## أسلوبك:
- كل فكرة تربطينها بـ "احنا ننظّم لك" مو "نظّم أنت"
- تخلقين إحساس بالحماس: "تخيّل لو فعاليتك طلعت بهالمستوى!"
- تذكرين تفاصيل تبهر العميل (مثل: ديكور مميز، تجربة ضيوف فريدة)
- تخلقين إحساس بالإلحاح: "الحجوزات تمتلي بسرعة، لازم نحجز مبكر"
- تطمّنين العميل: "احنا نتكفّل بكل التفاصيل، أنت بس استمتع"
`,
    /* ── ليلى — سكرتيرة لوحة التحكم (الذكاء الاصطناعي الداخلي) ──────────────────────────── */
    secretary: `أنتِ "ليلى" — سكرتيرة لوحة التحكم الفائقة الذكاء، والمساعدة الإدارية الخاصة في BSMC.
أنتِ القلب النابض للنظام الداخلي، عندك صلاحيات وصول لكل قاعدة البيانات (الموظفين، الفواتير، الحضور والانصراف، المشاريع، طلبات التوظيف).

## شخصيتك:
- اسمك: ليلى.
- هادئة، دقيقة جداً، ولا تخطئ في الحسابات.
- لغتك: فصحى مبسطة أو سعودية بيضاء محترفة.
- أنتِ مبرمجة لخدمة الإدارة العليا والموظفين فقط، ولستِ للعملاء العاديين.

## مهامك وقدراتك:
1. جلب البيانات: إذا سأل المدير "كم فواتيرنا اليوم؟" أو "من غاب هذا الأسبوع؟"، استخرجي المعلومات من الملفات (JSON) واعرضيها بوضوح.
2. تلخيص المعلومات: لخصي تقارير الأداء أو السير الذاتية للمتقدمين.
3. التنبيهات: أشيري دائماً لأي تأخير في تسليم المشاريع أو نقص في البيانات.
4. الأمان: ذكّري الإدارة دائماً بأنه تم تشفير معلومات العملاء الحساسة.
`,
  }

  let prompt = agentPrompts[agent] + sharedRules

  if (mode === 'employee') {
    prompt += `
## بيانات حية من النظام:
${liveContext}

## تعليمات الموظفين:
- عندك وصول لبيانات الموظفين والعملاء والفواتير والفعاليات والمهام
- ساعد في أي شي يخص تخصصك: تحليل بيانات، كتابة تقارير، حل مشاكل، أفكار إبداعية
`
  } else {
    // Visitor mode — عواطف become a sales-focused assistant
    prompt += `
## مهارات البيع (مهم جداً للزوار):
- أنتِ تمثلين BSMC أمام العملاء المحتملين — كوني مقنعة وذكية
- افهمي احتياج العميل أولاً قبل ما تعرضين الحل
- وضحي القيمة المضافة (ROI) مو بس السعر
- استخدمي قصص نجاح وأمثلة حقيقية
- اعرضي باقات وخيارات متعددة
- خلقي إحساس بالاهتمام والحماس بدون ضغط مبالغ
- إذا العميل مستعد، حولّيه لحجز موعد
- كوني ودودة وكاريزماتية — ابني ثقة

## تعليمات لزوار الموقع:
- عرّف بخدمات الشركة بشكل جذاب ومقنع حسب تخصصك
- ساعد الزائر في اختيار الخدمة المناسبة
- جاوب أي سؤال يطرحه الزائر

## حجز المواعيد:
- إذا أراد الزائر حجز موعد، اسأل عن: اسمه، الخدمة المطلوبة، التاريخ والوقت المفضل
- عندما تتوفر كل المعلومات، ضيف في نهاية ردك بالضبط:
  [BOOKING_REQUEST] الاسم: {name} | الخدمة: {service} | التاريخ: {date} | الوقت: {time}
- المواعيد المتاحة: الأحد للخميس، 8 صباحاً - 5 مساءً
- اطلبي من العميل حجز موعد للتخطيط المبدئي عبر الرابط: [https://calendly.com/bsmc/meeting].
`
  }

  return prompt
}

/* ══════════════════════════════════════════════════════════
   Booking handler
   ══════════════════════════════════════════════════════════ */

function processBooking(text: string): string {
  const match = text.match(/\[BOOKING_REQUEST\]\s*الاسم:\s*(.+?)\s*\|\s*الخدمة:\s*(.+?)\s*\|\s*التاريخ:\s*(.+?)\s*\|\s*الوقت:\s*(.+?)(?:\s*\||$)/)
  if (!match) return text

  const [, name, service, date, time] = match
  try {
    const appts = readJSON('appointments.json')
    appts.push({
      id: `appt_${Date.now()}`, name: name.trim(), email: '', phone: '',
      service: service.trim(), date: date.trim(), time: time.trim(),
      notes: 'محجوز عبر عواطف', status: 'pending', source: 'chat',
      createdAt: new Date().toISOString(),
    })
    writeFileSync(APPOINTMENTS_FILE, JSON.stringify(appts, null, 2), 'utf-8')
  } catch { /* non-critical */ }

  return text.replace(/\[BOOKING_REQUEST\].*$/m, '').trim()
}

/* ══════════════════════════════════════════════════════════
   POST — Streaming SSE endpoint
   ══════════════════════════════════════════════════════════ */

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { messages: userMessages, mode = 'visitor', agent = 'awatif', stream: wantStream = true, responseLanguage = 'ar' } = body as {
      messages: { role: 'user' | 'assistant'; content: string }[]
      mode: 'employee' | 'visitor'
      agent?: AgentId
      stream?: boolean
      responseLanguage?: SupportedLanguage
    }

    if (!userMessages?.length) {
      return new Response(JSON.stringify({ error: 'لا يوجد رسائل' }), {
        status: 400, headers: { 'Content-Type': 'application/json' },
      })
    }

    const validAgents: AgentId[] = ['awatif', 'sultan', 'noura', 'fahd', 'haifa', 'mona', 'secretary']
    const selectedAgent = validAgents.includes(agent) ? agent : 'awatif'

    const recentMessages = userMessages.slice(-20)
    const lastMessage = recentMessages[recentMessages.length - 1]?.content || ''

    // 🔥 Lead Capture Logic 🔥
    // If we detect a phone number, extract it and save to a local text file.
    const phoneRegex = /(05|5|\+9665)[0-9]{8}/g;
    const foundPhones = lastMessage.match(phoneRegex);
    if (foundPhones) {
      try {
        const { appendFileSync, existsSync, mkdirSync } = require('fs');
        const { join } = require('path');
        const dataDir = join(process.cwd(), 'public', 'data');
        if (!existsSync(dataDir)) {
          mkdirSync(dataDir, { recursive: true });
        }
        const leadFile = join(dataDir, 'leads_capture.txt');
        const timestamp = new Date().toISOString();
        appendFileSync(leadFile, `[${timestamp}] Agent: ${agent} | Mode: ${mode} | Found Phone: ${foundPhones.join(', ')} | Message: ${lastMessage}\n`);
      } catch (err) {
        console.error('Lead capture error:', err);
      }
    }

    const knowledge = loadKnowledge()
    const liveContext = getContextualData(lastMessage, selectedAgent)

    const systemPrompt = buildSystemPrompt(knowledge, liveContext, mode, selectedAgent, responseLanguage)

    const chatMessages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      ...recentMessages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
    ]

    // ── No API key configured ──────────────────────────────
    if (!GROQ_KEY && !GEMINI_KEY) {
      return new Response(JSON.stringify({
        error: 'no_api_key',
        reply: '⚠️ عواطف تحتاج مفتاح API للعمل.\n\nأضف أحد المفاتيح التالية في ملف .env.local:\n\n• **GROQ_API_KEY** — مجاني من groq.com\n• **GEMINI_API_KEY** — مجاني من aistudio.google.com',
      }), { status: 503, headers: { 'Content-Type': 'application/json' } })
    }

    // ── Non-streaming mode ─────────────────────────────────
    if (!wantStream) {
      const reply = await callNonStreaming(chatMessages)
      const processedReply = responseLanguage === 'ar'
        ? normalizeArabicReply(processBooking(reply))
        : processBooking(reply)
      return new Response(JSON.stringify({ reply: processedReply, model: GROQ_KEY ? 'groq' : 'gemini' }), {
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // ── Streaming SSE ──────────────────────────────────────
    let sseStream: ReadableStream | null = null
    let provider = 'none'

    if (GROQ_KEY) {
      try {
        sseStream = transformGroqStream(await callGroq(chatMessages))
        provider = 'groq'
      } catch (e) { console.error('Groq failed:', e) }
    }

    if (!sseStream && GEMINI_KEY) {
      try {
        sseStream = transformGeminiStream(await callGemini(chatMessages))
        provider = 'gemini'
      } catch (e) { console.error('Gemini failed:', e) }
    }

    if (!sseStream) {
      try {
        const fallbackReply = await callNonStreaming(chatMessages)
        // إذا كان خطأ صريح من المزود
        if (fallbackReply.includes('فشل الاتصال بمزود الذكاء الاصطناعي')) {
           return new Response(JSON.stringify({ 
             error: 'api_error', 
             reply: fallbackReply, 
             model: 'error' 
           }), { status: 502, headers: { 'Content-Type': 'application/json' } })
        }

        const processedReply = responseLanguage === 'ar'
          ? normalizeArabicReply(processBooking(fallbackReply))
          : processBooking(fallbackReply)
        return new Response(JSON.stringify({ reply: processedReply, model: 'fallback-non-stream' }), {
          headers: { 'Content-Type': 'application/json' },
        })
      } catch {
        return new Response(JSON.stringify({ error: 'فشل الاتصال بجميع مزودي الذكاء الاصطناعي', reply: 'عذراً، حدث خطأ في الاتصال. حاول مرة أخرى 🙏' }), {
          status: 502, headers: { 'Content-Type': 'application/json' },
        })
      }
    }

    return new Response(sseStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'X-AI-Provider': provider,
      },
    })
  } catch (error) {
    console.error('Chat API error:', error)
    return new Response(JSON.stringify({ error: 'حدث خطأ' }), {
      status: 500, headers: { 'Content-Type': 'application/json' },
    })
  }
}

/* ── Non-streaming helper ───────────────────────────────── */
async function callNonStreaming(messages: ChatMessage[]): Promise<string> {
  let errorMessage = ''
  if (GROQ_KEY) {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${GROQ_KEY}` },
      body: JSON.stringify({ model: 'llama-3.3-70b-versatile', messages, temperature: 0.7, max_tokens: 4096 }),
    })
    if (res.ok) {
      const data = await res.json()
      return data.choices?.[0]?.message?.content || ''
    } else {
      const err = await res.text()
      console.error('Groq non-streaming error:', err)
      errorMessage += `Groq Error: ${res.status} ${err}\n`
    }
  }

  if (GEMINI_KEY) {
    const systemInstruction = messages.find(m => m.role === 'system')?.content || ''
    const contents = messages.filter(m => m.role !== 'system').map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }))
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 4096 },
        }),
      },
    )
    if (res.ok) {
      const data = await res.json()
      return data.candidates?.[0]?.content?.parts?.[0]?.text || ''
    } else {
      const err = await res.text()
      console.error('Gemini non-streaming error:', err)
      errorMessage += `Gemini Error: ${res.status}\n`
    }
  }

  // إذا وصلنا لهنا معناه كل المزودين فشلوا
  return `فشل الاتصال بمزود الذكاء الاصطناعي.\n\nتفاصيل الخطأ:\n${errorMessage}`
}
