import { useEffect, useMemo, useState } from 'react'
import { Play, Pause, StepForward, RotateCcw } from 'lucide-react'
import { Plot, Legend, type View, type PlotPoint } from '../charts/Plot'
import { FunctionInput, Slider, ViewControls, num, useFunctionInput } from './common'
import { approachTable, estimateLimit, estimateOneSidedLimit, type LimitResult } from '../../lib/math/numeric'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

const CASES = [
  { label: '可移除不連續', fn: '(x^2-1)/(x-1)', a: 1 },
  { label: '跳躍不連續', fn: 'abs(x)/x', a: 0 },
  { label: '無窮極限', fn: '1/x^2', a: 0 },
  { label: '左右趨向相反無窮', fn: '1/x', a: 0 },
  { label: '振盪（不存在）', fn: 'sin(1/x)', a: 0 },
  { label: '夾擠定理', fn: 'x^2*sin(1/x)', a: 0 },
  { label: 'sin(x)/x', fn: 'sin(x)/x', a: 0 },
]

function describe(r: LimitResult): string {
  switch (r.kind) {
    case 'finite': return `≈ ${num(r.value, 6)}`
    case 'posInf': return '→ +∞'
    case 'negInf': return '→ −∞'
    case 'dne': return `不存在（${r.reason}）`
  }
}

export function LimitLab({ preset }: { preset?: Record<string, string | number> }) {
  const f = useFunctionInput(String(preset?.fn ?? '(x^2-1)/(x-1)'))
  const [a, setA] = useState(Number(preset?.a ?? 1))
  const [k, setK] = useState(0.3) // δ = 10^(-k)
  const [playing, setPlaying] = useState(false)
  const [epsMode, setEpsMode] = useState(false)
  const [eps, setEps] = useState(0.5)
  const reduced = usePrefersReducedMotion()
  const initial: View = { xMin: a - 4, xMax: a + 4, yMin: -4, yMax: 5 }
  const [view, setView] = useState<View>(initial)

  const fn = useMemo(() => (f.expr ? (x: number) => f.expr!.evaluate({ x }) : null), [f.expr])
  const delta = Math.pow(10, -k)

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setK((v) => {
      if (v >= 4) { setPlaying(false); return 4 }
      return Math.min(4, v + (reduced ? 0.5 : 0.04))
    }), reduced ? 600 : 50)
    return () => window.clearInterval(id)
  }, [playing, reduced])

  const left = fn ? estimateOneSidedLimit(fn, a, 'left') : null
  const right = fn ? estimateOneSidedLimit(fn, a, 'right') : null
  const both = fn ? estimateLimit(fn, a) : null
  const L = both?.kind === 'finite' ? both.value : null
  const fa = fn ? fn(a) : NaN

  // ε-δ：以取樣尋找可行的 δ（數值示意，非證明）
  const deltaForEps = useMemo(() => {
    if (!fn || L === null || !epsMode) return null
    let best = 0
    for (let d = 2; d > 1e-6; d /= 1.25) {
      let ok = true
      for (let i = 1; i <= 200; i++) {
        const t = (d * i) / 200
        for (const x of [a - t, a + t]) {
          const y = fn(x)
          if (!Number.isFinite(y) || Math.abs(y - L) >= eps) { ok = false; break }
        }
        if (!ok) break
      }
      if (ok) { best = d; break }
    }
    return best
  }, [fn, L, eps, epsMode, a])

  const tables = fn ? [approachTable(fn, a, 'left'), approachTable(fn, a, 'right')] : []
  const points: PlotPoint[] = []
  if (fn) {
    points.push({ x: a - delta, y: fn(a - delta), color: 'var(--plot-3)', label: 'x = a − δ' })
    points.push({ x: a + delta, y: fn(a + delta), color: 'var(--plot-2)', label: 'x = a + δ' })
    if (L !== null && (!Number.isFinite(fa) || Math.abs(fa - L) > 1e-9)) points.push({ x: a, y: L, color: 'var(--plot-1)', hollow: true })
    if (Number.isFinite(fa)) points.push({ x: a, y: fa, color: 'var(--plot-1)', r: 4 })
  }

  return (
    <div className="grid xl:grid-cols-[1fr_320px] gap-4">
      <div>
        <Plot
          view={view} onViewChange={setView}
          curves={fn ? [{ fn, color: 'var(--plot-1)' }] : []}
          points={points}
          vlines={[{ x: a, color: 'var(--plot-axis)', label: `x = a = ${num(a, 3)}` }]}
          ariaLabel={`極限實驗室：y = ${f.text}，x 趨近 ${a}。左極限 ${left ? describe(left) : ''}，右極限 ${right ? describe(right) : ''}。`}
        >
          {(toPx) => epsMode && L !== null ? (
            <g aria-hidden="true">
              {(() => {
                const [, yTop] = toPx(0, L + eps), [, yBot] = toPx(0, L - eps)
                return <rect x={0} y={yTop} width={640} height={Math.max(0, yBot - yTop)} fill="var(--plot-4)" opacity={0.13} />
              })()}
              {deltaForEps ? (() => {
                const [x1] = toPx(a - deltaForEps, 0), [x2] = toPx(a + deltaForEps, 0)
                return <rect x={x1} y={0} width={Math.max(0, x2 - x1)} height={400} fill="var(--plot-3)" opacity={0.13} />
              })() : null}
            </g>
          ) : null}
        </Plot>
        <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
          <Legend items={[{ color: 'var(--plot-1)', label: 'f(x)' }, { color: 'var(--plot-3)', label: '左側點 a − δ' }, { color: 'var(--plot-2)', label: '右側點 a + δ' }]} />
          <ViewControls view={view} setView={setView} initial={initial} />
        </div>
        <div className="grid sm:grid-cols-2 gap-3 mt-3">
          {tables.map((t) => (
            <table key={t.side} className="text-sm font-mono w-full card overflow-hidden">
              <caption className="text-left text-xs font-sans font-semibold p-2">{t.side === 'left' ? '從左側逼近 (x → a⁻)' : '從右側逼近 (x → a⁺)'}</caption>
              <thead><tr className="surface-2"><th className="p-1 text-left">x</th><th className="p-1 text-left">f(x)</th></tr></thead>
              <tbody>{t.rows.map((r) => <tr key={r.x} className="border-t border-theme"><td className="p-1">{num(r.x, 7)}</td><td className="p-1">{num(r.y, 7)}</td></tr>)}</tbody>
            </table>
          ))}
        </div>
      </div>
      <div className="space-y-4">
        <FunctionInput id="ll-f" label="函數 f(x)" value={f.text} onChange={f.setText} error={f.error} />
        <label className="block text-sm"><span className="font-semibold">逼近點 a</span>
          <input type="number" className="input mt-1" value={a} step={0.5} onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v) && Math.abs(v) < 1e4) { setA(v); setView({ xMin: v - 4, xMax: v + 4, yMin: view.yMin, yMax: view.yMax }) } }} />
        </label>
        <div>
          <p className="text-sm font-semibold mb-1">經典案例</p>
          <div className="flex flex-wrap gap-1.5">
            {CASES.map((c) => <button key={c.label} className="chip hover:border-[var(--accent)]" onClick={() => { f.setText(c.fn); setA(c.a); setK(0.3); setView({ xMin: c.a - 4, xMax: c.a + 4, yMin: -4, yMax: 5 }) }}>{c.label}</button>)}
          </div>
        </div>
        <Slider label={<>逼近距離 δ</>} value={k} min={0} max={4} step={0.01} onChange={setK} format={() => num(delta, 5)} />
        <div className="flex gap-2">
          <button className="btn btn-ghost" onClick={() => setPlaying((p) => !p)} aria-label={playing ? '暫停動畫' : '播放逼近動畫'}>{playing ? <Pause size={16} /> : <Play size={16} />}{playing ? '暫停' : '播放'}</button>
          <button className="btn btn-ghost" onClick={() => setK((v) => Math.min(4, Math.floor(v + 1)))} aria-label="逐步逼近"><StepForward size={16} /></button>
          <button className="btn btn-ghost" onClick={() => { setPlaying(false); setK(0.3) }} aria-label="重設"><RotateCcw size={16} /></button>
        </div>
        <div className="card p-3 text-sm space-y-1" aria-live="polite">
          <p>f(a − δ) = <span className="font-mono">{fn ? num(fn(a - delta), 6) : '—'}</span></p>
          <p>f(a + δ) = <span className="font-mono">{fn ? num(fn(a + delta), 6) : '—'}</span></p>
          <p>f(a) = <span className="font-mono">{Number.isFinite(fa) ? num(fa, 6) : '未定義'}</span></p>
          <hr className="border-theme my-2" />
          <p>左極限（數值估計）：<span className="font-mono">{left ? describe(left) : '—'}</span></p>
          <p>右極限（數值估計）：<span className="font-mono">{right ? describe(right) : '—'}</span></p>
          <p className="font-semibold">雙側極限：<span className="font-mono">{both ? describe(both) : '—'}</span></p>
          <p className="text-xs muted">數值估計只是觀察證據，不是嚴格證明。</p>
        </div>
        <div className="card p-3 space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={epsMode} onChange={(e) => setEpsMode(e.target.checked)} />ε-δ 視覺化</label>
          {epsMode && (L === null ? <p className="text-xs muted">此處極限不是有限值，無法進行 ε-δ 示意。</p> : (
            <>
              <Slider label="ε（誤差容許）" value={eps} min={0.01} max={2} step={0.01} onChange={setEps} />
              <p className="text-xs">黃色帶：|f(x) − L| &lt; ε。青色帶：找到的 δ ≈ <span className="font-mono">{deltaForEps ? num(deltaForEps, 5) : '—'}</span>。只要 x 在青色帶內（x ≠ a），f(x) 就落在黃色帶內。</p>
            </>
          ))}
        </div>
      </div>
    </div>
  )
}
