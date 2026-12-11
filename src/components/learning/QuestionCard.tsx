import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Lightbulb, CheckCircle2, XCircle, HelpCircle, BookOpen, Copy, RotateCcw } from 'lucide-react'
import type { Question } from '../../types/content'
import { DIFFICULTY_LABEL } from '../../types/content'
import { checkAnswer, type CheckResult } from '../../lib/math/answer'
import { MathText, Tex } from '../math/Tex'
import { useStore } from '../../app/store'
import { lessonById } from '../../content'
import { tryParse } from '../../lib/math/parser'
import type { Outcome } from '../../lib/learning/srs'

const TYPE_LABEL: Record<Question['questionType'], string> = {
  single: '單選題', multiple: '多選題', truefalse: '是非題', numeric: '數值題', expression: '數學式輸入', proof: '證明題',
}

export function buildTutorPrompt(q: Question, userAnswer?: string): string {
  const lesson = lessonById.get(q.lessonId)
  return [
    '我正在用 Calculus Lab 自學微積分，請用蘇格拉底式引導幫我理解這題（先給提示，不要直接給答案）。',
    `課程：${lesson ? `${lesson.title}（${lesson.titleEn}）` : q.lessonId}`,
    `主題：${q.topic}；難度：${DIFFICULTY_LABEL[q.difficulty]}`,
    `題目：${q.question}`,
    q.options ? `選項：${q.options.map((o, i) => `(${String.fromCharCode(65 + i)}) ${o}`).join('  ')}` : '',
    userAnswer ? `我的答案：${userAnswer}` : '',
    '（題目中的 $...$ 為 LaTeX 數學式）',
  ].filter(Boolean).join('\n')
}

export function QuestionCard({ q, mode = 'practice', onAnswered }: { q: Question; mode?: 'practice' | 'review' | 'diagnostic'; onAnswered?: (outcome: Outcome) => void }) {
  const { recordAttempt } = useStore()
  const [text, setText] = useState('')
  const [choice, setChoice] = useState<number | null>(null)
  const [multi, setMulti] = useState<number[]>([])
  const [hints, setHints] = useState(0)
  const [result, setResult] = useState<CheckResult | null>(null)
  const [recorded, setRecorded] = useState<Outcome | null>(null)
  const [showSolution, setShowSolution] = useState(false)
  const [copied, setCopied] = useState(false)
  const start = useRef(Date.now())
  const allowHelp = mode !== 'diagnostic'

  const preview = q.questionType === 'expression' && text.trim() ? tryParse(text.replace(/\+\s*C\s*$/i, ''), q.variables ?? ['x']) : null

  const answerString = () => {
    if (q.questionType === 'single' || q.questionType === 'truefalse') return choice === null ? '' : q.options![choice]
    if (q.questionType === 'multiple') return multi.map((i) => q.options![i]).join('；')
    return text
  }

  const record = async (outcome: Outcome, verdict: Parameters<typeof recordAttempt>[1]['verdict']) => {
    setRecorded(outcome)
    await recordAttempt(q, { answer: answerString(), outcome, verdict, hintsUsed: hints, viewedSolution: showSolution, timeSec: (Date.now() - start.current) / 1000 })
    onAnswered?.(outcome)
  }

  const submit = async () => {
    let ans: string | number | number[]
    if (q.questionType === 'single' || q.questionType === 'truefalse') { if (choice === null) return; ans = choice }
    else if (q.questionType === 'multiple') { if (multi.length === 0) return; ans = multi }
    else { if (!text.trim()) return; ans = text }
    const res = checkAnswer(q, ans)
    setResult(res)
    if (res.verdict === 'correct') await record(hints === 0 && !showSolution ? 'correct' : 'correct-with-help', 'correct')
    else if (res.verdict === 'incorrect') await record('wrong', 'incorrect')
  }

  const retry = () => {
    setResult(null); setRecorded(null); setText(''); setChoice(null); setMulti([]); start.current = Date.now()
  }

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(buildTutorPrompt(q, answerString() || undefined))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard 不可用 */ }
  }

  const locked = recorded !== null || (result?.verdict === 'uncertain')
  const correctIdx = typeof q.correctAnswer === 'number' ? q.correctAnswer : -1
  const correctMulti = Array.isArray(q.correctAnswer) ? q.correctAnswer : []

  return (
    <article className="card p-5 space-y-4" aria-labelledby={`${q.id}-title`}>
      <header className="flex flex-wrap items-center gap-2 text-xs">
        <span className="chip">{TYPE_LABEL[q.questionType]}</span>
        <span className="chip">{DIFFICULTY_LABEL[q.difficulty]}</span>
        <span className="chip">{q.topic}</span>
        <span className="chip">約 {q.estimatedTime} 分鐘</span>
        <span className="muted ml-auto font-mono">{q.id}</span>
      </header>
      <h3 id={`${q.id}-title`} className="text-base leading-relaxed font-medium"><MathText text={q.question} /></h3>

      {q.options && (
        <div className="grid gap-2" role={q.questionType === 'multiple' ? 'group' : 'radiogroup'} aria-label="選項">
          {q.options.map((o, i) => {
            const selected = q.questionType === 'multiple' ? multi.includes(i) : choice === i
            const isCorrect = q.questionType === 'multiple' ? correctMulti.includes(i) : correctIdx === i
            const reveal = recorded !== null && (showSolution || recorded !== 'wrong')
            return (
              <button
                key={i} type="button" disabled={locked}
                role={q.questionType === 'multiple' ? 'checkbox' : 'radio'} aria-checked={selected}
                onClick={() => q.questionType === 'multiple' ? setMulti((m) => (m.includes(i) ? m.filter((x) => x !== i) : [...m, i])) : setChoice(i)}
                className={`text-left rounded-xl border px-4 py-2.5 transition ${selected ? 'border-[var(--accent)] surface-2' : 'border-theme'} ${reveal && isCorrect ? '!border-emerald-500' : ''}`}
              >
                <span className="font-mono text-xs muted mr-2">{String.fromCharCode(65 + i)}</span><MathText text={o} />
                {reveal && isCorrect && <CheckCircle2 size={16} className="inline ml-2 text-emerald-500" aria-label="正確選項" />}
              </button>
            )
          })}
        </div>
      )}

      {(q.questionType === 'numeric' || q.questionType === 'expression') && (
        <div>
          <label className="text-sm font-semibold" htmlFor={`${q.id}-input`}>你的答案</label>
          <input
            id={`${q.id}-input`} className="input mt-1" value={text} disabled={locked} maxLength={200} spellCheck={false} autoComplete="off"
            onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder={q.questionType === 'numeric' ? '例如 3、-1/2、pi/4、sqrt(2)、不存在、inf' : '例如 2x*cos(x^2)'}
          />
          {preview && (preview.ok
            ? <div className="text-sm mt-1 muted">預覽：<Tex math={preview.expr.toTex()} /></div>
            : <p className="text-xs mt-1 text-rose-500">{preview.error}</p>)}
        </div>
      )}

      {q.questionType === 'proof' && (
        <p className="text-sm muted">證明題請在紙上或筆記中寫下完整證明，完成後查看參考解答並依評分標準自我評估。</p>
      )}

      <div className="flex flex-wrap gap-2">
        {q.questionType !== 'proof' && !locked && <button className="btn btn-primary" onClick={submit}>送出答案</button>}
        {allowHelp && hints < 3 && !recorded && (
          <button className="btn btn-ghost" onClick={() => setHints((h) => h + 1)}><Lightbulb size={16} />提示 {hints + 1}/3</button>
        )}
        {allowHelp && (hints >= 3 || recorded || q.questionType === 'proof' || result?.verdict === 'uncertain') && (
          <button className="btn btn-ghost" onClick={() => setShowSolution((s) => !s)}><BookOpen size={16} />{showSolution ? '隱藏詳解' : '查看完整詳解'}</button>
        )}
        {recorded === 'wrong' && mode === 'practice' && <button className="btn btn-ghost" onClick={retry}><RotateCcw size={16} />再試一次</button>}
        {allowHelp && <button className="btn btn-ghost" onClick={copyPrompt} title="複製題目與課程背景，貼給你使用的 AI 助理"><Copy size={16} />{copied ? '已複製' : '複製給 AI 家教'}</button>}
      </div>

      {allowHelp && hints > 0 && (
        <ol className="space-y-2">
          {q.hints.slice(0, hints).map((h, i) => (
            <li key={i} className="rounded-xl surface-2 px-4 py-2 text-sm"><span className="font-semibold text-accent mr-2">提示 {i + 1}</span><MathText text={h} /></li>
          ))}
        </ol>
      )}

      {result && (
        <div role="status" className={`rounded-xl px-4 py-3 text-sm flex gap-2 items-start ${result.verdict === 'correct' ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : result.verdict === 'incorrect' ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300' : 'bg-amber-500/10 text-amber-800 dark:text-amber-200'}`}>
          {result.verdict === 'correct' ? <CheckCircle2 size={18} /> : result.verdict === 'incorrect' ? <XCircle size={18} /> : <HelpCircle size={18} />}
          <span>{result.message}{result.verdict === 'correct' && recorded === 'correct-with-help' ? '（使用了提示或詳解，熟練度會打折計算）' : ''}</span>
        </div>
      )}

      {(result?.verdict === 'uncertain' || q.questionType === 'proof') && !recorded && showSolution && (
        <div className="card p-3 text-sm space-y-2">
          <p className="font-semibold">對照詳解後，自我評估：</p>
          <div className="flex gap-2 flex-wrap">
            <button className="btn btn-ghost" onClick={() => record('correct-with-help', 'self-correct')}>我的答案／證明正確</button>
            <button className="btn btn-ghost" onClick={() => record('wrong', 'self-incorrect')}>我的答案有錯</button>
          </div>
        </div>
      )}

      {showSolution && allowHelp && (
        <section className="border-t border-theme pt-4 space-y-3" aria-label="完整詳解">
          <h4 className="font-semibold">完整詳解</h4>
          {(q.questionType === 'numeric' || q.questionType === 'expression') && (
            <p className="text-sm">正確答案：<span className="font-mono">{String(q.correctAnswer).replace('NEG_INF', '−∞').replace(/^INF$/, '∞').replace('DNE', '不存在')}</span>{q.upToConstant ? ' + C' : ''}</p>
          )}
          <ol className="list-decimal pl-5 space-y-1.5 text-sm">{q.solutionSteps.map((s, i) => <li key={i}><MathText text={s} /></li>)}</ol>
          <p className="text-sm"><span className="font-semibold">說明：</span><MathText text={q.explanation} /></p>
          {q.commonMistakes.length > 0 && (
            <div className="text-sm"><p className="font-semibold">常見錯誤</p><ul className="list-disc pl-5">{q.commonMistakes.map((m, i) => <li key={i}><MathText text={m} /></li>)}</ul></div>
          )}
          <p className="text-sm">建議複習：{q.relatedLessons.map((id) => { const l = lessonById.get(id); return l ? <Link key={id} className="text-accent underline mr-2" to={`/lesson/${id}`}>{l.title}</Link> : null })}</p>
          <p className="text-xs muted">驗證狀態：{q.verificationStatus === 'verified-numeric' ? '答案已由驗證腳本以數值／符號方法交叉驗證' : q.verificationStatus === 'reviewed' ? '觀念題，已人工審閱' : '草稿'}</p>
        </section>
      )}
    </article>
  )
}
