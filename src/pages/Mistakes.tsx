import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/layout/Layout'
import { useStore } from '../app/store'
import { questionById } from '../data/questions'
import { lessonById } from '../content'
import { MathText } from '../components/math/Tex'
import { QuestionCard } from '../components/learning/QuestionCard'
import { ERROR_CATEGORY_LABEL, type ErrorCategory } from '../types/content'

export function Mistakes() {
  const { data } = useStore()
  const [cat, setCat] = useState<ErrorCategory | ''>('')
  const [open, setOpen] = useState<string | null>(null)
  const list = data.items.filter((i) => i.inMistakes && (!cat || i.errorCategory === cat)).sort((a, b) => (a.nextReview ?? '').localeCompare(b.nextReview ?? ''))
  const counts = data.items.filter((i) => i.inMistakes).reduce<Record<string, number>>((acc, i) => ((acc[i.errorCategory] = (acc[i.errorCategory] ?? 0) + 1), acc), {})

  return (
    <div>
      <PageHeader title="錯題本" en="Mistake Notebook" desc="答錯的題目會自動收錄。錯誤類型依題目所考的主要觀念初步分類；系統無法判斷你個人的實際錯因時，請對照詳解自行反思。連續在三個複習週期答對後會自動移出。" />
      <div className="flex flex-wrap gap-2 mb-6">
        <button className={`chip ${!cat ? '!border-[var(--accent)] text-accent' : ''}`} onClick={() => setCat('')}>全部（{data.items.filter((i) => i.inMistakes).length}）</button>
        {Object.entries(counts).map(([k, n]) => <button key={k} className={`chip ${cat === k ? '!border-[var(--accent)] text-accent' : ''}`} onClick={() => setCat(k as ErrorCategory)}>{ERROR_CATEGORY_LABEL[k as ErrorCategory]}（{n}）</button>)}
      </div>
      {list.length === 0 ? <p className="muted">目前沒有錯題。{data.items.length === 0 && <> 到 <Link className="text-accent underline" to="/practice">練習題庫</Link> 開始作答吧。</>}</p> : (
        <ul className="space-y-3">
          {list.map((it) => {
            const q = questionById.get(it.questionId)
            if (!q) return null
            return (
              <li key={it.questionId} className="card p-4 space-y-2">
                <p className="font-medium"><MathText text={q.question} /></p>
                <dl className="grid sm:grid-cols-3 gap-x-4 gap-y-1 text-xs muted">
                  <div>你上次的答案：<span className="font-mono text-[var(--text)]">{it.lastAnswer || '—'}</span></div>
                  <div>作答 {it.attempts} 次 · 錯 {it.wrongCount} 次 · 使用提示 {it.hintsUsedTotal} 次</div>
                  <div>錯誤類型：{ERROR_CATEGORY_LABEL[it.errorCategory]}</div>
                  <div>最後作答：{new Date(it.lastAt).toLocaleString('zh-TW')}</div>
                  <div>下次複習：{it.nextReview ?? '—'}</div>
                  <div>相關觀念：{lessonById.get(q.lessonId)?.title}</div>
                </dl>
                {open === it.questionId ? <QuestionCard q={q} mode="review" /> : <button className="btn btn-ghost !py-1" onClick={() => setOpen(it.questionId)}>重新作答</button>}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
