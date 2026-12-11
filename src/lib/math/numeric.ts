/**
 * 數值方法。所有函式都接收 (x: number) => number，並以 NaN 表示未定義。
 * 注意：數值近似只能作為觀察與驗證工具，不能取代嚴格的數學證明。
 */
export type RealFn = (x: number) => number

/** 中央差分近似導數 f'(x)。 */
export function derivative(f: RealFn, x: number, h = 1e-5): number {
  const a = f(x + h)
  const b = f(x - h)
  if (!Number.isFinite(a) || !Number.isFinite(b)) return NaN
  return (a - b) / (2 * h)
}

/** 二階導數近似。 */
export function secondDerivative(f: RealFn, x: number, h = 1e-4): number {
  const a = f(x + h), b = f(x), c = f(x - h)
  if (![a, b, c].every(Number.isFinite)) return NaN
  return (a - 2 * b + c) / (h * h)
}

/** 差商 (f(x+h) - f(x)) / h，即割線斜率。 */
export function differenceQuotient(f: RealFn, x: number, h: number): number {
  if (h === 0) return NaN
  return (f(x + h) - f(x)) / h
}

export type LimitResult =
  | { kind: 'finite'; value: number }
  | { kind: 'posInf' }
  | { kind: 'negInf' }
  | { kind: 'dne'; reason: string }

export interface OneSidedTable {
  side: 'left' | 'right'
  rows: { x: number; y: number }[]
}

/** 建立逼近表格：x = a ± 10^-k。 */
export function approachTable(f: RealFn, a: number, side: 'left' | 'right', steps = 6): OneSidedTable {
  const rows = []
  for (let k = 1; k <= steps; k++) {
    const d = Math.pow(10, -k)
    const x = side === 'left' ? a - d : a + d
    rows.push({ x, y: f(x) })
  }
  return { side, rows }
}

function classifySequence(ys: number[]): LimitResult {
  const finite = ys.filter(Number.isFinite)
  if (finite.length < ys.length - 1) return { kind: 'dne', reason: '函數在逼近過程中未定義' }
  const last = ys.slice(-4)
  // 無窮極限：同號、絕對值持續放大，且最終值很大
  const growing = last.every((y, i) => i === 0 || Math.abs(y) > Math.abs(last[i - 1]) * 1.5)
  if (growing && Math.abs(last[3]) > 1e5) {
    if (last.every((y) => y > 0)) return { kind: 'posInf' }
    if (last.every((y) => y < 0)) return { kind: 'negInf' }
  }
  const spread = Math.max(...last) - Math.min(...last)
  const scale = Math.max(1, Math.abs(last[3]))
  if (spread / scale < 1e-3) return { kind: 'finite', value: last[3] }
  return { kind: 'dne', reason: '函數值持續振盪或尚未穩定' }
}

/** 單側極限的數值估計（啟發式，非證明）。 */
export function estimateOneSidedLimit(f: RealFn, a: number, side: 'left' | 'right'): LimitResult {
  const ys: number[] = []
  for (let k = 3; k <= 9; k++) {
    const d = Math.pow(10, -k)
    ys.push(f(side === 'left' ? a - d : a + d))
  }
  return classifySequence(ys)
}

/** 雙側極限的數值估計。 */
export function estimateLimit(f: RealFn, a: number): LimitResult {
  const L = estimateOneSidedLimit(f, a, 'left')
  const R = estimateOneSidedLimit(f, a, 'right')
  if (L.kind === 'finite' && R.kind === 'finite') {
    const tol = 1e-4 * Math.max(1, Math.abs(L.value))
    return Math.abs(L.value - R.value) < tol ? { kind: 'finite', value: (L.value + R.value) / 2 } : { kind: 'dne', reason: '左右極限不相等' }
  }
  if (L.kind === R.kind && (L.kind === 'posInf' || L.kind === 'negInf')) return L
  return { kind: 'dne', reason: L.kind === 'dne' ? L.reason : R.kind === 'dne' ? R.reason : '左右極限不相等' }
}

export type RiemannMethod = 'left' | 'right' | 'midpoint' | 'trapezoid' | 'simpson'

/** 黎曼和與數值積分（帶符號面積）。 */
export function riemannSum(f: RealFn, a: number, b: number, n: number, method: RiemannMethod): number {
  if (n <= 0 || !Number.isFinite(a) || !Number.isFinite(b)) return NaN
  const dx = (b - a) / n
  let s = 0
  switch (method) {
    case 'left':
      for (let i = 0; i < n; i++) s += f(a + i * dx)
      return s * dx
    case 'right':
      for (let i = 1; i <= n; i++) s += f(a + i * dx)
      return s * dx
    case 'midpoint':
      for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * dx)
      return s * dx
    case 'trapezoid':
      s = (f(a) + f(b)) / 2
      for (let i = 1; i < n; i++) s += f(a + i * dx)
      return s * dx
    case 'simpson': {
      const m = n % 2 === 0 ? n : n + 1
      const h = (b - a) / m
      s = f(a) + f(b)
      for (let i = 1; i < m; i++) s += (i % 2 === 1 ? 4 : 2) * f(a + i * h)
      return (s * h) / 3
    }
  }
}

/** 定積分（Simpson，n=2000）。 */
export function integrate(f: RealFn, a: number, b: number, n = 2000): number {
  return riemannSum(f, a, b, n, 'simpson')
}

/** 幾何面積（|f| 的積分）。 */
export function geometricArea(f: RealFn, a: number, b: number, n = 2000): number {
  return riemannSum((x) => Math.abs(f(x)), a, b, n, 'simpson')
}

/** 牛頓法，回傳每一步的迭代值。 */
export function newtonMethod(f: RealFn, x0: number, maxIter = 20, tol = 1e-12): number[] {
  const xs = [x0]
  let x = x0
  for (let i = 0; i < maxIter; i++) {
    const d = derivative(f, x)
    if (!Number.isFinite(d) || Math.abs(d) < 1e-14) break
    const next = x - f(x) / d
    xs.push(next)
    if (!Number.isFinite(next) || Math.abs(next - x) < tol) break
    x = next
  }
  return xs
}

export interface SamplePoint { x: number; y: number }

/**
 * 取樣函數並切成連續段落，在不連續點或垂直漸近線處斷開，
 * 避免繪圖時把漸近線兩側錯誤地連起來。
 */
export function sampleSegments(f: RealFn, xMin: number, xMax: number, yMin: number, yMax: number, samples = 600): SamplePoint[][] {
  const segments: SamplePoint[][] = []
  let current: SamplePoint[] = []
  const dx = (xMax - xMin) / samples
  const yRange = yMax - yMin
  let prev: SamplePoint | null = null
  for (let i = 0; i <= samples; i++) {
    const x = xMin + i * dx
    const y = f(x)
    if (!Number.isFinite(y)) {
      if (current.length) segments.push(current)
      current = []
      prev = null
      continue
    }
    if (prev) {
      const jump = Math.abs(y - prev.y)
      // 相鄰樣本跳躍超過可視範圍 → 視為不連續（含漸近線、跳躍點）
      const midY = f((x + prev.x) / 2)
      const midOk = Number.isFinite(midY) && Math.min(prev.y, y) - yRange * 0.05 <= midY && midY <= Math.max(prev.y, y) + yRange * 0.05
      if (jump > yRange * 2 || (jump > yRange * 0.25 && !midOk)) {
        if (current.length) segments.push(current)
        current = []
      }
    }
    current.push({ x, y })
    prev = { x, y }
  }
  if (current.length) segments.push(current)
  return segments
}

/** 在區間內以符號變化搜尋零點，再以二分法精修。 */
export function findRoots(f: RealFn, a: number, b: number, samples = 800): number[] {
  const roots: number[] = []
  const dx = (b - a) / samples
  let x0 = a, y0 = f(a)
  for (let i = 1; i <= samples; i++) {
    const x1 = a + i * dx
    const y1 = f(x1)
    if (Number.isFinite(y0) && Number.isFinite(y1)) {
      if (y0 === 0) roots.push(x0)
      else if (y0 * y1 < 0) {
        let lo = x0, hi = x1, flo = y0
        for (let k = 0; k < 60; k++) {
          const mid = (lo + hi) / 2, fm = f(mid)
          if (!Number.isFinite(fm)) break
          if (flo * fm <= 0) hi = mid
          else { lo = mid; flo = fm }
        }
        const r = (lo + hi) / 2
        // 排除垂直漸近線造成的符號變化（如 1/x）
        if (Math.abs(f(r)) < 1e-6) roots.push(r)
      }
    }
    x0 = x1
    y0 = y1
  }
  return roots.filter((r, i) => i === 0 || Math.abs(r - roots[i - 1]) > dx)
}

/** 判斷臨界點類型（使用二階導數測試，失效時以一階導數符號判斷）。 */
export function classifyCriticalPoint(f: RealFn, x: number): 'min' | 'max' | 'neither' {
  const d2 = secondDerivative(f, x)
  if (d2 > 1e-4) return 'min'
  if (d2 < -1e-4) return 'max'
  const h = 1e-3
  const l = derivative(f, x - h), r = derivative(f, x + h)
  if (l < 0 && r > 0) return 'min'
  if (l > 0 && r < 0) return 'max'
  return 'neither'
}
