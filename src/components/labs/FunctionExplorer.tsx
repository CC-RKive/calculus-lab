import { useMemo, useState } from 'react'
import { Plot, Legend, type View, type PlotPoint, type VLine } from '../charts/Plot'
import { FunctionInput, Slider, ViewControls, num, useFunctionInput } from './common'
import { findRoots } from '../../lib/math/numeric'

const INITIAL: View = { xMin: -8, xMax: 8, yMin: -6, yMax: 6 }
const PRESETS = ['x^2', 'a*(x-h)^2+k', '1/(x-2)', 'sqrt(x)', '(x^2-1)/(x-1)', 'a*sin(b*x)', 'a*exp(b*x)', 'ln(x)', 'abs(x)', 'x^3-3x']

function verticalAsymptotes(f: (x: number) => number, a: number, b: number): number[] {
  // 數值偵測：1/f 的零點且 f 在附近趨向 ±∞
  const inv = (x: number) => {
    const y = f(x)
    return Number.isFinite(y) ? 1 / y : 0
  }
  return findRoots(inv, a, b, 1600).filter((x) => {
    const l = Math.abs(f(x - 1e-6)), r = Math.abs(f(x + 1e-6))
    return l > 1e4 || r > 1e4
  })
}

export function FunctionExplorer({ preset }: { preset?: Record<string, string | number> }) {
  const f1 = useFunctionInput(String(preset?.fn ?? 'x^2'))
  const f2 = useFunctionInput('')
  const [params, setParams] = useState<Record<string, number>>({ a: 1, b: 1, c: 0, h: 0, k: 0 })
  const [view, setView] = useState<View>(INITIAL)
  const [show, setShow] = useState({ roots: true, intersections: true, asymptotes: true })
  const [traceX, setTraceX] = useState(1)

  const allParams = [...new Set([...f1.params, ...f2.params])]
  const fn1 = useMemo(() => (f1.expr ? (x: number) => f1.expr!.evaluate({ x, ...params }) : null), [f1.expr, params])
  const fn2 = useMemo(() => (f2.text.trim() && f2.expr ? (x: number) => f2.expr!.evaluate({ x, ...params }) : null), [f2.expr, f2.text, params])

  const roots = useMemo(() => (fn1 && show.roots ? findRoots(fn1, view.xMin, view.xMax) : []), [fn1, show.roots, view.xMin, view.xMax])
  const inters = useMemo(() => (fn1 && fn2 && show.intersections ? findRoots((x) => fn1(x) - fn2(x), view.xMin, view.xMax) : []), [fn1, fn2, show.intersections, view.xMin, view.xMax])
  const asym = useMemo(() => (fn1 && show.asymptotes ? verticalAsymptotes(fn1, view.xMin, view.xMax) : []), [fn1, show.asymptotes, view.xMin, view.xMax])

  const points: PlotPoint[] = [
    ...roots.slice(0, 12).map((x) => ({ x, y: 0, color: 'var(--plot-4)', r: 4 })),
    ...inters.slice(0, 12).map((x) => ({ x, y: fn1!(x), color: 'var(--plot-3)', r: 5, hollow: true })),
  ]
  const vlines: VLine[] = asym.slice(0, 8).map((x) => ({ x, color: 'var(--plot-2)', label: `x≈${num(x, 3)}` }))
  const traceY = fn1 ? fn1(traceX) : NaN

  return (
    <div className="grid xl:grid-cols-[1fr_300px] gap-4">
      <div>
        <Plot
          view={view} onViewChange={setView}
          curves={[...(fn1 ? [{ fn: fn1, color: 'var(--plot-1)', label: 'f' }] : []), ...(fn2 ? [{ fn: fn2, color: 'var(--plot-2)', dash: '8 5', label: 'g' }] : [])]}
          points={points} vlines={vlines}
          dragX={fn1 ? { x: traceX, y: traceY, color: 'var(--plot-1)', onChange: setTraceX, label: '追蹤點（可拖曳或用方向鍵移動）' } : undefined}
          ariaLabel={`函數圖形：y = ${f1.text}${fn2 ? `，以及 y = ${f2.text}` : ''}。找到 ${roots.length} 個零點。`}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
          <Legend items={[{ color: 'var(--plot-1)', label: `f(x) = ${f1.text}` }, ...(fn2 ? [{ color: 'var(--plot-2)', label: `g(x) = ${f2.text}`, dash: '8 5' }] : []), { color: 'var(--plot-2)', label: '垂直漸近線（數值偵測）', dash: '6 5' }]} />
          <ViewControls view={view} setView={setView} initial={INITIAL} />
        </div>
        <p className="text-sm mt-2 font-mono" aria-live="polite">追蹤點：(x, f(x)) = ({num(traceX, 3)}, {num(traceY, 4)})</p>
        <p className="text-xs muted">拖曳背景平移、滾輪縮放；拖曳圓點沿曲線移動。</p>
      </div>
      <div className="space-y-4">
        <FunctionInput id="fe-f" label="函數 f(x)" value={f1.text} onChange={f1.setText} error={f1.error} />
        <FunctionInput id="fe-g" label="比較函數 g(x)（選填）" value={f2.text} onChange={f2.setText} error={f2.text.trim() ? f2.error : null} />
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => <button key={p} className="chip hover:border-[var(--accent)]" onClick={() => f1.setText(p)}>{p}</button>)}
        </div>
        {allParams.length > 0 && (
          <div className="space-y-2 card p-3">
            <p className="text-sm font-semibold">參數</p>
            {allParams.map((p) => <Slider key={p} label={p} value={params[p]} min={-5} max={5} step={0.1} onChange={(v) => setParams((s) => ({ ...s, [p]: v }))} />)}
          </div>
        )}
        <fieldset className="space-y-1 text-sm">
          <legend className="font-semibold">顯示</legend>
          {([['roots', `零點（${roots.length}）`], ['intersections', `f 與 g 的交點（${inters.length}）`], ['asymptotes', `垂直漸近線（${asym.length}）`]] as const).map(([k, label]) => (
            <label key={k} className="flex items-center gap-2"><input type="checkbox" checked={show[k]} onChange={(e) => setShow((s) => ({ ...s, [k]: e.target.checked }))} />{label}</label>
          ))}
        </fieldset>
        {roots.length > 0 && <p className="text-xs muted font-mono">零點 ≈ {roots.slice(0, 6).map((r) => num(r, 4)).join(', ')}</p>}
        {inters.length > 0 && <p className="text-xs muted font-mono">交點 x ≈ {inters.slice(0, 6).map((r) => num(r, 4)).join(', ')}</p>}
      </div>
    </div>
  )
}
