import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Copy } from 'lucide-react'
import { PageHeader } from '../components/layout/Layout'
import { ALL_LESSONS, lessonById } from '../content'
import { ALL_QUESTIONS } from '../data/questions'
import { FLASHCARDS } from '../data/formulas/flashcards'
import { MathText } from '../components/math/Tex'
import { useStore } from '../app/store'
import { useProgress } from '../hooks/useProgress'
import { isDue, toDateKey } from '../lib/learning/srs'

const strip = (s: string) => s.replace(/[$\\{}]/g, ' ').toLowerCase()

export function Tutor() {
  const { data } = useStore()
  const prog = useProgress()
  const [q, setQ] = useState('')
  const [ask, setAsk] = useState('')
  const [lessonId, setLessonId] = useState(ALL_LESSONS[0].id)
  const [copied, setCopied] = useState(false)
  const term = q.trim().toLowerCase()

  const results = useMemo(() => {
    if (term.length < 1) return null
    const lessons = ALL_LESSONS.filter((l) => strip([l.title, l.titleEn, l.why, ...l.intuition, l.definition.statement, ...l.misconceptions.map((m) => m.myth + m.truth)].join(' ')).includes(term))
    const questions = ALL_QUESTIONS.filter((x) => strip(`${x.topic} ${x.question} ${x.commonMistakes.join(' ')}`).includes(term)).slice(0, 12)
    const cards = FLASHCARDS.filter((c) => strip(`${c.front} ${c.back}`).includes(term))
    return { lessons, questions, cards }
  }, [term])

  const today = toDateKey(new Date())
  const due = data.items.filter((i) => isDue(i, today)).length
  const weakest = ALL_LESSONS.filter((l) => prog.visited.has(l.id)).sort((a, b) => (prog.lesson.get(a.id) ?? 0) - (prog.lesson.get(b.id) ?? 0))[0]

  const prompt = () => {
    const l = lessonById.get(lessonId)!
    return [
      '我正在用 Calculus Lab 自學微積分。請用白話、逐步引導的方式回答，必要時先問我問題確認理解。',
      `目前課程：${l.title}（${l.titleEn}）`,
      `本課重點：${l.objectives.join('；')}`,
      `正式定義：${l.definition.statement}`,
      `我的問題：${ask}`,
      '（$...$ 為 LaTeX 數學式；請在最後提醒我可以如何驗證答案）',
    ].join('\n')
  }

  return (
    <div className="space-y-8 max-w-5xl">
      <PageHeader title="學習輔助" en="Study Assistant" desc="依據本站真實教材與題庫運作的搜尋與推薦工具。這裡沒有生成式 AI，也不會把你的資料傳到任何伺服器；需要 AI 協助時，可複製整理好的問題貼到你自己使用的 AI 助理。" />

      <section className="grid md:grid-cols-2 gap-4">
        <div className="card p-5 text-sm space-y-2">
          <p className="font-semibold">個人化複習建議</p>
          <p>今日待複習：<Link to="/review" className="text-accent underline">{due} 題</Link></p>
          <p>錯題本：<Link to="/mistakes" className="text-accent underline">{data.items.filter((i) => i.inMistakes).length} 題</Link></p>
          {weakest ? <p>已看過的課程中熟練度最低：<Link className="text-accent underline" to={`/lesson/${weakest.id}`}>{weakest.title}</Link>（{Math.round((prog.lesson.get(weakest.id) ?? 0) * 100)}%）</p> : <p className="muted">開始上課並作答後，這裡會出現建議。</p>}
          {prog.next && <p>下一堂：<Link className="text-accent underline" to={`/lesson/${prog.next.id}`}>{prog.next.title}</Link></p>}
        </div>
        <div className="card p-5 text-sm space-y-2">
          <p className="font-semibold">整理問題給 AI 家教</p>
          <label className="block">相關課程<select className="input mt-1" value={lessonId} onChange={(e) => setLessonId(e.target.value)}>{ALL_LESSONS.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}</select></label>
          <label className="block">你的問題<textarea className="input mt-1 !font-sans" rows={3} maxLength={1000} value={ask} onChange={(e) => setAsk(e.target.value)} placeholder="例如：為什麼 0/0 不代表極限不存在？" /></label>
          <button className="btn btn-ghost" disabled={!ask.trim()} onClick={async () => { try { await navigator.clipboard.writeText(prompt()); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* ignore */ } }}><Copy size={16} />{copied ? '已複製到剪貼簿' : '複製問題與課程背景'}</button>
          <p className="text-xs muted">AI 產生的數學答案可能有誤，請用本站實驗室或詳解驗證。</p>
        </div>
      </section>

      <section className="space-y-4">
        <label className="card p-3 flex items-center gap-2"><Search size={18} className="muted" /><span className="sr-only">搜尋課程、題目與公式</span>
          <input className="input !border-0 !font-sans" placeholder="搜尋課程、題目、公式與常見錯誤（例如：鏈鎖律、chain、極限、0/0）" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        {results && (
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div><p className="font-semibold mb-2">課程（{results.lessons.length}）</p><ul className="space-y-2">{results.lessons.map((l) => <li key={l.id} className="card p-3"><Link className="text-accent" to={`/lesson/${l.id}`}>{l.title}</Link><p className="text-xs muted">{l.titleEn}</p></li>)}</ul></div>
            <div><p className="font-semibold mb-2">題目（{results.questions.length}）</p><ul className="space-y-2">{results.questions.map((x) => (
              <li key={x.id} className="card p-3"><p className="line-clamp-2"><MathText text={x.question} /></p>
                <details className="text-xs mt-1"><summary className="cursor-pointer muted">提示與常見錯誤</summary><p className="mt-1"><MathText text={x.hints[0]} /></p><ul className="list-disc pl-4 mt-1">{x.commonMistakes.map((m) => <li key={m}><MathText text={m} /></li>)}</ul></details>
                <Link className="text-xs text-accent" to={`/lesson/${x.lessonId}#practice`}>到課程練習</Link>
              </li>))}</ul></div>
            <div><p className="font-semibold mb-2">公式／觀念卡（{results.cards.length}）</p><ul className="space-y-2">{results.cards.map((c) => <li key={c.id} className="card p-3"><p className="font-medium"><MathText text={c.front} /></p><p className="mt-1"><MathText text={c.back} /></p></li>)}</ul></div>
          </div>
        )}
      </section>
    </div>
  )
}
