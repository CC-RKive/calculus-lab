import { Suspense, useState } from 'react'
import { ChevronLeft, ChevronRight, ListOrdered, Eye } from 'lucide-react'
import type { DerivationStep, Lesson, WorkedExample } from '../../types/content'
import { MathText, Tex } from '../math/Tex'
import { LAB_COMPONENTS } from '../labs/registry'

export function PredictBox({ p, onRevealed }: { p: Lesson['predict']; onRevealed: () => void }) {
  const [choice, setChoice] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  return (
    <div className="card p-5 space-y-3" style={{ borderColor: 'var(--accent)' }}>
      <p className="text-xs font-semibold text-accent">先預測，再揭曉 Predict before reveal</p>
      <p className="font-medium"><MathText text={p.question} /></p>
      <div className="grid gap-2" role="radiogroup" aria-label="預測選項">
        {p.options.map((o, i) => (
          <button key={i} role="radio" aria-checked={choice === i} disabled={revealed} onClick={() => setChoice(i)}
            className={`text-left rounded-xl border px-4 py-2 text-sm ${choice === i ? 'border-[var(--accent)] surface-2' : 'border-theme'} ${revealed && i === p.answer ? '!border-emerald-500' : ''}`}>
            <MathText text={o} />
          </button>
        ))}
      </div>
      {!revealed ? (
        <div className="flex gap-2">
          <button className="btn btn-primary" disabled={choice === null} onClick={() => { setRevealed(true); onRevealed() }}>鎖定預測並揭曉</button>
          <button className="btn btn-ghost" onClick={() => { setRevealed(true); onRevealed() }}>跳過</button>
        </div>
      ) : (
        <div className="rounded-xl surface-2 p-3 text-sm" role="status">
          {choice !== null && <p className="font-semibold mb-1">{choice === p.answer ? '✓ 預測正確！' : '和你的預測不同——這正是值得用實驗驗證的地方。'}</p>}
          <MathText text={p.reveal} />
        </div>
      )}
    </div>
  )
}

export function EmbeddedLab({ lab }: { lab: NonNullable<Lesson['lab']> }) {
  const C = LAB_COMPONENTS[lab.id]
  if (!C) return null
  return (
    <div className="card p-4">
      <p className="text-sm muted mb-3">{lab.caption}</p>
      <Suspense fallback={<div className="h-80 grid place-items-center muted" role="status">載入互動圖形…</div>}>
        <C preset={lab.preset} />
      </Suspense>
    </div>
  )
}

export function Derivation({ title, steps }: { title: string; steps: DerivationStep[] }) {
  const [n, setN] = useState(1)
  const all = n >= steps.length
  return (
    <div className="card p-5 space-y-4">
      <h3 className="font-semibold"><MathText text={title} /></h3>
      <ol className="space-y-4">
        {steps.slice(0, n).map((s, i) => (
          <li key={i} className="border-l-2 pl-4" style={{ borderColor: i === n - 1 ? 'var(--accent)' : 'var(--border)' }}>
            <p className="text-xs muted font-mono">步驟 {i + 1} / {steps.length}</p>
            <Tex display math={s.math} />
            <p className="text-sm"><span className="font-semibold">做了什麼：</span><MathText text={s.what} /></p>
            <p className="text-sm"><span className="font-semibold">為什麼可以：</span><MathText text={s.why} /></p>
            {s.pitfall && <p className="text-sm text-amber-600 dark:text-amber-300"><span className="font-semibold">常見錯誤：</span><MathText text={s.pitfall} /></p>}
          </li>
        ))}
      </ol>
      <div className="flex gap-2 flex-wrap">
        <button className="btn btn-ghost" disabled={n <= 1} onClick={() => setN((v) => v - 1)}><ChevronLeft size={16} />上一步</button>
        <button className="btn btn-primary" disabled={all} onClick={() => setN((v) => v + 1)}>下一步<ChevronRight size={16} /></button>
        <button className="btn btn-ghost" disabled={all} onClick={() => setN(steps.length)}><ListOrdered size={16} />全部展開</button>
      </div>
    </div>
  )
}

export function Example({ ex, index }: { ex: WorkedExample; index: number }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="card p-5 space-y-3">
      <div className="flex items-center gap-2"><span className="chip">例題 {index + 1} · {ex.level}</span></div>
      <p className="font-medium"><MathText text={ex.problem} /></p>
      {ex.given && <p className="text-sm"><span className="font-semibold">已知：</span><MathText text={ex.given} /></p>}
      {!open ? (
        <button className="btn btn-ghost" onClick={() => setOpen(true)}><Eye size={16} />先自己試，再看解答</button>
      ) : (
        <div className="space-y-2 text-sm">
          <p><span className="font-semibold">解題策略：</span><MathText text={ex.strategy} /></p>
          {ex.formula && <p><span className="font-semibold">使用公式：</span><MathText text={ex.formula} /></p>}
          <ol className="list-decimal pl-5 space-y-1">{ex.steps.map((s, i) => <li key={i}><MathText text={s} /></li>)}</ol>
          <p className="font-semibold">答案：<MathText text={ex.answer} /></p>
          <p><span className="font-semibold">驗證：</span><MathText text={ex.check} /></p>
          {ex.mistakes.length > 0 && <p><span className="font-semibold">常見錯誤：</span>{ex.mistakes.map((m, i) => <MathText key={i} text={`${m} `} />)}</p>}
          {ex.alternative && <p><span className="font-semibold">其他解法：</span><MathText text={ex.alternative} /></p>}
        </div>
      )}
    </div>
  )
}
