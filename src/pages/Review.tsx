import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import { PageHeader } from '../components/layout/Layout'
import { useStore } from '../app/store'
import { isDue, toDateKey, INTERVALS } from '../lib/learning/srs'
import { questionById } from '../data/questions'
import { QuestionCard } from '../components/learning/QuestionCard'
import { FLASHCARDS } from '../data/formulas/flashcards'
import { MathText } from '../components/math/Tex'

function Flashcards() {
  const [deck, setDeck] = useState(() => [...FLASHCARDS].sort(() => Math.random() - 0.5))
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [again, setAgain] = useState<string[]>([])
  const card = deck[i]
  const nextCard = (remember: boolean) => {
    if (!remember) setAgain((a) => [...a, card.id])
    setFlipped(false)
    if (i + 1 < deck.length) setI(i + 1)
    else {
      const retry = FLASHCARDS.filter((c) => [...again, ...(remember ? [] : [card.id])].includes(c.id))
      setDeck(retry.length ? retry : [...FLASHCARDS].sort(() => Math.random() - 0.5))
      setAgain([])
      setI(0)
    }
  }
  return (
    <div className="space-y-3">
      <p className="text-sm muted">第 {i + 1} / {deck.length} 張 · 本輪不記得 {again.length} 張（本輪結束後會再出現）</p>
      <button onClick={() => setFlipped((f) => !f)} className="card w-full min-h-48 p-6 text-left hover:border-[var(--accent)]" aria-label={flipped ? '卡片背面（點擊翻回正面）' : '卡片正面（點擊翻面）'}>
        <span className="chip mb-3">{card.kind} · {flipped ? '答案' : '問題'}</span>
        <p className="text-lg"><MathText text={flipped ? card.back : card.front} /></p>
        {!flipped && <p className="text-xs muted mt-4 flex items-center gap-1"><RotateCw size={12} />先在心裡回想答案，再點擊翻面</p>}
      </button>
      {flipped && (
        <div className="flex gap-2">
          <button className="btn btn-ghost" onClick={() => nextCard(false)}>不記得</button>
          <button className="btn btn-primary" onClick={() => nextCard(true)}>記得</button>
        </div>
      )}
      <p className="text-xs muted">記憶卡的「記得／不記得」只在本次練習中使用，不影響題目熟練度。</p>
    </div>
  )
}

export function Review() {
  const { data } = useStore()
  const today = toDateKey(new Date())
  const due = useMemo(() => data.items.filter((i) => isDue(i, today)).sort((a, b) => (a.nextReview ?? '').localeCompare(b.nextReview ?? '')), [data.items, today])
  const [queue] = useState(() => due.map((d) => d.questionId))
  const [pos, setPos] = useState(0)
  const [tab, setTab] = useState<'questions' | 'cards'>('questions')
  const upcoming = data.items.filter((i) => i.nextReview && i.nextReview > today).length
  const q = questionById.get(queue[pos])

  return (
    <div className="max-w-3xl">
      <PageHeader title="間隔複習" en="Spaced Repetition" desc={`答錯的題目依 ${INTERVALS.join('、')} 天的間隔排程。答對延長間隔、使用提示維持、答錯縮回 1 天。`} />
      <div className="flex gap-2 mb-6" role="tablist">
        <button role="tab" aria-selected={tab === 'questions'} className={`btn ${tab === 'questions' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('questions')}>今日題目（{due.length}）</button>
        <button role="tab" aria-selected={tab === 'cards'} className={`btn ${tab === 'cards' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('cards')}>主動回想記憶卡</button>
      </div>
      {tab === 'cards' ? <Flashcards /> : queue.length === 0 ? (
        <div className="card p-6 text-sm space-y-2">
          <p className="font-semibold">今天沒有需要複習的題目 🎉</p>
          <p className="muted">已排程的未來複習：{upcoming} 題。{data.items.length === 0 && <>先到 <Link className="text-accent underline" to="/practice">練習題庫</Link> 作答，答錯的題目會自動排入。</>}</p>
        </div>
      ) : pos >= queue.length ? (
        <div className="card p-6"><p className="font-semibold">本次複習完成！</p><p className="text-sm muted mt-1">共複習 {queue.length} 題，新的複習日期已依結果更新。</p></div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm muted">第 {pos + 1} / {queue.length} 題</p>
          {q && <QuestionCard key={q.id + pos} q={q} mode="review" />}
          <button className="btn btn-ghost" onClick={() => setPos((p) => p + 1)}>下一題</button>
        </div>
      )}
    </div>
  )
}
