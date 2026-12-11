import { Link } from 'react-router-dom'
import { Flame, Clock, Target, AlertTriangle, RefreshCw, CheckCircle2, ArrowRight } from 'lucide-react'
import { PageHeader } from '../components/layout/Layout'
import { useStore } from '../app/store'
import { useProgress } from '../hooks/useProgress'
import { MODULES } from '../data/modules/curriculum'
import { ALL_LESSONS } from '../content'
import { questionById } from '../data/questions'
import { ProgressBar, MasteryBadge } from '../components/learning/Progress'
import { streak, accuracy } from '../lib/learning/mastery'
import { addDays, isDue, toDateKey } from '../lib/learning/srs'
import { MathText } from '../components/math/Tex'

const fmtMin = (sec: number) => (sec < 3600 ? `${Math.round(sec / 60)} 分鐘` : `${(sec / 3600).toFixed(1)} 小時`)

export function Dashboard() {
  const { data, setWeeklyGoal, ready } = useStore()
  const prog = useProgress()
  const today = toDateKey(new Date())
  const todaySec = data.studyLog.find((d) => d.date === today)?.seconds ?? 0
  const totalSec = data.studyLog.reduce((a, d) => a + d.seconds, 0)
  const weekSec = data.studyLog.filter((d) => d.date > addDays(today, -7)).reduce((a, d) => a + d.seconds, 0)
  const due = data.items.filter((i) => isDue(i, today)).length
  const mistakes = data.items.filter((i) => i.inMistakes).length
  const acc = accuracy(data.items)
  const mastered = ALL_LESSONS.filter((l) => (prog.lesson.get(l.id) ?? 0) >= 0.8).length
  const recent = [...data.attempts].slice(-8).reverse()

  const stats = [
    { icon: Flame, label: '連續學習', value: `${streak(data.studyLog, today)} 天` },
    { icon: Clock, label: '今日學習', value: fmtMin(todaySec) },
    { icon: Clock, label: '累積學習', value: fmtMin(totalSec) },
    { icon: Target, label: '作答正確率', value: acc === null ? '—' : `${Math.round(acc * 100)}%` },
    { icon: RefreshCw, label: '今日待複習', value: `${due} 題`, to: '/review' },
    { icon: AlertTriangle, label: '錯題本', value: `${mistakes} 題`, to: '/mistakes' },
  ]

  if (!ready) return <div className="muted" role="status">載入學習紀錄中…</div>

  return (
    <div className="space-y-8">
      <PageHeader title="學習儀表板" en="Dashboard" desc="熟練度依你的實際作答、提示使用與複習結果計算，只打開課程不會增加熟練度。" />

      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3" aria-label="學習統計">
        {stats.map(({ icon: Icon, label, value, to }) => {
          const inner = <><Icon size={18} className="text-accent" /><p className="text-xs muted mt-2">{label}</p><p className="text-xl font-bold">{value}</p></>
          return to ? <Link key={label} to={to} className="card p-4 hover:border-[var(--accent)]">{inner}</Link> : <div key={label} className="card p-4">{inner}</div>
        })}
      </section>

      <section className="grid lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-2 space-y-4">
          <h2 className="font-semibold">整體進度</h2>
          <div className="grid sm:grid-cols-3 gap-4 text-sm">
            <div><p className="muted">已完成課程</p><p className="text-2xl font-bold">{prog.completed.size} / {ALL_LESSONS.length}</p></div>
            <div><p className="muted">已掌握觀念（課程熟練度 ≥ 80%）</p><p className="text-2xl font-bold">{mastered}</p></div>
            <div><p className="muted">題庫整體熟練度</p><p className="text-2xl font-bold">{Math.round(prog.overall * 100)}%</p></div>
          </div>
          <h3 className="font-semibold text-sm pt-2">各模組熟練度</h3>
          <ul className="space-y-3">
            {MODULES.filter((m) => m.status !== 'planned').map((m) => (
              <li key={m.id}>
                <div className="flex justify-between text-sm mb-1"><Link className="hover:text-accent" to={`/courses/${m.id}`}>Module {String(m.number).padStart(2, '0')}｜{m.title}</Link><MasteryBadge value={prog.module.get(m.id) ?? 0} /></div>
                <ProgressBar value={prog.module.get(m.id) ?? 0} label={`${m.title} 熟練度`} />
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4">
          {prog.next && (
            <div className="card p-5">
              <p className="text-xs muted">下一堂推薦課程</p>
              <p className="font-semibold mt-1">{prog.next.title}</p>
              <p className="text-xs muted">{prog.next.titleEn} · {prog.next.minutes} 分鐘</p>
              <Link to={`/lesson/${prog.next.id}`} className="btn btn-primary mt-3">開始 <ArrowRight size={16} /></Link>
            </div>
          )}
          <div className="card p-5 space-y-2">
            <p className="font-semibold">每週學習目標</p>
            <p className="text-sm muted">最近 7 天：{fmtMin(weekSec)} / {data.weeklyGoalMinutes} 分鐘</p>
            <ProgressBar value={Math.min(1, weekSec / 60 / data.weeklyGoalMinutes)} label="每週目標達成率" />
            <label className="text-xs muted flex items-center gap-2">調整目標（分鐘）
              <select className="input !w-auto !py-1" value={data.weeklyGoalMinutes} onChange={(e) => setWeeklyGoal(Number(e.target.value))}>
                {[60, 105, 150, 210, 300, 420].map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </label>
          </div>
          {!data.diagnostic && <Link to="/diagnostic" className="card p-4 block text-sm hover:border-[var(--accent)]">還沒做入門診斷？花 10 分鐘找到適合的起點 →</Link>}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="font-semibold mb-3">最近作答紀錄</h2>
        {recent.length === 0 ? <p className="text-sm muted">還沒有作答紀錄。到 <Link className="text-accent underline" to="/practice">練習題庫</Link> 開始吧！</p> : (
          <ul className="divide-y divide-[var(--border)]">
            {recent.map((a, i) => {
              const q = questionById.get(a.questionId)
              const ok = a.verdict === 'correct' || a.verdict === 'self-correct'
              return (
                <li key={i} className="py-2 flex gap-3 text-sm items-start">
                  {ok ? <CheckCircle2 size={16} className="text-emerald-500 mt-1 shrink-0" aria-label="正確" /> : <AlertTriangle size={16} className="text-rose-500 mt-1 shrink-0" aria-label="錯誤" />}
                  <span className="flex-1 line-clamp-1">{q ? <MathText text={q.question} /> : a.questionId}</span>
                  <span className="text-xs muted whitespace-nowrap">{new Date(a.at).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}{a.hintsUsed ? ` · 提示 ${a.hintsUsed}` : ''}</span>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
