import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { sampleSegments, type RealFn } from '../../lib/math/numeric'

export interface View { xMin: number; xMax: number; yMin: number; yMax: number }
export interface Curve { fn: RealFn; color: string; label?: string; dash?: string; width?: number; domain?: [number, number] }
export interface PlotPoint { x: number; y: number; color: string; hollow?: boolean; label?: string; r?: number }
export interface PlotLine { x1: number; y1: number; x2: number; y2: number; color: string; dash?: string; infinite?: boolean; width?: number; label?: string }
export interface VLine { x: number; color: string; dash?: string; label?: string }

interface Props {
  view: View
  onViewChange?: (v: View) => void
  curves?: Curve[]
  points?: PlotPoint[]
  lines?: PlotLine[]
  vlines?: VLine[]
  /** 可拖曳的點：回傳新的 x */
  dragX?: { x: number; y: number; color: string; onChange: (x: number) => void; label: string; step?: number }
  ariaLabel: string
  height?: number
  children?: (toPx: (x: number, y: number) => [number, number]) => ReactNode
}

const W = 640

export function niceStep(range: number, target = 8): number {
  const raw = range / target
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const n = raw / mag
  return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * mag
}

function fmt(v: number, step: number) {
  const d = Math.max(0, -Math.floor(Math.log10(step)))
  const s = v.toFixed(Math.min(d, 6))
  return s === '-0' ? '0' : s
}

export function Plot({ view, onViewChange, curves = [], points = [], lines = [], vlines = [], dragX, ariaLabel, height = 400, children }: Props) {
  const H = height
  const svgRef = useRef<SVGSVGElement>(null)
  const [drag, setDrag] = useState<null | { mode: 'pan' | 'point'; startX: number; startY: number; view: View }>(null)
  const { xMin, xMax, yMin, yMax } = view
  const sx = (x: number) => ((x - xMin) / (xMax - xMin)) * W
  const sy = (y: number) => H - ((y - yMin) / (yMax - yMin)) * H
  const toPx = (x: number, y: number): [number, number] => [sx(x), sy(y)]

  const toData = (clientX: number, clientY: number) => {
    const rect = svgRef.current!.getBoundingClientRect()
    const px = ((clientX - rect.left) / rect.width) * W
    const py = ((clientY - rect.top) / rect.height) * H
    return { x: xMin + (px / W) * (xMax - xMin), y: yMin + ((H - py) / H) * (yMax - yMin) }
  }

  // 滾輪縮放（需要非 passive 監聽器才能 preventDefault）
  useEffect(() => {
    const el = svgRef.current
    if (!el || !onViewChange) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const { x, y } = toData(e.clientX, e.clientY)
      const k = e.deltaY > 0 ? 1.15 : 1 / 1.15
      onViewChange({ xMin: x - (x - xMin) * k, xMax: x + (xMax - x) * k, yMin: y - (y - yMin) * k, yMax: y + (yMax - y) * k })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  })

  const xStep = niceStep(xMax - xMin)
  const yStep = niceStep(yMax - yMin, 6)
  const xTicks = useMemo(() => {
    const t = []
    for (let v = Math.ceil(xMin / xStep) * xStep; v <= xMax + 1e-9; v += xStep) t.push(Math.abs(v) < xStep / 1e6 ? 0 : v)
    return t
  }, [xMin, xMax, xStep])
  const yTicks = useMemo(() => {
    const t = []
    for (let v = Math.ceil(yMin / yStep) * yStep; v <= yMax + 1e-9; v += yStep) t.push(Math.abs(v) < yStep / 1e6 ? 0 : v)
    return t
  }, [yMin, yMax, yStep])

  const paths = curves.map((c) => {
    const a = c.domain ? Math.max(xMin, c.domain[0]) : xMin
    const b = c.domain ? Math.min(xMax, c.domain[1]) : xMax
    if (a >= b) return ''
    const segs = sampleSegments(c.fn, a, b, yMin, yMax, 700)
    const clampY = (y: number) => Math.max(-H * 4, Math.min(H * 5, sy(y)))
    return segs.map((s) => s.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(2)},${clampY(p.y).toFixed(2)}`).join('')).join('')
  })

  const x0 = Math.min(Math.max(sx(0), 0), W)
  const y0 = Math.min(Math.max(sy(0), 0), H)

  const lineCoords = (l: PlotLine) => {
    if (!l.infinite) return [sx(l.x1), sy(l.y1), sx(l.x2), sy(l.y2)]
    const m = (l.y2 - l.y1) / (l.x2 - l.x1)
    if (!Number.isFinite(m)) return [sx(l.x1), 0, sx(l.x1), H]
    const span = (xMax - xMin) * 2
    return [sx(xMin - span), sy(l.y1 + m * (xMin - span - l.x1)), sx(xMax + span), sy(l.y1 + m * (xMax + span - l.x1))]
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className="w-full select-none touch-none rounded-xl"
      style={{ background: 'var(--surface)', cursor: drag?.mode === 'pan' ? 'grabbing' : onViewChange ? 'grab' : 'default' }}
      role="img"
      aria-label={ariaLabel}
      onPointerDown={(e) => {
        if (!onViewChange) return
        ;(e.target as Element).setPointerCapture?.(e.pointerId)
        setDrag({ mode: 'pan', startX: e.clientX, startY: e.clientY, view })
      }}
      onPointerMove={(e) => {
        if (!drag) return
        if (drag.mode === 'point' && dragX) {
          dragX.onChange(toData(e.clientX, e.clientY).x)
          return
        }
        if (drag.mode === 'pan' && onViewChange) {
          const rect = svgRef.current!.getBoundingClientRect()
          const dx = ((e.clientX - drag.startX) / rect.width) * (drag.view.xMax - drag.view.xMin)
          const dy = ((e.clientY - drag.startY) / rect.height) * (drag.view.yMax - drag.view.yMin)
          onViewChange({ xMin: drag.view.xMin - dx, xMax: drag.view.xMax - dx, yMin: drag.view.yMin + dy, yMax: drag.view.yMax + dy })
        }
      }}
      onPointerUp={() => setDrag(null)}
      onPointerCancel={() => setDrag(null)}
    >
      <g aria-hidden="true">
        {xTicks.map((t) => <line key={`gx${t}`} x1={sx(t)} x2={sx(t)} y1={0} y2={H} stroke="var(--plot-grid)" strokeWidth={1} />)}
        {yTicks.map((t) => <line key={`gy${t}`} y1={sy(t)} y2={sy(t)} x1={0} x2={W} stroke="var(--plot-grid)" strokeWidth={1} />)}
        <line x1={0} x2={W} y1={y0} y2={y0} stroke="var(--plot-axis)" strokeWidth={1.4} />
        <line y1={0} y2={H} x1={x0} x2={x0} stroke="var(--plot-axis)" strokeWidth={1.4} />
        {xTicks.filter((t) => t !== 0).map((t) => (
          <text key={`tx${t}`} x={sx(t)} y={Math.min(y0 + 14, H - 4)} fontSize={11} textAnchor="middle" fill="var(--muted)">{fmt(t, xStep)}</text>
        ))}
        {yTicks.filter((t) => t !== 0).map((t) => (
          <text key={`ty${t}`} x={Math.max(x0 - 5, 26)} y={sy(t) + 4} fontSize={11} textAnchor="end" fill="var(--muted)">{fmt(t, yStep)}</text>
        ))}
        <text x={W - 8} y={Math.min(y0 - 6, H - 6)} fontSize={12} textAnchor="end" fill="var(--muted)" fontStyle="italic">x</text>
        <text x={Math.min(x0 + 8, W - 12)} y={14} fontSize={12} fill="var(--muted)" fontStyle="italic">y</text>
      </g>
      {vlines.map((v, i) => (
        <g key={`v${i}`}>
          <line x1={sx(v.x)} x2={sx(v.x)} y1={0} y2={H} stroke={v.color} strokeDasharray={v.dash ?? '6 5'} strokeWidth={1.4} />
          {v.label && <text x={sx(v.x) + 4} y={14} fontSize={11} fill={v.color}>{v.label}</text>}
        </g>
      ))}
      {paths.map((d, i) => d && (
        <path key={`c${i}`} d={d} fill="none" stroke={curves[i].color} strokeWidth={curves[i].width ?? 2.4} strokeDasharray={curves[i].dash} strokeLinejoin="round" strokeLinecap="round" />
      ))}
      {lines.map((l, i) => {
        const [a, b, c, d] = lineCoords(l)
        return <line key={`l${i}`} x1={a} y1={b} x2={c} y2={d} stroke={l.color} strokeWidth={l.width ?? 1.8} strokeDasharray={l.dash} />
      })}
      {children?.(toPx)}
      {points.filter((p) => Number.isFinite(p.y)).map((p, i) => (
        <g key={`p${i}`}>
          <circle cx={sx(p.x)} cy={sy(p.y)} r={p.r ?? 5} fill={p.hollow ? 'var(--surface)' : p.color} stroke={p.color} strokeWidth={2} />
          {p.label && <text x={sx(p.x) + 8} y={sy(p.y) - 8} fontSize={12} fill={p.color} fontWeight={600}>{p.label}</text>}
        </g>
      ))}
      {dragX && Number.isFinite(dragX.y) && (
        <circle
          cx={sx(dragX.x)} cy={sy(dragX.y)} r={9} fill={dragX.color} stroke="white" strokeWidth={2.5}
          style={{ cursor: 'ew-resize' }}
          tabIndex={0} role="slider" aria-label={dragX.label} aria-valuenow={Number(dragX.x.toFixed(3))}
          onPointerDown={(e) => {
            e.stopPropagation()
            ;(e.target as Element).setPointerCapture?.(e.pointerId)
            setDrag({ mode: 'point', startX: e.clientX, startY: e.clientY, view })
          }}
          onKeyDown={(e) => {
            const step = dragX.step ?? (xMax - xMin) / 100
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); dragX.onChange(dragX.x + step) }
            if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); dragX.onChange(dragX.x - step) }
          }}
        />
      )}
    </svg>
  )
}

export function Legend({ items }: { items: { color: string; label: string; dash?: string }[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs muted mt-2" aria-label="圖例">
      {items.map((it) => (
        <span key={it.label} className="inline-flex items-center gap-1.5">
          <svg width="26" height="8" aria-hidden="true"><line x1="0" y1="4" x2="26" y2="4" stroke={it.color} strokeWidth="2.5" strokeDasharray={it.dash} /></svg>
          {it.label}
        </span>
      ))}
    </div>
  )
}
