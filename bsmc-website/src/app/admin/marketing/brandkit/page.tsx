'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

/* ── Types ─────────────────────────────────────────────── */
type ColorSwatch = { name: string; hex: string; usage: string }
type FontEntry   = { name: string; weight: string; usage: string }
type LogoAsset   = { name: string; url: string; format: string; usage: string }
type BrandRule   = { rule: string }

type BrandKit = {
  id: string
  clientName: string
  industry: string
  primaryColors: ColorSwatch[]
  secondaryColors: ColorSwatch[]
  fonts: FontEntry[]
  logos: LogoAsset[]
  tagline: string
  brandVoice: string
  doList: BrandRule[]
  dontList: BrandRule[]
  notes: string
  createdAt: string
}

const INDUSTRIES = ['تقنية', 'تسويق', 'عقارات', 'مطاعم', 'صحة', 'تعليم', 'تجزئة', 'بناء', 'سياحة', 'أخرى']

const empty = (): Omit<BrandKit, 'id' | 'createdAt'> => ({
  clientName: '', industry: 'تقنية',
  primaryColors: [{ name: 'اللون الأساسي', hex: '#000000', usage: '' }],
  secondaryColors: [],
  fonts: [{ name: '', weight: 'Regular', usage: '' }],
  logos: [],
  tagline: '', brandVoice: '',
  doList: [{ rule: '' }], dontList: [{ rule: '' }],
  notes: '',
})

const inputCls = 'w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50 placeholder-white/25'
const selectCls = 'w-full bg-[#111119] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-[#63A59F]/50'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-white/40 text-xs font-mono uppercase tracking-wider">{label}</label>
      {children}
    </div>
  )
}

/* ── Color Row ── */
function ColorRow({ color, onChange, onRemove }: {
  color: ColorSwatch; onChange: (c: ColorSwatch) => void; onRemove: () => void
}) {
  return (
    <div className="flex items-center gap-2">
      <input type="color" value={color.hex} onChange={e => onChange({ ...color, hex: e.target.value })}
        className="w-10 h-10 rounded-lg cursor-pointer border border-white/10 bg-transparent p-0.5" />
      <input value={color.hex} onChange={e => onChange({ ...color, hex: e.target.value })}
        className="w-24 bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 font-mono" />
      <input value={color.name} onChange={e => onChange({ ...color, name: e.target.value })}
        placeholder="الاسم" className="flex-1 bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
      <input value={color.usage} onChange={e => onChange({ ...color, usage: e.target.value })}
        placeholder="الاستخدام" className="flex-1 bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50" />
      <button type="button" onClick={onRemove} className="text-white/20 hover:text-red-400 transition-colors text-lg">×</button>
    </div>
  )
}

/* ── Brand Kit Card ── */
function BrandCard({ kit, onEdit, onDelete }: { kit: BrandKit; onEdit: () => void; onDelete: () => void }) {
  const allColors = [...kit.primaryColors, ...kit.secondaryColors]
  return (
    <div className="bg-[#181824] border border-white/[0.08] rounded-2xl p-5 hover:border-white/[0.12] transition-all">
      {/* Color palette strip */}
      <div className="flex h-3 rounded-full overflow-hidden mb-4">
        {allColors.slice(0, 8).map((c, i) => (
          <div key={i} style={{ backgroundColor: c.hex, flex: 1 }} title={`${c.name}: ${c.hex}`} />
        ))}
        {allColors.length === 0 && <div className="flex-1 bg-white/10 rounded-full" />}
      </div>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <p className="text-white font-bold">{kit.clientName}</p>
          <p className="text-white/40 text-xs mt-0.5">{kit.industry}</p>
        </div>
        <div className="flex gap-1.5 shrink-0">
          <button onClick={onEdit} className="text-white/30 hover:text-[#63A59F] text-xs border border-white/10 hover:border-[#63A59F]/30 px-2 py-1 rounded-lg transition-all">✎</button>
          <button onClick={onDelete} className="text-white/20 hover:text-red-400 text-xs border border-white/10 hover:border-red-500/30 px-2 py-1 rounded-lg transition-all">✕</button>
        </div>
      </div>
      {kit.tagline && <p className="text-white/50 text-xs italic mb-3 border-r-2 border-[#63A59F]/40 pr-2">"{kit.tagline}"</p>}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-white/[0.03] rounded-lg p-2.5">
          <p className="text-white/30 text-[10px] font-mono uppercase mb-1.5">الألوان الأساسية</p>
          <div className="flex flex-wrap gap-1.5">
            {kit.primaryColors.map((c, i) => (
              <div key={i} className="flex items-center gap-1" title={c.name}>
                <div className="w-4 h-4 rounded" style={{ backgroundColor: c.hex }} />
                <span className="text-white/40 text-[10px] font-mono">{c.hex}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white/[0.03] rounded-lg p-2.5">
          <p className="text-white/30 text-[10px] font-mono uppercase mb-1.5">الخطوط</p>
          <div className="space-y-0.5">
            {kit.fonts.slice(0, 3).map((f, i) => (
              <p key={i} className="text-white/50 text-[11px] truncate">{f.name}</p>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2 flex gap-2 flex-wrap">
        <span className="text-[10px] text-white/25">{kit.logos.length} شعار</span>
        <span className="text-[10px] text-white/25">•</span>
        <span className="text-[10px] text-white/25">{kit.doList.filter(r => r.rule).length} يجب</span>
        <span className="text-[10px] text-white/25">•</span>
        <span className="text-[10px] text-white/25">{kit.dontList.filter(r => r.rule).length} لا يجب</span>
      </div>
    </div>
  )
}

export default function BrandKitPage() {
  const [kits, setKits] = useState<BrandKit[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [viewKit, setViewKit] = useState<BrandKit | null>(null)
  const [editItem, setEditItem] = useState<BrandKit | null>(null)
  const [form, setForm] = useState(empty())
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/data?section=mkt_brandkit')
    if (res.ok) setKits(await res.json())
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const persist = async (list: BrandKit[]) => {
    await fetch('/api/admin/data?section=mkt_brandkit', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list),
    })
  }

  const openAdd = () => { setForm(empty()); setEditItem(null); setShowModal(true) }
  const openEdit = (k: BrandKit) => { setForm({ ...k }); setEditItem(k); setShowModal(true) }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    let next: BrandKit[]
    if (editItem) {
      next = kits.map(k => k.id === editItem.id ? { ...k, ...form } : k)
    } else {
      next = [...kits, { ...form, id: `bk_${Date.now()}`, createdAt: new Date().toISOString() }]
    }
    await persist(next); setKits(next); setSaving(false); setShowModal(false)
  }

  const deleteKit = async (id: string) => {
    if (!confirm('حذف Brand Kit؟')) return
    const next = kits.filter(k => k.id !== id)
    await persist(next); setKits(next)
  }

  const filtered = kits.filter(k =>
    !search || k.clientName.toLowerCase().includes(search.toLowerCase())
  )

  /* ── Color update helpers ── */
  const setColors = (type: 'primaryColors'|'secondaryColors', idx: number, val: ColorSwatch) =>
    setForm(p => ({ ...p, [type]: p[type].map((c, i) => i === idx ? val : c) }))
  const addColor = (type: 'primaryColors'|'secondaryColors') =>
    setForm(p => ({ ...p, [type]: [...p[type], { name: 'لون جديد', hex: '#888888', usage: '' }] }))
  const removeColor = (type: 'primaryColors'|'secondaryColors', idx: number) =>
    setForm(p => ({ ...p, [type]: p[type].filter((_, i) => i !== idx) }))

  const setFont = (idx: number, field: keyof FontEntry, val: string) =>
    setForm(p => ({ ...p, fonts: p.fonts.map((f, i) => i === idx ? { ...f, [field]: val } : f) }))
  const addFont = () => setForm(p => ({ ...p, fonts: [...p.fonts, { name: '', weight: 'Regular', usage: '' }] }))
  const removeFont = (idx: number) => setForm(p => ({ ...p, fonts: p.fonts.filter((_, i) => i !== idx) }))

  const setLogoAsset = (idx: number, field: keyof LogoAsset, val: string) =>
    setForm(p => ({ ...p, logos: p.logos.map((l, i) => i === idx ? { ...l, [field]: val } : l) }))
  const addLogo = () => setForm(p => ({ ...p, logos: [...p.logos, { name: '', url: '', format: 'PNG', usage: '' }] }))
  const removeLogo = (idx: number) => setForm(p => ({ ...p, logos: p.logos.filter((_, i) => i !== idx) }))

  const setRule = (type: 'doList'|'dontList', idx: number, val: string) =>
    setForm(p => ({ ...p, [type]: p[type].map((r, i) => i === idx ? { rule: val } : r) }))
  const addRule = (type: 'doList'|'dontList') =>
    setForm(p => ({ ...p, [type]: [...p[type], { rule: '' }] }))
  const removeRule = (type: 'doList'|'dontList', idx: number) =>
    setForm(p => ({ ...p, [type]: p[type].filter((_, i) => i !== idx) }))

  return (
    <div dir="rtl" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">مدير الهوية البصرية</h1>
          <p className="text-white/40 text-sm mt-0.5">Brand Kit لكل عميل: ألوان، خطوط، شعارات</p>
        </div>
        <button onClick={openAdd} className="bg-[#63A59F] text-black font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#7ABFB9] transition-colors">+ Brand Kit جديد</button>
      </div>

      <input type="text" placeholder="بحث بالعميل..." value={search} onChange={e => setSearch(e.target.value)}
        className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2 text-white text-sm outline-none focus:border-[#63A59F]/50 w-56 placeholder-white/25" />

      {loading ? (
        <div className="text-center py-16 text-white/30">جار التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">🎨</p><p>لا يوجد Brand Kits</p></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(k => (
            <BrandCard key={k.id} kit={k} onEdit={() => openEdit(k)} onDelete={() => deleteKit(k.id)} />
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center px-4 overflow-y-auto py-8">
          <div className="bg-[#181824] border border-white/[0.12] rounded-2xl w-full max-w-2xl shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <h2 className="text-white font-bold">{editItem ? `تعديل: ${editItem.clientName}` : 'Brand Kit جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">

              <div className="grid grid-cols-2 gap-4">
                <Field label="اسم العميل">
                  <input required value={form.clientName} onChange={e => setForm(p => ({ ...p, clientName: e.target.value }))} className={inputCls} placeholder="اسم العميل..." />
                </Field>
                <Field label="القطاع">
                  <select value={form.industry} onChange={e => setForm(p => ({ ...p, industry: e.target.value }))} className={selectCls}>
                    {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                  </select>
                </Field>
              </div>

              <Field label="شعار العميل (Tagline)">
                <input value={form.tagline} onChange={e => setForm(p => ({ ...p, tagline: e.target.value }))} className={inputCls} placeholder="شعار العميل..." />
              </Field>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-white/40 text-xs font-mono uppercase tracking-wider">الألوان الأساسية</p>
                  <button type="button" onClick={() => addColor('primaryColors')} className="text-[#63A59F] text-xs hover:underline">+ إضافة</button>
                </div>
                {form.primaryColors.map((c, i) => (
                  <ColorRow key={i} color={c} onChange={v => setColors('primaryColors', i, v)} onRemove={() => removeColor('primaryColors', i)} />
                ))}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-white/40 text-xs font-mono uppercase tracking-wider">الألوان الثانوية</p>
                  <button type="button" onClick={() => addColor('secondaryColors')} className="text-[#63A59F] text-xs hover:underline">+ إضافة</button>
                </div>
                {form.secondaryColors.map((c, i) => (
                  <ColorRow key={i} color={c} onChange={v => setColors('secondaryColors', i, v)} onRemove={() => removeColor('secondaryColors', i)} />
                ))}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-white/40 text-xs font-mono uppercase tracking-wider">الخطوط</p>
                  <button type="button" onClick={addFont} className="text-[#63A59F] text-xs hover:underline">+ إضافة</button>
                </div>
                {form.fonts.map((f, i) => (
                  <div key={i} className="grid grid-cols-3 gap-2 items-center">
                    <input value={f.name} onChange={e => setFont(i, 'name', e.target.value)} placeholder="اسم الخط" className={inputCls} />
                    <input value={f.weight} onChange={e => setFont(i, 'weight', e.target.value)} placeholder="الوزن" className={inputCls} />
                    <div className="flex gap-1">
                      <input value={f.usage} onChange={e => setFont(i, 'usage', e.target.value)} placeholder="الاستخدام" className={inputCls} />
                      <button type="button" onClick={() => removeFont(i)} className="text-white/20 hover:text-red-400 text-lg shrink-0">×</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-white/40 text-xs font-mono uppercase tracking-wider">الشعارات</p>
                  <button type="button" onClick={addLogo} className="text-[#63A59F] text-xs hover:underline">+ إضافة</button>
                </div>
                {form.logos.map((l, i) => (
                  <div key={i} className="grid grid-cols-4 gap-2 items-center">
                    <input value={l.name} onChange={e => setLogoAsset(i, 'name', e.target.value)} placeholder="الاسم" className={inputCls} />
                    <input value={l.url} onChange={e => setLogoAsset(i, 'url', e.target.value)} placeholder="URL" className={inputCls} />
                    <input value={l.format} onChange={e => setLogoAsset(i, 'format', e.target.value)} placeholder="PNG/SVG" className={inputCls} />
                    <div className="flex gap-1">
                      <input value={l.usage} onChange={e => setLogoAsset(i, 'usage', e.target.value)} placeholder="الاستخدام" className={inputCls} />
                      <button type="button" onClick={() => removeLogo(i)} className="text-white/20 hover:text-red-400 text-lg shrink-0">×</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-emerald-400/70 text-xs font-mono uppercase">✓ يجب</p>
                    <button type="button" onClick={() => addRule('doList')} className="text-[#63A59F] text-xs hover:underline">+</button>
                  </div>
                  {form.doList.map((r, i) => (
                    <div key={i} className="flex gap-1">
                      <input value={r.rule} onChange={e => setRule('doList', i, e.target.value)}
                        className="flex-1 bg-emerald-500/5 border border-emerald-500/20 rounded-lg px-3 py-2 text-emerald-300 text-sm outline-none focus:border-emerald-500/40 placeholder-white/20"
                        placeholder="يجب..." />
                      <button type="button" onClick={() => removeRule('doList', i)} className="text-white/20 hover:text-red-400 text-lg">×</button>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-red-400/70 text-xs font-mono uppercase">✕ لا يجب</p>
                    <button type="button" onClick={() => addRule('dontList')} className="text-[#63A59F] text-xs hover:underline">+</button>
                  </div>
                  {form.dontList.map((r, i) => (
                    <div key={i} className="flex gap-1">
                      <input value={r.rule} onChange={e => setRule('dontList', i, e.target.value)}
                        className="flex-1 bg-red-500/5 border border-red-500/20 rounded-lg px-3 py-2 text-red-300 text-sm outline-none focus:border-red-500/40 placeholder-white/20"
                        placeholder="لا يجب..." />
                      <button type="button" onClick={() => removeRule('dontList', i)} className="text-white/20 hover:text-red-400 text-lg">×</button>
                    </div>
                  ))}
                </div>
              </div>

              <Field label="صوت العلامة التجارية">
                <textarea value={form.brandVoice} onChange={e => setForm(p => ({ ...p, brandVoice: e.target.value }))}
                  className={`${inputCls} h-16 resize-none`} placeholder="كيف يتحدث العميل؟ رسمي، ودّي، جريء..." />
              </Field>

              <Field label="ملاحظات">
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                  className={`${inputCls} h-12 resize-none`} placeholder="ملاحظات..." />
              </Field>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 text-white/60 border border-white/10 rounded-xl py-2.5 text-sm">إلغاء</button>
                <button type="submit" disabled={saving} className="flex-1 bg-[#63A59F] text-black font-bold rounded-xl py-2.5 text-sm disabled:opacity-50">
                  {saving ? 'جار الحفظ...' : editItem ? 'حفظ التعديلات' : 'إنشاء Brand Kit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
