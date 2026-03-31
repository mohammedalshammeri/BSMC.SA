/**
 * BSMC Knowledge Embeddings — lightweight keyword-based semantic search
 * Uses TF-IDF-like scoring over the knowledge base chunks
 * No external APIs needed — runs entirely locally
 */

import { readFileSync } from 'fs'
import { join } from 'path'

/* ── Types ──────────────────────────────────────────────── */
interface KnowledgeChunk {
  id: string
  category: string
  content: string
  tokens: string[]
}

interface SearchResult {
  chunk: KnowledgeChunk
  score: number
}

/* ── Arabic text normalization ──────────────────────────── */
function normalize(text: string): string {
  return text
    .replace(/[إأآا]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[ًٌٍَُِّْ]/g, '') // remove diacritics
    .toLowerCase()
    .trim()
}

function tokenize(text: string): string[] {
  const normalized = normalize(text)
  // Split on whitespace and punctuation, filter short tokens
  return normalized
    .split(/[\s,،.؟?!:;()\[\]{}"'`\-_/|\\+=#@$%^&*~<>]+/)
    .filter(t => t.length > 1)
}

/* ── Knowledge Base Loader ──────────────────────────────── */
let chunksCache: KnowledgeChunk[] | null = null

function loadChunks(): KnowledgeChunk[] {
  if (chunksCache) return chunksCache

  const chunks: KnowledgeChunk[] = []

  // Load company knowledge
  try {
    const raw = readFileSync(join(process.cwd(), 'src', 'content', 'knowledge', 'company.json'), 'utf-8')
    const data = JSON.parse(raw)

    // Company info
    if (data.company) {
      chunks.push({
        id: 'company_info',
        category: 'company',
        content: `${data.company.nameAr || ''} ${data.company.name || ''} — ${data.company.description || ''} — الموقع: ${data.company.location || ''} — الموقع الإلكتروني: ${data.company.website || ''}`,
        tokens: [],
      })
    }

    // Services
    if (data.services) {
      for (const s of data.services) {
        chunks.push({
          id: `service_${s.name}`,
          category: 'services',
          content: `خدمة: ${s.name} — ${s.description} — المميزات: ${(s.features || []).join('، ')}`,
          tokens: [],
        })
      }
    }

    // Policies
    if (data.policies) {
      for (const [k, v] of Object.entries(data.policies)) {
        chunks.push({
          id: `policy_${k}`,
          category: 'policies',
          content: `سياسة ${k}: ${v}`,
          tokens: [],
        })
      }
    }

    // Departments 
    if (data.departments) {
      for (const d of data.departments) {
        chunks.push({
          id: `dept_${d.name}`,
          category: 'departments',
          content: `قسم: ${d.name} — ${d.description}`,
          tokens: [],
        })
      }
    }

    // FAQ
    if (data.faq) {
      for (const f of data.faq) {
        chunks.push({
          id: `faq_${f.q?.slice(0, 30)}`,
          category: 'faq',
          content: `سؤال: ${f.q}\nجواب: ${f.a}`,
          tokens: [],
        })
      }
    }
  } catch { /* */ }

  // Load live data summaries
  const DATA = join(process.cwd(), 'public', 'data')
  const sections: { file: string; category: string; summarize: (items: any[]) => string }[] = [
    {
      file: 'hr_employees.json', category: 'hr',
      summarize: (items) => {
        const active = items.filter(e => e.status === 'active').length
        const depts = [...new Set(items.map(e => e.department))].filter(Boolean)
        return `الموظفين: ${items.length} موظف — ${active} نشط — الأقسام: ${depts.join('، ')}`
      }
    },
    {
      file: 'finance_invoices.json', category: 'finance',
      summarize: (items) => {
        const paid = items.filter(i => i.status === 'paid').length
        const total = items.reduce((s: number, i: any) => s + (Number(i.total) || 0), 0)
        return `الفواتير: ${items.length} — مدفوعة: ${paid} — إجمالي: ${total.toLocaleString()} ريال`
      }
    },
    {
      file: 'events.json', category: 'events',
      summarize: (items) => `الفعاليات: ${items.length} فعالية — ${items.map(e => e.title || e.name).join('، ')}`
    },
  ]

  for (const sec of sections) {
    try {
      const raw = readFileSync(join(DATA, sec.file), 'utf-8').trim()
      const items = raw ? JSON.parse(raw) : []
      if (items.length > 0) {
        chunks.push({
          id: `data_${sec.category}`,
          category: sec.category,
          content: sec.summarize(items),
          tokens: [],
        })
      }
    } catch { /* */ }
  }

  // Tokenize all chunks
  for (const chunk of chunks) {
    chunk.tokens = tokenize(chunk.content)
  }

  chunksCache = chunks
  return chunks
}

/* ── Search ─────────────────────────────────────────────── */
export function searchKnowledge(query: string, topK = 5): SearchResult[] {
  const chunks = loadChunks()
  const queryTokens = tokenize(query)

  if (queryTokens.length === 0) return []

  // Calculate IDF for each query token
  const docCount = chunks.length
  const idf: Record<string, number> = {}
  for (const token of queryTokens) {
    const df = chunks.filter(c => c.tokens.includes(token)).length
    idf[token] = df > 0 ? Math.log(docCount / df) + 1 : 0
  }

  // Score each chunk
  const results: SearchResult[] = []
  for (const chunk of chunks) {
    let score = 0
    for (const qToken of queryTokens) {
      // Count occurrences in chunk
      const tf = chunk.tokens.filter(t => t === qToken || t.includes(qToken) || qToken.includes(t)).length
      score += tf * (idf[qToken] || 1)
    }
    // Boost exact phrase match
    if (normalize(chunk.content).includes(normalize(query))) {
      score *= 2
    }
    if (score > 0) {
      results.push({ chunk, score })
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, topK)
}

/* ── Get context for a query ────────────────────────────── */
export function getRAGContext(query: string): string {
  const results = searchKnowledge(query, 3)
  if (results.length === 0) return ''

  return '\n\n## معلومات ذات صلة من قاعدة المعرفة:\n' +
    results.map(r => `[${r.chunk.category}] ${r.chunk.content}`).join('\n\n')
}

/* ── Clear cache (call when data changes) ───────────────── */
export function clearEmbeddingsCache() {
  chunksCache = null
}
