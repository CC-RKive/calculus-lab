import { useMemo, useState, type ReactNode } from 'react'
import { tryParse, type ParsedExpression } from '../../lib/math/parser'
import type { View } from '../charts/Plot'
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react'

export const PARAM_NAMES = ['a', 'b', 'c', 'h', 'k']

/** 解析使用者函數，並找出參數（a、b、c、h、k）。 */
export function useFunctionInput(initial: string) {
  const [text, setText] = useState(initial)
  const parsed = useMemo(() => tryParse(text, ['x', ...PARAM_NAMES]), [text])
  const [last, setLast] = useState<ParsedExpression | null>(parsed.ok ? parsed.expr : null)
  if (parsed.ok && parsed.expr !== last) setLast(parsed.expr)
  const params = (parsed.ok ? parsed.expr : last)?.variables.filter((v) => v !== 'x') ?? []
  return { text, setText, expr: parsed.ok ? parsed.expr : last, error: parsed.ok ? null : parsed.error, params }
}

export function FunctionInput({ label, value, onChange, error, id }: { label: string; value: string; onChange: (s: string) => void; error: string | null; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      <div className="flex items-center gap-2 mt-1">
        <span className="font-mono text-sm muted whitespace-nowrap">y =</span>
        <input id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)} spellCheck={false} autoComplete="off" aria-invalid={!!error} aria-describedby={`${id}-help`} maxLength={200} />
      </div>
      <p id={`${id}-help`} className={`text-xs mt-1 ${error ? 'text-rose-500' : 'muted'}`} role={error ? 'alert' : undefined}>
        {error ?? '支援 + − * / ^、sin cos tan exp ln sqrt abs，以及 pi、e。參數可用 a b c h k。'}
      </p>
    </div>
  )
}

export function Slider({ label, value, min, max, step, onChange, format }: { label: ReactNode; value: number; min: number; max: number; step: number; onChange: (v: number) => void; format?: (v: number) => string }) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between"><span className="font-semibold">{label}</span><span className="font-mono muted">{format ? format(value) : value}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

export function ViewControls({ view, setView, initial }: { view: View; setView: (v: View) => void; initial: View }) {
  const zoom = (k: number) => {
    const cx = (view.xMin + view.xMax) / 2, cy = (view.yMin + view.yMax) / 2
    setView({ xMin: cx - (cx - view.xMin) * k, xMax: cx + (view.xMax - cx) * k, yMin: cy - (cy - view.yMin) * k, yMax: cy + (view.yMax - cy) * k })
  }
  return (
    <div className="flex gap-1">
      <button className="btn btn-ghost !px-2" onClick={() => zoom(1 / 1.4)} aria-label="放大"><ZoomIn size={16} /></button>
      <button className="btn btn-ghost !px-2" onClick={() => zoom(1.4)} aria-label="縮小"><ZoomOut size={16} /></button>
      <button className="btn btn-ghost !px-2" onClick={() => setView(initial)} aria-label="重設視窗"><RotateCcw size={16} /></button>
    </div>
  )
}

export function num(v: number, d = 4): string {
  if (!Number.isFinite(v)) return v > 0 ? '∞' : v < 0 ? '−∞' : '未定義'
  if (Math.abs(v) >= 1e6 || (Math.abs(v) < 1e-4 && v !== 0)) return v.toExponential(3)
  return Number(v.toFixed(d)).toString()
}

/** 實驗室頁面的教學框架（學習目標、操作、原理、任務）。 */
export interface LabMeta {
  id: string
  number: number
  title: string
  titleEn: string
  summary: string
  objectives: string[]
  howTo: string[]
  principle: string[]
  tasks: string[]
  questions: { q: string; a: string }[]
  relatedLessons: string[]
}
