'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

type Badge = { id: string; name: string; icon: string; description: string; points: number; condition: string }
type Employee = { id: string; name: string; department: string; points: number; level: number; badges: string[]; streak: number }

const BADGES: Badge[] = [
  { id: 'early_bird', name: 'الطائر المبكر', icon: '🐤', description: 'حضور مبكر 5 أيام متتالية', points: 50, condition: 'attendance' },
  { id: 'team_player', name: 'لاعب فريق', icon: '🤝', description: 'مساعدة 10 زملاء', points: 100, condition: 'collaboration' },
  { id: 'innovator', name: 'المبتكر', icon: '💡', description: 'تقديم 3 أفكار مقبولة', points: 150, condition: 'innovation' },
  { id: 'superstar', name: 'النجم', icon: '⭐', description: 'الأفضل أداءً لمدة شهر', points: 200, condition: 'performance' },
  { id: 'mentor', name: 'المرشد', icon: '🎓', description: 'تدريب 3 موظفين جدد', points: 120, condition: 'mentoring' },
  { id: 'closer', name: 'المُنجز', icon: '🎯', description: 'إتمام 20 مهمة في شهر', points: 80, condition: 'tasks' },
  { id: 'streak_7', name: 'سلسلة 7 أيام', icon: '🔥', description: 'حضور 7 أيام متتالية', points: 70, condition: 'streak' },
  { id: 'streak_30', name: 'سلسلة 30 يوم', icon: '💎', description: 'حضور 30 يوم متتالي', points: 300, condition: 'streak' },
]

const LEVELS = [
  { level: 1, name: 'مبتدئ', min: 0, icon: '🌱' },
  { level: 2, name: 'متعلم', min: 100, icon: '📚' },
  { level: 3, name: 'ماهر', min: 300, icon: '⚡' },
  { level: 4, name: 'خبير', min: 600, icon: '🏆' },
  { level: 5, name: 'أسطورة', min: 1000, icon: '👑' },
]

type Reward = { id: string; name: string; icon: string; cost: number; description: string; category: string }

const REWARDS_CATALOG: Reward[] = [
  { id: 'half_day', name: 'نصف يوم إجازة', icon: '🏖️', cost: 200, description: 'الحصول على نصف يوم إجازة إضافي', category: 'إجازات' },
  { id: 'full_day', name: 'يوم إجازة كامل', icon: '🌴', cost: 400, description: 'يوم إجازة مدفوع إضافي', category: 'إجازات' },
  { id: 'gift_card_100', name: 'بطاقة هدية 100 ر.س', icon: '🎁', cost: 150, description: 'بطاقة مشتريات بقيمة 100 ريال', category: 'هدايا' },
  { id: 'gift_card_250', name: 'بطاقة هدية 250 ر.س', icon: '💳', cost: 350, description: 'بطاقة مشتريات بقيمة 250 ريال', category: 'هدايا' },
  { id: 'parking_spot', name: 'موقف VIP شهر', icon: '🅿️', cost: 250, description: 'موقف سيارة مميز لمدة شهر', category: 'امتيازات' },
  { id: 'lunch_voucher', name: 'قسيمة غداء', icon: '🍽️', cost: 80, description: 'وجبة غداء مجانية في المطعم المحدد', category: 'طعام' },
  { id: 'training', name: 'دورة تدريبية', icon: '📖', cost: 500, description: 'تسجيل في دورة تدريبية مختارة', category: 'تطوير' },
  { id: 'wfh_day', name: 'يوم عمل عن بُعد', icon: '🏠', cost: 120, description: 'العمل من المنزل ليوم واحد', category: 'مرونة' },
]

export default function RewardsPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [showAward, setShowAward] = useState(false)
  const [selectedEmp, setSelectedEmp] = useState('')
  const [selectedBadge, setSelectedBadge] = useState('')
  const [bonusPoints, setBonusPoints] = useState('')
  const [tab, setTab] = useState<'leaderboard' | 'badges' | 'levels' | 'redeem'>('leaderboard')
  const [redeemEmp, setRedeemEmp] = useState('')
  const [redeemReward, setRedeemReward] = useState<Reward | null>(null)
  const [redeemMsg, setRedeemMsg] = useState('')

  const load = useCallback(async () => {
    try {
      const [rewardsRes, empRes] = await Promise.all([
        fetch('/api/admin/data?section=rewards').then(r => r.ok ? r.json() : []),
        fetch('/api/admin/data?section=hr_employees').then(r => r.ok ? r.json() : []),
      ])

      if (Array.isArray(rewardsRes) && rewardsRes.length > 0) {
        setEmployees(rewardsRes)
      } else {
        // Initialize from employees
        const initial: Employee[] = (Array.isArray(empRes) ? empRes : []).slice(0, 20).map((e: any) => ({
          id: e.id, name: e.name || 'موظف', department: e.department || 'غير محدد',
          points: Math.floor(Math.random() * 500), level: 1, badges: [], streak: Math.floor(Math.random() * 15),
        })).map((e: Employee) => ({ ...e, level: LEVELS.filter(l => e.points >= l.min).pop()?.level || 1 }))
        setEmployees(initial)
        if (initial.length > 0) await save(initial)
      }
    } catch { /* */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const save = async (list: Employee[]) => {
    await fetch('/api/admin/data?section=rewards', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list) })
  }

  const awardBadge = async () => {
    if (!selectedEmp || !selectedBadge) return
    const badge = BADGES.find(b => b.id === selectedBadge)
    if (!badge) return
    const updated = employees.map(e => {
      if (e.id !== selectedEmp) return e
      if (e.badges.includes(selectedBadge)) return e
      const newPts = e.points + badge.points + (Number(bonusPoints) || 0)
      const newLevel = LEVELS.filter(l => newPts >= l.min).pop()?.level || 1
      return { ...e, points: newPts, level: newLevel, badges: [...e.badges, selectedBadge] }
    })
    setEmployees(updated); await save(updated)
    setShowAward(false); setSelectedEmp(''); setSelectedBadge(''); setBonusPoints('')
  }

  const handleRedeem = async () => {
    if (!redeemEmp || !redeemReward) return
    const emp = employees.find(e => e.id === redeemEmp)
    if (!emp || emp.points < redeemReward.cost) { setRedeemMsg('النقاط غير كافية!'); return }
    const updated = employees.map(e => {
      if (e.id !== redeemEmp) return e
      const newPts = e.points - redeemReward.cost
      const newLevel = LEVELS.filter(l => newPts >= l.min).pop()?.level || 1
      return { ...e, points: newPts, level: newLevel }
    })
    setEmployees(updated); await save(updated)
    setRedeemMsg(`تم استبدال "${redeemReward.name}" بنجاح ✅`)
    setTimeout(() => { setRedeemReward(null); setRedeemEmp(''); setRedeemMsg('') }, 1500)
  }

  const sorted = [...employees].sort((a, b) => b.points - a.points)
  const getLevel = (pts: number) => LEVELS.filter(l => pts >= l.min).pop() || LEVELS[0]
  const getNextLevel = (pts: number) => LEVELS.find(l => l.min > pts)

  /* ── Smart Alerts ──── */
  const topPerformer = sorted[0]
  const lowPoints = employees.filter(e => e.points < 50)
  const nearLevelUp = employees.filter(e => { const next = getNextLevel(e.points); return next && (next.min - e.points) <= 30 })
  const highStreaks = employees.filter(e => e.streak >= 7)

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">المكافآت والتحفيز</h1>
          <p className="text-slate-400 text-sm">{employees.length} موظف · {BADGES.length} شارة</p>
        </div>
        <button onClick={() => setShowAward(true)} className="bg-[#63A59F] text-white font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#579790] transition">🏅 منح شارة</button>
      </div>

      {/* Top 3 Podium */}
      {sorted.length >= 3 && (
        <div className="flex items-end justify-center gap-4 py-4">
          {[sorted[1], sorted[0], sorted[2]].map((e, i) => {
            const pos = [2, 1, 3][i]; const heights = ['h-20', 'h-28', 'h-16']
            const colors = ['bg-slate-200', 'bg-amber-400', 'bg-orange-300']
            const medals = ['🥈', '🥇', '🥉']
            return (
              <div key={e.id} className="flex flex-col items-center">
                <span className="text-2xl mb-1">{medals[i]}</span>
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#63A59F] to-[#4A8A84] flex items-center justify-center text-white text-sm font-bold mb-1">
                  {e.name.charAt(0)}
                </div>
                <p className="text-xs font-bold text-slate-700 text-center max-w-[80px] truncate">{e.name}</p>
                <p className="text-[10px] text-slate-400">{e.points} نقطة</p>
                <div className={cn('w-20 rounded-t-lg mt-2 flex items-center justify-center text-white font-black text-lg', heights[i], colors[i])}>
                  {pos}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Smart Alerts */}
      {employees.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
          {nearLevelUp.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2">
              <span className="text-lg">⬆️</span>
              <div><p className="text-xs font-bold text-amber-700">قريبون من الترقية</p><p className="text-[10px] text-slate-600">{nearLevelUp.map(e => e.name).slice(0, 3).join('، ')}{nearLevelUp.length > 3 ? ` +${nearLevelUp.length - 3}` : ''}</p></div>
            </div>
          )}
          {lowPoints.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2">
              <span className="text-lg">⚠️</span>
              <div><p className="text-xs font-bold text-red-700">نقاط منخفضة</p><p className="text-[10px] text-slate-600">{lowPoints.length} موظف بأقل من 50 نقطة</p></div>
            </div>
          )}
          {highStreaks.length > 0 && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-start gap-2">
              <span className="text-lg">🔥</span>
              <div><p className="text-xs font-bold text-emerald-700">سلاسل مميزة</p><p className="text-[10px] text-slate-600">{highStreaks.length} موظف بسلسلة 7+ أيام</p></div>
            </div>
          )}
          {topPerformer && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-start gap-2">
              <span className="text-lg">👑</span>
              <div><p className="text-xs font-bold text-blue-700">المتصدر</p><p className="text-[10px] text-slate-600">{topPerformer.name} — {topPerformer.points} نقطة</p></div>
            </div>
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2">
        {([['leaderboard', '🏆 الترتيب'], ['badges', '🏅 الشارات'], ['levels', '📊 المستويات'], ['redeem', '🎁 الاستبدال']] as const).map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)}
            className={cn('text-xs px-4 py-2 rounded-xl border transition',
              tab === k ? 'bg-[#63A59F] text-white border-[#63A59F]' : 'bg-white text-slate-500 border-slate-200 hover:border-[#63A59F]/40')}>
            {label}
          </button>
        ))}
      </div>

      {loading ? <div className="text-center py-10 text-slate-400">جار التحميل...</div> : <>
        {/* Leaderboard */}
        {tab === 'leaderboard' && (
          <div className="space-y-2">
            {sorted.map((e, i) => {
              const lvl = getLevel(e.points)
              const nextLvl = getNextLevel(e.points)
              const progress = nextLvl ? ((e.points - lvl.min) / (nextLvl.min - lvl.min)) * 100 : 100
              return (
                <div key={e.id} className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-4 shadow-sm">
                  <span className="text-lg font-black text-slate-300 w-6 text-center">{i + 1}</span>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#63A59F] to-[#4A8A84] flex items-center justify-center text-white text-sm font-bold shrink-0">
                    {e.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-800 truncate">{e.name}</p>
                      <span className="text-xs">{lvl.icon}</span>
                      <span className="text-[10px] text-slate-400">مستوى {lvl.level} - {lvl.name}</span>
                    </div>
                    <p className="text-[10px] text-slate-400">{e.department} · 🔥 {e.streak} يوم</p>
                    <div className="flex items-center gap-1 mt-1">
                      {e.badges.slice(0, 4).map(bId => {
                        const b = BADGES.find(x => x.id === bId)
                        return b ? <span key={bId} title={b.name} className="text-xs">{b.icon}</span> : null
                      })}
                      {e.badges.length > 4 && <span className="text-[10px] text-slate-400">+{e.badges.length - 4}</span>}
                    </div>
                  </div>
                  <div className="text-left shrink-0">
                    <p className="text-lg font-black text-[#63A59F]">{e.points}</p>
                    <p className="text-[10px] text-slate-400">نقطة</p>
                    <div className="w-16 h-1.5 bg-slate-100 rounded-full mt-1"><div className="h-full bg-[#63A59F] rounded-full" style={{ width: `${progress}%` }} /></div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Badges */}
        {tab === 'badges' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {BADGES.map(b => {
              const earned = employees.filter(e => e.badges.includes(b.id)).length
              return (
                <div key={b.id} className="bg-white border border-slate-100 rounded-2xl p-4 text-center shadow-sm">
                  <span className="text-3xl">{b.icon}</span>
                  <h3 className="text-sm font-bold text-slate-800 mt-2">{b.name}</h3>
                  <p className="text-[10px] text-slate-400 mt-1">{b.description}</p>
                  <div className="mt-2 flex items-center justify-center gap-2">
                    <span className="text-xs font-bold text-[#63A59F]">{b.points} نقطة</span>
                    <span className="text-[10px] text-slate-300">·</span>
                    <span className="text-[10px] text-slate-400">{earned} حصلوا عليها</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Levels */}
        {tab === 'levels' && (
          <div className="space-y-3">
            {LEVELS.map(l => {
              const count = employees.filter(e => getLevel(e.points).level === l.level).length
              return (
                <div key={l.level} className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-4 shadow-sm">
                  <span className="text-3xl">{l.icon}</span>
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-slate-800">مستوى {l.level} - {l.name}</h3>
                    <p className="text-[10px] text-slate-400">يبدأ من {l.min} نقطة</p>
                  </div>
                  <div className="text-center shrink-0">
                    <p className="text-xl font-black text-[#63A59F]">{count}</p>
                    <p className="text-[10px] text-slate-400">موظف</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Redeem Catalog */}
        {tab === 'redeem' && (
          <div className="space-y-4">
            <div className="flex gap-3 items-center">
              <select value={redeemEmp} onChange={e => setRedeemEmp(e.target.value)}
                className="flex-1 max-w-xs bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-[#63A59F]">
                <option value="">اختر الموظف للاستبدال</option>
                {sorted.map(e => <option key={e.id} value={e.id}>{e.name} ({e.points} نقطة)</option>)}
              </select>
              {redeemEmp && (() => { const e = employees.find(x => x.id === redeemEmp); return e ? (
                <span className="text-sm font-bold text-[#63A59F]">الرصيد: {e.points} نقطة</span>
              ) : null })()}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {REWARDS_CATALOG.map(r => {
                const empObj = employees.find(e => e.id === redeemEmp)
                const canAfford = empObj ? empObj.points >= r.cost : false
                return (
                  <div key={r.id} className={cn('bg-white border rounded-2xl p-4 text-center shadow-sm transition',
                    canAfford ? 'border-slate-100 hover:border-[#63A59F] hover:shadow-md cursor-pointer' : 'border-slate-100 opacity-50')}>
                    <span className="text-3xl">{r.icon}</span>
                    <h3 className="text-sm font-bold text-slate-800 mt-2">{r.name}</h3>
                    <p className="text-[10px] text-slate-400 mt-1">{r.description}</p>
                    <span className="inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-slate-500">{r.category}</span>
                    <div className="mt-3">
                      <span className="text-sm font-black text-[#63A59F]">{r.cost} نقطة</span>
                    </div>
                    <button onClick={() => { if (canAfford && redeemEmp) setRedeemReward(r) }} disabled={!canAfford || !redeemEmp}
                      className="mt-2 w-full bg-[#63A59F] text-white py-1.5 rounded-xl text-xs font-bold hover:bg-[#579790] disabled:opacity-40 disabled:cursor-not-allowed transition">
                      استبدال
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </>}

      {/* Award Modal */}
      {showAward && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-xl" dir="rtl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-800">🏅 منح شارة</h2>
              <button onClick={() => setShowAward(false)} className="text-slate-400 hover:text-slate-700 text-2xl">×</button>
            </div>
            <div className="space-y-3">
              <select value={selectedEmp} onChange={e => setSelectedEmp(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F]">
                <option value="">اختر الموظف</option>
                {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
              <select value={selectedBadge} onChange={e => setSelectedBadge(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F]">
                <option value="">اختر الشارة</option>
                {BADGES.map(b => <option key={b.id} value={b.id}>{b.icon} {b.name} (+{b.points} نقطة)</option>)}
              </select>
              <input type="number" value={bonusPoints} onChange={e => setBonusPoints(e.target.value)} placeholder="نقاط إضافية (اختياري)"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#63A59F]" />
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowAward(false)} className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200 transition">إلغاء</button>
              <button onClick={awardBadge} disabled={!selectedEmp || !selectedBadge} className="flex-1 bg-[#63A59F] text-white py-2.5 rounded-xl text-sm font-bold hover:bg-[#579790] disabled:opacity-50 transition">منح الشارة</button>
            </div>
          </div>
        </div>
      )}

      {/* Redeem Confirmation Modal */}
      {redeemReward && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-sm p-6 shadow-xl text-center" dir="rtl">
            {redeemMsg ? (
              <div className="py-6">
                <span className="text-4xl block mb-3">✅</span>
                <p className="text-sm font-bold text-emerald-600">{redeemMsg}</p>
              </div>
            ) : (
              <>
                <span className="text-4xl block mb-2">{redeemReward.icon}</span>
                <h3 className="text-lg font-bold text-slate-800">{redeemReward.name}</h3>
                <p className="text-xs text-slate-400 mt-1 mb-4">{redeemReward.description}</p>
                <p className="text-sm text-slate-600">سيتم خصم <strong className="text-[#63A59F]">{redeemReward.cost} نقطة</strong> من رصيد الموظف</p>
                <div className="flex gap-2 mt-5">
                  <button onClick={() => { setRedeemReward(null); setRedeemMsg('') }} className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200 transition">إلغاء</button>
                  <button onClick={handleRedeem} className="flex-1 bg-[#63A59F] text-white py-2.5 rounded-xl text-sm font-bold hover:bg-[#579790] transition">تأكيد الاستبدال</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
