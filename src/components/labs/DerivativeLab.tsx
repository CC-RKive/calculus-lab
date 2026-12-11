import { useEffect, useMemo, useState } from 'react'
import { Play, Pause, RotateCcw } from 'lucide-react'
import { Plot, Legend, type View, type Curve } from '../charts/Plot'
import { FunctionInput, Slider, ViewControls, num, useFunctionInput } from './common'
import { derivative, differenceQuotient, secondDerivative } from '../../lib/math/numeric'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { Tex } from '../math/Tex'

const INITIAL: View = { xMin: -4, xMax: 4, yMin: -3, yMax: 6 }
const PRESETS = ['x^2', 'x^3-3x', 'sin(x)', 'sin(2*x)', 'exp(x)', 'ln(x)', 'abs(x)', '1/x', 'cbrt(x)']

export function DerivativeLab({ preset }: { preset?: Record<string, string | number> }) {
  const f = useFunctionInput(String(preset?.fn ?? 'x^2'))
  const [x0, setX0] = useState(Number(preset?.x0 ?? 1))
  const [hExp, setHExp] = useState(0) // h = 10^(-hExp)
  const [negH, setNegH] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [show, setShow] = useState({ secant: true, tangent: true, d1: false, d2: false })
  const [view, setView] = useState<View>(INITIAL)
  const reduced = usePrefersReducedMotion()

  const fn = useMemo(() => (f.expr ? (x: number) => f.expr!.evaluate({ x }) : null), [f.expr])
  const h = (negH ? -1 : 1) * Math.pow(10, -hExp)

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setHExp((v) => {
      if (v >= 3) { setPlaying(false); return 3 }
      return Math.min(3, v + (reduced ? 0.5 : 0.03))
    }), reduced ? 600 : 50)
    return () => window.clearInterval(id)
  }, [playing, reduced])

  const y0 = fn ? fn(x0) : NaN
  const y1 = fn ? fn(x0 + h) : NaN
  const dq = fn ? differenceQuotient(fn, x0, h) : NaN
  const slope = fn ? derivative(fn, x0) : NaN
  // 可微性檢查：左右差商差異過大 → 可能不可微（尖點）
  const leftQ = fn ? differenceQuotient(fn, x0, -1e-6) : NaN
  const rightQ = fn ? differenceQuotient(fn, x0, 1e-6) : NaN
  const notDiff = fn && (!Number.isFinite(slope) || (Number.isFinite(leftQ) && Number.isFinite(rightQ) && Math.abs(leftQ - rightQ) > 1e-2 * Math.max(1, Math.abs(rightQ))))
  const d2 = fn ? secondDerivative(fn, x0) : NaN

  const curves: Curve[] = []
  if (fn) {
    curves.push({ fn, color: 'var(--plot-1)' })
    if (show.d1) curves.push({ fn: (x) => derivative(fn, x), color: 'var(--plot-3)', dash: '7 5' })
    if (show.d2) curves.push({ fn: (x) => secondDerivative(fn, x), color: 'var(--plot-4)', dash: '2 4' })
  }

  return (
    <div className="grid xl:grid-cols-[1fr_320px] gap-4">
      <div>
        <Plot
          view={view} onViewChange={setView} curves={curves}
          lines={[
            ...(show.secant && Number.isFinite(y1) && Number.isFinite(y0) ? [{ x1: x0, y1: y0, x2: x0 + h, y2: y1, color: 'var(--plot-2)', infinite: true, dash: '6 4' }] : []),
            ...(show.tangent && !notDiff && Number.isFinite(slope) ? [{ x1: x0, y1: y0, x2: x0 + 1, y2: y0 + slope, color: 'var(--plot-4)', infinite: true, width: 2.2 }] : []),
          ]}
          points={Number.isFinite(y1) ? [{ x: x0 + h, y: y1, color: 'var(--plot-2)', label: 'x₀ + h', r: 4 }] : []}
          dragX={fn ? { x: x0, y: y0, color: 'var(--plot-1)', onChange: (v) => setX0(Number(v.toFixed(3))), label: '切點 x₀（可拖曳或用方向鍵）', step: 0.05 } : undefined}
          ariaLabel={`微分實驗室：y = ${f.text}，x₀ = ${num(x0, 3)}，割線斜率 ${num(dq)}，切線斜率 ${num(slope)}。`}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
          <Legend items={[
            { color: 'var(--plot-1)', label: 'f(x)' },
            { color: 'var(--plot-2)', label: '割線', dash: '6 4' },
            { color: 'var(--plot-4)', label: '切線' },
            ...(show.d1 ? [{ color: 'var(--plot-3)', label: "f′(x)（數值）", dash: '7 5' }] : []),
            ...(show.d2 ? [{ color: 'var(--plot-4)', label: "f″(x)（數值）", dash: '2 4' }] : []),
          ]} />
          <ViewControls view={view} setView={setView} initial={INITIAL} />
        </div>
      </div>
      <div className="space-y-4">
        <FunctionInput id="dl-f" label="函數 f(x)" value={f.text} onChange={f.setText} error={f.error} />
        <div className="flex flex-wrap gap-1.5">{PRESETS.map((p) => <button key={p} className="chip hover:border-[var(--accent)]" onClick={() => f.setText(p)}>{p}</button>)}</div>
        <Slider label="切點 x₀" value={x0} min={view.xMin} max={view.xMax} step={0.01} onChange={setX0} format={(v) => num(v, 2)} />
        <Slider label="h（割線間距）" value={hExp} min={0} max={3} step={0.01} onChange={setHExp} format={() => num(h, 5)} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={negH} onChange={(e) => setNegH(e.target.checked)} />h 取負值（從左側逼近）</label>
        <div className="flex gap-2">
          <button className="btn btn-ghost" onClick={() => setPlaying((p) => !p)}>{playing ? <Pause size={16} /> : <Play size={16} />}{playing ? '暫停' : '播放 h → 0'}</button>
          <button className="btn btn-ghost" onClick={() => { setPlaying(false); setHExp(0) }} aria-label="重設 h"><RotateCcw size={16} /></button>
        </div>
        <div className="card p-3 text-sm space-y-2" aria-live="polite">
          <Tex display math={String.raw`\frac{f(x_0+h)-f(x_0)}{h}=\frac{${num(y1, 4)}-(${num(y0, 4)})}{${num(h, 5)}}`} />
          <p>差商（割線斜率）= <span className="font-mono font-semibold">{num(dq, 6)}</span></p>
          <p>切線斜率 f′(x₀) ≈ <span className="font-mono font-semibold">{notDiff ? '不存在' : num(slope, 6)}</span></p>
          {notDiff && <p className="text-xs text-rose-500">左右差商不一致（左 {num(leftQ)}、右 {num(rightQ)}）：此點可能不可微（尖點、垂直切線或不連續）。</p>}
          {!notDiff && Number.isFinite(slope) && <p className="text-xs muted">切線：y = {num(y0, 4)} + {num(slope, 4)}(x − {num(x0, 3)})</p>}
          <p className="text-xs muted">f″(x₀) ≈ {num(d2, 4)} {Number.isFinite(d2) && Math.abs(d2) > 1e-3 ? (d2 > 0 ? '（凹向上）' : '（凹向下）') : ''}</p>
        </div>
        <fieldset className="space-y-1 text-sm">
          <legend className="font-semibold">顯示</legend>
          {([['secant', '割線'], ['tangent', '切線'], ['d1', '導函數 f′(x)'], ['d2', '二階導數 f″(x)']] as const).map(([k, label]) => (
            <label key={k} className="flex items-center gap-2"><input type="checkbox" checked={show[k]} onChange={(e) => setShow((s) => ({ ...s, [k]: e.target.checked }))} />{label}</label>
          ))}
        </fieldset>
      </div>
    </div>
  )
}
