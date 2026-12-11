import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/layout/Layout'
import { questionById } from '../data/questions'
import { QuestionCard } from '../components/learning/QuestionCard'
import { useStore } from '../app/store'
import { lessonById } from '../content'
import { ProgressBar } from '../components/learning/Progress'
import type { Outcome } from '../lib/learning/srs'

const ITEMS = [
  { topic: '基礎代數', qid: 'm01-q003', start: 'm01-functions' },
  { topic: '因式分解與分式', qid: 'm01-q004', start: 'm01-functions' },
  { topic: '函數', qid: 'm01-q009', start: 'm01-transformations' },
  { topic: '指數', qid: 'm02-q013', start: 'm02-explog' },
  { topic: '方程式', qid: 'm02-q011', start: 'm02-explog' },
  { topic: '對數', qid: 'm02-q010', start: 'm02-explog' },
  { topic: '三角函數', qid: 'm02-q002', start: 'm02-trig' },
  { topic: '極限直覺', qid: 'm03-q002', start: 'm03-intuition' },
  { topic: '極限直覺', qid: 'm03-q003', start: 'm03-intuition' },
  { topic: '基礎微分', qid: 'm04-q002', start: 'm04-definition' },
]
const ORDER = ['m01-functions', 'm01-transformations', 'm02-trig', 'm02-explog', 'm03-intuition', 'm04-definition', 'm04-rules']

export function Diagnostic() {
  const { saveDiagnostic, data } = useStore()
  const [started, setStarted] = useState(false)
  const [i, setI] = useState(0)
  const [answers, setAnswers] = useState<Record<string, boolean | null>>({})
  const finished = i >= ITEMS.length

  const finish = (final: Record<string, boolean | null>) => {
    const scores: Record<string, { correct: number; total: number }> = {}
    for (const it of ITEMS) {
      const s = (scores[it.topic] ??= { correct: 0, total: 0 })
      s.total++
      if (final[it.qid]) s.correct++
    }
    const weak = ITEMS.filter((it) => !final[it.qid]).map((it) => it.start)
    const start = ORDER.find((l) => weak.includes(l)) ?? 'm04-rules'
    saveDiagnostic({ at: new Date().toISOString(), scores, recommendedStart: start })
  }

  const advance = (val: boolean | null) => {
    const next = { ...answers, [ITEMS[i].qid]: val }
    setAnswers(next)
    if (i + 1 >= ITEMS.length) finish(next)
    setI(i + 1)
  }

  const result = data.diagnostic
  if (!started && result) {
    return (
      <div className="max-w-3xl space-y-6">
        <PageHeader title="入門診斷結果" en="Diagnostic" desc={`完成於 ${new Date(result.at).toLocaleString('zh-TW')}。這是 10 題的簡短診斷，只用於建議學習起點，不是完整的數學能力認證。`} />
        <div className="card p-5 space-y-3">
          {Object.entries(result.scores).map(([t, s]) => (
            <div key={t}><div className="flex justify-between text-sm"><span>{t}</span><span className="muted">{s.correct}/{s.total}</span></div><ProgressBar value={s.correct / s.total} label={`${t} 熟練度`} /></div>
          ))}
        </div>
        <div className="card p-5">
          <p className="text-sm muted">建議學習起點</p>
          <p className="font-semibold text-lg">{lessonById.get(result.recommendedStart)?.title}</p>
          <p className="text-sm muted mt-1">個人化路線：從建議起點依序完成課程；先備知識答錯的主題，建議完成該課的練習題後再往下。</p>
          <div className="flex gap-2 mt-3"><Link to={`/lesson/${result.recommendedStart}`} className="btn btn-primary">從這裡開始</Link><button className="btn btn-ghost" onClick={() => { setStarted(true); setI(0); setAnswers({}) }}>重新診斷</button></div>
        </div>
      </div>
    )
  }

  if (!started) {
    return (
      <div className="max-w-2xl">
        <PageHeader title="入門診斷" en="Diagnostic" desc="10 道題目，涵蓋代數、函數、指數、對數、三角、極限直覺與基礎微分，約 10–15 分鐘。可以隨時跳過。" />
        <div className="card p-5 space-y-3 text-sm">
          <ul className="list-disc pl-5 muted"><li>診斷時不提供提示與詳解（完成後可在練習題庫查看）。</li><li>作答結果會記錄到學習紀錄中，答錯的題目會進入錯題本。</li><li>這只是簡短診斷，不代表完整的能力評量。</li></ul>
          <div className="flex gap-2"><button className="btn btn-primary" onClick={() => setStarted(true)}>開始診斷</button><Link to="/courses" className="btn btn-ghost">跳過，直接看課程</Link></div>
        </div>
      </div>
    )
  }

  if (finished) {
    return <div className="max-w-2xl"><PageHeader title="診斷完成" /><button className="btn btn-primary" onClick={() => setStarted(false)}>查看結果</button></div>
  }

  const item = ITEMS[i]
  const q = questionById.get(item.qid)!
  const answered = item.qid in answers
  return (
    <div className="max-w-3xl space-y-4">
      <PageHeader title="入門診斷" en={`${i + 1} / ${ITEMS.length}`} desc={`主題：${item.topic}`} />
      <ProgressBar value={i / ITEMS.length} label="診斷進度" />
      <QuestionCard key={q.id} q={q} mode="diagnostic" onAnswered={(o: Outcome) => setAnswers((a) => ({ ...a, [item.qid]: o !== 'wrong' }))} />
      <div className="flex gap-2">
        {answered ? <button className="btn btn-primary" onClick={() => advance(answers[item.qid])}>下一題</button>
          : <button className="btn btn-ghost" onClick={() => advance(null)}>不會，跳過這題</button>}
      </div>
    </div>
  )
}
