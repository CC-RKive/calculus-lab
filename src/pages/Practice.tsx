import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Shuffle } from 'lucide-react'
import { PageHeader } from '../components/layout/Layout'
import { ALL_QUESTIONS } from '../data/questions'
import { MODULES } from '../data/modules/curriculum'
import { ALL_LESSONS } from '../content'
import { QuestionCard } from '../components/learning/QuestionCard'
import { useStore } from '../app/store'
import { MathText } from '../components/math/Tex'
import { DIFFICULTY_LABEL, type Difficulty } from '../types/content'

export function Practice() {
  const [sp, setSp] = useSearchParams()
  const { items } = useStore()
  const module = sp.get('module') ?? ''
  const [lesson, setLesson] = useState('')
  const [diff, setDiff] = useState('')
  const [status, setStatus] = useState<'all' | 'new' | 'wrong'>('all')
  const [current, setCurrent] = useState<string | null>(null)

  const list = useMemo(() => ALL_QUESTIONS.filter((q) =>
    (!module || q.moduleId === module) && (!lesson || q.lessonId === lesson) && (!diff || q.difficulty === Number(diff)) &&
    (status === 'all' || (status === 'new' ? !items.has(q.id) : items.get(q.id)?.lastResult === 'wrong')),
  ), [module, lesson, diff, status, items])

  const cur = list.find((q) => q.id === current) ?? list[0]
  const idx = cur ? list.indexOf(cur) : -1

  return (
    <div>
      <PageHeader title="練習題庫" en="Practice" desc={`共 ${ALL_QUESTIONS.length} 道原創題目，分為四個難度。每題提供三階段提示與完整詳解；答錯會自動進入錯題本並排入複習。`} />
      <div className="card p-4 grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-6 text-sm">
        <label>模組<select className="input mt-1" value={module} onChange={(e) => { setSp(e.target.value ? { module: e.target.value } : {}); setLesson(''); setCurrent(null) }}>
          <option value="">全部</option>{MODULES.filter((m) => m.status !== 'planned').map((m) => <option key={m.id} value={m.id}>{m.number}. {m.title}</option>)}
        </select></label>
        <label>課程<select className="input mt-1" value={lesson} onChange={(e) => { setLesson(e.target.value); setCurrent(null) }}>
          <option value="">全部</option>{ALL_LESSONS.filter((l) => !module || l.moduleId === module).map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
        </select></label>
        <label>難度<select className="input mt-1" value={diff} onChange={(e) => { setDiff(e.target.value); setCurrent(null) }}>
          <option value="">全部</option>{([1, 2, 3, 4] as Difficulty[]).map((d) => <option key={d} value={d}>{DIFFICULTY_LABEL[d]}</option>)}
        </select></label>
        <label>狀態<select className="input mt-1" value={status} onChange={(e) => { setStatus(e.target.value as typeof status); setCurrent(null) }}>
          <option value="all">全部</option><option value="new">未作答</option><option value="wrong">上次答錯</option>
        </select></label>
        <div className="flex items-end"><button className="btn btn-ghost w-full justify-center" disabled={!list.length} onClick={() => setCurrent(list[Math.floor(Math.random() * list.length)].id)}><Shuffle size={16} />隨機一題</button></div>
      </div>
      {list.length === 0 ? <p className="muted">沒有符合條件的題目。</p> : (
        <div className="grid lg:grid-cols-[300px_1fr] gap-6">
          <ol className="card p-2 max-h-[70vh] overflow-auto text-sm hidden lg:block" aria-label="題目列表">
            {list.map((q, i) => {
              const st = items.get(q.id)
              return (
                <li key={q.id}>
                  <button onClick={() => setCurrent(q.id)} aria-current={q.id === cur?.id} className={`w-full text-left rounded-lg px-2 py-1.5 flex gap-2 ${q.id === cur?.id ? 'surface-2 text-accent' : ''}`}>
                    <span className="font-mono text-xs muted w-6">{i + 1}</span>
                    <span className={`w-2 h-2 rounded-full mt-2 shrink-0 ${!st ? 'bg-gray-400/40' : st.lastResult === 'wrong' ? 'bg-rose-500' : st.lastResult === 'correct' ? 'bg-emerald-500' : 'bg-amber-500'}`} aria-label={!st ? '未作答' : st.lastResult === 'wrong' ? '答錯' : '答對'} />
                    <span className="line-clamp-2"><MathText text={q.question} /></span>
                  </button>
                </li>
              )
            })}
          </ol>
          <div className="space-y-3">
            <label className="lg:hidden block text-sm">跳到題目
              <select className="input mt-1 !font-sans" value={cur?.id} onChange={(e) => setCurrent(e.target.value)}>
                {list.map((q, i) => <option key={q.id} value={q.id}>{i + 1}. {q.topic}（{q.id}）{items.get(q.id) ? (items.get(q.id)!.lastResult === 'wrong' ? ' ✗' : ' ✓') : ''}</option>)}
              </select>
            </label>
            <div className="flex justify-between text-sm"><span className="muted">第 {idx + 1} / {list.length} 題</span>
              <span className="flex gap-2">
                <button className="btn btn-ghost !py-1" disabled={idx <= 0} onClick={() => setCurrent(list[idx - 1].id)}>上一題</button>
                <button className="btn btn-ghost !py-1" disabled={idx >= list.length - 1} onClick={() => setCurrent(list[idx + 1].id)}>下一題</button>
              </span>
            </div>
            {cur && <QuestionCard key={cur.id} q={cur} />}
          </div>
        </div>
      )}
    </div>
  )
}
